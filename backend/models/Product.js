const mongoose = require("mongoose");

// Schema defines the structure of each document in the "products" collection
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  images: {
    type: [String],
    default: [],
  },
  category: {
    type: String,
    required: true,
  },
});

// Creates the "products" collection in MongoDB
module.exports = mongoose.model("Product", productSchema);
