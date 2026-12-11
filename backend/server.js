const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const catalog = require("./data/catalog");

const app = express();
const PORT = process.env.PORT || 5000;
const UPLOAD_DIR = path.join(__dirname, "uploads", "products");

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MySQL connection pool (XAMPP MariaDB / MySQL)
let mysqlPool = null;
let mysqlReady = false;

const memoryUsers = [
  {
    id: 1,
    name: "TANTU Admin",
    email: "admin@tantu.com",
    phone: "+91 8469131030",
    password: bcrypt.hashSync("admin123", 10),
    role: "admin",
  },
];
const memorySessions = new Map();
const memoryEnquiries = [];
const memoryOrders = [];
const memoryCart = [];
const memoryProducts = catalog.products.map((p) => ({ ...p }));

function safeJsonParse(raw, fallback = {}) {
  if (!raw) return fallback;
  if (typeof raw === "object" && !Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function normalizeProductRow(row, imageRecords) {
  const images = imageRecords.map((img) => img.image_path);
  const color_images = {};
  const image_colors = {};
  for (const img of imageRecords) {
    if (img.variant_color) {
      color_images[img.variant_color] = img.image_path;
      image_colors[img.image_path] = img.variant_color;
    }
  }
  return {
    ...row,
    id: Number(row.id),
    _id: Number(row.id),
    category_id: Number(row.category_id),
    price: Number(row.price),
    category: row.category_name || row.category,
    specifications: safeJsonParse(row.specifications, {}),
    images,
    color_images,
    image_colors,
    image: images[0] || null,
  };
}

async function ensureMysqlReady() {
  try {
    mysqlPool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "tantu_tailoring",
      waitForConnections: true,
      connectionLimit: 10,
    });
    const conn = await mysqlPool.getConnection();
    await conn.query("SELECT 1");

    // Ensure session table exists for token auth compatibility with PHP
    await conn.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        token_hash CHAR(64) NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX (expires_at)
      ) ENGINE=InnoDB
    `);

    // Seed products if empty
    const [[{ cnt }]] = await conn.query("SELECT COUNT(*) AS cnt FROM products");
    if (cnt === 0) {
      for (const cat of catalog.categories) {
        await conn.query(
          "INSERT IGNORE INTO categories (id, name, slug) VALUES (?, ?, ?)",
          [cat.id, cat.name, cat.slug]
        );
      }
      for (const item of catalog.products) {
        const [res] = await conn.query(
          `INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, specifications, availability)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.category_id,
            item.name,
            item.description,
            item.price,
            item.fabric,
            item.sizes,
            item.colors,
            JSON.stringify(item.specifications || {}),
            item.availability || "In Stock",
          ]
        );
        const productId = res.insertId;
        for (const img of item.image_entries || []) {
          await conn.query(
            "INSERT INTO product_images (product_id, image_path, is_primary, variant_color) VALUES (?, ?, ?, ?)",
            [productId, img.image_path, img.is_primary ? 1 : 0, img.variant_color]
          );
        }
      }
      console.log("Seeded 35 TANTU products and 105 photos into MySQL.");
    }

    conn.release();
    mysqlReady = true;
    console.log("Connected to MySQL (tantu_tailoring)");
  } catch (error) {
    mysqlReady = false;
    console.warn("MySQL unavailable; running in memory fallback mode:", error.message);
  }
}

ensureMysqlReady();

function createRandomToken() {
  return crypto.randomBytes(32).toString("base64url");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function createUserSession(userId) {
  const token = createRandomToken();
  const tokenHash = hashToken(token);
  if (mysqlReady) {
    await mysqlPool.query(
      "INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))",
      [Number(userId), tokenHash]
    );
  } else {
    memorySessions.set(tokenHash, {
      userId: Number(userId),
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    });
  }
  return token;
}

async function requireAdmin(req, res) {
  const auth = req.headers.authorization || "";
  const match = /^Bearer\s+([A-Za-z0-9_-]+)$/.exec(auth);
  if (!match) {
    res.status(401).json({ message: "Administrator login required." });
    return null;
  }
  const tokenHash = hashToken(match[1]);

  if (mysqlReady) {
    const [rows] = await mysqlPool.query(
      `SELECT u.id, u.name, u.email, u.role
       FROM user_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()
       LIMIT 1`,
      [tokenHash]
    );
    const user = rows[0];
    if (!user || user.role !== "admin") {
      res.status(403).json({ message: "Administrator access required." });
      return null;
    }
    return user;
  }

  const sess = memorySessions.get(tokenHash);
  if (!sess || sess.expiresAt < Date.now()) {
    res.status(401).json({ message: "Administrator login required." });
    return null;
  }
  const user = memoryUsers.find((u) => u.id === sess.userId);
  if (!user || user.role !== "admin") {
    res.status(403).json({ message: "Administrator access required." });
    return null;
  }
  return user;
}

// Parse multipart/form-data without external dependencies
function parseMultipartFormData(req) {
  return new Promise((resolve, reject) => {
    const contentType = req.headers["content-type"] || "";
    const boundaryMatch = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
    if (!boundaryMatch) {
      return resolve({ fields: req.body || {}, files: [] });
    }
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const chunks = [];
    let totalSize = 0;

    req.on("data", (chunk) => {
      totalSize += chunk.length;
      if (totalSize > 30 * 1024 * 1024) {
        reject(new Error("Upload exceeds 30 MB limit."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const buffer = Buffer.concat(chunks);
      const boundaryBuf = Buffer.from(`--${boundary}`);
      const fields = {};
      const files = [];

      let start = buffer.indexOf(boundaryBuf);
      while (start !== -1) {
        const next = buffer.indexOf(boundaryBuf, start + boundaryBuf.length);
        if (next === -1) break;
        let part = buffer.subarray(start + boundaryBuf.length, next);
        if (part.subarray(0, 2).toString() === "\r\n") part = part.subarray(2);
        if (part.subarray(part.length - 2).toString() === "\r\n") {
          part = part.subarray(0, part.length - 2);
        }
        const headerEnd = part.indexOf(Buffer.from("\r\n\r\n"));
        if (headerEnd !== -1) {
          const headerStr = part.subarray(0, headerEnd).toString("utf8");
          const bodyBuf = part.subarray(headerEnd + 4);
          const nameMatch = /name="([^"]+)"/i.exec(headerStr);
          if (nameMatch) {
            const fieldName = nameMatch[1];
            const filenameMatch = /filename="([^"]*)"/i.exec(headerStr);
            const mimeMatch = /Content-Type:\s*([^\r\n]+)/i.exec(headerStr);
            if (filenameMatch) {
              if (filenameMatch[1]) {
                files.push({
                  fieldName,
                  originalName: filenameMatch[1],
                  mimeType: (mimeMatch ? mimeMatch[1] : "").trim().toLowerCase(),
                  buffer: bodyBuf,
                });
              }
            } else {
              fields[fieldName] = bodyBuf.toString("utf8");
            }
          }
        }
        start = next;
      }
      resolve({ fields, files });
    });

    req.on("error", reject);
  });
}

function removeUploadedFile(imagePath) {
  if (!/^\/uploads\/products\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(imagePath || "")) return;
  const fullPath = path.join(__dirname, imagePath.replace(/^\//, ""));
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.error("Failed to remove image:", fullPath, err.message);
    }
  }
}

// ====================== HEALTH CHECK ======================
app.get("/api/health", async (req, res) => {
  let dbAlive = false;
  if (mysqlReady && mysqlPool) {
    try {
      await mysqlPool.query("SELECT 1");
      dbAlive = true;
    } catch {
      dbAlive = false;
    }
  }
  res.json({
    status: "ok",
    database: dbAlive ? "mysql-connected" : "memory-mode",
    backend: "node-express",
  });
});

// ====================== PRODUCTS ======================
async function fetchProductsHandler(req, res) {
  const idParam = req.params.id || req.query.id;
  const categoryParam = req.query.category;
  const searchParam = (req.query.search || "").trim();

  if (mysqlReady) {
    try {
      if (idParam) {
        const id = parseInt(idParam, 10);
        if (Number.isNaN(id)) return res.status(404).json({ error: "Product not found." });
        const [rows] = await mysqlPool.query(
          `SELECT p.*, c.name AS category_name, c.slug AS category_slug
           FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
          [id]
        );
        if (!rows.length) return res.status(404).json({ error: "Product not found." });
        const [imgs] = await mysqlPool.query(
          "SELECT image_path, variant_color, is_primary FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC",
          [id]
        );
        return res.json(normalizeProductRow(rows[0], imgs));
      }

      const where = [];
      const params = [];
      if (categoryParam) {
        where.push("p.category_id = ?");
        params.push(parseInt(categoryParam, 10));
      }
      if (searchParam) {
        where.push("(p.name LIKE ? OR p.description LIKE ?)");
        params.push(`%${searchParam}%`, `%${searchParam}%`);
      }
      let sql =
        "SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON p.category_id = c.id";
      if (where.length) sql += " WHERE " + where.join(" AND ");
      sql += " ORDER BY p.id";

      const [products] = await mysqlPool.query(sql, params);
      const [allImages] = await mysqlPool.query(
        "SELECT product_id, image_path, variant_color, is_primary FROM product_images ORDER BY is_primary DESC, id ASC"
      );
      const imageMap = new Map();
      for (const img of allImages) {
        if (!imageMap.has(img.product_id)) imageMap.set(img.product_id, []);
        imageMap.get(img.product_id).push(img);
      }

      return res.json(products.map((p) => normalizeProductRow(p, imageMap.get(p.id) || [])));
    } catch (error) {
      return res.status(500).json({ error: "Failed to load products.", details: error.message });
    }
  }

  // Memory fallback
  if (idParam) {
    const found = memoryProducts.find((p) => String(p.id) === String(idParam));
    if (!found) return res.status(404).json({ error: "Product not found." });
    return res.json({ ...found, _id: found.id });
  }
  let filtered = memoryProducts;
  if (categoryParam) {
    filtered = filtered.filter((p) => String(p.category_id) === String(categoryParam));
  }
  if (searchParam) {
    const q = searchParam.toLowerCase();
    filtered = filtered.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }
  return res.json(filtered.map((p) => ({ ...p, _id: p.id })));
}

app.get("/api/products.php", fetchProductsHandler);
app.get("/api/products", fetchProductsHandler);
app.get("/api/products/:id", fetchProductsHandler);

// ====================== CATEGORIES, TESTIMONIALS, FAQS ======================
async function categoriesHandler(req, res) {
  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query("SELECT id, name, slug FROM categories ORDER BY id");
      return res.json(rows);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  return res.json(catalog.categories);
}
app.get("/api/categories.php", categoriesHandler);
app.get("/api/categories", categoriesHandler);

async function testimonialsHandler(req, res) {
  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query(
        "SELECT name, occasion, quote, rating FROM testimonials ORDER BY id"
      );
      return res.json(rows);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  return res.json(catalog.testimonials);
}
app.get("/api/testimonials.php", testimonialsHandler);
app.get("/api/testimonials", testimonialsHandler);

async function faqsHandler(req, res) {
  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query(
        "SELECT question, answer FROM faqs ORDER BY sort_order, id"
      );
      return res.json(rows);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  return res.json(catalog.faqs);
}
app.get("/api/faqs.php", faqsHandler);
app.get("/api/faqs", faqsHandler);

// ====================== CONTACT / ENQUIRIES ======================
async function contactHandler(req, res) {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const phone = String(req.body?.phone || "").trim();
  const service = String(req.body?.service || "").trim();
  const message = String(req.body?.message || "").trim();

  if (!name || !email || !phone || !service || !message) {
    return res.status(400).json({ message: "Please fill in all required fields." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }

  if (mysqlReady) {
    try {
      const [result] = await mysqlPool.query(
        "INSERT INTO contact_messages (name, email, phone, service, message) VALUES (?, ?, ?, ?, ?)",
        [name, email, phone, service, message]
      );
      return res.status(201).json({
        message: "Thank you! Your enquiry has been saved successfully.",
        id: result.insertId,
      });
    } catch (error) {
      return res.status(500).json({ message: "Failed to save enquiry.", error: error.message });
    }
  }

  const entry = { id: Date.now(), name, email, phone, service, message, createdAt: new Date() };
  memoryEnquiries.push(entry);
  return res.status(201).json({
    message: "Thank you! Your enquiry has been saved successfully.",
    id: entry.id,
  });
}
app.post("/api/contact.php", contactHandler);
app.post("/api/enquiries", contactHandler);

// ====================== AUTH (LOGIN / REGISTER) ======================
async function registerHandler(req, res) {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const phone = String(req.body?.phone || "").trim();
  const password = String(req.body?.password || "");

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ message: "Please fill in all fields." });
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return res.status(400).json({ message: "Please enter a valid 10-digit phone number." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email." });
  }

  const lowerEmail = email.toLowerCase();

  if (mysqlReady) {
    try {
      const [existing] = await mysqlPool.query("SELECT id FROM users WHERE email = ?", [lowerEmail]);
      if (existing.length > 0) {
        return res.status(400).json({ message: "An account with this email already exists." });
      }
      const hashed = await bcrypt.hash(password, 10);
      const [result] = await mysqlPool.query(
        "INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'customer')",
        [name, lowerEmail, phone, hashed]
      );
      const userId = Number(result.insertId);
      const token = await createUserSession(userId);
      return res.status(201).json({
        message: "Account created.",
        token,
        user: { id: userId, name, email: lowerEmail, phone, role: "customer" },
      });
    } catch (error) {
      return res.status(500).json({ message: "Failed to register.", error: error.message });
    }
  }

  if (memoryUsers.some((u) => u.email === lowerEmail)) {
    return res.status(400).json({ message: "An account with this email already exists." });
  }
  const hashed = await bcrypt.hash(password, 10);
  const userId = memoryUsers.length + 1;
  memoryUsers.push({ id: userId, name, email: lowerEmail, phone, password: hashed, role: "customer" });
  const token = await createUserSession(userId);
  return res.status(201).json({
    message: "Account created.",
    token,
    user: { id: userId, name, email: lowerEmail, phone, role: "customer" },
  });
}

async function loginHandler(req, res) {
  const email = String(req.body?.email || "").trim();
  const password = String(req.body?.password || "");

  if (!email || !password) {
    return res.status(400).json({ message: "Please enter email and password." });
  }
  const lowerEmail = email.toLowerCase();

  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query(
        "SELECT id, name, email, phone, password, role FROM users WHERE email = ?",
        [lowerEmail]
      );
      const user = rows[0];
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid email or password." });
      }
      const token = await createUserSession(user.id);
      return res.json({
        message: "Login successful.",
        token,
        user: {
          id: Number(user.id),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      });
    } catch (error) {
      return res.status(500).json({ message: "Failed to log in.", error: error.message });
    }
  }

  const user = memoryUsers.find((u) => u.email === lowerEmail);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }
  const token = await createUserSession(user.id);
  return res.json({
    message: "Login successful.",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
}

app.post("/api/auth/register.php", registerHandler);
app.post("/api/auth/register", registerHandler);
app.post("/api/auth/login.php", loginHandler);
app.post("/api/auth/login", loginHandler);

// ====================== ORDERS & CART ======================
async function ordersHandler(req, res) {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim();
  const phone = String(req.body?.phone || "").trim();
  const address = String(req.body?.address || "").trim();
  const total = Number(req.body?.total || 0);
  const items = Array.isArray(req.body?.items) ? req.body.items : [];

  if (!name || !email || !items.length) {
    return res.status(400).json({ message: "Missing required order details." });
  }

  if (mysqlReady) {
    const conn = await mysqlPool.getConnection();
    try {
      await conn.beginTransaction();
      const [orderRes] = await conn.query(
        "INSERT INTO orders (name, email, phone, address, total) VALUES (?, ?, ?, ?, ?)",
        [name, email, phone, address, total]
      );
      const orderId = orderRes.insertId;
      for (const it of items) {
        await conn.query(
          "INSERT INTO order_items (order_id, product_id, size, color, quantity, price) VALUES (?, ?, ?, ?, ?, ?)",
          [orderId, Number(it.product_id), it.size || null, it.color || null, Number(it.quantity), Number(it.price)]
        );
      }
      await conn.commit();
      return res.status(201).json({ message: "Order placed successfully.", order_id: orderId });
    } catch (error) {
      await conn.rollback();
      return res.status(500).json({ message: "Failed to place order.", error: error.message });
    } finally {
      conn.release();
    }
  }

  const orderId = memoryOrders.length + 1;
  memoryOrders.push({ id: orderId, name, email, phone, address, total, items });
  return res.status(201).json({ message: "Order placed successfully.", order_id: orderId });
}
app.post("/api/orders.php", ordersHandler);
app.post("/api/orders", ordersHandler);

app.get("/api/cart.php", async (req, res) => {
  const sid = String(req.query.session_id || "");
  if (!sid) return res.status(400).json({ error: "session_id required" });
  if (mysqlReady) {
    const [rows] = await mysqlPool.query(
      `SELECT c.id, c.product_id, c.size, c.color, c.quantity, p.name, p.price
       FROM cart c JOIN products p ON c.product_id = p.id WHERE c.session_id = ?`,
      [sid]
    );
    for (const r of rows) {
      const [imgs] = await mysqlPool.query(
        "SELECT image_path FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC LIMIT 1",
        [r.product_id]
      );
      r.image = imgs[0]?.image_path || null;
    }
    return res.json(rows);
  }
  return res.json(memoryCart.filter((c) => c.session_id === sid));
});

app.post("/api/cart.php", async (req, res) => {
  const sid = String(req.body?.session_id || "");
  const pid = parseInt(req.body?.product_id || 0, 10);
  const size = req.body?.size || null;
  const color = req.body?.color || null;
  const qty = Math.max(1, parseInt(req.body?.quantity || 1, 10));
  if (!sid || pid <= 0) return res.status(400).json({ error: "session_id and product_id required" });
  if (mysqlReady) {
    const [r] = await mysqlPool.query(
      "INSERT INTO cart (session_id, product_id, size, color, quantity) VALUES (?, ?, ?, ?, ?)",
      [sid, pid, size, color, qty]
    );
    return res.status(201).json({ message: "Added to cart.", id: r.insertId });
  }
  const id = memoryCart.length + 1;
  memoryCart.push({ id, session_id: sid, product_id: pid, size, color, quantity: qty });
  return res.status(201).json({ message: "Added to cart.", id });
});

// ====================== ADMIN PRODUCTS API ======================
async function adminGetProducts(req, res) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) {
    return res.json({ products: memoryProducts });
  }
  try {
    const [rows] = await mysqlPool.query(
      `SELECT p.*, c.name AS category, c.slug AS category_slug
       FROM products p JOIN categories c ON c.id = p.category_id
       ORDER BY p.updated_at DESC, p.id DESC`
    );
    const [allImgs] = await mysqlPool.query(
      "SELECT product_id, image_path, variant_color, is_primary FROM product_images ORDER BY is_primary DESC, id ASC"
    );
    const imgMap = new Map();
    for (const img of allImgs) {
      if (!imgMap.has(img.product_id)) imgMap.set(img.product_id, []);
      imgMap.get(img.product_id).push(img);
    }
    const products = rows.map((r) => normalizeProductRow(r, imgMap.get(r.id) || []));
    return res.json({ products });
  } catch (error) {
    return res.status(500).json({ message: "Could not load products.", error: error.message });
  }
}

async function adminSaveProduct(req, res) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) {
    return res.status(503).json({ message: "MySQL database must be running to save admin changes." });
  }

  let parsed;
  try {
    parsed = await parseMultipartFormData(req);
  } catch (err) {
    return res.status(400).json({ message: err.message || "Invalid form data." });
  }

  const fields = parsed.fields;
  const id = parseInt(fields.id || "0", 10) || 0;
  const name = String(fields.name || "").trim();
  const description = String(fields.description || "").trim();
  const categoryId = parseInt(fields.category_id || "0", 10) || 0;
  const price = fields.price;
  const fabric = String(fields.fabric || "").trim();
  const sizes = String(fields.sizes || "").trim();
  const availability = String(fields.availability || "In Stock").trim();

  const declaredColors = [];
  const seenColors = new Set();
  for (const rawColor of String(fields.colors || "").split(",")) {
    const c = rawColor.trim();
    const lc = c.toLowerCase();
    if (c && !seenColors.has(lc)) {
      declaredColors.push(c);
      seenColors.add(lc);
    }
  }
  const colors = declaredColors.join(",");

  let specsObj;
  try {
    specsObj = JSON.parse(fields.specifications || '{"isSuggested":true}');
    if (!specsObj || typeof specsObj !== "object" || Array.isArray(specsObj)) {
      return res.status(400).json({ message: "Product specifications must be valid JSON." });
    }
  } catch {
    return res.status(400).json({ message: "Product specifications must be valid JSON." });
  }

  const specFields = [
    "materialDetails",
    "buttonsHardware",
    "necklineClosure",
    "liningConstruction",
    "fitDimensions",
    "craftsmanship",
    "careInstructions",
  ];
  const normalizedSpecs = {};
  for (const f of specFields) {
    const val = specsObj[f] ?? "";
    if (typeof val !== "string" || val.length > 3000) {
      return res.status(400).json({ message: "Each product specification must be text no longer than 3,000 characters." });
    }
    normalizedSpecs[f] = val.trim();
  }
  const colourwayDetails = specsObj.colourwayDetails || {};
  if (typeof colourwayDetails !== "object" || Array.isArray(colourwayDetails)) {
    return res.status(400).json({ message: "Colourway details must be a colour-to-description map." });
  }
  const normalizedColourway = {};
  for (const [color, detail] of Object.entries(colourwayDetails)) {
    if (!declaredColors.includes(color) || typeof detail !== "string" || detail.length > 1000) {
      return res.status(400).json({ message: "Each colourway note must match a listed colour and be under 1,000 characters." });
    }
    normalizedColourway[color] = detail.trim();
  }
  normalizedSpecs.colourwayDetails = normalizedColourway;
  normalizedSpecs.isSuggested = specsObj.isSuggested !== undefined ? Boolean(specsObj.isSuggested) : true;

  if (!name || !description || categoryId < 1 || price === "" || Number.isNaN(Number(price)) || Number(price) < 0 || !availability) {
    return res.status(400).json({ message: "Enter a name, description, category, valid price, and availability." });
  }

  const [catRows] = await mysqlPool.query("SELECT id FROM categories WHERE id = ?", [categoryId]);
  if (!catRows.length) {
    return res.status(400).json({ message: "Choose a valid product category." });
  }

  let existingImages = [];
  let existingImageColors = {};
  if (id > 0) {
    const [imgRows] = await mysqlPool.query(
      "SELECT image_path, variant_color FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC",
      [id]
    );
    existingImages = imgRows.map((r) => r.image_path);
    for (const r of imgRows) {
      if (r.variant_color) existingImageColors[r.image_path] = r.variant_color;
    }
    if (!existingImages.length) {
      const [pRows] = await mysqlPool.query("SELECT id FROM products WHERE id = ?", [id]);
      if (!pRows.length) return res.status(404).json({ message: "Product not found." });
    }
  }

  let requestedImages = [];
  try {
    requestedImages = JSON.parse(fields.existing_images || "[]");
    if (!Array.isArray(requestedImages)) throw new Error();
  } catch {
    return res.status(400).json({ message: "The selected product images are invalid." });
  }

  let requestedImageColors = existingImageColors;
  if (fields.image_colors !== undefined) {
    try {
      requestedImageColors = JSON.parse(fields.image_colors);
      if (!requestedImageColors || typeof requestedImageColors !== "object" || Array.isArray(requestedImageColors)) {
        throw new Error();
      }
    } catch {
      return res.status(400).json({ message: "The product colour-photo assignments are invalid." });
    }
  }

  const mimeMap = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  const newImages = [];
  if (parsed.files.length) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    for (const file of parsed.files) {
      const ext = mimeMap[file.mimeType];
      if (!ext || file.buffer.length > 5 * 1024 * 1024) {
        newImages.forEach(removeUploadedFile);
        return res.status(400).json({ message: "Only JPG, PNG, and WebP product images up to 5 MB are supported." });
      }
      const filename = crypto.randomBytes(16).toString("hex") + "." + ext;
      fs.writeFileSync(path.join(UPLOAD_DIR, filename), file.buffer);
      newImages.push("/uploads/products/" + filename);
    }
  }

  const retainedImages = id > 0 ? existingImages.filter((img) => requestedImages.includes(img)) : [];
  const images = [...retainedImages, ...newImages];

  if (images.length > 5) {
    newImages.forEach(removeUploadedFile);
    return res.status(400).json({ message: "A product can have up to five images." });
  }
  if (!images.length) {
    return res.status(400).json({ message: "Add at least one product image." });
  }

  const colorLookup = Object.fromEntries(declaredColors.map((c) => [c.toLowerCase(), c]));
  const imageColorByPath = {};
  const assignedColors = new Set();

  for (const imgPath of retainedImages) {
    const c = String(requestedImageColors[imgPath] || "").trim();
    if (!c) continue;
    const lc = c.toLowerCase();
    if (!colorLookup[lc]) {
      newImages.forEach(removeUploadedFile);
      return res.status(400).json({ message: "Assign photos only to colours listed for this product." });
    }
    if (assignedColors.has(lc)) {
      newImages.forEach(removeUploadedFile);
      return res.status(400).json({ message: "Assign no more than one photo to each colour." });
    }
    imageColorByPath[imgPath] = colorLookup[lc];
    assignedColors.add(lc);
  }

  for (let i = 0; i < newImages.length; i++) {
    const imgPath = newImages[i];
    const c = String(requestedImageColors[`new:${i}`] || "").trim();
    if (!c) continue;
    const lc = c.toLowerCase();
    if (!colorLookup[lc]) {
      newImages.forEach(removeUploadedFile);
      return res.status(400).json({ message: "Assign photos only to colours listed for this product." });
    }
    if (assignedColors.has(lc)) {
      newImages.forEach(removeUploadedFile);
      return res.status(400).json({ message: "Assign no more than one photo to each colour." });
    }
    imageColorByPath[imgPath] = colorLookup[lc];
    assignedColors.add(lc);
  }

  let primaryImage = String(fields.primary_image || "");
  if (primaryImage.startsWith("new:")) {
    primaryImage = newImages[parseInt(primaryImage.slice(4), 10)] || "";
  }
  if (!images.includes(primaryImage)) {
    primaryImage = images[0];
  }

  const conn = await mysqlPool.getConnection();
  try {
    await conn.beginTransaction();
    let productId = id;
    if (id > 0) {
      await conn.query(
        `UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, fabric = ?, sizes = ?, colors = ?, specifications = ?, availability = ? WHERE id = ?`,
        [categoryId, name, description, Number(price), fabric, sizes, colors, JSON.stringify(normalizedSpecs), availability, id]
      );
      await conn.query("DELETE FROM product_images WHERE product_id = ?", [id]);
    } else {
      const [ins] = await conn.query(
        `INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, specifications, availability) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [categoryId, name, description, Number(price), fabric, sizes, colors, JSON.stringify(normalizedSpecs), availability]
      );
      productId = Number(ins.insertId);
    }

    for (const imgPath of images) {
      await conn.query(
        "INSERT INTO product_images (product_id, image_path, is_primary, variant_color) VALUES (?, ?, ?, ?)",
        [productId, imgPath, imgPath === primaryImage ? 1 : 0, imageColorByPath[imgPath] || null]
      );
    }
    await conn.commit();

    for (const removed of existingImages.filter((img) => !retainedImages.includes(img))) {
      removeUploadedFile(removed);
    }
    return res.status(id > 0 ? 200 : 201).json({
      message: id > 0 ? "Product updated." : "Product created.",
      id: productId,
    });
  } catch (error) {
    await conn.rollback();
    newImages.forEach(removeUploadedFile);
    return res.status(500).json({ message: "Could not save the product.", error: error.message });
  } finally {
    conn.release();
  }
}

async function adminDeleteProduct(req, res) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) {
    return res.status(503).json({ message: "MySQL database must be running to delete products." });
  }
  const id = parseInt(req.body?.id || "0", 10);
  if (id < 1) return res.status(400).json({ message: "A valid product ID is required." });

  const [[{ cnt }]] = await mysqlPool.query(
    "SELECT COUNT(*) AS cnt FROM order_items WHERE product_id = ?",
    [id]
  );
  if (cnt > 0) {
    return res.status(409).json({
      message: "This product is part of an order and cannot be deleted. Set its availability to Out of Stock instead.",
    });
  }

  const [imgs] = await mysqlPool.query("SELECT image_path FROM product_images WHERE product_id = ?", [id]);
  const [del] = await mysqlPool.query("DELETE FROM products WHERE id = ?", [id]);
  if (del.affectedRows === 0) return res.status(404).json({ message: "Product not found." });
  for (const img of imgs) removeUploadedFile(img.image_path);
  return res.json({ message: "Product deleted." });
}

app.get("/api/admin/products.php", adminGetProducts);
app.get("/api/admin/products", adminGetProducts);
app.post("/api/admin/products.php", adminSaveProduct);
app.post("/api/admin/products", adminSaveProduct);
app.delete("/api/admin/products.php", adminDeleteProduct);
app.delete("/api/admin/products", adminDeleteProduct);

// ====================== RAZORPAY PAYMENT ROUTES ======================
const Razorpay = require("razorpay");
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "your_test_secret_here",
});

// Create order
app.post("/api/payments/create-order", async (req, res) => {
  try {
    const { amount, currency = "INR", receipt, notes = {} } = req.body;
    if (!amount || amount < 100) {
      return res.status(400).json({ message: "Amount must be at least ₹1 (100 paise)" });
    }
    const options = {
      amount: Math.round(amount), // amount in paise
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      notes,
    };
    const order = await razorpay.orders.create(options);
    res.json({ success: true, order });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ message: "Failed to create payment order", error: error.message });
  }
});

// Verify payment
app.post("/api/payments/verify", async (req, res) => {
  try {
    const { paymentId, orderId, signature } = req.body;
    if (!paymentId || !orderId || !signature) {
      return res.status(400).json({ message: "Missing payment verification data" });
    }
    const expectedSignature = crypto
      .createHmac("sha256", razorpay.key_secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    if (expectedSignature !== signature) {
      return res.status(400).json({ success: false, message: "Invalid payment signature" });
    }
    // Payment verified successfully
    res.json({
      success: true,
      message: "Payment verified successfully",
      paymentId,
      orderId,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({ message: "Payment verification failed", error: error.message });
  }
});

// Get payment details
app.get("/api/payments/:paymentId", async (req, res) => {
  try {
    const payment = await razorpay.payments.fetch(req.params.paymentId);
    res.json({ success: true, payment });
  } catch (error) {
    console.error("Fetch payment error:", error);
    res.status(500).json({ message: "Failed to fetch payment", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`TANTU Backend server is running on http://localhost:${PORT}`);
});
