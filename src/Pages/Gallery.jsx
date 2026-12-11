import React, { useEffect, useState } from "react";
import { API_URL, productImageUrl } from "../services/api";
import "./Gallery.css";

function Gallery() {
  const [products, setProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];
  const visibleProducts =
    activeCategory === "All"
      ? products
      : products.filter((product) => product.category === activeCategory);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL("products.php"));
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

  useEffect(() => {
    if (!selectedImage) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedImage(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedImage]);

  return (
    <section id="gallery" className="gallery-section section-padding">
      <div className="container">
        <div className="gallery-intro fade-in-section">
          <div className="gallery-intro-copy">
            <p className="section-subtitle">The TANTU journal</p>
            <h1 className="gallery-title">Gallery</h1>
            <p className="gallery-description">
              A closer look at considered details, timeless silhouettes, and
              the art of dressing like yourself.
            </p>
          </div>
          <p className="gallery-count">
            <span>{products.length.toString().padStart(2, "0")}</span>
            <span>pieces in the collection</span>
          </p>
        </div>

        {loading && (
          <div className="gallery-state text-center py-5">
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

        {!loading && !error && products.length === 0 && (
          <div className="gallery-state text-center py-5">
            <p className="mb-0">No pieces to show just yet.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="gallery-toolbar">
              <p className="gallery-results" aria-live="polite">
                Showing <strong>{visibleProducts.length}</strong>{" "}
                {visibleProducts.length === 1 ? "piece" : "pieces"}
              </p>
              <div className="gallery-filters" aria-label="Filter by collection">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={`gallery-filter${
                      activeCategory === category ? " is-active" : ""
                    }`}
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={activeCategory === category}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="gallery-grid">
              {visibleProducts.map((product, index) => (
                <article
                  key={product.id}
                  className={`gallery-item gallery-item-${(index % 6) + 1}`}
                >
                  <button
                    type="button"
                    className="gallery-photo"
                    onClick={() =>
                      setSelectedImage({
                        src: productImageUrl(product.image),
                        name: product.name,
                        category: product.category,
                      })
                    }
                    aria-label={`View ${product.name}`}
                  >
                    <img
                      src={productImageUrl(product.image)}
                      alt={product.name}
                      className="gallery-photo-img"
                      loading="lazy"
                    />
                    <span className="gallery-photo-caption">
                      <span className="gallery-photo-category">
                        {product.category || "TANTU collection"}
                      </span>
                      <span className="gallery-photo-name">{product.name}</span>
                    </span>
                    <span className="gallery-photo-open" aria-hidden="true">
                      &#8599;
                    </span>
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {selectedImage && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.name}
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            onClick={() => setSelectedImage(null)}
            aria-label="Close image"
          >
            &times;
          </button>
          <img
            src={selectedImage.src}
            alt={selectedImage.name}
            className="gallery-lightbox-img"
            onClick={(event) => event.stopPropagation()}
          />
          <div className="gallery-lightbox-caption">
            {selectedImage.category && (
              <span>{selectedImage.category}</span>
            )}
            <p>{selectedImage.name}</p>
          </div>
        </div>
      )}
    </section>
  );
}

export default Gallery;
