import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import "./Gallery.css";

const VIEW_LABELS = {
  front: "Front view",
  back: "Back view",
  left_shoulder: "Left side view",
  right_shoulder: "Right side view",
};

// Gallery: every product photo from the catalogue, grouped/filterable by
// category. Each tile links to that product's detail page.
function Gallery() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(API_URL("products"));
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) setProducts(data);
        }
      } catch {
        // Keep the page resilient if the API is unavailable.
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const seen = [];
    products.forEach((p) => {
      const name = p.category_name || p.category;
      if (name && !seen.includes(name)) seen.push(name);
    });
    return ["All", ...seen];
  }, [products]);

  const tiles = useMemo(() => {
    const used = new Set();
    const list = [];
    products.forEach((product) => {
      const cat = product.category_name || product.category || "";
      if (category !== "All" && cat !== category) return;
      const paths =
        (Array.isArray(product.gallery_images) && product.gallery_images.length
          ? product.gallery_images
          : Array.isArray(product.images) && product.images.length
          ? product.images
          : [product.image].filter(Boolean)) || [];
      const entries = Array.isArray(product.image_entries) ? product.image_entries : [];
      paths.forEach((path, index) => {
        if (!path || used.has(path)) return;
        used.add(path);
        const entry = entries.find((e) => e.image_path === path) || {};
        list.push({
          key: `${product.id}-${path}`,
          path,
          productId: product.id ?? product._id,
          name: product.name || "TANTU garment",
          category: cat,
          price: product.price,
          view: entry.view || (product.image_views && product.image_views[path]) || "",
          color: entry.variant_color || (product.image_colors && product.image_colors[path]) || "",
          index,
        });
      });
    });
    return list;
  }, [products, category]);

  return (
    <section id="gallery" className="gallery-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">Atelier Lookbook</p>
          <h2 className="section-title">Product Gallery</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            Every photograph from our collection — suits, sherwanis, kurtas,
            shirts and jackets, exactly as worn. Select any photo to view
            the garment.
          </p>
        </div>
      </div>

      <div className="container py-5">
        {loading && <p className="text-center text-muted py-5">Loading gallery…</p>}

        {!loading && tiles.length === 0 && (
          <div className="text-center py-5">
            <p className="text-muted mb-3">Gallery photos are being updated. Please check back soon.</p>
            <Link to="/products" className="btn btn-tantu-primary">Explore Products</Link>
          </div>
        )}

        {!loading && tiles.length > 0 && (
          <>
            <div className="gallery-filters" role="group" aria-label="Filter gallery by category">
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={"gallery-filter-btn" + (category === name ? " active" : "")}
                  onClick={() => setCategory(name)}
                  aria-pressed={category === name}
                >
                  {name}
                </button>
              ))}
            </div>
            <p className="text-muted text-center mb-4">
              Showing {tiles.length} photos from {products.length} garments
            </p>
            <div className="gallery-grid">
              {tiles.map((tile) => (
                <Link
                  key={tile.key}
                  to={`/product/${tile.productId}`}
                  className="gallery-card"
                  aria-label={`${tile.name}${tile.view ? " — " + (VIEW_LABELS[tile.view] || tile.view) : ""}`}
                  title={tile.name}
                >
                  <img src={productImageUrl(tile.path)} alt={tile.name} loading="lazy" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Gallery;
