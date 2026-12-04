import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Product.css";

// Product Module: Loads tailoring products from Node.js + MongoDB backend
function Product() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from Express API when the component loads
  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/products");
      if (!response.ok) {
        throw new Error("Could not fetch products from server.");
      }
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError(
        "Unable to load products right now. Please make sure the backend server and MongoDB are running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Build unique list of categories for simple filtering
  const categories = ["All", ...new Set(products.map((item) => item.category))];

  // Filter products based on chosen category
  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((item) => item.category === selectedCategory);

  return (
    <section id="products" className="product-section section-padding">
      <div className="container">
        <div className="text-center mb-4 fade-in-section">
          <p className="section-subtitle">Signature Collection</p>
          <h2 className="section-title">Tailored Garments &amp; Editions</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="product-intro mx-auto">
            Browse our made-to-measure creations loaded directly from our
            MongoDB catalog. Every piece is tailored to your personal fit.
          </p>
        </div>

        {/* Category Filter Buttons */}
        {!loading && !error && products.length > 0 && (
          <div className="d-flex justify-content-center flex-wrap gap-2 mb-5">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`btn category-btn ${
                  selectedCategory === category ? "active" : ""
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading products...</span>
            </div>
            <p className="mt-3 text-muted">Loading collection from MongoDB...</p>
          </div>
        )}

        {/* Error Message if Backend / MongoDB is Unavailable */}
        {!loading && error && (
          <div className="alert alert-warning text-center mx-auto product-alert">
            <p className="mb-2">{error}</p>
            <button
              type="button"
              className="btn btn-tantu-primary btn-sm"
              onClick={fetchProducts}
            >
              Retry Loading
            </button>
          </div>
        )}

        {/* Product Cards Grid */}
        {!loading && !error && (
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div
                key={product._id || product.name}
                className="col-md-6 col-lg-4 fade-in-section"
              >
                <div className="card product-card h-100">
                  <div className="product-img-box">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="card-img-top product-img"
                    />
                    <span className="product-category-badge">
                      {product.category}
                    </span>
                  </div>

                  <div className="card-body d-flex flex-column">
                    <h4 className="product-name">{product.name}</h4>
                    <p className="product-desc flex-grow-1">
                      {product.description}
                    </p>
                    <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                      <span className="product-price">
                        &#8377;{Number(product.price).toLocaleString("en-IN")}
                      </span>
                      <Link to="/contact" className="btn btn-tantu-primary btn-sm">
                        Enquire Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Product;
