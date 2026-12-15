import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import { swatchStyle } from "../utils/catalog";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import "./ProductCard.css";

function Badge({ product }) {
  if (product.is_new_arrival) return <span className="pc-badge pc-badge-new">New Arrival</span>;
  if (product.is_best_seller) return <span className="pc-badge pc-badge-best">Best Seller</span>;
  if (product.is_featured) return <span className="pc-badge pc-badge-featured">Featured</span>;
  return null;
}

function ProductCard({ product, onQuickView, compact = false }) {
  const navigate = useNavigate();
  const { isWishlisted, toggleItem } = useWishlist();
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const pid = product.id ?? product._id;
  const colours = uniqueCommaSeparatedValues(product.colors || product.available_colors);
  const sizes = uniqueCommaSeparatedValues(product.sizes || product.available_sizes);
  const saved = isWishlisted(pid);
  const photo =
    product.image ||
    product.front_image ||
    (Array.isArray(product.images) ? product.images[0] : "") ||
    "";

  // One size and one colour means there is nothing to choose, so the card can
  // add the garment directly. Otherwise Quick View asks for the options first.
  const hasSingleVariant = sizes.length === 1 && colours.length === 1;

  const handleAdd = async () => {
    if (!hasSingleVariant) {
      onQuickView(product);
      return;
    }
    setAdding(true);
    const result = await addItem(product, sizes[0], colours[0], 1);
    setAdding(false);
    if (result?.ok !== false) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 2500);
    }
  };

  const openDetails = () => navigate(`/product/${pid}`);

  return (
    <article className={"product-card ecom-card" + (compact ? " compact" : "")}>
      <div className="pc-media">
        <Link to={`/product/${pid}`} aria-label={`View ${product.name}`} onClick={openDetails}>
          {photo ? (
            <img
              src={productImageUrl(photo)}
              alt={product.name}
              className="pc-image"
              loading="lazy"
            />
          ) : (
            <div className="pc-image-placeholder">Photo coming soon</div>
          )}
        </Link>

        <Badge product={product} />
        <button
          type="button"
          className={"pc-wishlist" + (saved ? " saved" : "")}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
          onClick={() => toggleItem(product)}
        >
          {saved ? "♥" : "♡"}
        </button>

        <div className="pc-hover-actions">
          <button
            type="button"
            className="pc-hover-btn"
            onClick={() => onQuickView(product)}
          >
            Quick View
          </button>
          <Link to={`/product/${pid}`} className="pc-hover-btn" onClick={openDetails}>
            View Details
          </Link>
        </div>
      </div>

      <div className="pc-body">
        <span className="pc-category">{product.category || product.collection}</span>
        <Link to={`/product/${pid}`} className="pc-title-link" onClick={openDetails}>
          <h3 className="pc-title">{product.name}</h3>
        </Link>
        <span className="pc-sku">SKU: {product.sku || `TNT-${pid}`}</span>

        {colours.length > 0 && (
          <div className="pc-colours" aria-label="Available colours">
            {colours.slice(0, 5).map((colour) => (
              <span
                key={colour}
                className="pc-colour-dot"
                style={swatchStyle(colour)}
                title={colour}
                aria-label={colour}
              />
            ))}
            <span className="pc-colour-label">
              {colours.length} {colours.length === 1 ? "colour" : "colours"}
            </span>
          </div>
        )}

        {sizes.length > 0 && (
          <div className="pc-sizes" aria-label="Available sizes">
            {sizes.map((size) => (
              <span key={size} className="pc-size-chip">
                {size}
              </span>
            ))}
          </div>
        )}

        <div className="pc-price-row">
          {product.price != null && product.price !== "" && Number(product.price) > 0 ? (
            <>
              <span className="pc-price">₹{Number(product.price).toLocaleString("en-IN")}</span>
              {Number(product.mrp) > Number(product.price) && (
                <span className="pc-mrp">₹{Number(product.mrp).toLocaleString("en-IN")}</span>
              )}
              {Number(product.mrp) > Number(product.price) && (
                <span className="pc-discount">
                  {Math.round(((Number(product.mrp) - Number(product.price)) / Number(product.mrp)) * 100)}% off
                </span>
              )}
            </>
          ) : (
            <span className="pc-price-note">Price on request</span>
          )}
        </div>
        {Number(product.rating_count) > 0 && (
          <div className="pc-rating" aria-label={`Rated ${product.rating_average} out of 5`}>
            <span className="pc-rating-badge">{Number(product.rating_average || 0).toFixed(1)} ★</span>
            <span className="pc-rating-count">({product.rating_count})</span>
          </div>
        )}
        <div className="pc-footer">
          <span className="pc-stock">Made to measure</span>
          <div className="pc-actions">
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              onClick={() => onQuickView(product)}
            >
              Quick View
            </button>
            <button
              type="button"
              className="btn btn-sm btn-tantu-primary"
              onClick={handleAdd}
              disabled={adding}
            >
              {adding
                ? "Adding…"
                : added
                ? "Added ✓"
                : hasSingleVariant
                ? "Add to Cart"
                : "Choose Size"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
