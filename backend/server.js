require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const catalog = require("./data/catalog");
const sampleProducts = require("./data/catalog-sample-products");

const app = express();
const PORT = process.env.PORT || 5000;
const UPLOAD_DIR = path.join(__dirname, "uploads", "products");

app.use(cors());
app.use(express.json({ limit: "2mb" }));
// Uploaded product photos and 3D model files can be requested by the React
// app on another port (3000), so allow that cross-origin read.
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  },
  express.static(path.join(__dirname, "uploads"))
);

// Product records store photo paths such as "/images/products/front.jpg".
// Those files live in the React app's public folder, so also serve them from
// the API host. Without this, opening a product's `image` path against the API
// (e.g. http://localhost:5000/images/products/front.jpg) returns 404.
const publicImagesDir = path.join(__dirname, "..", "public", "images");
const buildImagesDir = path.join(__dirname, "..", "build", "images");
if (fs.existsSync(publicImagesDir)) {
  app.use("/images", express.static(publicImagesDir));
} else if (fs.existsSync(buildImagesDir)) {
  app.use("/images", express.static(buildImagesDir));
}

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
// User-scoped cart rows for the in-memory fallback (same shape as cart_items).
const memoryCartItems = [];
let memoryCartItemId = 0;
const memoryProducts = catalog.products.map((p) => ({ ...p }));

// Keep the in-memory fallback catalogue in step with the sample products that
// the database sync inserts, so a MySQL outage does not lose the new ranges.
(function addSampleProductsToMemory() {
  const nameById = new Map(catalog.categories.map((c) => [c.id, c.name]));
  const slugById = new Map(catalog.categories.map((c) => [c.id, c.slug]));
  let nextId = memoryProducts.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);

  for (const sample of sampleProducts) {
    nextId += 1;
    const images = sample.images.map((image) => image.image_path);
    memoryProducts.push({
      id: nextId,
      category_id: sample.category_id,
      category: nameById.get(sample.category_id) || "Tantu",
      category_name: nameById.get(sample.category_id) || "Tantu",
      category_slug: slugById.get(sample.category_id) || "tantu",
      name: sample.name,
      description: sample.description,
      price: sample.price,
      fabric: sample.fabric,
      sizes: sample.sizes,
      colors: sample.colors,
      availability: "In Stock",
      stock: sample.stock,
      is_active: 1,
      image: images[0],
      images,
      color_images: {},
      image_entries: sample.images.map((image) => ({
        image_path: image.image_path,
        is_primary: Boolean(image.is_primary),
        variant_color: image.variant_color,
        view: image.view,
      })),
    });
  }
})();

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
  const image_views = {};
  const views = [];
  for (const img of imageRecords) {
    if (img.variant_color) {
      if (!Object.prototype.hasOwnProperty.call(color_images, img.variant_color)) {
        color_images[img.variant_color] = img.image_path;
      }
      image_colors[img.image_path] = img.variant_color;
    }
    if (img.view) {
      image_views[img.image_path] = img.view;
      views.push(img.view);
    }
  }
  return {
    ...row,
    // Support both 'name' (catalog) and 'product_name' (MySQL schema)
    name: row.name || row.product_name || null,
    id: Number(row.id),
    _id: Number(row.id),
    category_id: Number(row.category_id),
    price: Number(row.price),
    internal_price: Number(row.internal_price || row.price || 0),
    category: row.category_name || row.category,
    sku: row.sku || `TNT-${String(row.id).padStart(3, "0")}`,
    gender: row.gender || "",
    collection: row.collection || "",
    stock: Number(row.stock ?? 0),
    is_featured: Number(row.is_featured || 0),
    is_new_arrival: Number(row.is_new_arrival || 0),
    is_best_seller: Number(row.is_best_seller || 0),
    is_active: Number(row.is_active ?? 1),
    specifications: safeJsonParse(row.specifications, {}),
    images,
    color_images,
    image_colors,
    image_views,
    views,
    // Derive four-view from image_entries for memory/catalog fallback
    // Four-view product photographs (DB columns take precedence, fallback to derived from image_entries)
    front_image: row.front_image || imageRecords.find((img) => img.view === "front")?.image_path || null,
    back_image: row.back_image || imageRecords.find((img) => img.view === "back")?.image_path || null,
    left_shoulder_image: row.left_shoulder_image || imageRecords.find((img) => img.view === "left_shoulder")?.image_path || null,
    right_shoulder_image: row.right_shoulder_image || imageRecords.find((img) => img.view === "right_shoulder")?.image_path || null,
    // 3D viewer fields. `model_3d_url` is empty until a real .glb / .gltf
    // model is uploaded for this garment; the page then shows the four-photo
    // 360 view instead. left_image / right_image are true side views and are
    // separate from the shoulder photographs.
    model_3d_url: row.model_3d_url || null,
    left_image: row.left_image || null,
    right_image: row.right_image || null,
    gallery_images: images,
    image: row.front_image || imageRecords.find((img) => img.view === "front")?.image_path || images[0] || null,
    // Backward-compatible image_entries for frontend product details
    image_entries: imageRecords.map((img) => ({
      image_path: img.image_path,
      is_primary: img.is_primary || 0,
      variant_color: img.variant_color || null,
      view: img.view || null,
    })),
    views: views,
  };
}

// Add a column only if it does not exist yet. This is an additive migration:
// existing rows and existing columns are never dropped or rewritten.
async function ensureColumn(conn, table, column, definition) {
  const [[row]] = await conn.query(
    `SELECT COUNT(*) AS total FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );
  if (Number(row.total) === 0) {
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    console.log(`Added ${table}.${column}`);
  }
}

// Checkout needs a few extra order columns and a payments ledger.
// Everything here is additive so existing orders/enquiries are preserved.
async function ensureCommerceSchema(conn) {
  await ensureColumn(conn, "orders", "user_id", "INT DEFAULT NULL");
  await ensureColumn(conn, "orders", "city", "VARCHAR(120) DEFAULT NULL");
  await ensureColumn(conn, "orders", "state", "VARCHAR(120) DEFAULT NULL");
  await ensureColumn(conn, "orders", "pincode", "VARCHAR(12) DEFAULT NULL");
  await ensureColumn(conn, "orders", "notes", "TEXT DEFAULT NULL");
  await ensureColumn(conn, "orders", "payment_status", "VARCHAR(30) NOT NULL DEFAULT 'Pending'");
  await ensureColumn(conn, "orders", "order_status", "VARCHAR(30) NOT NULL DEFAULT 'Pending'");
  await ensureColumn(conn, "orders", "razorpay_order_id", "VARCHAR(80) DEFAULT NULL");
  await ensureColumn(conn, "orders", "razorpay_payment_id", "VARCHAR(80) DEFAULT NULL");
  await ensureColumn(conn, "orders", "updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
  await ensureColumn(conn, "orders", "delivery_method", "VARCHAR(60) DEFAULT 'Standard Atelier Delivery'");
  await ensureColumn(conn, "order_items", "product_name", "VARCHAR(200) DEFAULT NULL");
  await ensureColumn(conn, "contact_messages", "is_read", "TINYINT(1) NOT NULL DEFAULT 0");

  // Catalogue metadata used by the storefront filters and badges.
  await ensureColumn(conn, "products", "sku", "VARCHAR(40) DEFAULT NULL");
  await ensureColumn(conn, "products", "gender", "VARCHAR(20) DEFAULT NULL");
  await ensureColumn(conn, "products", "collection", "VARCHAR(60) DEFAULT NULL");
  await ensureColumn(conn, "products", "stock", "INT NOT NULL DEFAULT 0");
  await ensureColumn(conn, "products", "is_featured", "TINYINT(1) NOT NULL DEFAULT 0");
  await ensureColumn(conn, "products", "is_new_arrival", "TINYINT(1) NOT NULL DEFAULT 0");
  await ensureColumn(conn, "products", "is_best_seller", "TINYINT(1) NOT NULL DEFAULT 0");
  await ensureColumn(conn, "products", "is_active", "TINYINT(1) NOT NULL DEFAULT 1");

  // Product viewer assets. Existing rows keep working: an empty model URL
  // simply means "no 3D model yet", and the page uses the four photographs.
  await ensureColumn(conn, "products", "model_3d_url", "VARCHAR(500) DEFAULT NULL");
  await ensureColumn(conn, "products", "left_image", "VARCHAR(255) DEFAULT NULL");
  await ensureColumn(conn, "products", "right_image", "VARCHAR(255) DEFAULT NULL");
  // The gallery labels each photograph (front, back, left, right). Older
  // installs may not have run the four-view migration yet.
  await ensureColumn(conn, "product_images", "view", "VARCHAR(20) DEFAULT NULL");

  await conn.query(`
    CREATE TABLE IF NOT EXISTS addresses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      label VARCHAR(40) NOT NULL DEFAULT 'Home',
      full_name VARCHAR(120) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      line1 VARCHAR(255) NOT NULL,
      line2 VARCHAR(255) DEFAULT NULL,
      city VARCHAR(120) NOT NULL,
      state VARCHAR(120) NOT NULL,
      pincode VARCHAR(12) NOT NULL,
      is_default TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (user_id)
    ) ENGINE=InnoDB
  `);

  // Per-user cart. Every row belongs to one user, so two customers can never
  // share a cart. The unique key stops duplicate rows for one product variant.
  await conn.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      product_id INT NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      selected_size VARCHAR(40) NOT NULL DEFAULT '',
      selected_color VARCHAR(60) NOT NULL DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_cart_items_user (user_id),
      INDEX idx_cart_items_product (product_id),
      UNIQUE KEY uniq_cart_items_variant (user_id, product_id, selected_size, selected_color),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  // Older installs used `size` / `color`. Add the new columns without touching
  // existing data, then copy the old values across.
  await ensureColumn(conn, "cart_items", "selected_size", "VARCHAR(40) NOT NULL DEFAULT ''");
  await ensureColumn(conn, "cart_items", "selected_color", "VARCHAR(60) NOT NULL DEFAULT ''");
  await ensureColumn(conn, "cart_items", "updated_at", "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
  try {
    await conn.query(
      "UPDATE cart_items SET selected_size = size WHERE (selected_size IS NULL OR selected_size = '') AND size IS NOT NULL AND size <> ''"
    );
  } catch {
    // No legacy size column - nothing to migrate.
  }
  try {
    await conn.query(
      "UPDATE cart_items SET selected_color = color WHERE (selected_color IS NULL OR selected_color = '') AND color IS NOT NULL AND color <> ''"
    );
  } catch {
    // No legacy color column - nothing to migrate.
  }
  try {
    await conn.query(
      "ALTER TABLE cart_items ADD UNIQUE KEY uniq_cart_items_variant (user_id, product_id, selected_size, selected_color)"
    );
  } catch {
    // Unique key already exists.
  }

  await conn.query(`
    CREATE TABLE IF NOT EXISTS wishlist_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      product_id INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_wishlist_item (user_id, product_id),
      INDEX (product_id)
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      product_id INT NOT NULL,
      user_id INT DEFAULT NULL,
      name VARCHAR(120) NOT NULL,
      rating TINYINT NOT NULL DEFAULT 5,
      title VARCHAR(180) DEFAULT NULL,
      comment TEXT NOT NULL,
      status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
      verified_purchase TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_user_product_review (user_id, product_id),
      INDEX (product_id, status)
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS order_events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      status VARCHAR(40) NOT NULL,
      note VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (order_id)
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at DATETIME NOT NULL,
      used TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (token_hash)
    ) ENGINE=InnoDB
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      razorpay_order_id VARCHAR(80) NOT NULL,
      razorpay_payment_id VARCHAR(80) NOT NULL,
      razorpay_signature VARCHAR(255) DEFAULT NULL,
      amount DECIMAL(10,2) NOT NULL DEFAULT 0,
      currency VARCHAR(10) NOT NULL DEFAULT 'INR',
      payment_status VARCHAR(30) NOT NULL DEFAULT 'Paid',
      mode VARCHAR(20) NOT NULL DEFAULT 'test',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX (order_id),
      INDEX (razorpay_order_id),
      INDEX (razorpay_payment_id)
    ) ENGINE=InnoDB
  `);

  try {
    await conn.query("CREATE INDEX idx_orders_razorpay_order ON orders (razorpay_order_id)");
  } catch (error) {
    // Index already exists (or MariaDB reports a duplicate name) - safe to ignore.
  }

  await backfillProductMetadata(conn);
  await syncCatalogueProducts(conn);
}

// Safe catalogue sync for the requested sample products.
// A product is inserted only when its name is not in the table yet, so running
// the backend again never duplicates a row, and existing products, prices,
// stock quantities and admin edits are never changed.
async function syncCatalogueProducts(conn) {
  try {
    const [rows] = await conn.query("SELECT name FROM products");
    const existing = new Set(rows.map((row) => String(row.name || "").trim().toLowerCase()));

    // Two catalogue groups the storefront needs for trousers and custom work.
    await conn.query(
      "INSERT IGNORE INTO categories (id, name, slug) VALUES (8, 'Trousers & Bottom Wear', 'trousers'), (9, 'Custom Tailoring', 'custom-tailoring')"
    );

    const collections = {
      1: "Festive Collection",
      2: "Wedding Collection",
      5: "Casual Collection",
      6: "Festive Collection",
      7: "Premium Collection",
      8: "Office Wear",
      9: "Premium Collection",
    };

    let inserted = 0;
    let repairedPhotos = 0;
    for (const item of sampleProducts) {
      const key = item.name.trim().toLowerCase();
      const images = Array.isArray(item.images) ? item.images : [];

      if (existing.has(key)) {
        // A sample product may have been saved before all four view photos
        // existed. Add only the missing photos; never remove or overwrite a
        // photo the atelier has edited, so every product ends up with four.
        const [rows] = await conn.query(
          "SELECT id FROM products WHERE LOWER(TRIM(name)) = ? LIMIT 1",
          [key]
        );
        if (!rows.length) continue;

        const productId = rows[0].id;
        const [photoRows] = await conn.query(
          "SELECT image_path, view, variant_color FROM product_images WHERE product_id = ?",
          [productId]
        );
        const have = new Set(
          photoRows.map((photo) => `${photo.image_path}|${photo.view || ""}`)
        );
        const usedColors = new Set(
          photoRows
            .map((photo) => (photo.variant_color || "").trim().toLowerCase())
            .filter(Boolean)
        );

        for (const image of images) {
          const photoKey = `${image.image_path}|${image.view || ""}`;
          if (have.has(photoKey)) continue;
          // One photo per colour is enforced by a unique key: keep the view
          // photo, but drop a colour label that is already taken.
          let variantColor = image.variant_color || null;
          if (variantColor && usedColors.has(variantColor.trim().toLowerCase())) {
            variantColor = null;
          }
          await conn.query(
            "INSERT INTO product_images (product_id, image_path, is_primary, variant_color, view) VALUES (?, ?, ?, ?, ?)",
            [
              productId,
              image.image_path,
              image.is_primary ? 1 : 0,
              variantColor,
              image.view || null,
            ]
          );
          have.add(photoKey);
          if (variantColor) usedColors.add(variantColor.trim().toLowerCase());
          repairedPhotos += 1;
        }
        continue;
      }

      const [result] = await conn.query(
        `INSERT INTO products
           (category_id, name, description, price, fabric, sizes, colors, specifications, availability, stock, is_active, gender, collection, is_featured, is_new_arrival)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'In Stock', ?, 1, 'Men', ?, ?, ?)`,
        [
          item.category_id,
          item.name,
          item.description,
          item.price,
          item.fabric,
          item.sizes,
          item.colors,
          JSON.stringify({
            subcategory: item.subcategory,
            materialDetails: `Recorded base material: ${item.fabric}.`,
            fitDimensions: `Listed sizes: ${item.sizes}.`,
            isSuggested: true,
          }),
          item.stock,
          collections[item.category_id] || "Office Wear",
          // Spread the badges so the featured and new-arrival shelves fill up.
          inserted % 4 === 0 ? 1 : 0,
          inserted % 3 === 0 ? 1 : 0,
        ]
      );

      const productId = result.insertId;
      await conn.query("UPDATE products SET sku = CONCAT('TNT-', LPAD(id, 3, '0')) WHERE id = ?", [productId]);

      for (const image of images) {
        await conn.query(
          "INSERT INTO product_images (product_id, image_path, is_primary, variant_color, view) VALUES (?, ?, ?, ?, ?)",
          [
            productId,
            image.image_path,
            image.is_primary ? 1 : 0,
            image.variant_color || null,
            image.view || null,
          ]
        );
      }

      existing.add(key);
      inserted += 1;
    }

    if (inserted > 0) {
      console.log(`Added ${inserted} sample catalogue products (all in stock).`);
    }
    if (repairedPhotos > 0) {
      console.log(`Added ${repairedPhotos} missing view photos to existing sample products.`);
    }
  } catch (error) {
    console.warn("Sample catalogue sync skipped:", error.message);
  }
}

// Give existing catalogue rows sensible SKU, gender, collection, stock and
// badge values. Runs only for rows that have not been assigned a SKU yet, so
// admin edits are never overwritten.
async function backfillProductMetadata(conn) {
  await conn.query(`
    UPDATE products
    SET sku = CONCAT('TNT-', LPAD(id, 3, '0'))
    WHERE sku IS NULL OR sku = ''
  `);

  await conn.query(`
    UPDATE products SET
      gender = CASE WHEN category_id = 7 THEN 'Unisex' ELSE 'Men' END,
      collection = CASE
        WHEN category_id = 2 THEN 'Wedding Collection'
        WHEN category_id IN (1, 6) THEN 'Festive Collection'
        WHEN category_id = 5 THEN 'Casual Collection'
        WHEN category_id = 7 THEN 'Premium Collection'
        ELSE 'Office Wear'
      END,
      stock = CASE WHEN stock <= 0 THEN 10 + (id % 15) ELSE stock END,
      is_featured = CASE WHEN id IN (1,3,6,8,11,13,16,21,23,26,31,33) THEN 1 ELSE 0 END,
      is_new_arrival = CASE WHEN id IN (4,5,9,10,14,15,19,20,24,25,29,30,34,35) THEN 1 ELSE 0 END,
      is_best_seller = CASE WHEN id IN (1,2,6,7,11,12,17,18,21,22,26,28,31,32) THEN 1 ELSE 0 END
    WHERE sku LIKE 'TNT-%' AND gender IS NULL
  `);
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

    await ensureCommerceSchema(conn);

    conn.release();
    mysqlReady = true;
    console.log("Connected to MySQL (tantu_tailoring)");
  } catch (error) {
    mysqlReady = false;
    console.warn("MySQL unavailable; running in memory fallback mode:", error.message);
  }
}

// Kept as a promise so auth routes can wait for the first connection attempt.
// Without this, a customer who registers during start-up got a memory session
// and every later cart call failed with 401 once MySQL connected.
let mysqlInitPromise = ensureMysqlReady();

async function waitForDatabase() {
  if (mysqlInitPromise) {
    try {
      await mysqlInitPromise;
    } catch {
      // The helper already falls back to memory mode on failure.
    }
  }
  return mysqlReady;
}

function createRandomToken() {
  return crypto.randomBytes(32).toString("base64url");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function createUserSession(userId) {
  const token = createRandomToken();
  const tokenHash = hashToken(token);
  // Always remember the session in memory too. This keeps the session valid
  // if MySQL disconnects or reconnects during the session's life.
  memorySessions.set(tokenHash, {
    userId: Number(userId),
    expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
  });
  if (mysqlReady) {
    await mysqlPool.query(
      "INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))",
      [Number(userId), tokenHash]
    );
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
    if (user && user.role === "admin") return user;
    if (user) {
      res.status(403).json({ message: "Administrator access required." });
      return null;
    }
    res.status(401).json({ message: "Administrator login required." });
    return null;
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

// Resolve the logged-in customer (any role) from the Bearer token.
async function requireUser(req, res) {
  const auth = req.headers.authorization || "";
  const match = /^Bearer\s+([A-Za-z0-9_-]+)$/.exec(auth);
  if (!match) {
    res.status(401).json({ message: "Please log in to continue." });
    return null;
  }
  const tokenHash = hashToken(match[1]);

  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query(
        `SELECT u.id, u.name, u.email, u.phone, u.role
         FROM user_sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > NOW()
         LIMIT 1`,
        [tokenHash]
      );
      if (rows.length) return rows[0];
      // A real database session that is missing or expired is never replaced
      // by the memory store, so accounts cannot be mixed.
      res.status(401).json({ message: "Your session has expired. Please log in again." });
      return null;
    } catch (error) {
      res.status(500).json({ message: "Could not verify your session.", error: error.message });
      return null;
    }
  }

  // Database is not connected: use the session created in memory mode.
  const sess = memorySessions.get(tokenHash);
  if (sess && sess.expiresAt >= Date.now()) {
    const user = memoryUsers.find((u) => u.id === sess.userId);
    if (user) return user;
  }

  res.status(401).json({ message: "Your session has expired. Please log in again." });
  return null;
}

// Parse multipart/form-data without external dependencies
function parseMultipartFormData(req) {  return new Promise((resolve, reject) => {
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
        const includeOutOfStock = String(req.query.includeOutOfStock || "") === "1";
        const [rows] = await mysqlPool.query(
          `SELECT p.*, c.name AS category_name, c.slug AS category_slug
           FROM products p JOIN categories c ON p.category_id = c.id
           WHERE p.id = ?${includeOutOfStock ? "" : " AND IFNULL(p.stock, 0) > 0"}`,
          [id]
        );
        if (!rows.length) return res.status(404).json({ error: "Product not found." });
        const [imgs] = await mysqlPool.query(
          "SELECT image_path, variant_color, is_primary, view FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC",
          [id]
        );
        return res.json(normalizeProductRow(rows[0], imgs));
      }

      const where = ["p.is_active = 1"];
      const params = [];
      // Customers only see pieces that can be bought. Admin passes includeOutOfStock=1.
      if (String(req.query.includeOutOfStock || "") !== "1") {
        where.push("IFNULL(p.stock, 0) > 0");
      }
      if (categoryParam) {
        if (/^\d+$/.test(String(categoryParam))) {
          where.push("p.category_id = ?");
          params.push(Number(categoryParam));
        } else {
          where.push("c.slug = ?");
          params.push(String(categoryParam));
        }
      }
      const genderParam = String(req.query.gender || "").trim();
      if (genderParam && genderParam !== "All") {
        where.push("LOWER(p.gender) = LOWER(?)");
        params.push(genderParam);
      }
      const collectionParam = String(req.query.collection || "").trim();
      if (collectionParam && collectionParam !== "All") {
        where.push("LOWER(p.collection) = LOWER(?)");
        params.push(collectionParam);
      }
      const fabricParam = String(req.query.fabric || "").trim();
      if (fabricParam && fabricParam !== "All") {
        where.push("LOWER(p.fabric) LIKE LOWER(?)");
        params.push(`%${fabricParam}%`);
      }
      const availabilityParam = String(req.query.availability || "").trim();
      if (availabilityParam && availabilityParam !== "All" && availabilityParam !== "Out of Stock") {
        where.push("p.availability = ?");
        params.push(availabilityParam);
      }
      const colourParam = String(req.query.colour || "").trim();
      if (colourParam && colourParam !== "All") {
        where.push("LOWER(p.colors) LIKE LOWER(?)");
        params.push(`%${colourParam}%`);
      }
      const sizeParam = String(req.query.size || "").trim();
      if (sizeParam && sizeParam !== "All") {
        where.push("LOWER(p.sizes) LIKE LOWER(?)");
        params.push(`%${sizeParam}%`);
      }
      if (String(req.query.featured || "") === "1") {
        where.push("p.is_featured = 1");
      }
      if (searchParam) {
        const like = `%${searchParam}%`;
        where.push(
          "(p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ? OR p.fabric LIKE ? OR p.colors LIKE ? OR c.name LIKE ?)"
        );
        params.push(like, like, like, like, like, like);
      }

      const sortParam = String(req.query.sort || "featured").toLowerCase();
      let orderBy = "p.id ASC";
      if (sortParam === "newest") orderBy = "p.is_new_arrival DESC, p.id DESC";
      else if (sortParam === "bestselling") orderBy = "p.is_best_seller DESC, p.id ASC";
      else if (sortParam === "popular") orderBy = "p.is_featured DESC, p.is_best_seller DESC, p.id ASC";
      else if (sortParam === "alpha-asc") orderBy = "p.name ASC";
      else if (sortParam === "alpha-desc") orderBy = "p.name DESC";
      else orderBy = "p.is_featured DESC, p.id ASC";

      let sql =
        "SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON p.category_id = c.id";
      sql += " WHERE " + where.join(" AND ");
      sql += " ORDER BY " + orderBy;
      const limitParam = parseInt(req.query.limit || "50", 10);
      if (limitParam > 0) {
        sql += " LIMIT ?";
        params.push(Math.min(limitParam, 200));
      }

      const [products] = await mysqlPool.query(sql, params);
      const [allImages] = await mysqlPool.query(
        "SELECT product_id, image_path, variant_color, is_primary, view FROM product_images ORDER BY is_primary DESC, id ASC"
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
    // Convert image_entries to imageRecords format for normalizeProductRow
    const imageRecords = (found.image_entries || []).map((e) => ({
      image_path: e.image_path,
      is_primary: e.is_primary ? 1 : 0,
      variant_color: e.variant_color || null,
      view: e.view || null,
    }));
    return res.json(normalizeProductRow(found, imageRecords));
  }
  let filtered = memoryProducts;
  if (String(req.query.includeOutOfStock || "") !== "1") {
    filtered = filtered.filter((p) => Number(p.stock || 0) > 0 && p.is_active !== 0);
  }
  if (categoryParam) {
    filtered = filtered.filter((p) => String(p.category_id) === String(categoryParam));
  }
  if (searchParam) {
    const q = searchParam.toLowerCase();
    filtered = filtered.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }
  return res.json(filtered.map((p) => {
    const imageRecords = (p.image_entries || []).map((e) => ({
      image_path: e.image_path,
      is_primary: e.is_primary ? 1 : 0,
      variant_color: e.variant_color || null,
      view: e.view || null,
    }));
    return normalizeProductRow(p, imageRecords);
  }));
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

// ====================== SERVICES ======================
async function servicesHandler(req, res) {
  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query(
        "SELECT id, title, slug, description, short_description, turnaround, highlight, sort_order FROM services WHERE is_active = 1 ORDER BY sort_order, id"
      );
      return res.json(rows);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  return res.json(catalog.services || []);
}
app.get("/api/services.php", servicesHandler);
app.get("/api/services", servicesHandler);

// ====================== ABOUT CONTENT ======================
async function aboutHandler(req, res) {
  if (mysqlReady) {
    try {
      const [rows] = await mysqlPool.query(
        "SELECT type, number, title, text, sort_order FROM about_content WHERE is_active = 1 ORDER BY type, sort_order, id"
      );
      const grouped = { principle: [], process: [], mission: [], vision: [] };
      for (const row of rows) {
        if (grouped[row.type]) grouped[row.type].push(row);
      }
      return res.json(grouped);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  return res.json(catalog.about || {});
}
app.get("/api/about.php", aboutHandler);
app.get("/api/about", aboutHandler);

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
  if (!isValidIndianMobile(phone)) {
    return res
      .status(400)
      .json({ message: "Please enter a valid 10-digit Indian mobile number." });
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
// Contact form (public) - used by frontend Contact page
app.post("/api/contact", async (req, res) => {
  const name = cleanText(req.body?.name, 120);
  const email = cleanText(req.body?.email, 160).toLowerCase();
  const phone = cleanText(req.body?.phone, 30);
  const service = cleanText(req.body?.service, 120);
  const message = cleanText(req.body?.message, 2000);
  if (!name || !isValidEmail(email) || !isValidIndianMobile(phone) || !message) {
    return res.status(400).json({ message: "Please provide a valid name, email, Indian mobile number and message." });
  }
  try {
    if (mysqlReady) {
      await mysqlPool.query(
        "INSERT INTO contact_messages (name, email, phone, service, message) VALUES (?, ?, ?, ?, ?)",
        [name, email, phone, service || "General enquiry", message]
      );
    } else {
      memoryEnquiries.push({ id: memoryEnquiries.length + 1, name, email, phone, service: service || null, message, status: "new", created_at: new Date().toISOString() });
    }
    return res.status(201).json({ message: "Thank you. Your enquiry has been received." });
  } catch (error) {
    console.error("Contact error:", error);
    return res.status(500).json({ message: "Could not save your enquiry right now." });
  }
});

app.post("/api/enquiries", contactHandler);

// ====================== AUTH (LOGIN / REGISTER) ======================
async function registerHandler(req, res) {
  // Wait for the first database attempt, so a new account and its session are
  // stored in the same place the cart API will read them from.
  await waitForDatabase();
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
  await waitForDatabase();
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

// Legacy order endpoint (kept for compatibility). The amount is ALWAYS
// recalculated on the server; a total sent by the browser is ignored.
async function ordersHandler(req, res) {
  const customer = readCustomer(req.body);
  const customerError = validateCustomer(customer);
  if (customerError) {
    return res.status(400).json({ message: customerError });
  }

  const priced = await priceOrderItems(req.body?.items);
  if (priced.error) {
    return res.status(400).json({ message: priced.error });
  }

  // Attach logged-in user when available (improves My Orders / ownership).
  let authUser = null;
  try {
    const match = String(req.headers.authorization || "").match(/^Bearer\s+(.+)$/i);
    if (match) {
      const tokenHash = hashToken(match[1]);
      if (mysqlReady) {
        const [rows] = await mysqlPool.query(
          `SELECT u.id, u.email FROM user_sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > NOW() LIMIT 1`,
          [tokenHash]
        );
        authUser = rows[0] || null;
      } else {
        const sess = memorySessions.get(tokenHash);
        if (sess && sess.expiresAt >= Date.now()) authUser = memoryUsers.find((u) => u.id === sess.userId) || null;
      }
    }
  } catch (_) { /* optional */ }

  if (mysqlReady) {
    const conn = await mysqlPool.getConnection();
    try {
      await conn.beginTransaction();
      const [orderRes] = await conn.query(
        `INSERT INTO orders
           (user_id, name, email, phone, address, city, state, pincode, notes, total,
            payment_status, order_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Unpaid', 'Enquiry')`,
        [
          authUser ? authUser.id : null,
          customer.name,
          customer.email,
          customer.phone,
          customer.address,
          customer.city,
          customer.state,
          customer.pincode,
          customer.notes,
          priced.total,
        ]
      );
      const orderId = orderRes.insertId;
      for (const item of priced.validated) {
        await conn.query(
          `INSERT INTO order_items
             (order_id, product_id, product_name, size, color, quantity, price)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [orderId, item.product_id, item.product_name, item.size, item.colour, item.quantity, item.price]
        );
      }
      await conn.commit();
      return res.status(201).json({ message: "Order placed successfully.", order_id: orderId });
    } catch (error) {
      await conn.rollback();
      return res.status(500).json({ message: "Failed to place order." });
    } finally {
      conn.release();
    }
  }

  const orderId = memoryOrders.length + 1;
  memoryOrders.push({
    id: orderId,
    user_id: authUser ? authUser.id : null,
    ...customer,
    total: priced.total,
    items: priced.validated,
    payment_status: "Unpaid",
    order_status: "Enquiry",
  });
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
  const sku = String(fields.sku || "").trim().toUpperCase();
  const gender = String(fields.gender || "").trim();
  const collection = String(fields.collection || "").trim();
  const stock = parseInt(fields.stock || "0", 10);
  const isFeatured = String(fields.is_featured || "0") === "1" ? 1 : 0;
  const isNewArrival = String(fields.is_new_arrival || "0") === "1" ? 1 : 0;
  const isBestSeller = String(fields.is_best_seller || "0") === "1" ? 1 : 0;
  const isActive = String(fields.is_active ?? "1") === "0" ? 0 : 1;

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
  if (Number.isNaN(stock) || stock < 0) {
    return res.status(400).json({ message: "Enter a valid stock quantity (0 or more)." });
  }
  if (gender && !["Men", "Women", "Unisex"].includes(gender)) {
    return res.status(400).json({ message: "Choose Men, Women, or Unisex for the gender." });
  }

  const [catRows] = await mysqlPool.query("SELECT id FROM categories WHERE id = ?", [categoryId]);
  if (!catRows.length) {
    return res.status(400).json({ message: "Choose a valid product category." });
  }

  let existingImages = [];
  let existingImageColors = {};
  let existingImageViews = {};
  if (id > 0) {
    const [imgRows] = await mysqlPool.query(
      "SELECT image_path, variant_color, view FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC",
      [id]
    );
    existingImages = imgRows.map((r) => r.image_path);
    for (const r of imgRows) {
      if (r.variant_color) existingImageColors[r.image_path] = r.variant_color;
      if (r.view) existingImageViews[r.image_path] = r.view;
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

  const VALID_VIEWS = ["front", "back", "left_shoulder", "right_shoulder"];
  let requestedImageViews = existingImageViews;
  if (fields.image_views !== undefined) {
    try {
      requestedImageViews = JSON.parse(fields.image_views);
      if (!requestedImageViews || typeof requestedImageViews !== "object" || Array.isArray(requestedImageViews)) {
        throw new Error();
      }
      for (const view of Object.values(requestedImageViews)) {
        if (view && !VALID_VIEWS.includes(view)) throw new Error();
      }
    } catch {
      return res.status(400).json({ message: "The product view assignments are invalid." });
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

  const imageViewByPath = {};
  for (const imgPath of retainedImages) {
    const v = String(requestedImageViews[imgPath] || "").trim();
    if (v) imageViewByPath[imgPath] = v;
  }
  for (let i = 0; i < newImages.length; i++) {
    const v = String(requestedImageViews[`new:${i}`] || "").trim();
    if (v) imageViewByPath[newImages[i]] = v;
  }

  const conn = await mysqlPool.getConnection();
  try {
    await conn.beginTransaction();
    let productId = id;
    if (id > 0) {
      await conn.query(
        `UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, fabric = ?, sizes = ?, colors = ?, specifications = ?, availability = ?,
           sku = COALESCE(NULLIF(?, ''), sku), gender = ?, collection = ?, stock = ?,
           is_featured = ?, is_new_arrival = ?, is_best_seller = ?, is_active = ?
         WHERE id = ?`,
        [categoryId, name, description, Number(price), fabric, sizes, colors, JSON.stringify(normalizedSpecs), availability,
          sku, gender || null, collection || null, stock, isFeatured, isNewArrival, isBestSeller, isActive, id]
      );
      await conn.query("DELETE FROM product_images WHERE product_id = ?", [id]);
    } else {
      const [ins] = await conn.query(
        `INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, specifications, availability,
           sku, gender, collection, stock, is_featured, is_new_arrival, is_best_seller, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [categoryId, name, description, Number(price), fabric, sizes, colors, JSON.stringify(normalizedSpecs), availability,
          sku || null, gender || null, collection || null, stock, isFeatured, isNewArrival, isBestSeller, isActive]
      );
      productId = Number(ins.insertId);
      await conn.query("UPDATE products SET sku = ? WHERE id = ? AND (sku IS NULL OR sku = '')", [
        `TNT-${String(productId).padStart(3, "0")}`,
        productId,
      ]);
    }

    for (const imgPath of images) {
      await conn.query(
        "INSERT INTO product_images (product_id, image_path, is_primary, variant_color, view) VALUES (?, ?, ?, ?, ?)",
        [productId, imgPath, imgPath === primaryImage ? 1 : 0, imageColorByPath[imgPath] || null, imageViewByPath[imgPath] || null]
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

// Razorpay client with demo mode fallback
const Razorpay = require("razorpay");
const isDemoMode = process.env.RAZORPAY_KEY_SECRET === "your_test_secret_here" || !process.env.RAZORPAY_KEY_SECRET;
const razorpay = isDemoMode
  ? null
  : new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag",
      key_secret: process.env.RAZORPAY_KEY_SECRET || "your_test_secret_here",
    });

// ---------------------------------------------------------------------------
// ONE checkout + payment flow.
// The browser never decides the amount: the server prices every item from MySQL
// (falling back to the in-memory catalogue only when MySQL is unavailable).
// ---------------------------------------------------------------------------

function cleanText(value, max = 255) {
  return String(value || "").trim().slice(0, max);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidIndianMobile(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(local);
}

function isValidPincode(value) {
  return /^[1-9]\d{5}$/.test(String(value || "").trim());
}

function readCustomer(body) {
  // The checkout page sends the delivery details directly, but accepting a
  // nested `customer` object keeps older clients working too.
  const source =
    body && typeof body.customer === "object" && body.customer !== null
      ? { ...body, ...body.customer }
      : body;
  return {
    name: cleanText(source?.name, 100),
    email: cleanText(source?.email, 255).toLowerCase(),
    phone: cleanText(source?.phone ?? source?.mobile, 30),
    address: cleanText(source?.address, 500),
    city: cleanText(source?.city, 120),
    state: cleanText(source?.state, 120),
    pincode: cleanText(source?.pincode ?? source?.pin, 12),
    notes: cleanText(source?.notes, 1000),
  };
}

function validateCustomer(customer) {
  if (customer.name.length < 2) return "Please enter the customer's full name.";
  if (!isValidIndianMobile(customer.phone)) return "Please enter a valid 10-digit Indian mobile number.";
  if (!isValidEmail(customer.email)) return "Please enter a valid email address.";
  if (customer.address.length < 10) return "Please enter the full delivery address.";
  if (!customer.city) return "Please enter the city.";
  if (!customer.state) return "Please enter the state.";
  if (!isValidPincode(customer.pincode)) return "Please enter a valid 6-digit PIN code.";
  return "";
}

// Validate cart lines and compute the payable total from trusted product rows.
async function priceOrderItems(rawItems) {
  const items = Array.isArray(rawItems) ? rawItems : [];
  if (!items.length) return { error: "Your cart is empty." };

  const validated = [];
  let total = 0;

  for (const raw of items) {
    const productId = Number(raw?.product_id ?? raw?.id);
    const quantity = Math.min(20, Math.max(1, parseInt(raw?.quantity ?? raw?.qty ?? 1, 10) || 1));
    if (!Number.isInteger(productId) || productId <= 0) {
      return { error: "One of the selected products is invalid." };
    }
    const size = cleanText(raw?.size, 40);
    const colour = cleanText(raw?.colour ?? raw?.color, 60);
    if (!size || !colour) return { error: "Every item needs a size and a colour." };

    let product = null;
    if (mysqlReady) {
      const [rows] = await mysqlPool.query(
        "SELECT id, name, price, sizes, colors, stock, availability FROM products WHERE id = ? LIMIT 1",
        [productId]
      );
      product = rows[0] || null;
    } else {
      product = memoryProducts.find((p) => String(p.id) === String(productId)) || null;
    }
    if (!product) return { error: `Product #${productId} could not be found.` };
    if (!isProductInStock(product)) {
      return { error: `${product.name} is currently out of stock.` };
    }

    // Confirm the size and colour actually belong to this garment.
    const allowedSizes = String(product.sizes || "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    const allowedColours = String(product.colors || "")
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    if (allowedSizes.length && !allowedSizes.includes(size.toLowerCase())) {
      return { error: `Size ${size} is not available for ${product.name}.` };
    }
    if (allowedColours.length && !allowedColours.includes(colour.toLowerCase())) {
      return { error: `Colour ${colour} is not available for ${product.name}.` };
    }

    const unitPrice = Number(product.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return { error: `A price is not configured for ${product.name}.` };
    }

    total += unitPrice * quantity;
    validated.push({
      product_id: productId,
      product_name: product.name,
      size,
      colour,
      quantity,
      price: unitPrice,
    });
  }

  return { validated, total: Math.round(total * 100) / 100 };
}

// Step 1: save the customer's details, create a pending order and a Razorpay order.
async function createPaymentQuoteHandler(req, res) {
  try {
    const customer = readCustomer(req.body);
    const customerError = validateCustomer(customer);
    if (customerError) {
      return res.status(400).json({ success: false, message: customerError });
    }

    const priced = await priceOrderItems(req.body?.items);
    if (priced.error) {
      return res.status(400).json({ success: false, message: priced.error });
    }
    const { validated, total } = priced;
    const currency = "INR";
    const receipt = `tantu_${Date.now()}`;

    let order;
    if (isDemoMode) {
      order = {
        id: `order_demo_${crypto.randomBytes(8).toString("hex")}`,
        amount: Math.round(total * 100),
        currency,
        status: "created",
        receipt,
      };
    } else {
      order = await razorpay.orders.create({
        amount: Math.round(total * 100),
        currency,
        receipt,
        notes: {
          customer: customer.name,
          phone: customer.phone,
          email: customer.email,
          items: validated
            .map((i) => `${i.product_name} ${i.size}/${i.colour} x${i.quantity}`)
            .join(", ")
            .slice(0, 900),
        },
      });
    }

    let orderId = null;
    if (mysqlReady) {
      const conn = await mysqlPool.getConnection();
      try {
        await conn.beginTransaction();
        const deliveryMethod = cleanText(req.body?.delivery_method, 60) || "Standard Atelier Delivery";
        let orderUserId = null;
        const authMatch = /^Bearer\s+([A-Za-z0-9_-]+)$/.exec(req.headers.authorization || "");
        if (authMatch) {
          const [sessionRows] = await conn.query(
            "SELECT user_id FROM user_sessions WHERE token_hash = ? AND expires_at > NOW() LIMIT 1",
            [hashToken(authMatch[1])]
          );
          if (sessionRows.length) orderUserId = sessionRows[0].user_id;
        }
        const [result] = await conn.query(
          `INSERT INTO orders
             (name, email, phone, address, city, state, pincode, notes, total,
              payment_status, order_status, razorpay_order_id, user_id, delivery_method)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', 'Awaiting payment', ?, ?, ?)`,
          [
            customer.name,
            customer.email,
            customer.phone,
            customer.address,
            customer.city,
            customer.state,
            customer.pincode,
            customer.notes,
            total,
            order.id,
            orderUserId,
            deliveryMethod,
          ]
        );
        orderId = result.insertId;
        for (const item of validated) {
          await conn.query(
            `INSERT INTO order_items
               (order_id, product_id, product_name, size, color, quantity, price)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [orderId, item.product_id, item.product_name, item.size, item.colour, item.quantity, item.price]
          );
        }
        await conn.query(
          "INSERT INTO order_events (order_id, status, note) VALUES (?, 'Awaiting payment', 'Order created, payment pending')",
          [orderId]
        );
        await conn.commit();
      } catch (error) {
        await conn.rollback();
        throw error;
      } finally {
        conn.release();
      }
    } else {
      orderId = memoryOrders.length + 1;
      memoryOrders.push({
        id: orderId,
        ...customer,
        total,
        items: validated,
        razorpay_order_id: order.id,
        payment_status: "Pending",
        order_status: "Awaiting payment",
      });
    }

    return res.status(201).json({
      success: true,
      demo: isDemoMode,
      key_id: isDemoMode ? "" : process.env.RAZORPAY_KEY_ID || "",
      order_id: orderId,
      item_count: validated.reduce((sum, item) => sum + item.quantity, 0),
      currency,
      order,
    });
  } catch (error) {
    console.error("Create payment order error:", error);
    return res.status(500).json({ success: false, message: "Could not start the payment. Please try again." });
  }
}

// Step 2: verify the Razorpay signature, then confirm the saved order.
async function verifyPaymentHandler(req, res) {
  try {
    const razorpayOrderId = cleanText(
      req.body?.razorpay_order_id ?? req.body?.orderId ?? req.body?.razorpayOrderId,
      120
    );
    const razorpayPaymentId = cleanText(
      req.body?.razorpay_payment_id ?? req.body?.paymentId,
      120
    );
    const signature = cleanText(
      req.body?.razorpay_signature ?? req.body?.signature,
      255
    );

    if (!razorpayOrderId || !razorpayPaymentId || !signature) {
      return res.status(400).json({ success: false, message: "Payment verification data is incomplete." });
    }

    if (isDemoMode) {
      // Test mode only ever accepts the test orders this server created itself.
      if (!razorpayOrderId.startsWith("order_demo_")) {
        return res.status(400).json({ success: false, message: "Test mode can only verify test orders." });
      }
    } else {
      const expected = crypto
        .createHmac("sha256", razorpay.key_secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");
      const expectedBuffer = Buffer.from(expected, "utf8");
      const receivedBuffer = Buffer.from(signature, "utf8");
      if (
        expectedBuffer.length !== receivedBuffer.length ||
        !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
      ) {
        return res.status(400).json({ success: false, message: "Payment signature verification failed." });
      }
    }

    const paymentStatus = isDemoMode ? "Paid (Test)" : "Paid";
    const orderStatus = "Confirmed";

    if (mysqlReady) {
      const [rows] = await mysqlPool.query(
        "SELECT * FROM orders WHERE razorpay_order_id = ? LIMIT 1",
        [razorpayOrderId]
      );
      if (!rows.length) {
        return res.status(404).json({ success: false, message: "No order matches this payment." });
      }
      const order = rows[0];

      await mysqlPool.query(
        "UPDATE orders SET payment_status = ?, order_status = ?, razorpay_payment_id = ? WHERE id = ?",
        [paymentStatus, orderStatus, razorpayPaymentId, order.id]
      );
      await mysqlPool.query(
        "INSERT INTO order_events (order_id, status, note) VALUES (?, ?, ?)",
        [order.id, orderStatus, `Payment ${paymentStatus === "Paid" ? "verified" : paymentStatus.toLowerCase()}`]
      );

      // The paid order is now recorded, so empty only this customer's cart.
      if (order.user_id) {
        await mysqlPool.query("DELETE FROM cart_items WHERE user_id = ?", [order.user_id]);
      }

      const [existingPayment] = await mysqlPool.query(
        "SELECT id FROM payments WHERE razorpay_payment_id = ? LIMIT 1",
        [razorpayPaymentId]
      );
      if (!existingPayment.length) {
        await mysqlPool.query(
          `INSERT INTO payments
             (order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature,
              amount, currency, payment_status, mode)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            order.id,
            razorpayOrderId,
            razorpayPaymentId,
            signature,
            order.total,
            "INR",
            paymentStatus,
            isDemoMode ? "test" : "live",
          ]
        );
      }

      const [itemRows] = await mysqlPool.query(
        `SELECT product_id, product_name, size, color AS colour, quantity, price
         FROM order_items WHERE order_id = ?`,
        [order.id]
      );

      return res.json({
        success: true,
        demo: isDemoMode,
        message: "Payment verified and order confirmed.",
        order: {
          ...order,
          payment_status: paymentStatus,
          order_status: orderStatus,
          razorpay_payment_id: razorpayPaymentId,
        },
        items: itemRows,
      });
    }

    const memoryOrder = memoryOrders.find((o) => o.razorpay_order_id === razorpayOrderId);
    if (!memoryOrder) {
      return res.status(404).json({ success: false, message: "No order matches this payment." });
    }
    memoryOrder.payment_status = paymentStatus;
    memoryOrder.order_status = orderStatus;
    memoryOrder.razorpay_payment_id = razorpayPaymentId;
    if (memoryOrder.user_id) {
      for (let index = memoryCartItems.length - 1; index >= 0; index -= 1) {
        if (memoryCartItems[index].user_id === Number(memoryOrder.user_id)) {
          memoryCartItems.splice(index, 1);
        }
      }
    }
    return res.json({
      success: true,
      demo: isDemoMode,
      message: "Payment verified and order confirmed.",
      order: memoryOrder,
      items: memoryOrder.items || [],
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return res.status(500).json({ success: false, message: "Payment verification failed. Please try again." });
  }
}

// Razorpay webhook: keep the stored order status in sync with Razorpay.
app.post("/api/payment/webhook", async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    const digest = crypto
      .createHmac("sha256", secret)
      .update(JSON.stringify(req.body))
      .digest("hex");

    if (!secret || digest !== req.headers["x-razorpay-signature"]) {
      return res.status(400).json({ message: "Invalid webhook signature." });
    }

    const event = req.body?.event;
    const payment = req.body?.payload?.payment?.entity || {};
    const razorpayOrderId = payment.order_id;

    if ((event === "payment.captured" || event === "payment.failed") && razorpayOrderId) {
      const paymentStatus = event === "payment.captured" ? "Paid" : "Failed";
      const orderStatus = event === "payment.captured" ? "Confirmed" : "Cancelled";
      if (mysqlReady) {
        await mysqlPool.query(
          "UPDATE orders SET payment_status = ?, order_status = ? WHERE razorpay_order_id = ?",
          [paymentStatus, orderStatus, razorpayOrderId]
        );
        await mysqlPool.query(
          "UPDATE payments SET payment_status = ? WHERE razorpay_order_id = ?",
          [paymentStatus, razorpayOrderId]
        );
      }
    }

    return res.json({ status: "ok" });
  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(500).json({ message: "Webhook processing failed." });
  }
});

// Public lookup of one payment (admin-style diagnostics).
app.get("/api/payments/:paymentId", async (req, res) => {
  try {
    if (isDemoMode) {
      return res.json({ success: true, demo: true, payment: { id: req.params.paymentId, status: "created", currency: "INR" } });
    }
    const payment = await razorpay.payments.fetch(req.params.paymentId);
    return res.json({ success: true, payment });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch payment." });
  }
});

// ====================== ORDERS (read-only, admin) ======================

app.get("/api/orders/my", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  try {
    if (!mysqlReady) {
      const orders = memoryOrders
        .filter((o) => Number(o.user_id) === Number(user.id) || String(o.email || "").toLowerCase() === String(user.email || "").toLowerCase())
        .sort((a, b) => Number(b.id) - Number(a.id))
        .map((o) => ({
          ...o,
          items: (memoryOrderItems || []).filter((it) => Number(it.order_id) === Number(o.id)),
        }));
      return res.json({ orders });
    }
    const [orders] = await mysqlPool.query(
      "SELECT * FROM orders WHERE email = ? OR (user_id IS NOT NULL AND user_id = ?) ORDER BY id DESC LIMIT 100",
      [user.email, user.id]
    );
    const full = [];
    for (const o of orders) {
      const [items] = await mysqlPool.query(
        "SELECT product_id, product_name, size, color AS colour, quantity, price FROM order_items WHERE order_id = ?",
        [o.id]
      );
      full.push({ ...o, items });
    }
    return res.json({ orders: full });
  } catch (error) {
    console.error("My orders error:", error);
    return res.status(500).json({ message: "Failed to load your orders." });
  }
});

app.get("/api/orders", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  try {
    if (!mysqlReady) {
      return res.json({ orders: [...memoryOrders].reverse() });
    }
    const [rows] = await mysqlPool.query(
      "SELECT * FROM orders ORDER BY id DESC LIMIT 100"
    );
    return res.json({ orders: rows });
  } catch (error) {
    console.error("Get orders error:", error);
    return res.status(500).json({ message: "Failed to load orders." });
  }
});

app.get("/api/orders/:id", async (req, res) => {
  if (req.params.id === "my") return res.status(400).json({ message: "Invalid order ID." });
  const user = await requireUser(req, res);
  if (!user) return;
  const isAdmin = String(user.role || "").toLowerCase() === "admin";
  try {
    const orderId = parseInt(req.params.id, 10);
    if (!orderId) return res.status(400).json({ message: "Invalid order ID." });

    if (mysqlReady) {
      const [orderRows] = await mysqlPool.query("SELECT * FROM orders WHERE id = ?", [orderId]);
      if (!orderRows.length) return res.status(404).json({ message: "Order not found." });
      const order = orderRows[0];
      const owns = Number(order.user_id) === Number(user.id) || String(order.email || "").toLowerCase() === String(user.email || "").toLowerCase();
      if (!isAdmin && !owns) return res.status(403).json({ message: "Access denied." });
      const [itemRows] = await mysqlPool.query(
        `SELECT product_id, product_name, size, color AS colour, quantity, price
         FROM order_items WHERE order_id = ?`,
        [orderId]
      );
      const [paymentRows] = await mysqlPool.query(
        "SELECT razorpay_order_id, razorpay_payment_id, amount, currency, payment_status, mode, created_at FROM payments WHERE order_id = ?",
        [orderId]
      );
      return res.json({ order, items: itemRows, payments: paymentRows });
    }

    const order = memoryOrders.find((o) => Number(o.id) === orderId);
    if (!order) return res.status(404).json({ message: "Order not found." });
    const owns = Number(order.user_id) === Number(user.id) || String(order.email || "").toLowerCase() === String(user.email || "").toLowerCase();
    if (!isAdmin && !owns) return res.status(403).json({ message: "Access denied." });
    return res.json({ order, items: order.items || [] });
  } catch (error) {
    console.error("Get order error:", error);
    return res.status(500).json({ message: "Failed to load order." });
  }
});

// Route aliases: both spellings reach the same handlers (no competing flow).
app.post("/api/payment/create-order", createPaymentQuoteHandler);
app.post("/api/payments/create-order", createPaymentQuoteHandler);
app.post("/api/payment/verify", verifyPaymentHandler);
app.post("/api/payments/verify", verifyPaymentHandler);

// Customer order lookup. The email on the order acts as a reference so an
// order can be checked without an admin account, and no other order leaks.
app.get("/api/order/:id", async (req, res) => {
  try {
    const orderId = parseInt(req.params.id, 10);
    const email = cleanText(req.query.email, 255).toLowerCase();
    if (!orderId) return res.status(400).json({ message: "Invalid order ID." });
    if (!email) {
      return res.status(400).json({ message: "The order email is required." });
    }

    if (mysqlReady) {
      const [rows] = await mysqlPool.query(
        "SELECT * FROM orders WHERE id = ? LIMIT 1",
        [orderId]
      );
      if (!rows.length || String(rows[0].email).toLowerCase() !== email) {
        return res.status(404).json({ message: "Order not found." });
      }
      const order = rows[0];
      const [items] = await mysqlPool.query(
        `SELECT oi.product_id, oi.product_name, oi.size, oi.color AS colour,
                oi.quantity, oi.price, p.front_image
         FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?`,
        [orderId]
      );
      return res.json({
        order: {
          id: order.id,
          name: order.name,
          email: order.email,
          phone: order.phone,
          address: order.address,
          city: order.city,
          state: order.state,
          pincode: order.pincode,
          notes: order.notes,
          total: order.total,
          payment_status: order.payment_status,
          order_status: order.order_status,
          created_at: order.created_at,
        },
        items,
      });
    }

    const order = memoryOrders.find(
      (entry) => entry.id === orderId && String(entry.email).toLowerCase() === email
    );
    if (!order) return res.status(404).json({ message: "Order not found." });
    return res.json({ order, items: order.items || [] });
  } catch (error) {
    console.error("Get customer order error:", error);
    return res.status(500).json({ message: "Failed to load the order." });
  }
});

// ====================== CART API (one cart per signed-in user) ======================
// Every query below is filtered by the user id taken from the verified Bearer
// token. A user id sent by the browser is ignored. Guests keep a local cart in
// React; only signed-in carts are stored in MySQL (memory fallback for dev).
// `/api/cart.php` remains the older session-id API for external clients.

function splitCartList(value) {
  return String(value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

// A piece can be bought only when it is active and has stock left.
function isProductInStock(product) {
  if (!product) return false;
  if (String(product.availability || "").toLowerCase() === "out of stock") return false;
  return Number(product.stock ?? 0) > 0;
}

async function loadCartProduct(productId) {
  if (mysqlReady) {
    const [rows] = await mysqlPool.query(
      `SELECT p.id, p.name, p.sku, p.price, p.sizes, p.colors, p.front_image, p.is_active,
              p.stock, p.availability,
              c.name AS category_name,
              (SELECT pi.image_path FROM product_images pi
                WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.id ASC LIMIT 1)
                AS product_image
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ? LIMIT 1`,
      [productId]
    );
    return rows[0] || null;
  }
  const found = memoryProducts.find((p) => Number(p.id) === Number(productId));
  if (!found) return null;
  return {
    id: found.id,
    name: found.name,
    sku: found.sku,
    price: Number(found.price || 0),
    sizes: found.sizes,
    colors: found.colors,
    front_image: found.front_image || null,
    product_image: found.image_entries?.[0]?.image_path || null,
    category_name: found.category_name || found.category || "",
    is_active: 1,
    stock: Number(found.stock || 0),
    availability: found.availability || "In Stock",
  };
}

// Checks the product, size, colour and quantity before anything is written.
function readCartVariant(product, body) {
  const size = cleanText(body?.selected_size ?? body?.size, 40);
  const colour = cleanText(
    body?.selected_color ?? body?.selected_colour ?? body?.colour ?? body?.color,
    60
  );
  const quantity = Number(body?.quantity ?? 1);

  if (!Number.isInteger(quantity) || quantity < 1) {
    return { error: "Choose a quantity between 1 and 20." };
  }
  if (quantity > 20) {
    return { error: "You can add up to 20 of one garment." };
  }

  const sizes = splitCartList(product.sizes);
  if (sizes.length) {
    if (!size) return { error: "Please choose a size." };
    if (!sizes.some((entry) => entry.toLowerCase() === size.toLowerCase())) {
      return {
        error: `That size ("${size}") is not available for this product. Available: ${sizes.join(", ")}.`,
      };
    }
  }

  const colours = splitCartList(product.colors);
  if (colours.length) {
    if (!colour) return { error: "Please choose a colour." };
    if (!colours.some((entry) => entry.toLowerCase() === colour.toLowerCase())) {
      return {
        error: `That colour ("${colour}") is not available for this product. Available: ${colours.join(", ")}.`,
      };
    }
  }

  return { size, colour, quantity };
}

function mapCartRow(row) {
  const qty = Number(row.quantity) || 1;
  const price = Number(row.price || row.product_price || 0);
  return {
    // `id` is always the PRODUCT id, so links and checkout use the real
    // garment. The cart row id is separate and is used for update/delete.
    cart_item_id: Number(row.id),
    id: Number(row.product_id),
    product_id: Number(row.product_id),
    productId: Number(row.product_id),
    name: row.product_name || "TANTU garment",
    price,
    image: row.front_image || row.product_image || "",
    sku: row.sku || `TNT-${String(row.product_id).padStart(3, "0")}`,
    category: row.category_name || "",
    size: row.selected_size || "",
    colour: row.selected_color || "",
    color: row.selected_color || "",
    quantity: qty,
    qty,
    line_total: price * qty,
  };
}

async function loadUserCart(userId) {
  if (mysqlReady) {
    const [rows] = await mysqlPool.query(
      `SELECT ci.id, ci.product_id, ci.quantity, ci.selected_size, ci.selected_color,
              p.name AS product_name, p.sku, p.front_image, p.price,
              c.name AS category_name,
              (SELECT pi.image_path FROM product_images pi
                WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.id ASC LIMIT 1)
                AS product_image
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE ci.user_id = ?
       ORDER BY ci.created_at ASC, ci.id ASC`,
      [userId]
    );
    return rows.map(mapCartRow);
  }

  const cart = [];
  for (const row of memoryCartItems.filter((entry) => entry.user_id === Number(userId))) {
    const product = await loadCartProduct(row.product_id);
    if (!product) continue;
    cart.push(
      mapCartRow({
        id: row.id,
        product_id: row.product_id,
        quantity: row.quantity,
        selected_size: row.selected_size,
        selected_color: row.selected_color,
        product_name: product.name,
        sku: product.sku,
        price: product.price,
        front_image: product.front_image,
        product_image: product.product_image,
        category_name: product.category_name,
      })
    );
  }
  return cart;
}

async function cartPayload(userId) {
  const items = await loadUserCart(userId);
  const count = items.reduce((sum, item) => sum + Number(item.quantity || item.qty || 0), 0);
  const subtotal = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || item.qty || 1)), 0);
  return { items, cart: items, count, subtotal };
}

// One shared write path for add and merge, so both obey the same rules.
async function upsertCartItem(userId, productId, variant) {
  if (mysqlReady) {
    await mysqlPool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity, selected_size, selected_color)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         quantity = LEAST(20, quantity + VALUES(quantity)),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, productId, variant.quantity, variant.size, variant.colour]
    );
    return;
  }

  const existing = memoryCartItems.find(
    (entry) =>
      entry.user_id === Number(userId) &&
      entry.product_id === productId &&
      entry.selected_size === variant.size &&
      entry.selected_color === variant.colour
  );
  if (existing) {
    existing.quantity = Math.min(20, existing.quantity + variant.quantity);
    return;
  }
  memoryCartItems.push({
    id: ++memoryCartItemId,
    user_id: Number(userId),
    product_id: productId,
    quantity: variant.quantity,
    selected_size: variant.size,
    selected_color: variant.colour,
  });
}

app.get("/api/cart", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  try {
    return res.json(await cartPayload(user.id));
  } catch (error) {
    console.error("Get cart error:", error);
    return res.status(500).json({ message: "Failed to load cart." });
  }
});

app.post("/api/cart", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const productId = parseInt(req.body?.product_id, 10);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ message: "Choose a valid product." });
  }

  try {
    const product = await loadCartProduct(productId);
    if (!product || Number(product.is_active) === 0) {
      return res.status(404).json({ message: "Product not found." });
    }
    if (!isProductInStock(product)) {
      return res.status(400).json({ message: "This garment is currently out of stock.", field: "stock" });
    }
    const variant = readCartVariant(product, req.body);
    if (variant.error) {
      console.warn("Cart add rejected:", {
        userId: user.id,
        productId,
        size: req.body?.selected_size,
        colour: req.body?.selected_color,
        reason: variant.error,
      });
      return res.status(400).json({ message: variant.error, field: "variant" });
    }

    await upsertCartItem(user.id, productId, variant);
    return res.status(201).json({ message: "Added to cart.", ...(await cartPayload(user.id)) });
  } catch (error) {
    console.error("Add to cart error:", error);
    return res.status(500).json({ message: "Failed to add to cart." });
  }
});

// Move the guest cart into the account in one request. Rows whose size or
// colour is no longer valid are skipped and reported, instead of failing the
// whole request with a 400 for each old row.
app.post("/api/cart/merge", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const incoming = Array.isArray(req.body?.items) ? req.body.items.slice(0, 50) : [];
  const skipped = [];

  try {
    for (const item of incoming) {
      const productId = parseInt(item?.product_id, 10);
      if (!Number.isInteger(productId) || productId <= 0) {
        skipped.push({ product_id: item?.product_id ?? null, reason: "Invalid product" });
        continue;
      }
      const product = await loadCartProduct(productId);
      if (!product || Number(product.is_active) === 0) {
        skipped.push({ product_id: productId, reason: "Product not found" });
        continue;
      }
      if (!isProductInStock(product)) {
        skipped.push({ product_id: productId, reason: "Out of stock" });
        continue;
      }
      const variant = readCartVariant(product, item);
      if (variant.error) {
        skipped.push({ product_id: productId, reason: variant.error });
        continue;
      }
      await upsertCartItem(user.id, productId, variant);
    }

    return res.json({
      message: "Guest cart merged.",
      skipped,
      ...(await cartPayload(user.id)),
    });
  } catch (error) {
    console.error("Merge cart error:", error);
    return res.status(500).json({ message: "Could not merge the guest cart." });
  }
});

app.put("/api/cart/:id", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const cartId = parseInt(req.params.id, 10);
  const quantity = Number(req.body?.quantity);
  if (!Number.isInteger(cartId) || cartId <= 0) {
    return res.status(400).json({ message: "Invalid cart item." });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return res.status(400).json({ message: "Choose a quantity between 1 and 20." });
  }

  try {
    if (mysqlReady) {
      const [result] = await mysqlPool.query(
        "UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?",
        [quantity, cartId, user.id]
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Cart item not found." });
      }
    } else {
      const item = memoryCartItems.find(
        (entry) => entry.id === cartId && entry.user_id === Number(user.id)
      );
      if (!item) return res.status(404).json({ message: "Cart item not found." });
      item.quantity = quantity;
    }
    return res.json({ message: "Cart updated.", ...(await cartPayload(user.id)) });
  } catch (error) {
    console.error("Update cart error:", error);
    return res.status(500).json({ message: "Failed to update cart." });
  }
});

app.delete("/api/cart/:id", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const cartId = parseInt(req.params.id, 10);
  if (!Number.isInteger(cartId) || cartId <= 0) {
    return res.status(400).json({ message: "Invalid cart item." });
  }

  try {
    if (mysqlReady) {
      const [result] = await mysqlPool.query(
        "DELETE FROM cart_items WHERE id = ? AND user_id = ?",
        [cartId, user.id]
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Cart item not found." });
      }
    } else {
      const index = memoryCartItems.findIndex(
        (entry) => entry.id === cartId && entry.user_id === Number(user.id)
      );
      if (index < 0) return res.status(404).json({ message: "Cart item not found." });
      memoryCartItems.splice(index, 1);
    }
    return res.json({ message: "Removed from cart.", ...(await cartPayload(user.id)) });
  } catch (error) {
    console.error("Delete cart error:", error);
    return res.status(500).json({ message: "Failed to remove from cart." });
  }
});

// Empty only the signed-in user's cart. Other carts are untouched.
app.delete("/api/cart/clear", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  try {
    if (mysqlReady) {
      await mysqlPool.query("DELETE FROM cart_items WHERE user_id = ?", [user.id]);
    } else {
      for (let i = memoryCartItems.length - 1; i >= 0; i--) {
        if (memoryCartItems[i].user_id === Number(user.id)) memoryCartItems.splice(i, 1);
      }
    }
    return res.json({ message: "Cart cleared.", ...(await cartPayload(user.id)) });
  } catch (error) {
    console.error("Clear cart error:", error);
    return res.status(500).json({ message: "Failed to clear cart." });
  }
});

app.delete("/api/cart", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  try {
    if (mysqlReady) {
      await mysqlPool.query("DELETE FROM cart_items WHERE user_id = ?", [user.id]);
    } else {
      for (let index = memoryCartItems.length - 1; index >= 0; index -= 1) {
        if (memoryCartItems[index].user_id === Number(user.id)) {
          memoryCartItems.splice(index, 1);
        }
      }
    }
    return res.json({ message: "Cart cleared.", cart: [], count: 0 });
  } catch (error) {
    console.error("Clear cart error:", error);
    return res.status(500).json({ message: "Failed to clear cart." });
  }
});

// ====================== CUSTOMER ACCOUNT & AUTH EXTRAS ======================

app.get("/api/auth/me", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  return res.json({ user });
});

app.post("/api/auth/logout", async (req, res) => {
  const auth = req.headers.authorization || "";
  const match = /^Bearer\s+([A-Za-z0-9_-]+)$/.exec(auth);
  if (match) {
    const tokenHash = hashToken(match[1]);
    memorySessions.delete(tokenHash);
    if (mysqlReady) {
      await mysqlPool.query("DELETE FROM user_sessions WHERE token_hash = ?", [tokenHash]);
    }
  }
  return res.json({ message: "Logged out." });
});

// Password reset. Email delivery is not configured in this project, so in
// development the reset token is returned to the browser and shown once.
app.post("/api/auth/forgot-password", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const generic = {
    message:
      "If an account exists for that email, a password reset link has been created.",
  };
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (!mysqlReady) {
    return res.status(503).json({ message: "Password reset requires the MySQL database." });
  }
  try {
    const [rows] = await mysqlPool.query("SELECT id, name FROM users WHERE email = ? LIMIT 1", [email]);
    if (!rows.length) return res.json(generic);
    const token = createRandomToken();
    await mysqlPool.query(
      "INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))",
      [rows[0].id, hashToken(token)]
    );
    return res.json({
      ...generic,
      reset_token: token,
      reset_url: `/reset-password?token=${encodeURIComponent(token)}`,
      delivery: "not-configured",
      note: "Email delivery is not configured in this project, so the reset link is shown here and in the server console.",
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not start a password reset.", error: error.message });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  const token = String(req.body?.token || "").trim();
  const password = String(req.body?.password || "");
  if (!token) return res.status(400).json({ message: "The reset link is missing its token." });
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }
  if (!mysqlReady) {
    return res.status(503).json({ message: "Password reset requires the MySQL database." });
  }
  try {
    const tokenHash = hashToken(token);
    const [rows] = await mysqlPool.query(
      "SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > NOW() LIMIT 1",
      [tokenHash]
    );
    if (!rows.length) {
      return res.status(400).json({ message: "This reset link is invalid or has expired." });
    }
    const hashed = await bcrypt.hash(password, 10);
    await mysqlPool.query("UPDATE users SET password = ? WHERE id = ?", [hashed, rows[0].user_id]);
    await mysqlPool.query("UPDATE password_resets SET used = 1 WHERE id = ?", [rows[0].id]);
    await mysqlPool.query("DELETE FROM user_sessions WHERE user_id = ?", [rows[0].user_id]);
    return res.json({ message: "Your password has been updated. Please log in." });
  } catch (error) {
    return res.status(500).json({ message: "Could not reset the password.", error: error.message });
  }
});

// ====================== WISHLIST ======================

async function loadProductsByIds(ids) {
  if (!ids.length) return [];
  if (!mysqlReady) {
    return memoryProducts
      .filter((p) => ids.includes(Number(p.id)))
      .map((p) => {
        const records = (p.image_entries || []).map((e) => ({
          image_path: e.image_path,
          is_primary: e.is_primary ? 1 : 0,
          variant_color: e.variant_color || null,
          view: e.view || null,
        }));
        return normalizeProductRow(p, records);
      });
  }
  const placeholders = ids.map(() => "?").join(",");
  const [rows] = await mysqlPool.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p JOIN categories c ON p.category_id = c.id
     WHERE p.id IN (${placeholders})`,
    ids
  );
  if (!rows.length) return [];
  const [imgs] = await mysqlPool.query(
    `SELECT product_id, image_path, variant_color, is_primary, view
     FROM product_images WHERE product_id IN (${placeholders}) ORDER BY is_primary DESC, id ASC`,
    ids
  );
  const map = new Map();
  for (const img of imgs) {
    if (!map.has(img.product_id)) map.set(img.product_id, []);
    map.get(img.product_id).push(img);
  }
  return rows.map((row) => normalizeProductRow(row, map.get(row.id) || []));
}

app.get("/api/wishlist", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.json({ products: [] });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT product_id FROM wishlist_items WHERE user_id = ? ORDER BY created_at DESC",
      [user.id]
    );
    const products = await loadProductsByIds(rows.map((r) => r.product_id));
    return res.json({ products });
  } catch (error) {
    return res.status(500).json({ message: "Could not load your wishlist.", error: error.message });
  }
});

app.post("/api/wishlist", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Wishlist syncing requires the MySQL database." });
  const productId = parseInt(req.body?.product_id, 10);
  if (!productId) return res.status(400).json({ message: "Choose a valid product." });
  try {
    const [exists] = await mysqlPool.query("SELECT id FROM products WHERE id = ? LIMIT 1", [productId]);
    if (!exists.length) return res.status(404).json({ message: "Product not found." });
    await mysqlPool.query(
      "INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)",
      [user.id, productId]
    );
    return res.status(201).json({ message: "Saved to your wishlist." });
  } catch (error) {
    return res.status(500).json({ message: "Could not update your wishlist.", error: error.message });
  }
});

app.delete("/api/wishlist/:productId", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Wishlist syncing requires the MySQL database." });
  const productId = parseInt(req.params.productId, 10);
  if (!productId) return res.status(400).json({ message: "Invalid product." });
  await mysqlPool.query(
    "DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?",
    [user.id, productId]
  );
  return res.json({ message: "Removed from your wishlist." });
});

// ====================== REVIEWS ======================

app.get("/api/products/:id/reviews", async (req, res) => {
  const productId = parseInt(req.params.id, 10);
  if (!productId) return res.status(400).json({ message: "Invalid product." });
  if (!mysqlReady) return res.json({ reviews: [], summary: { count: 0, average: 0, distribution: {} } });
  try {
    const [rows] = await mysqlPool.query(
      `SELECT id, name, rating, title, comment, verified_purchase, created_at
       FROM reviews WHERE product_id = ? AND status = 'approved'
       ORDER BY created_at DESC LIMIT 100`,
      [productId]
    );
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    for (const review of rows) {
      distribution[review.rating] = (distribution[review.rating] || 0) + 1;
      total += review.rating;
    }
    return res.json({
      reviews: rows,
      summary: {
        count: rows.length,
        average: rows.length ? Math.round((total / rows.length) * 10) / 10 : 0,
        distribution,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not load reviews.", error: error.message });
  }
});

app.post("/api/products/:id/reviews", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Reviews require the MySQL database." });
  const productId = parseInt(req.params.id, 10);
  const rating = parseInt(req.body?.rating, 10);
  const title = cleanText(req.body?.title, 180);
  const comment = cleanText(req.body?.comment, 1500);
  if (!productId) return res.status(400).json({ message: "Invalid product." });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Choose a star rating from 1 to 5." });
  }
  if (comment.length < 10) {
    return res.status(400).json({ message: "Please write at least 10 characters in your review." });
  }
  try {
    const [product] = await mysqlPool.query("SELECT id FROM products WHERE id = ? LIMIT 1", [productId]);
    if (!product.length) return res.status(404).json({ message: "Product not found." });

    const [existing] = await mysqlPool.query(
      "SELECT id FROM reviews WHERE user_id = ? AND product_id = ? LIMIT 1",
      [user.id, productId]
    );
    if (existing.length) {
      return res.status(409).json({ message: "You have already reviewed this garment." });
    }

    const [purchases] = await mysqlPool.query(
      `SELECT o.id FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       WHERE oi.product_id = ? AND (o.user_id = ? OR o.email = ?)
         AND o.payment_status IN ('Paid', 'Paid (Test)')
       LIMIT 1`,
      [productId, user.id, user.email]
    );

    await mysqlPool.query(
      `INSERT INTO reviews (product_id, user_id, name, rating, title, comment, status, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [productId, user.id, user.name, rating, title || null, comment, purchases.length ? 1 : 0]
    );
    return res.status(201).json({
      message: "Thank you. Your review is awaiting moderation.",
      pending: true,
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not save your review.", error: error.message });
  }
});

// ====================== NEWSLETTER ======================

app.post("/api/newsletter", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  if (!mysqlReady) {
    return res.status(503).json({ message: "Newsletter signup requires the MySQL database." });
  }
  try {
    await mysqlPool.query("INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)", [email]);
    return res.status(201).json({
      message: "You are on the list. Look out for our next atelier edit.",
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not save your subscription.", error: error.message });
  }
});

// ====================== CUSTOMER DASHBOARD ======================

app.get("/api/user/dashboard", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Dashboard requires the MySQL database." });
  try {
    const [[orderStats]] = await mysqlPool.query(
      `SELECT COUNT(*) AS total_orders,
              SUM(order_status = 'Pending') AS pending_orders,
              SUM(order_status = 'Delivered') AS delivered_orders,
              SUM(order_status = 'Cancelled') AS cancelled_orders,
              COALESCE(SUM(CASE WHEN payment_status IN ('Paid','Paid (Test)') THEN total ELSE 0 END), 0) AS total_spent
       FROM orders WHERE user_id = ?`,
      [user.id]
    );
    const [[wishlistCount]] = await mysqlPool.query(
      "SELECT COUNT(*) AS cnt FROM wishlist WHERE user_id = ?",
      [user.id]
    );
    const [[cartCount]] = await mysqlPool.query(
      `SELECT COALESCE(SUM(ci.qty), 0) AS cnt
       FROM cart c JOIN cart_items ci ON ci.cart_id = c.id
       WHERE c.user_id = ?`,
      [user.id]
    );
    const [recentOrders] = await mysqlPool.query(
      `SELECT o.id, o.order_status, o.payment_status, o.total, o.created_at,
              (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC, o.id DESC LIMIT 5`,
      [user.id]
    );
    return res.json({
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
      stats: {
        total_orders: Number(orderStats.total_orders || 0),
        pending_orders: Number(orderStats.pending_orders || 0),
        delivered_orders: Number(orderStats.delivered_orders || 0),
        cancelled_orders: Number(orderStats.cancelled_orders || 0),
        total_spent: Number(orderStats.total_spent || 0),
        wishlist_count: Number(wishlistCount.cnt || 0),
        cart_count: Number(cartCount.cnt || 0),
      },
      recent_orders: recentOrders || [],
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not load dashboard.", error: error.message });
  }
});

// ====================== CUSTOMER ACCOUNT ======================

app.get("/api/account/profile", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  let addresses = [];
  if (mysqlReady) {
    const [rows] = await mysqlPool.query(
      "SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC",
      [user.id]
    );
    addresses = rows;
  }
  return res.json({ user, addresses });
});

app.put("/api/account/profile", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  const name = cleanText(req.body?.name, 120);
  const phone = cleanText(req.body?.phone, 30);
  if (name.length < 2) return res.status(400).json({ message: "Please enter your full name." });
  if (phone && !isValidIndianMobile(phone)) {
    return res.status(400).json({ message: "Please enter a valid 10-digit Indian mobile number." });
  }
  if (!mysqlReady) return res.status(503).json({ message: "Profile updates require the MySQL database." });
  await mysqlPool.query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone || null, user.id]);
  return res.json({ message: "Profile updated.", user: { ...user, name, phone } });
});

app.get("/api/account/addresses", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.json({ addresses: [] });
  const [rows] = await mysqlPool.query(
    "SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC",
    [user.id]
  );
  return res.json({ addresses: rows });
});

function readAddressBody(body) {
  const address = {
    label: cleanText(body?.label, 40) || "Home",
    full_name: cleanText(body?.full_name, 120),
    phone: cleanText(body?.phone, 30),
    line1: cleanText(body?.line1, 255),
    line2: cleanText(body?.line2, 255),
    city: cleanText(body?.city, 120),
    state: cleanText(body?.state, 120),
    pincode: cleanText(body?.pincode, 12),
    is_default: body?.is_default ? 1 : 0,
  };
  return address;
}

function validateAddress(address) {
  if (address.full_name.length < 2) return "Please enter the recipient's full name.";
  if (!isValidIndianMobile(address.phone)) return "Please enter a valid 10-digit Indian mobile number.";
  if (address.line1.length < 5) return "Please enter the house / street address.";
  if (!address.city) return "Please enter the city.";
  if (!address.state) return "Please enter the state.";
  if (!isValidPincode(address.pincode)) return "Please enter a valid 6-digit PIN code.";
  return "";
}

app.post("/api/account/addresses", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Saved addresses require the MySQL database." });
  const address = readAddressBody(req.body);
  const problem = validateAddress(address);
  if (problem) return res.status(400).json({ message: problem });
  try {
    const conn = await mysqlPool.getConnection();
    try {
      await conn.beginTransaction();
      if (address.is_default) {
        await conn.query("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [user.id]);
      }
      const [result] = await conn.query(
        `INSERT INTO addresses (user_id, label, full_name, phone, line1, line2, city, state, pincode, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [user.id, address.label, address.full_name, address.phone, address.line1,
          address.line2 || null, address.city, address.state, address.pincode, address.is_default]
      );
      await conn.commit();
      return res.status(201).json({ message: "Address saved.", id: result.insertId });
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  } catch (error) {
    return res.status(500).json({ message: "Could not save the address.", error: error.message });
  }
});

app.put("/api/account/addresses/:id", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Saved addresses require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid address." });
  const address = readAddressBody(req.body);
  const problem = validateAddress(address);
  if (problem) return res.status(400).json({ message: problem });
  try {
    const [existing] = await mysqlPool.query(
      "SELECT id FROM addresses WHERE id = ? AND user_id = ?",
      [id, user.id]
    );
    if (!existing.length) return res.status(404).json({ message: "Address not found." });
    if (address.is_default) {
      await mysqlPool.query("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [user.id]);
    }
    await mysqlPool.query(
      `UPDATE addresses SET label = ?, full_name = ?, phone = ?, line1 = ?, line2 = ?,
       city = ?, state = ?, pincode = ?, is_default = ? WHERE id = ? AND user_id = ?`,
      [address.label, address.full_name, address.phone, address.line1, address.line2 || null,
        address.city, address.state, address.pincode, address.is_default, id, user.id]
    );
    return res.json({ message: "Address updated." });
  } catch (error) {
    return res.status(500).json({ message: "Could not update the address.", error: error.message });
  }
});

app.delete("/api/account/addresses/:id", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Saved addresses require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid address." });
  await mysqlPool.query("DELETE FROM addresses WHERE id = ? AND user_id = ?", [id, user.id]);
  return res.json({ message: "Address removed." });
});

app.get("/api/account/orders", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) {
    return res.json({ orders: memoryOrders.filter((o) => o.email === user.email) });
  }
  try {
    const [orders] = await mysqlPool.query(
      `SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC, o.id DESC`,
      [user.id]
    );
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: "Could not load your orders.", error: error.message });
  }
});

app.get("/api/account/orders/:id", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Orders require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid order." });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT * FROM orders WHERE id = ? AND user_id = ? LIMIT 1",
      [id, user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Order not found." });
    const [items] = await mysqlPool.query("SELECT * FROM order_items WHERE order_id = ?", [id]);
    const [events] = await mysqlPool.query(
      "SELECT status, note, created_at FROM order_events WHERE order_id = ? ORDER BY created_at ASC, id ASC",
      [id]
    );
    return res.json({ order: rows[0], items, events });
  } catch (error) {
    return res.status(500).json({ message: "Could not load the order.", error: error.message });
  }
});

app.post("/api/account/orders/:id/cancel", async (req, res) => {
  const user = await requireUser(req, res);
  if (!user) return;
  if (!mysqlReady) return res.status(503).json({ message: "Orders require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid order." });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT id, order_status FROM orders WHERE id = ? AND user_id = ? LIMIT 1",
      [id, user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Order not found." });
    const cancellable = ["Pending", "Confirmed", "Processing"];
    if (!cancellable.includes(rows[0].order_status)) {
      return res.status(409).json({ message: "This order can no longer be cancelled online. Please contact the atelier." });
    }
    await mysqlPool.query("UPDATE orders SET order_status = 'Cancelled' WHERE id = ?", [id]);
    await mysqlPool.query(
      "INSERT INTO order_events (order_id, status, note) VALUES (?, 'Cancelled', 'Cancelled by customer')",
      [id]
    );
    return res.json({ message: "Your order has been cancelled." });
  } catch (error) {
    return res.status(500).json({ message: "Could not cancel the order.", error: error.message });
  }
});

// ====================== ADMIN: ORDERS, CUSTOMERS, CONTENT ======================

app.get("/api/admin/stats", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Dashboard statistics require the MySQL database." });
  try {
    const [[products]] = await mysqlPool.query(
      "SELECT COUNT(*) AS total, SUM(is_active = 1) AS active, SUM(stock <= 0) AS out_of_stock FROM products"
    );
    const [[orders]] = await mysqlPool.query(
      "SELECT COUNT(*) AS total, SUM(order_status = 'Pending') AS pending, SUM(payment_status IN ('Paid','Paid (Test)')) AS paid FROM orders"
    );
    const [[customers]] = await mysqlPool.query("SELECT COUNT(*) AS total FROM users WHERE role = 'customer'");
    const [[enquiries]] = await mysqlPool.query(
      "SELECT COUNT(*) AS total, SUM(is_read = 0) AS unread FROM contact_messages"
    );
    const [[reviews]] = await mysqlPool.query(
      "SELECT COUNT(*) AS total, SUM(status = 'pending') AS pending FROM reviews"
    );
    const [[revenue]] = await mysqlPool.query(
      "SELECT COALESCE(SUM(total), 0) AS paid_value FROM orders WHERE payment_status IN ('Paid','Paid (Test)')"
    );
    const [[newsletter]] = await mysqlPool.query("SELECT COUNT(*) AS total FROM newsletter_subscribers");
    return res.json({
      products,
      orders,
      customers,
      enquiries,
      reviews,
      newsletter,
      paid_value: Number(revenue.paid_value || 0),
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not load dashboard statistics.", error: error.message });
  }
});

app.get("/api/admin/orders", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ orders: [] });
  try {
    const [orders] = await mysqlPool.query(
      `SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
       FROM orders o ORDER BY o.created_at DESC, o.id DESC LIMIT 300`
    );
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: "Could not load orders.", error: error.message });
  }
});

app.get("/api/admin/orders/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Orders require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid order." });
  try {
    const [rows] = await mysqlPool.query("SELECT * FROM orders WHERE id = ? LIMIT 1", [id]);
    if (!rows.length) return res.status(404).json({ message: "Order not found." });
    const [items] = await mysqlPool.query("SELECT * FROM order_items WHERE order_id = ?", [id]);
    const [events] = await mysqlPool.query(
      "SELECT status, note, created_at FROM order_events WHERE order_id = ? ORDER BY created_at ASC, id ASC",
      [id]
    );
    return res.json({ order: rows[0], items, events });
  } catch (error) {
    return res.status(500).json({ message: "Could not load the order.", error: error.message });
  }
});

const ORDER_STATUSES = ["Pending", "Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];

app.put("/api/admin/orders/:id/status", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Orders require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  const status = String(req.body?.status || "").trim();
  const note = cleanText(req.body?.note, 255);
  if (!id) return res.status(400).json({ message: "Invalid order." });
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Choose a valid order status." });
  }
  try {
    const [rows] = await mysqlPool.query("SELECT id, order_status FROM orders WHERE id = ? LIMIT 1", [id]);
    if (!rows.length) return res.status(404).json({ message: "Order not found." });
    await mysqlPool.query("UPDATE orders SET order_status = ? WHERE id = ?", [status, id]);
    await mysqlPool.query(
      "INSERT INTO order_events (order_id, status, note) VALUES (?, ?, ?)",
      [id, status, note || `Updated by ${admin.name}`]
    );
    return res.json({ message: `Order marked ${status}.` });
  } catch (error) {
    return res.status(500).json({ message: "Could not update the order.", error: error.message });
  }
});

app.get("/api/admin/customers", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ customers: [] });
  try {
    const [customers] = await mysqlPool.query(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id OR o.email = u.email) AS order_count,
              (SELECT COALESCE(SUM(o.total), 0) FROM orders o
                 WHERE (o.user_id = u.id OR o.email = u.email)
                 AND o.payment_status IN ('Paid','Paid (Test)')) AS paid_value
       FROM users u ORDER BY u.created_at DESC, u.id DESC`
    );
    return res.json({ customers });
  } catch (error) {
    return res.status(500).json({ message: "Could not load customers.", error: error.message });
  }
});

app.get("/api/admin/enquiries", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ enquiries: memoryEnquiries });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 300"
    );
    return res.json({ enquiries: rows });
  } catch (error) {
    return res.status(500).json({ message: "Could not load enquiries.", error: error.message });
  }
});

app.put("/api/admin/enquiries/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Enquiries require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid enquiry." });
  await mysqlPool.query("UPDATE contact_messages SET is_read = ? WHERE id = ?", [req.body?.is_read ? 1 : 0, id]);
  return res.json({ message: "Enquiry updated." });
});

app.get("/api/admin/reviews", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ reviews: [] });
  try {
    const [rows] = await mysqlPool.query(
      `SELECT r.*, p.name AS product_name
       FROM reviews r LEFT JOIN products p ON p.id = r.product_id
       ORDER BY r.created_at DESC, r.id DESC LIMIT 300`
    );
    return res.json({ reviews: rows });
  } catch (error) {
    return res.status(500).json({ message: "Could not load reviews.", error: error.message });
  }
});

app.put("/api/admin/reviews/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Reviews require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  const status = String(req.body?.status || "");
  if (!id || !["approved", "rejected", "pending"].includes(status)) {
    return res.status(400).json({ message: "Choose approved, rejected, or pending." });
  }
  await mysqlPool.query("UPDATE reviews SET status = ? WHERE id = ?", [status, id]);
  return res.json({ message: `Review marked ${status}.` });
});

app.delete("/api/admin/reviews/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Reviews require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid review." });
  await mysqlPool.query("DELETE FROM reviews WHERE id = ?", [id]);
  return res.json({ message: "Review deleted." });
});

app.get("/api/admin/payments", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ payments: [] });
  try {
    const [rows] = await mysqlPool.query(
      `SELECT pay.*, o.name AS customer_name, o.email AS customer_email
       FROM payments pay LEFT JOIN orders o ON o.id = pay.order_id
       ORDER BY pay.created_at DESC, pay.id DESC LIMIT 300`
    );
    return res.json({ payments: rows });
  } catch (error) {
    return res.status(500).json({ message: "Could not load payments.", error: error.message });
  }
});

app.put("/api/admin/products/:id/inventory", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Inventory requires the MySQL database." });
  const id = parseInt(req.params.id, 10);
  const stock = parseInt(req.body?.stock, 10);
  if (!id || Number.isNaN(stock) || stock < 0) {
    return res.status(400).json({ message: "Enter a valid stock quantity." });
  }
  const availability = stock === 0 ? "Out of Stock" : (req.body?.availability || "In Stock");
  await mysqlPool.query("UPDATE products SET stock = ?, availability = ? WHERE id = ?", [stock, availability, id]);
  return res.json({ message: "Inventory updated." });
});

app.get("/api/admin/categories", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  const [rows] = await mysqlPool.query(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
     FROM categories c ORDER BY c.name`
  );
  return res.json({ categories: rows });
});

app.post("/api/admin/categories", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Categories require the MySQL database." });
  const name = cleanText(req.body?.name, 100);
  if (!name) return res.status(400).json({ message: "Enter a category name." });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  try {
    const [result] = await mysqlPool.query(
      "INSERT INTO categories (name, slug) VALUES (?, ?)",
      [name, slug]
    );
    return res.status(201).json({ message: "Category created.", id: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "A category with that name already exists." });
    }
    return res.status(500).json({ message: "Could not create the category.", error: error.message });
  }
});

app.put("/api/admin/categories/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Categories require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  const name = cleanText(req.body?.name, 100);
  if (!id || !name) return res.status(400).json({ message: "Enter a valid category name." });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  await mysqlPool.query("UPDATE categories SET name = ?, slug = ? WHERE id = ?", [name, slug, id]);
  return res.json({ message: "Category updated." });
});

app.delete("/api/admin/categories/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Categories require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid category." });
  const [[{ cnt }]] = await mysqlPool.query(
    "SELECT COUNT(*) AS cnt FROM products WHERE category_id = ?",
    [id]
  );
  if (cnt > 0) {
    return res.status(409).json({ message: "Move or delete this category's products first." });
  }
  await mysqlPool.query("DELETE FROM categories WHERE id = ?", [id]);
  return res.json({ message: "Category deleted." });
});

// ====================== ADMIN: STOREFRONT CONTENT ======================
// FAQs, testimonials, and newsletter subscribers power the public content
// pages. These endpoints let an admin keep that copy current without touching
// the database by hand.

app.get("/api/admin/faqs", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ faqs: catalog.faqs || [] });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT id, question, answer, sort_order FROM faqs ORDER BY sort_order, id"
    );
    return res.json({ faqs: rows });
  } catch (error) {
    return res.status(500).json({ message: "Could not load FAQs.", error: error.message });
  }
});

app.post("/api/admin/faqs", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "FAQs require the MySQL database." });
  const question = cleanText(req.body?.question, 255);
  const answer = cleanText(req.body?.answer, 4000);
  const sortOrder = parseInt(req.body?.sort_order || "0", 10) || 0;
  if (!question || !answer) {
    return res.status(400).json({ message: "Enter both a question and an answer." });
  }
  try {
    const [result] = await mysqlPool.query(
      "INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)",
      [question, answer, sortOrder]
    );
    return res.status(201).json({ message: "FAQ created.", id: result.insertId });
  } catch (error) {
    return res.status(500).json({ message: "Could not create the FAQ.", error: error.message });
  }
});

app.put("/api/admin/faqs/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "FAQs require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  const question = cleanText(req.body?.question, 255);
  const answer = cleanText(req.body?.answer, 4000);
  const sortOrder = parseInt(req.body?.sort_order || "0", 10) || 0;
  if (!id || !question || !answer) {
    return res.status(400).json({ message: "Enter a valid FAQ, question, and answer." });
  }
  const [result] = await mysqlPool.query(
    "UPDATE faqs SET question = ?, answer = ?, sort_order = ? WHERE id = ?",
    [question, answer, sortOrder, id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: "FAQ not found." });
  return res.json({ message: "FAQ updated." });
});

app.delete("/api/admin/faqs/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "FAQs require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid FAQ." });
  await mysqlPool.query("DELETE FROM faqs WHERE id = ?", [id]);
  return res.json({ message: "FAQ removed." });
});

app.get("/api/admin/testimonials", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ testimonials: catalog.testimonials || [] });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT id, name, occasion, quote, rating FROM testimonials ORDER BY id"
    );
    return res.json({ testimonials: rows });
  } catch (error) {
    return res.status(500).json({ message: "Could not load testimonials.", error: error.message });
  }
});

app.post("/api/admin/testimonials", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Testimonials require the MySQL database." });
  const name = cleanText(req.body?.name, 100);
  const occasion = cleanText(req.body?.occasion, 160);
  const quote = cleanText(req.body?.quote, 2000);
  const rating = Math.min(5, Math.max(1, parseInt(req.body?.rating || "5", 10) || 5));
  if (!name || !quote) {
    return res.status(400).json({ message: "Enter the patron's name and their quote." });
  }
  try {
    const [result] = await mysqlPool.query(
      "INSERT INTO testimonials (name, occasion, quote, rating) VALUES (?, ?, ?, ?)",
      [name, occasion || null, quote, rating]
    );
    return res.status(201).json({ message: "Testimonial created.", id: result.insertId });
  } catch (error) {
    return res.status(500).json({ message: "Could not create the testimonial.", error: error.message });
  }
});

app.put("/api/admin/testimonials/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Testimonials require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  const name = cleanText(req.body?.name, 100);
  const occasion = cleanText(req.body?.occasion, 160);
  const quote = cleanText(req.body?.quote, 2000);
  const rating = Math.min(5, Math.max(1, parseInt(req.body?.rating || "5", 10) || 5));
  if (!id || !name || !quote) {
    return res.status(400).json({ message: "Enter a valid testimonial, name, and quote." });
  }
  const [result] = await mysqlPool.query(
    "UPDATE testimonials SET name = ?, occasion = ?, quote = ?, rating = ? WHERE id = ?",
    [name, occasion || null, quote, rating, id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: "Testimonial not found." });
  return res.json({ message: "Testimonial updated." });
});

app.delete("/api/admin/testimonials/:id", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.status(503).json({ message: "Testimonials require the MySQL database." });
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ message: "Invalid testimonial." });
  await mysqlPool.query("DELETE FROM testimonials WHERE id = ?", [id]);
  return res.json({ message: "Testimonial removed." });
});

app.get("/api/admin/newsletter", async (req, res) => {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (!mysqlReady) return res.json({ subscribers: [] });
  try {
    const [rows] = await mysqlPool.query(
      "SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC, id DESC LIMIT 500"
    );
    return res.json({ subscribers: rows });
  } catch (error) {
    return res.status(500).json({ message: "Could not load subscribers.", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`TANTU Backend server is running on http://localhost:${PORT}`);
});
