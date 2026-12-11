import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import "./Gallery.css";

function Gallery() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL("products"));
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Could not fetch the gallery."
        );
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
  const visibleProducts = products.filter(
    (item) => selectedCategory === "All" || item.category === selectedCategory
  );

  const selectedProduct =
    selectedIndex !== null && visibleProducts[selectedIndex]
      ? visibleProducts[selectedIndex]
      : null;

  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedIndex(null);
      if (event.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleProducts.length
        );
      }
      if (event.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visibleProducts.length) % visibleProducts.length
        );
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, visibleProducts.length]);

  return (
    <section id="gallery" className="gallery-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">Atelier Lookbook</p>
          <h2 className="section-title">Gallery</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            Explore our bespoke silhouettes and colourway studies. Click any
            portrait to inspect full-size photography.
          </p>
        </div>
      </div>

      <div className="container py-5">

        {!loading && !error && products.length > 0 && (
          <div className="d-flex justify-content-center flex-wrap gap-2 mb-5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn category-btn ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedIndex(null);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading gallery...</span>
            </div>
            <p className="mt-3 text-muted">Loading collection from the database...</p>
          </div>
        )}

        {!loading && error && (
          <div className="alert alert-warning text-center mx-auto gallery-alert">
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

        {!loading && !error && visibleProducts.length === 0 && (
          <div className="text-center py-5 text-muted">
            <p>No products available.</p>
          </div>
        )}

        {!loading && !error && visibleProducts.length > 0 && (
          <div className="row g-4">
            {visibleProducts.map((product, index) => {
              const pid = product.id ?? product._id;
              return (
                <div key={pid} className="col-sm-6 col-lg-4 fade-in-section">
                  <button
                    type="button"
                    className="gallery-photo"
                    onClick={() => setSelectedIndex(index)}
                    aria-label={`View ${product.name}`}
                  >
                    <img
                      src={productImageUrl(product.image)}
                      alt={product.name}
                      className="gallery-photo-img"
                      loading="lazy"
                    />
                    <div className="gallery-photo-caption">
                      <span className="gallery-photo-cat">{product.category}</span>
                      <strong className="gallery-photo-title">{product.name}</strong>
                      <span className="gallery-photo-price">
                        &#8377;{Number(product.price).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedProduct && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close image"
          >
            &times;
          </button>

          {visibleProducts.length > 1 && (
            <>
              <button
                type="button"
                className="gallery-lightbox-nav gallery-lightbox-prev"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedIndex(
                    (selectedIndex - 1 + visibleProducts.length) % visibleProducts.length
                  );
                }}
                aria-label="Previous image"
              >
                &#8249;
              </button>
              <button
                type="button"
                className="gallery-lightbox-nav gallery-lightbox-next"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedIndex((selectedIndex + 1) % visibleProducts.length);
                }}
                aria-label="Next image"
              >
                &#8250;
              </button>
            </>
          )}

          <div
            className="gallery-lightbox-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={productImageUrl(selectedProduct.image)}
              alt={selectedProduct.name}
              className="gallery-lightbox-img"
            />
            <div className="gallery-lightbox-meta">
              <div>
                <span className="gallery-lightbox-cat">{selectedProduct.category}</span>
                <h3>{selectedProduct.name}</h3>
              </div>
              <div className="d-flex align-items-center gap-3">
                <strong className="gallery-lightbox-price">
                  &#8377;{Number(selectedProduct.price).toLocaleString("en-IN")}
                </strong>
                <Link
                  to={`/product/${selectedProduct.id ?? selectedProduct._id}`}
                  className="btn btn-tantu-gold btn-sm"
                  onClick={() => setSelectedIndex(null)}
                >
                  View Garment
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Gallery;
