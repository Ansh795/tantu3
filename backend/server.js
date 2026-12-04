const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Import Mongoose models for our two MongoDB collections
const Product = require("./models/Product");
const Enquiry = require("./models/Enquiry");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allows React (port 3000) to communicate with Express (port 5000)
app.use(express.json()); // Parses incoming JSON data from request body

// MongoDB connection URL (Local MongoDB Compass / Community Server)
const MONGO_URL = "mongodb://127.0.0.1:27017/tantu_tailoring";

// Initial sample products inserted automatically if the database is empty
const sampleProducts = [
  {
    name: "Royal Heritage Bandhgala Suit",
    description:
      "Hand-tailored heritage green Jodhpuri bandhgala crafted in fine wool blend with antique brass buttons.",
    price: 18500,
    image: "/images/product-bandhgala.svg",
    category: "Ethnic Suits",
  },
  {
    name: "Ivory Zari Silk Sherwani",
    description:
      "Bespoke wedding sherwani featuring subtle gold threadwork and tailored structured shoulders.",
    price: 26000,
    image: "/images/product-sherwani.svg",
    category: "Wedding Wear",
  },
  {
    name: "Classic Charcoal Two-Piece Suit",
    description:
      "Precision-cut formal two-piece suit stitched with breathable Italian-style suiting fabric.",
    price: 15999,
    image: "/images/product-suit.jpg",
    category: "Bespoke Suits",
  },
  {
    name: "Chambray Egyptian Cotton Shirt",
    description:
      "Made-to-measure formal shirt with crisp collar fusing, mother-of-pearl buttons, and tailored cuffs.",
    price: 3499,
    image: "/images/product-shirt.jpg",
    category: "Shirts",
  },
  {
    name: "Beige Handloom Kurta Pyjama",
    description:
      "Minimalist festive kurta set in pure handspun cotton-silk with fine pintuck detailing.",
    price: 5800,
    image: "/images/product-kurta.jpg",
    category: "Ethnic Wear",
  },
  {
    name: "Emerald Velvet Nehru Jacket",
    description:
      "Versatile mandarin-collar jacket tailored in rich heritage green with gold piping.",
    price: 6999,
    image: "/images/product-nehru.jpg",
    category: "Jackets",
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

// Start the Express server
app.listen(PORT, () => {
  console.log(`TANTU Backend server is running on http://localhost:${PORT}`);
});
