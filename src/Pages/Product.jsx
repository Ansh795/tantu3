import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import "./Product.css";

// Product Module: Loads tailoring products from the PHP + MySQL catalogue.
// Cards are clickable and open a separate Product Details page (Amazon/Flipkart style).
function Product() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState(""); // search box text
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Never substitute local demo data: the catalogue must reflect MySQL.
  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL("products.php"));
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Could not fetch products from the database.");
      }
      if (!Array.isArray(data)) {
        throw new Error("The product service returned an invalid response.");
      }
      setProducts(data);
    } catch (err) {
      setProducts([]);
      setError(err.message || "Could not connect to the product database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Build unique list of categories for the filter buttons
  const categories = ["All", ...new Set(products.map((item) => item.category))];

  // Filter by category AND by the search text (name or category)
  const filteredProducts = products.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const text = search.trim().toLowerCase();
    const matchesSearch =
      text === "" ||
      item.name.toLowerCase().includes(text) ||
      item.category.toLowerCase().includes(text);
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="products" className="product-section section-padding">
      <div className="container">
        <div className="text-center mb-4 fade-in-section">
          <p className="section-subtitle">Signature Collection</p>
          <h2 className="section-title">Tailored Garments &amp; Editions</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="product-intro mx-auto">
            Browse our made-to-measure creations loaded directly from our
            live product database. Click any product to view its details.
          </p>
        </div>

        {/* Search + Category filters (only when products are loaded) */}
        {!loading && !error && products.length > 0 && (
          <>
            {/* Search box */}
            <div className="row justify-content-center mb-4">
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control product-search"
                  placeholder="Search products (e.g. sherwani, shirt, gold)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Category Filter Buttons */}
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
          </>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading products...</span>
            </div>
            <p className="mt-3 text-muted">Loading collection from the database...</p>
          </div>
        )}

        {/* Error message if PHP or MySQL is unavailable */}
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

        {/* No results message */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="text-center py-5 text-muted">
            <p>No products match your search.</p>
          </div>
        )}

        {/* Product Cards Grid — the whole card links to the details page */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="row g-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="col-md-6 col-lg-4 fade-in-section"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="product-card-link"
                >
                  <div className="card product-card h-100">
                    <div className="product-img-box">
                      <img
                        src={productImageUrl(product.image)}
                        alt={product.name}
                        className="card-img-top product-img"
                      />
                      <span className="product-category-badge">
                        {product.category}
                      </span>
                    </div>

                    <div className="card-body d-flex flex-column">
                      <h4 className="product-name">{product.name}</h4>
                      <span
                        className={`product-availability ${
                          product.availability === "Out of Stock" ? "unavailable" : ""
                        }`}
                      >
                        {product.availability || "In Stock"}
                      </span>
                      <p className="product-desc flex-grow-1">
                        {product.description}
                      </p>
                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <span className="product-price">
                          &#8377;{Number(product.price).toLocaleString("en-IN")}
                        </span>
                        <span className="btn btn-tantu-primary btn-sm">
                          View Details
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Product;