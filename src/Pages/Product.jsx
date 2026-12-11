import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import "./Product.css";

const SWATCH_MAP = {
  "Heritage Green": "#245744",
  Emerald: "#08734f",
  Charcoal: "#454545",
  Grey: "#858585",
  Black: "#242321",
  Ivory: "#f4efdf",
  Gold: "#c5a15a",
  Maroon: "#762f3d",
  Champagne: "#dfc9a1",
  Teal: "#137d7b",
  Navy: "#26395b",
  Burgundy: "#792d3c",
  "Midnight Blue": "#202d4d",
  "Light Grey": "#b7b9b8",
  White: "#ffffff",
  Blue: "#527ca9",
  "Sky Blue": "#84b8dc",
  "Light Blue": "#a5c9e6",
  "Pale Pink": "#e6b3bd",
  Beige: "#d8c6a5",
  Crimson: "#a6283b",
  Brown: "#754b35",
  Cream: "#f3ead6",
  Purple: "#73528d",
  "Ochre Check": "#b88a4d",
  Silver: "#bdc2c7",
  "Grey/White": "linear-gradient(135deg, #777 0 50%, #fff 50%)",
  "Blue/White": "linear-gradient(135deg, #4875a6 0 50%, #fff 50%)",
  "Charcoal/Orange/White": "linear-gradient(135deg, #292929 0 34%, #dc882e 34% 67%, #f5f2e9 67%)",
  Multicolor: "conic-gradient(#2c6e49, #e1b54a, #a3263e, #316ca5, #73528d, #2c6e49)",
};

// Product Module: Loads tailoring products from the database-backed API.
// Supports interactive colourway photo previews on each card and links to ProductDetails.
function Product() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [previewColors, setPreviewColors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const paramCat = searchParams.get("category") || "All";
    setSelectedCategory(paramCat);
  }, [searchParams]);

  // Never substitute local demo data: the catalogue must reflect the live database.
  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL("products"));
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

  const categories = ["All", ...new Set(products.map((item) => item.category))];

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === "All") {
      searchParams.delete("category");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category }, { replace: true });
    }
  };

  const filteredProducts = products
    .filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const text = search.trim().toLowerCase();
      const matchesSearch =
        text === "" ||
        item.name.toLowerCase().includes(text) ||
        item.category.toLowerCase().includes(text) ||
        (item.fabric || "").toLowerCase().includes(text) ||
        (item.colors || "").toLowerCase().includes(text);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
      return 0;
    });

  return (
    <section id="products" className="product-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">Signature Collection</p>
          <h2 className="section-title">Tailored Garments &amp; Editions</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            Browse our made-to-measure creations loaded directly from our
            live product database. Preview colourways or open any garment for
            detailed atelier specifications.
          </p>
        </div>
      </div>

      <div className="container py-5">
        {/* Search + Sort + Category filters */}
        {!loading && !error && products.length > 0 && (
          <div className="product-toolbar mb-5">
            <div className="row g-3 align-items-center justify-content-between mb-4">
              <div className="col-md-7 col-lg-6">
                <div className="product-search-wrap">
                  <svg
                    className="product-search-icon"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    className="form-control product-search"
                    placeholder="Search garments, fabrics, or colours (e.g. sherwani, linen, gold)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      type="button"
                      className="product-search-clear"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>

              <div className="col-md-5 col-lg-4 d-flex align-items-center justify-content-md-end gap-2">
                <span className="product-count-text">
                  {filteredProducts.length} of {products.length} items
                </span>
                <select
                  className="form-select product-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Category Filter Buttons */}
            <div className="d-flex justify-content-center flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`btn category-btn ${selectedCategory === category ? "active" : ""
                    }`}
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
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

        {/* Error message if backend or MySQL is unavailable */}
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
            <p className="mb-3">No products match your current filter.</p>
            <button
              type="button"
              className="btn btn-tantu-outline btn-sm"
              onClick={() => {
                setSearch("");
                handleCategoryChange("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Product Cards Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="row g-4">
            {filteredProducts.map((product) => {
              const pid = product.id ?? product._id;
              const colours = uniqueCommaSeparatedValues(product.colors);
              const activeColor = previewColors[pid];
              const displayedImage =
                (activeColor && product.color_images?.[activeColor]) ||
                product.image;
              const photoCount = Array.isArray(product.images) ? product.images.length : 1;

              return (
                <div key={pid} className="col-md-6 col-lg-4 fade-in-section">
                  <div className="card product-card h-100">
                    <Link to={`/product/${pid}`} className="product-img-box d-block">
                      <img
                        src={productImageUrl(displayedImage)}
                        alt={product.name}
                        className="card-img-top product-img"
                        loading="lazy"
                      />
                      <span className="product-category-badge">
                        {product.category}
                      </span>
                      {photoCount > 1 && (
                        <span className="product-photo-count">
                          {activeColor || `${photoCount} Photos`}
                        </span>
                      )}
                      <div className="product-img-overlay">
                        <span>Explore Garment &rarr;</span>
                      </div>
                    </Link>

                    <div className="card-body d-flex flex-column p-4">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                        <span
                          className={`product-availability ${product.availability === "Out of Stock" ? "unavailable" : ""
                            }`}
                        >
                          {product.availability || "In Stock"}
                        </span>
                        {product.fabric && (
                          <span className="product-fabric-tag">{product.fabric}</span>
                        )}
                      </div>

                      <Link to={`/product/${pid}`} className="product-title-link">
                        <h4 className="product-name">{product.name}</h4>
                      </Link>
                      <p className="product-desc flex-grow-1">
                        {product.description}
                      </p>

                      {colours.length > 0 && (
                        <div className="product-swatches mb-3">
                          {colours.slice(0, 4).map((c) => {
                            const hasPhoto = Boolean(product.color_images?.[c]);
                            const isSelected = activeColor === c;
                            return (
                              <button
                                key={c}
                                type="button"
                                className={`product-swatch-btn ${isSelected ? "active" : ""}`}
                                title={hasPhoto ? `Preview ${c}` : c}
                                aria-label={`Preview ${c} for ${product.name}`}
                                onClick={() =>
                                  setPreviewColors((prev) => ({
                                    ...prev,
                                    [pid]: prev[pid] === c ? "" : c,
                                  }))
                                }
                              >
                                <span
                                  className="product-swatch-dot"
                                  style={{ background: SWATCH_MAP[c] || "#dedbd3" }}
                                />
                              </button>
                            );
                          })}
                          <span className="product-swatch-label">
                            {activeColor || `${colours.length} ${colours.length === 1 ? "colour" : "colours"}`}
                          </span>
                        </div>
                      )}

                      <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                        <span className="product-price">
                          &#8377;{Number(product.price).toLocaleString("en-IN")}
                        </span>
                        <Link to={`/product/${pid}`} className="btn btn-tantu-primary btn-sm">
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Product;
