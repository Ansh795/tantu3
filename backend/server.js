const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Import Mongoose models
const Product = require("./models/Product");
const Enquiry = require("./models/Enquiry");
const User = require("./models/User");

const app = express();
const PORT = 5000;
const JWT_SECRET = process.env.JWT_SECRET || "tantu_dev_secret_change_me";

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection URL
const MONGO_URL = "mongodb://127.0.0.1:27017/tantu_tailoring";

// In-memory users (used only when MongoDB is unavailable)
const memoryUsers = [];

// MySQL connection pool (XAMPP) for storing user accounts
const mysql = require("mysql2/promise");
let mysqlPool = null;
let mysqlReady = false;
(async () => {
  try {
    mysqlPool = mysql.createPool({
      host: "localhost",
      user: "root",
      password: "",
      database: "tantu_tailoring",
      waitForConnections: true,
      connectionLimit: 5,
    });
    const conn = await mysqlPool.getConnection();
    conn.release();
    mysqlReady = true;
    console.log("Connected to MySQL (tantu_tailoring)");
  } catch (error) {
    mysqlReady = false;
    console.log("MySQL not available; auth will use memory mode. (" + error.message + ")");
  }
})();

// Initial sample products inserted automatically if the database is empty
const sampleProducts = [
  {
    name: "Royal Heritage Bandhgala Suit",
    description:
      "Hand-tailored heritage green Jodhpuri bandhgala crafted in fine wool blend with antique brass buttons.",
    price: 18500,
    image: "/images/product-bandhgala.svg",
    category: "Ethnic Suits",
    images: ["/images/ethnic-suits-1.svg", "/images/ethnic-suits-2.svg", "/images/ethnic-suits-3.svg", "/images/ethnic-suits-4.svg", "/images/ethnic-suits-5.svg"],
  },
  {
    name: "Ivory Zari Silk Sherwani",
    description:
      "Bespoke wedding sherwani featuring subtle gold threadwork and tailored structured shoulders.",
    price: 26000,
    image: "/images/product-sherwani.svg",
    category: "Wedding Wear",
    images: ["/images/wedding-wear-1.svg", "/images/wedding-wear-2.svg", "/images/wedding-wear-3.svg", "/images/wedding-wear-4.svg", "/images/wedding-wear-5.svg"],
  },
  {
    name: "Classic Charcoal Two-Piece Suit",
    description:
      "Precision-cut formal two-piece suit stitched with breathable Italian-style suiting fabric.",
    price: 15999,
    image: "/images/product-suit.jpg",
    category: "Bespoke Suits",
    images: ["/images/bespoke-suits-1.svg", "/images/bespoke-suits-2.svg", "/images/bespoke-suits-3.svg", "/images/bespoke-suits-4.svg", "/images/bespoke-suits-5.svg"],
  },
  {
    name: "Chambray Egyptian Cotton Shirt",
    description:
      "Made-to-measure formal shirt with crisp collar fusing, mother-of-pearl buttons, and tailored cuffs.",
    price: 3499,
    image: "/images/product-shirt.jpg",
    category: "Shirts",
    images: ["/images/shirts-1.svg", "/images/shirts-2.svg", "/images/shirts-3.svg", "/images/shirts-4.svg", "/images/shirts-5.svg"],
  },
  {
    name: "Beige Handloom Kurta Pyjama",
    description:
      "Minimalist festive kurta set in pure handspun cotton-silk with fine pintuck detailing.",
    price: 5800,
    image: "/images/product-kurta.jpg",
    category: "Ethnic Wear",
    images: ["/images/ethnic-wear-1.svg", "/images/ethnic-wear-2.svg", "/images/ethnic-wear-3.svg", "/images/ethnic-wear-4.svg", "/images/ethnic-wear-5.svg"],
  },
  {
    name: "Emerald Velvet Nehru Jacket",
    description:
      "Versatile mandarin-collar jacket tailored in rich heritage green with gold piping.",
    price: 6999,
    image: "/images/product-nehru.jpg",
    category: "Jackets",
    images: ["/images/jackets-1.svg", "/images/jackets-2.svg", "/images/jackets-3.svg", "/images/jackets-4.svg", "/images/jackets-5.svg"],
  },
  {
    name: "Heritage Silk Pocket Square",
    description:
      "Hand-rolled mulberry silk pocket square in champagne with a hand-stitched heritage green border.",
    price: 1200,
    image: "/images/product-pocketsquare.svg",
    category: "Accessories",
    images: ["/images/accessories-1.svg", "/images/accessories-2.svg", "/images/accessories-3.svg", "/images/accessories-4.svg", "/images/accessories-5.svg"],
  },
  {
    name: "Hand-rolled Silk Necktie",
    description:
      "Classic grenadine silk tie with a textured gold weave, cut and hand-finished for a clean knot.",
    price: 1800,
    image: "/images/product-tie.svg",
    category: "Accessories",
    images: ["/images/accessories-1.svg", "/images/accessories-2.svg", "/images/accessories-3.svg", "/images/accessories-4.svg", "/images/accessories-5.svg"],
  },
  {
    name: "Sterling Silver Cufflinks",
    description:
      "Pair of heritage-green enamel cufflinks with polished gold rims, presented in a TANTU keepsake box.",
    price: 2500,
    image: "/images/product-cufflinks.svg",
    category: "Accessories",
    images: ["/images/accessories-1.svg", "/images/accessories-2.svg", "/images/accessories-3.svg", "/images/accessories-4.svg", "/images/accessories-5.svg"],
  },
  {
    name: "Gold-Piped Embroidered Stole",
    description:
      "Lightweight festive stole in heritage green with gold piping and a fine woven centre line.",
    price: 2200,
    image: "/images/product-stole.svg",
    category: "Accessories",
    images: ["/images/accessories-1.svg", "/images/accessories-2.svg", "/images/accessories-3.svg", "/images/accessories-4.svg", "/images/accessories-5.svg"],
  },
  {
    name: "Classic Linen Blazer",
    description:
      "Unstructured summer blazer in pure linen with a soft shoulder and half-canvas construction.",
    price: 12500,
    image: "/images/product-suit.jpg",
    category: "Bespoke Suits",
    images: ["/images/bespoke-suits-1.svg", "/images/bespoke-suits-2.svg", "/images/bespoke-suits-3.svg", "/images/bespoke-suits-4.svg", "/images/bespoke-suits-5.svg"],
  },
  {
    name: "Festive Cotton Kurta",
    description:
      "Everyday festive kurta in breathable cotton with a mandarin collar and neat placket.",
    price: 2800,
    image: "/images/product-kurta.jpg",
    category: "Ethnic Wear",
    images: ["/images/ethnic-wear-1.svg", "/images/ethnic-wear-2.svg", "/images/ethnic-wear-3.svg", "/images/ethnic-wear-4.svg", "/images/ethnic-wear-5.svg"],
  },
  {
    name: "Royal Wedding Achkan",
    description:
      "Regal achkan with a structured silhouette, gold buttons and fine hand-finished edges.",
    price: 24000,
    image: "/images/product-sherwani.svg",
    category: "Wedding Wear",
    images: ["/images/wedding-wear-1.svg", "/images/wedding-wear-2.svg", "/images/wedding-wear-3.svg", "/images/wedding-wear-4.svg", "/images/wedding-wear-5.svg"],
  },
  {
    name: "Premium Oxford Shirt",
    description:
      "Classic Oxford weave shirt with a button-down collar, made to your exact measurements.",
    price: 2600,
    image: "/images/product-shirt.jpg",
    category: "Shirts",
    images: ["/images/shirts-1.svg", "/images/shirts-2.svg", "/images/shirts-3.svg", "/images/shirts-4.svg", "/images/shirts-5.svg"],
  },
];

// Fallback store: used ONLY when MongoDB is not available (for example, MongoDB
// is not installed on the machine). This keeps the website fully usable for
// demos and testing. When MongoDB IS connected, everything is stored in MongoDB.
let memoryMode = false;
const memoryEnquiries = [];

// Connect to MongoDB and seed default products if collection is empty
mongoose
  .connect(MONGO_URL)
  .then(async () => {
    console.log("Connected to MongoDB (tantu_tailoring)");

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany(sampleProducts);
      console.log("Sample tailoring products added to MongoDB");
    }
  })
  .catch((error) => {
    memoryMode = true;
    console.error("MongoDB connection error:", error.message);
    console.log(
      "Running in MEMORY MODE: products and enquiries will work without MongoDB (data is kept for this session only)."
    );
  });

// Basic health check route
app.get("/api/health", (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: "ok",
    database: dbConnected ? "connected" : "memory-mode",
  });
});

// Route 1: Fetch all products (from MongoDB, or memory fallback if DB is offline)
app.get("/api/products", async (req, res) => {
  // If MongoDB is not connected, serve the built-in catalogue so the page still works
  if (mongoose.connection.readyState !== 1) {
    const products = sampleProducts.map((item, index) => ({
      ...item,
      _id: "memory_" + (index + 1),
    }));
    return res.status(200).json(products);
  }

  try {
    const products = await Product.find();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to load products", error: error.message });
  }
});

// Route 1b: Fetch a single product by its id (used by the Product Details page)
app.get("/api/products/:id", async (req, res) => {
  const { id } = req.params;

  // Memory mode: ids look like "memory_1", "memory_2", ...
  if (id.startsWith("memory_")) {
    const index = parseInt(id.replace("memory_", ""), 10) - 1;
    const product = sampleProducts[index];
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    return res.status(200).json({ ...product, _id: id });
  }

  // MongoDB mode: look up by the real database id
  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to load product", error: error.message });
  }
});

// Route 2: Save contact / appointment enquiry (to MongoDB, or memory fallback)
app.post("/api/enquiries", async (req, res) => {
  const { name, email, phone, service, message } = req.body;

  // Simple server-side validation (runs in both modes)
  if (!name || !email || !phone || !service || !message) {
    return res.status(400).json({ message: "Please fill in all required fields." });
  }

  // If MongoDB is not connected, keep the enquiry in memory for this session
  if (mongoose.connection.readyState !== 1) {
    const enquiry = {
      _id: "memory_" + Date.now(),
      name,
      email,
      phone,
      service,
      message,
      createdAt: new Date(),
    };
    memoryEnquiries.push(enquiry);
    return res.status(201).json({
      message: "Thank you! Your enquiry has been saved successfully.",
      enquiry,
    });
  }

  try {
    const newEnquiry = new Enquiry({
      name,
      email,
      phone,
      service,
      message,
    });

    await newEnquiry.save();
    res.status(201).json({
      message: "Thank you! Your enquiry has been saved successfully.",
      enquiry: newEnquiry,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to save enquiry", error: error.message });
  }
});

// ====================== AUTH ROUTES (Login / Register) ======================
// Uses XAMPP MySQL (table: users). Falls back to memory mode if MySQL is down.

// Register a new customer account
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please fill in all fields." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }

  const lowerEmail = email.toLowerCase();

  // Memory fallback (MySQL not available)
  if (!mysqlReady) {
    const exists = memoryUsers.find((u) => u.email === lowerEmail);
    if (exists) return res.status(400).json({ message: "An account with this email already exists." });
    const hashed = await bcrypt.hash(password, 10);
    memoryUsers.push({ name, email: lowerEmail, password: hashed });
    const token = jwt.sign({ name, email: lowerEmail }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(201).json({ message: "Account created.", token, user: { name, email: lowerEmail } });
  }

  // MySQL mode
  try {
    const [rows] = await mysqlPool.query("SELECT id FROM users WHERE email = ?", [lowerEmail]);
    if (rows.length > 0) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await mysqlPool.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, lowerEmail, hashed]
    );
    const token = jwt.sign({ id: result.insertId, name, email: lowerEmail }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ message: "Account created.", token, user: { name, email: lowerEmail } });
  } catch (error) {
    res.status(500).json({ message: "Failed to register.", error: error.message });
  }
});

// Log in an existing customer
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please enter email and password." });
  }

  const lowerEmail = email.toLowerCase();

  // Memory fallback
  if (!mysqlReady) {
    const user = memoryUsers.find((u) => u.email === lowerEmail);
    if (!user) return res.status(401).json({ message: "Invalid email or password." });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid email or password." });
    const token = jwt.sign({ name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(200).json({ message: "Login successful.", token, user: { name: user.name, email: user.email } });
  }

  // MySQL mode
  try {
    const [rows] = await mysqlPool.query("SELECT id, name, email, password FROM users WHERE email = ?", [lowerEmail]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid email or password." });
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.status(200).json({ message: "Login successful.", token, user: { name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Failed to log in.", error: error.message });
  }
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`TANTU Backend server is running on http://localhost:${PORT}`);
});
