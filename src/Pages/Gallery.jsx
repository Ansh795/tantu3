import React, { useEffect, useState } from "react";
import { API_URL, productImageUrl } from "../services/api";
import "./Gallery.css";

function Gallery() {
  const [products, setProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Collection</p>
          <h2 className="section-title">Gallery</h2>
          <div className="gold-divider mx-auto"></div>
        </div>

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

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-5 text-muted">
            <p>No products available.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="row g-4">
            {products.map((product) => (
              <div key={product.id} className="col-sm-6 col-lg-4 fade-in-section">
                <button
                  type="button"
                  className="gallery-photo"
                  onClick={() =>
                    setSelectedImage({
                      src: productImageUrl(product.image),
                      name: product.name,
                    })
                  }
                  aria-label={`View ${product.name}`}
                >
                  <img
                    src={productImageUrl(product.image)}
                    alt={product.name}
                    className="gallery-photo-img"
                  />
                </button>
              </div>
            ))}
          </div>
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
        </div>
      )}
    </section>
  );
}

export default Gallery;
