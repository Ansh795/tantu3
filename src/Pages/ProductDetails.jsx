import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import localProducts from "../data/products";
import { API_URL } from "../services/api";
import "./ProductDetails.css";

// ProductDetails: Opens when a customer clicks a product card.
// It reads the product id from the URL, fetches that product from the
// Express + MongoDB backend, and lets the customer choose size, colour
// and quantity before adding it to the cart.
function ProductDetails() {
  // useParams() gives us the :id value from the URL (/product/:id)
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The currently shown image (for the 5-photo gallery)
  const [activeImage, setActiveImage] = useState("");

  // Customer choices
  const [size, setSize] = useState("");
  const [colour, setColour] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  // Fetch the selected product's information from the backend.
  // If the backend is not running, fall back to the built-in catalogue.
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          API_URL(`products.php?id=${id}`)
        );
        if (!response.ok) {
          throw new Error("Product not found.");
        }
        const data = await response.json();
        setProduct(data);
      } catch (err) {
        // Backend unavailable -> look in the local catalogue instead
        const local = localProducts.find((item) => item.id === id);
        if (local) {
          setProduct(local);
        } else {
          setError("Could not load this product. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // When a product loads, show its first image in the gallery
  useEffect(() => {
    if (product) {
      const first =
        product.images && product.images.length > 0
          ? product.images[0]
          : product.image;
      setActiveImage(first);
    }
  }, [product]);

  // Decide which sizes to show based on the product category
  const getSizes = (category) => {
    const c = (category || "").toLowerCase();
    if (c.includes("accessor")) return ["Free Size"];
    if (c.includes("shirt") || c.includes("kurta"))
      return ["38", "40", "42", "44", "46"];
    return ["XS", "S", "M", "L", "XL", "XXL"];
  };

  // A small fixed colour palette shown as swatches
  const colours = [
    { name: "Heritage Green", hex: "#173D32" },
    { name: "Champagne Beige", hex: "#E7DBC4" },
    { name: "Charcoal", hex: "#292929" },
    { name: "Muted Gold", hex: "#BD9B68" },
  ];

  // Add to Cart: check that size and colour are selected first
  const handleAddToCart = (buyNow = false) => {
    if (!size) {
      setMessage("Please select a size first.");
      return;
    }
    if (!colour) {
      setMessage("Please select a colour first.");
      return;
    }
    setMessage("");
    addItem(product, size, colour, quantity);
    if (buyNow) {
      navigate("/cart");
    } else {
      setMessage("Added to cart successfully.");
    }
  };

  if (loading) {
    return (
      <section className="pd-section section-padding">
        <div className="container text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading product...</span>
          </div>
          <p className="mt-3 text-muted">Loading product details...</p>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="pd-section section-padding">
        <div className="container text-center py-5">
          <div className="alert alert-warning mx-auto pd-alert">
            <p className="mb-3">{error || "Product not found."}</p>
            <Link to="/products" className="btn btn-tantu-primary btn-sm">
              Back to Products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const sizes = getSizes(product.category);

  return (
    <section className="pd-section section-padding">
      <div className="container">
        {/* Back link */}
        <Link to="/products" className="pd-back">
          &larr; Back to Products
        </Link>

        <div className="row g-5 align-items-start mt-2">
          {/* Left: Product image gallery (5 professional photos) */}
          <div className="col-lg-6 fade-in-section">
            <div className="pd-image-frame">
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="pd-image"
              />
            </div>

            {/* Thumbnail gallery */}
            <div className="pd-gallery">
              {(product.images && product.images.length > 0
                ? product.images
                : [product.image]
              ).map((img, index) => (
                <button
                  key={index}
                  type="button"
                  className={`pd-thumb ${activeImage === img ? "active" : ""}`}
                  onClick={() => setActiveImage(img)}
                >
                  <img src={img} alt={`${product.name} view ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Product information and choices */}
          <div className="col-lg-6 fade-in-section">
            <span className="pd-category">{product.category}</span>
            <h2 className="pd-name">{product.name}</h2>
            <p className="pd-price">
              &#8377;{Number(product.price).toLocaleString("en-IN")}
            </p>
            <p className="pd-desc">{product.description}</p>

            {/* Size selection */}
            <div className="pd-block">
              <h6 className="pd-label">Select Size</h6>
              <div className="d-flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`pd-option ${size === s ? "selected" : ""}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Colour selection */}
            <div className="pd-block">
              <h6 className="pd-label">Select Colour</h6>
              <div className="d-flex flex-wrap gap-3">
                {colours.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    className={`pd-swatch ${
                      colour === c.name ? "selected" : ""
                    }`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setColour(c.name)}
                  ></button>
                ))}
              </div>
              {colour && <small className="pd-colour-name">{colour}</small>}
            </div>

            {/* Quantity selector */}
            <div className="pd-block">
              <h6 className="pd-label">Quantity</h6>
              <div className="pd-qty">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>
            </div>

            {/* Feedback message */}
            {message && <p className="pd-message">{message}</p>}

            {/* Action buttons */}
            <div className="d-flex flex-wrap gap-3 mt-3">
              <button
                type="button"
                className="btn btn-tantu-primary"
                onClick={() => handleAddToCart(false)}
              >
                Add to Cart
              </button>
              <button
                type="button"
                className="btn btn-tantu-gold"
                onClick={() => handleAddToCart(true)}
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;