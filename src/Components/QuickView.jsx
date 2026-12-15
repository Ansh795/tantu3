import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import { swatchStyle } from "../utils/catalog";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import "./QuickView.css";

// Quick view modal: loads the selected product by ID, lets the customer pick
// size/colour/qty, and adds the exact variant to the cart.
function QuickView({ product, onClose }) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggleItem } = useWishlist();
  const [detail, setDetail] = useState(product || null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [size, setSize] = useState("");
  const [colour, setColour] = useState("");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const productId = product?.id ?? product?._id;

  useEffect(() => {
    if (!productId) return;
    let active = true;
    setLoading(true);
    setLoadError("");
    setMessage({ type: "", text: "" });
    setSize("");
    setColour("");
    setQty(1);

    // Always fetch the selected product by ID so the modal shows the right item.
    fetch(API_URL("products/" + productId))
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || data.error || "Could not load this product.");
        if (active) {
          setDetail(data);
          setColour(uniqueCommaSeparatedValues(data.colors || data.available_colors)[0] || "");
          const firstImage =
            data.image || data.front_image || (Array.isArray(data.images) ? data.images[0] : "") || "";
          setActiveImage(firstImage);
        }
      })
      .catch((err) => {
        if (active) {
          setDetail(product || null);
          setLoadError(err.message || "Could not load product details.");
          const fallback =
            product?.image || product?.front_image || (product?.images && product.images[0]) || "";
          setActiveImage(fallback);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId, product]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const sizes = useMemo(
    () => uniqueCommaSeparatedValues(detail?.sizes || detail?.available_sizes),
    [detail]
  );
  const colours = useMemo(
    () => uniqueCommaSeparatedValues(detail?.colors || detail?.available_colors),
    [detail]
  );
  const images = useMemo(() => {
    const list = Array.isArray(detail?.images) ? detail.images.filter(Boolean) : [];
    const primary = detail?.image || detail?.front_image;
    if (primary && !list.includes(primary)) return [primary, ...list];
    return list.length ? list : primary ? [primary] : [];
  }, [detail]);

  if (!product) return null;
  const p = detail || product;
  const saved = isWishlisted(p.id ?? p._id);

  const validate = () => {
    if (sizes.length > 0 && !size) return "Please choose a size.";
    if (colours.length > 0 && !colour) return "Please choose a colour.";
    return "";
  };

  const doAdd = async (buyNow) => {
    if (adding) return;
    const problem = validate();
    if (problem) {
      setMessage({ type: "danger", text: problem });
      return;
    }
    const cartImage = p.color_images?.[colour] || activeImage || p.image || p.front_image || "";
    setAdding(true);
    const result = await addItem({ ...p, image: cartImage }, size, colour, qty);
    setAdding(false);

    if (!result || result.ok === false) {
      setMessage({
        type: "danger",
        text: result?.message || "Could not add this garment to your cart. Please try again.",
      });
      return;
    }

    if (buyNow) {
      onClose();
      navigate("/payment");
      return;
    }

    setMessage({ type: "success", text: qty + " x " + p.name + " added to your cart." });
  };

  return (
    <div className="qv-backdrop" onClick={onClose} role="presentation">
      <div
        className="qv-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={"Quick view: " + (p.name || "Product")}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="qv-close" onClick={onClose} aria-label="Close quick view">
          ×
        </button>

        <div className="row g-0">
          <div className="col-md-6">
            <div className="qv-gallery">
              {images.length > 1 && (
                <div className="qv-thumbs qv-thumbs-side" aria-label="Product images">
                  {images.map((img, idx) => (
                    <button
                      key={img + "-" + idx}
                      type="button"
                      className={"qv-thumb" + (activeImage === img ? " active" : "")}
                      onClick={() => setActiveImage(img)}
                      onMouseEnter={() => setActiveImage(img)}
                      aria-label={"View image " + (idx + 1)}
                      aria-pressed={activeImage === img}
                    >
                      <img src={productImageUrl(img)} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            <div className="qv-media">
              {activeImage || p.image ? (
                <img
                  src={productImageUrl(activeImage || p.image)}
                  alt={p.name}
                  className="qv-main-image"
                />
              ) : (
                <div className="pc-image-placeholder qv-placeholder">Photo coming soon</div>
              )}
              <button
                type="button"
                className={"pc-wishlist" + (saved ? " saved" : "")}
                onClick={() => toggleItem(p)}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={saved}
              >
                {saved ? "♥" : "♡"}
              </button>
            </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="qv-body">
              <span className="pc-category">{p.category || p.category_name}</span>
              <h3 className="qv-title">{p.name}</h3>
              <p className="qv-sku">
                SKU: {p.sku || ("TNT-" + p.id)} {p.brand ? (" · " + p.brand) : ""}
              </p>
              {p.price != null && p.price !== "" && (
                <p className="qv-price">{"₹" + Number(p.price).toLocaleString("en-IN")}</p>
              )}

              <p className="qv-desc">{p.description || "Premium TANTU garment, made to measure."}</p>

              {p.fabric && (
                <p className="qv-fabric">
                  <strong>Fabric:</strong> {p.fabric}
                </p>
              )}

              {loading && <p className="text-muted small mb-2">Loading latest product details…</p>}
              {loadError && <p className="text-warning small mb-2">{loadError}</p>}

              {message.text && (
                <div className={"alert alert-" + message.type + " py-2 px-3 small"} role="status">
                  {message.text}{" "}
                  {message.type === "success" && (
                    <Link to="/cart" onClick={onClose}>View cart</Link>
                  )}
                </div>
              )}

              {sizes.length > 0 && (
                <div className="qv-block">
                  <span className="qv-label">Size</span>
                  <div className="qv-options">
                    {sizes.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={"pd-option" + (size === option ? " selected" : "")}
                        onClick={() => setSize(option)}
                        aria-pressed={size === option}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {colours.length > 0 && (
                <div className="qv-block">
                  <span className="qv-label">
                    Colour{colour ? <span className="qv-colour-selected">: {colour}</span> : ""}
                  </span>
                  <div className="qv-options">
                    {colours.map((option) => {
                      const thumb =
                        p.color_images?.[option] ||
                        (Array.isArray(p.image_entries)
                          ? p.image_entries.find(
                              (entry) =>
                                entry.image_path &&
                                String(entry.variant_color || "").trim().toLowerCase() ===
                                  String(option).trim().toLowerCase()
                            )?.image_path
                          : "");
                      return (
                      <button
                        key={option}
                        type="button"
                        className={"pd-option qv-colour" + (colour === option ? " selected" : "")}
                        onClick={() => {
                          setColour(option);
                          const variantImage =
                            p.color_images?.[option] ||
                            (Array.isArray(p.image_entries)
                              ? p.image_entries.find(
                                  (entry) =>
                                    entry.image_path &&
                                    String(entry.variant_color || "").trim().toLowerCase() ===
                                      String(option).trim().toLowerCase()
                                )?.image_path
                              : "");
                          if (variantImage) setActiveImage(variantImage);
                        }}
                        aria-pressed={colour === option}
                        title={option}
                      >
                        {thumb ? (
                          <img className="qv-colour-thumb" src={productImageUrl(thumb)} alt="" loading="lazy" />
                        ) : (
                          <span className="pc-colour-dot" style={swatchStyle(option)} />
                        )}
                        {option}
                      </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="qv-block">
                <span className="qv-label">Quantity</span>
                <div className="qv-qty">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity">+</button>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  className="btn btn-tantu-primary flex-grow-1"
                  onClick={() => doAdd(false)}
                  disabled={adding}
                >
                  {adding ? "Adding..." : "Add to Cart"}
                </button>
                <button
                  type="button"
                  className="btn btn-tantu-gold flex-grow-1"
                  onClick={() => doAdd(true)}
                  disabled={adding}
                >
                  Buy Now
                </button>
              </div>
              <Link
                to={"/product/" + p.id}
                className="btn btn-tantu-outline w-100 mt-2"
                onClick={onClose}
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickView;
