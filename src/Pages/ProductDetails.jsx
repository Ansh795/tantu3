import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { API_URL, productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import { formatShortDate } from "../utils/catalog";
import StarRating from "../Components/StarRating";
import ProductCard from "../Components/ProductCard";
import QuickView from "../Components/QuickView";
import "./ProductDetails.css";

const colourSwatches = {
  "Heritage Green": "#245744",
  Emerald: "#08734f",
  Charcoal: "#454544",
  Grey: "#858585",
  Green: "#2f6b45",
  Black: "#242321",
  Ivory: "#f4efdf",
  Gold: "#c5a15a",
  Maroon: "#762f3d",
  Wine: "#722f37",
  Champagne: "#dfc9a1",
  "Champagne Beige": "#dfc9a1",
  "Muted Gold": "#c5a15a",
  Teal: "#137d7b",
  Navy: "#26395b",
  Burgundy: "#792d3c",
  "Midnight Blue": "#202d4d",
  "Light Grey": "#b7b9b8",
  White: "#ffffff",
  Blue: "#527ca9",
  "Blue #1": "#527ca9",
  "Sky Blue": "#84b8dc",
  "Light Blue": "#a5c9e6",
  "Pale Pink": "#e6b3bd",
  Beige: "#d8c6a5",
  Crimson: "#a6283b",
  "Grey/White": "linear-gradient(135deg, #777 0 50%, #fff 50%)",
  "Blue/White": "linear-gradient(135deg, #4875a6 0 50%, #fff 50%)",
  "Charcoal/Orange/White":
    "linear-gradient(135deg, #292929 0 34%, #dc882e 34% 67%, #f5f2e9 67%)",
  Brown: "#754b35",
  Cream: "#f3ead6",
  Purple: "#73528d",
  Olive: "#6b7448",
  "Onion Pink": "#c9828f",
  "Ochre Check": "#b88a4d",
  Silver: "#bdc2c7",
  Multicolor:
    "conic-gradient(#2c6e49, #e1b54a, #a3263e, #316ca5, #73528d, #2c6e49)",
};

// The four views every product is photographed in, in display order.
const VIEW_ORDER = ["front", "back", "left_shoulder", "right_shoulder"];
const VIEW_LABELS = {
  front: "Front",
  back: "Back",
  left_shoulder: "Left Shoulder",
  right_shoulder: "Right Shoulder",
};

const RECENT_KEY = "tantu_recently_viewed";

function getColourSwatch(colour) {
  return { background: colourSwatches[colour] || "#dedbd3" };
}

function readRecent() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user, token } = useAuth();
  const { isWishlisted, toggleItem } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeImage, setActiveImage] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");

  const [size, setSize] = useState("");
  const [colour, setColour] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState({ type: "", text: "" });
  const [openAccordion, setOpenAccordion] = useState("details");

  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({ count: 0, average: 0, distribution: {} });
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });
  const [reviewMsg, setReviewMsg] = useState({ type: "", text: "" });
  const [reviewBusy, setReviewBusy] = useState(false);

  const [related, setRelated] = useState([]);
  const [recent, setRecent] = useState(readRecent);
  const [quickView, setQuickView] = useState(null);
  const [isViewerFullscreen, setIsViewerFullscreen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const mainImageRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0 });


  // Load the product for the :id in the URL.
  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(API_URL(`products/${id}`));
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Product not found.");
        }
        if (!cancelled) setProduct(data);
      } catch (err) {
        if (!cancelled) {
          setProduct(null);
          setError(err.message || "Could not load this product. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Load approved reviews, related garments and remember this product.
  useEffect(() => {
    if (!product) return;
    let active = true;

    fetch(API_URL(`products/${product.id}/reviews`))
      .then(async (response) => {
        const data = await response.json();
        if (active && response.ok) {
          setReviews(data.reviews || []);
          setReviewSummary(data.summary || { count: 0, average: 0, distribution: {} });
        }
      })
      .catch(() => {});

    fetch(API_URL(`products?category=${encodeURIComponent(product.category)}&limit=8`))
      .then(async (response) => {
        const data = await response.json();
        if (active && Array.isArray(data)) {
          setRelated(data.filter((item) => String(item.id) !== String(product.id)).slice(0, 4));
        }
      })
      .catch(() => {});

    const entry = {
      id: product.id,
      name: product.name,
      image: product.image,
      category: product.category,
      sku: product.sku,
    };
    setRecent((previous) => {
      const next = [entry, ...previous.filter((item) => String(item.id) !== String(product.id))].slice(0, 8);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });

    return () => {
      active = false;
    };
  }, [product]);

  const galleryItems = useMemo(() => {
    if (!product) return [];

    const entries = Array.isArray(product.image_entries)
      ? product.image_entries.filter((entry) => entry.image_path)
      : [];
    const chosen = String(colour || "").trim().toLowerCase();
    const selectedEntries = chosen
      ? entries.filter(
          (entry) =>
            String(entry.variant_color || "").trim().toLowerCase() === chosen
        )
      : [];
    const defaultVariant = entries.find((entry) => entry.variant_color)?.variant_color;
    const galleryEntries = selectedEntries.length
      ? selectedEntries
      : defaultVariant
      ? entries.filter(
          (entry) =>
            String(entry.variant_color || "").trim().toLowerCase() ===
            String(defaultVariant).trim().toLowerCase()
        )
      : entries;

    if (galleryEntries.length) {
      const orderedViews = VIEW_ORDER.map((view) =>
        galleryEntries.find((entry) => entry.view === view)
      ).filter(Boolean);
      const orderedPaths = new Set(orderedViews.map((entry) => entry.image_path));
      const remainingImages = galleryEntries.filter(
        (entry) => !orderedPaths.has(entry.image_path)
      );

      return [...orderedViews, ...remainingImages].map((entry, index) => ({
        key: `${entry.image_path}-${index}`,
        view: entry.view || "",
        label:
          (entry.view && VIEW_LABELS[entry.view]) ||
          entry.variant_color ||
          `View ${index + 1}`,
        path: entry.image_path,
        ariaLabel: `${product.name}${
          entry.variant_color ? ` in ${entry.variant_color}` : ""
        } - view ${index + 1}`,
      }));
    }

    const sideViews = [
      { view: "front", label: "Front", path: product.front_image || product.image },
      { view: "back", label: "Back", path: product.back_image },
      { view: "left", label: "Left side", path: product.left_image },
      { view: "right", label: "Right side", path: product.right_image },
    ].filter((item) => item.path);
    const images = Array.isArray(product.images) && product.images.length
      ? product.images
      : [product.image].filter(Boolean);
    const imagePaths = [
      ...sideViews.map((item) => item.path),
      ...images,
    ].filter((path, index, all) => path && all.indexOf(path) === index);

    return imagePaths.map((path, index) => {
      const sideView = sideViews.find((item) => item.path === path);
      return {
        key: `${path}-${index}`,
        view: sideView?.view || "",
        label: sideView?.label || `View ${index + 1}`,
        path,
        ariaLabel: `${product.name} - ${
          sideView?.label || `view ${index + 1}`
        }`,
      };
    });
  }, [product, colour]);

  // Reset all choices when a different product loads, showing the front view.
  useEffect(() => {
    if (!product) return;
    const entries = Array.isArray(product.image_entries)
      ? product.image_entries
      : [];
    const frontEntry = entries.find(
      (entry) => entry.view === "front" && entry.image_path
    );
    const fallbackImage =
      frontEntry?.image_path ||
      product.image ||
      (Array.isArray(product.images) ? product.images[0] : "") ||
      "";

    setActiveImage(fallbackImage);
    setZoomed(false);
    setSize("");
    setColour(uniqueCommaSeparatedValues(product.colors || product.available_colors)[0] || "");
    setQuantity(1);
    setMessage({ type: "", text: "" });
    setPin("");
    setPinMsg({ type: "", text: "" });
    setReviewForm({ rating: 5, title: "", comment: "" });
    setReviewMsg({ type: "", text: "" });
  }, [product]);

  // Keep the large photo in step with the selected colour.
  useEffect(() => {
    if (!product || !colour) return;

    const variantImage = product.color_images?.[colour];
    const colourwayOnly =
      galleryItems.length === 1 && galleryItems[0].key.startsWith("colour-");

    if (colourwayOnly) {
      setActiveImage(galleryItems[0].path);
      setZoomed(false);
      return;
    }

    if (variantImage) {
      setActiveImage(variantImage);
      setZoomed(false);
      return;
    }

    const front =
      galleryItems.find((item) => item.view === "front") || galleryItems[0];
    if (front) {
      setActiveImage(front.path);
      setZoomed(false);
    }
  }, [colour, product, galleryItems]);

  const hasFourViews =
    galleryItems.length === 4 && galleryItems.every((item) => item.view);

  const handleThumbnailSelect = (item) => {
    setActiveImage(item.path);
    setZoomed(false);

    if (hasFourViews) return;
    const imageColour =
      product?.image_colors?.[item.path] ||
      (product?.color_images
        ? Object.keys(product.color_images).find(
            (key) => product.color_images[key] === item.path
          )
        : "");
    if (imageColour) setColour(imageColour);
  };

  const handleZoomMove = (event) => {
    if (!zoomed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`);
  };

  // Step through the photo views. Used by the thumbnails and by dragging.
  const spinPhoto = (direction) => {
    if (galleryItems.length < 2) return;
    const current = galleryItems.findIndex((item) => item.path === activeImage);
    const from = current < 0 ? 0 : current;
    const next =
      (from + direction + galleryItems.length) % galleryItems.length;
    handleThumbnailSelect(galleryItems[next]);
  };

  const startDrag = (event) => {
    dragRef.current = { active: true, startX: event.clientX };
    setDragging(true);
    if (event.currentTarget.setPointerCapture) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Older browsers do not support pointer capture; dragging still works.
      }
    }
  };

  const moveDrag = (event) => {
    if (zoomed) handleZoomMove(event);
    if (!dragRef.current.active) return;
    const delta = event.clientX - dragRef.current.startX;
    if (Math.abs(delta) < 55) return;
    spinPhoto(delta > 0 ? -1 : 1);
    dragRef.current.startX = event.clientX;
  };

  const endDrag = () => {
    dragRef.current.active = false;
    setDragging(false);
  };

  const toggleViewerFullscreen = async () => {
    const node = mainImageRef.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (node.requestFullscreen) {
        await node.requestFullscreen();
      }
    } catch (error) {
      console.warn("Full screen is not available:", error.message);
    }
  };

  useEffect(() => {
    const onChange = () => {
      setIsViewerFullscreen(document.fullscreenElement === mainImageRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const handleAddToCart = async (buyNow) => {
    if (!product) return;

    if (!size) {
      setMessage({ type: "danger", text: "Please select a size first." });
      return;
    }
    if (!colour) {
      setMessage({ type: "danger", text: "Please select a colour first." });
      return;
    }

    const cartImage =
      product.color_images?.[colour] || product.image || activeImage;

    // Wait for the cart write (server for a signed-in customer) so the
    // checkout page already has the item when it opens.
    const result = await addItem(
      { ...product, image: cartImage },
      size,
      colour,
      quantity
    );
    if (!result || result.ok === false) {
      setMessage({
        type: "danger",
        text:
          result?.message ||
          "Could not add this garment to your cart. Please try again.",
      });
      return;
    }

    if (buyNow) {
      navigate("/payment");
      return;
    }

    setMessage({
      type: "success",
      text: `${quantity} × ${product.name} added to your cart.`,
    });
  };

  const checkPin = (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(pin.trim())) {
      setPinMsg({ type: "danger", text: "Enter a valid 6-digit PIN code." });
      return;
    }
    // The pincode is checked for format only. We do not invent delivery dates.
    setPinMsg({
      type: "success",
      text: `We deliver to ${pin.trim()} across India. After your fitting, standard atelier dispatch takes 10–14 working days.`,
    });
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!token) {
      navigate("/login", { state: { returnTo: `/product/${product.id}` } });
      return;
    }
    if (reviewForm.comment.trim().length < 10) {
      setReviewMsg({ type: "danger", text: "Please write at least 10 characters." });
      return;
    }
    setReviewBusy(true);
    setReviewMsg({ type: "", text: "" });
    try {
      const response = await fetch(API_URL(`products/${product.id}/reviews`), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reviewForm),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save your review.");
      setReviewMsg({ type: "success", text: data.message });
      setReviewForm({ rating: 5, title: "", comment: "" });
    } catch (err) {
      setReviewMsg({ type: "danger", text: err.message });
    } finally {
      setReviewBusy(false);
    }
  };

  const reminders = useCallback(
    () => recent.filter((item) => String(item.id) !== String(id)).slice(0, 4),
    [recent, id]
  );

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

  const configuredSizes = Array.isArray(product.sizes)
    ? product.sizes
    : (product.sizes || "").split(",");
  const sizes = configuredSizes.map((value) => value.trim()).filter(Boolean);
  const colours = uniqueCommaSeparatedValues(product.colors);
  const specifications =
    product.specifications &&
    typeof product.specifications === "object" &&
    !Array.isArray(product.specifications)
      ? product.specifications
      : {};
  const specificationRows = [
    ["Material & composition", specifications.materialDetails || product.fabric],
    ["Buttons / hardware", specifications.buttonsHardware],
    ["Collar / neckline & closure", specifications.necklineClosure],
    ["Lining & construction", specifications.liningConstruction],
    ["Fit & dimensions", specifications.fitDimensions],
    ["Craftsmanship & finish", specifications.craftsmanship],
    ["Care instructions", specifications.careInstructions],
  ].filter(([, value]) => typeof value === "string" && value.trim());

  const showingColourway = galleryItems.length === 1 && galleryItems[0].key.startsWith("colour-");
  const colourThumb = (option) =>
    product.color_images?.[option] ||
    (Array.isArray(product.image_entries)
      ? product.image_entries.find(
          (entry) =>
            entry.image_path &&
            String(entry.variant_color || "").trim().toLowerCase() ===
              String(option).trim().toLowerCase()
        )?.image_path
      : "") ||
    "";
  const saved = isWishlisted(product.id);
  const recentlyViewed = reminders();

  const accordion = (key, title, body) => (
    <div className="pd-accordion" key={key}>
      <button
        type="button"
        className={"pd-accordion-head" + (openAccordion === key ? " open" : "")}
        aria-expanded={openAccordion === key}
        onClick={() => setOpenAccordion(openAccordion === key ? "" : key)}
      >
        {title}
        <span aria-hidden="true">{openAccordion === key ? "−" : "+"}</span>
      </button>
      {openAccordion === key && <div className="pd-accordion-body">{body}</div>}
    </div>
  );

  return (
    <section className="pd-section section-padding">
      <div className="container">
        <Link to="/products" className="pd-back">
          &larr; Back to Products
        </Link>

        <div className="row g-4 align-items-start mt-2">
          <div className="col-lg-6 fade-in-section">
            <div className="pd-image-container">
              <div className="pd-gallery-layout">
                {galleryItems.length > 1 && (
                  <div className="pd-view-thumbnails" aria-label="Product images">
                    {galleryItems.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className={`pd-view-thumb ${
                          activeImage === item.path ? "active" : ""
                        }`}
                        onClick={() => handleThumbnailSelect(item)}
                        onMouseEnter={() => handleThumbnailSelect(item)}
                        aria-label={item.ariaLabel}
                        aria-pressed={activeImage === item.path}
                      >
                        <img
                          src={productImageUrl(item.path)}
                          alt={item.ariaLabel}
                          className="pd-view-thumb-img"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>
                )}
              <div
                ref={mainImageRef}
                className={
                  "pd-main-image-wrap" +
                  (zoomed ? " is-zoomed" : "") +
                  (dragging ? " is-dragging" : "") +
                  (isViewerFullscreen ? " is-fullscreen" : "")
                }
                onPointerDown={startDrag}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onPointerLeave={endDrag}
              >
                  <img
                    src={productImageUrl(activeImage || product.image)}
                    alt={product.name}
                    className="pd-main-image"
                    style={{ transformOrigin: zoomOrigin }}
                    draggable={false}
                  />
                  <button
                    type="button"
                    className="pd-zoom-btn"
                    onClick={() => setZoomed((previous) => !previous)}
                    aria-pressed={zoomed}
                  >
                    {zoomed ? "Zoom out" : "Zoom in"}
                  </button>
                  <button
                    type="button"
                    className="pd-wishlist-btn"
                    onClick={() => toggleItem(product)}
                    aria-pressed={saved}
                    aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    {saved ? "♥ Saved" : "♡ Wishlist"}
                  </button>
                  <button
                    type="button"
                    className="pd-fullscreen-btn"
                    onClick={toggleViewerFullscreen}
                    aria-label="Open full screen viewer"
                  >
                    {isViewerFullscreen ? "⤡" : "⛶"}
                  </button>
              </div>
              </div>
            </div>

            <p className="pd-photo-note">
              {showingColourway
                ? `Photograph of the ${colour} colourway. Photography is illustrative; confirm the exact fabric shade with the atelier.`
                : "Photography is illustrative; your bespoke piece is made to your measurements and fabric choice."}
            </p>
          </div>

          <div className="col-lg-6 fade-in-section">
            <span className="pd-category">{product.category}</span>
            <h1 className="pd-name">{product.name}</h1>
            <p className="pd-sku">
              SKU: {product.sku || `TNT-${String(product.id).padStart(3, "0")}`}
              {product.gender ? ` · ${product.gender}` : ""}
              {product.collection ? ` · ${product.collection}` : ""}
            </p>
            <div className="pd-rating-row">
              <StarRating value={Number(reviewSummary.average) || 0} />
              <span className="pd-rating-text">
                {reviewSummary.count > 0
                  ? `${reviewSummary.average} / 5 (${reviewSummary.count} review${reviewSummary.count === 1 ? "" : "s"})`
                  : "No reviews yet"}
              </span>
            </div>
            <p className="pd-price">
              {Number(product.price) > 0
                ? `₹${Number(product.price).toLocaleString("en-IN")}`
                : "Price on request"}
              {Number(product.stock) > 0 && (
                <span className="pd-price-note">Inclusive of all taxes</span>
              )}
            </p>
            <p className="pd-desc">{product.description}</p>

            <div className="pd-block">
              <h2 className="pd-label">Select Size</h2>
              <div className="d-flex flex-wrap gap-2">
                {sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`pd-option ${size === option ? "selected" : ""}`}
                    onClick={() => setSize(option)}
                    aria-pressed={size === option}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-block">
              <h2 className="pd-label">
                Colour{colour ? <span className="pd-colour-selected">: {colour}</span> : ""}
              </h2>
              <div className="pd-colour-options" role="group" aria-label="Select colour">
                {colours.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`pd-colour-option ${colour === option ? "selected" : ""}`}
                    onClick={() => setColour(option)}
                    aria-label={`Select ${option} colour`}
                    aria-pressed={colour === option}
                    title={option}
                  >
                    {colourThumb(option) ? (
                      <img
                        className="pd-colour-thumb"
                        src={productImageUrl(colourThumb(option))}
                        alt=""
                        loading="lazy"
                      />
                    ) : (
                      <span
                        className="pd-colour-dot"
                        style={getColourSwatch(option)}
                        aria-hidden="true"
                      />
                    )}
                    <span>{option}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-block">
              <h2 className="pd-label">Quantity</h2>
              <div className="pd-qty">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                  disabled={quantity >= 20}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Pincode availability check (format only, no invented dates) */}
            <div className="pd-pin-block">
              <h2 className="pd-label">Check Delivery</h2>
              <form className="pd-pin-form" onSubmit={checkPin} noValidate>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  className="form-control"
                  placeholder="Enter 6-digit PIN code"
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value.replace(/\D/g, "").slice(0, 6));
                    setPinMsg({ type: "", text: "" });
                  }}
                  aria-label="PIN code"
                />
                <button type="submit" className="btn btn-tantu-outline">
                  Check
                </button>
              </form>
              {pinMsg.text && (
                <p className={`pd-pin-msg ${pinMsg.type}`} role="status">
                  {pinMsg.text}
                </p>
              )}
            </div>

            <section className="pd-spec-card" aria-labelledby="pd-spec-title">
              <h2 id="pd-spec-title">Product details</h2>
              {Object.keys(specifications).length > 0 && (
                <p className="pd-spec-status">
                  {specifications.isSuggested === false
                    ? "Atelier-confirmed specifications"
                    : "Suggested specifications — confirm exact details with the atelier"}
                </p>
              )}
              <dl className="pd-spec-grid">
                <div>
                  <dt>Size options</dt>
                  <dd>{sizes.length ? sizes.join(" · ") : "Contact the atelier"}</dd>
                </div>
                <div className="pd-spec-wide">
                  <dt>Selected colour details</dt>
                  <dd className="pd-spec-colourways">
                    {colour ? (
                      <small>
                        {specifications.colourwayDetails?.[colour] ||
                          `Confirm the ${colour} fabric tone and trim against a physical swatch.`}
                      </small>
                    ) : (
                      <span className="pd-spec-prompt">
                        Select a colour to view its details.
                      </span>
                    )}
                  </dd>
                </div>
                {specificationRows.map(([label, value]) => (
                  <div key={label} className="pd-spec-row">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {message.text && (
              <p
                className={`pd-message ${
                  message.type === "success" ? "pd-message-success" : "pd-message-error"
                }`}
                role="status"
              >
                {message.text}{" "}
                {message.type === "success" && (
                  <Link to="/cart" className="pd-message-link">
                    View cart
                  </Link>
                )}
              </p>
            )}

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
              <button
                type="button"
                className={"btn btn-tantu-outline" + (saved ? " active" : "")}
                onClick={() => toggleItem(product)}
                aria-pressed={saved}
              >
                {saved ? "♥ Saved" : "♡ Add to Wishlist"}
              </button>
            </div>

            <div className="pd-atelier-perks">
              <div>
                <strong>28-Point Fit</strong>
                <span>Cut to your measurements</span>
              </div>
              <div>
                <strong>2 Trial Fittings</strong>
                <span>Included before delivery</span>
              </div>
              <div>
                <strong>Atelier Craft</strong>
                <span>Finished by master cutters</span>
              </div>
            </div>

            <div className="pd-accordions mt-4">
              {accordion(
                "details",
                "Fabric & care",
                <ul className="pd-accordion-list">
                  <li>Fabric: {product.fabric || "Confirmed with the atelier"}</li>
                  <li>
                    Care:{" "}
                    {specifications.careInstructions ||
                      "Dry clean only. Store on a shaped hanger away from direct sunlight."}
                  </li>
                  <li>
                    Finish:{" "}
                    {specifications.craftsmanship ||
                      "Hand-finished by master cutters in the Vadodara atelier."}
                  </li>
                </ul>
              )}
              {accordion(
                "delivery",
                "Delivery & returns",
                <ul className="pd-accordion-list">
                  <li>Made to measure and dispatched in 10–14 working days after fitting.</li>
                  <li>Two trial fittings are included in the atelier.</li>
                  <li>
                    Alterations within 30 days of delivery are included; contact
                    the atelier to arrange them.
                  </li>
                </ul>
              )}
              {accordion(
                "services",
                "Tailoring services",
                <p className="mb-0">
                  Need a fabric consultation or a fully bespoke commission?{" "}
                  <Link to="/services">Explore the eight atelier services</Link> or{" "}
                  <Link to="/contact">book a fitting</Link>.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="pd-reviews-section" id="reviews">
          <div className="row g-4">
            <div className="col-lg-5">
              <h2 className="pd-reviews-title">Ratings &amp; Reviews</h2>
              <div className="pd-review-summary">
                <div className="pd-review-average">
                  <strong>{reviewSummary.count > 0 ? reviewSummary.average : "—"}</strong>
                  <span>out of 5</span>
                  <StarRating value={Number(reviewSummary.average) || 0} />
                  <small>{reviewSummary.count} approved review{reviewSummary.count === 1 ? "" : "s"}</small>
                </div>
                <div className="pd-review-bars">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const total = reviewSummary.count || 1;
                    const value = reviewSummary.distribution?.[star] || 0;
                    return (
                      <div className="pd-review-bar-row" key={star}>
                        <span>{star} ★</span>
                        <span className="pd-review-bar">
                          <span style={{ width: `${(value / total) * 100}%` }} />
                        </span>
                        <span>{value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <form className="pd-review-form" onSubmit={submitReview} noValidate>
                <h3>Write a Review</h3>
                {!user && (
                  <p className="pd-review-login">
                    <Link to="/login" state={{ returnTo: `/product/${product.id}` }}>
                      Log in
                    </Link>{" "}
                    to review this garment.
                  </p>
                )}
                {reviewMsg.text && (
                  <div className={`alert alert-${reviewMsg.type}`} role="status">
                    {reviewMsg.text}
                  </div>
                )}
                <label className="form-label">Your rating</label>
                <StarRating
                  value={reviewForm.rating}
                  readOnly={false}
                  onChange={(rating) => setReviewForm({ ...reviewForm, rating })}
                  size={26}
                />
                <label className="form-label mt-2" htmlFor="review-title">Title (optional)</label>
                <input
                  id="review-title"
                  className="form-control"
                  value={reviewForm.title}
                  onChange={(event) => setReviewForm({ ...reviewForm, title: event.target.value })}
                  maxLength={180}
                />
                <label className="form-label mt-2" htmlFor="review-comment">Your review</label>
                <textarea
                  id="review-comment"
                  className="form-control"
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })}
                  required
                />
                <button type="submit" className="btn btn-tantu-primary mt-2" disabled={reviewBusy}>
                  {reviewBusy ? "Submitting…" : "Submit for Moderation"}
                </button>
                <p className="pd-review-fine mb-0">
                  Reviews are checked by the atelier before they appear. The
                  verified-purchase label is only shown for paid orders.
                </p>
              </form>
            </div>

            <div className="col-lg-7">
              {reviews.length === 0 ? (
                <div className="pd-review-empty">
                  <h3>No approved reviews yet</h3>
                  <p className="mb-0">
                    Be the first to share how your TANTU garment fits and feels.
                  </p>
                </div>
              ) : (
                <div className="pd-review-list">
                  {reviews.map((review) => (
                    <article key={review.id} className="pd-review-card">
                      <div className="pd-review-card-head">
                        <strong>{review.name}</strong>
                        {Number(review.verified_purchase) === 1 && (
                          <span className="pd-verified">✓ Verified Purchase</span>
                        )}
                      </div>
                      <StarRating value={review.rating} />
                      {review.title && <h4>{review.title}</h4>}
                      <p className="mb-1">{review.comment}</p>
                      <small className="text-muted">{formatShortDate(review.created_at)}</small>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="pd-related-section">
            <div className="home-shelf-head">
              <div>
                <p className="section-subtitle">You May Also Like</p>
                <h2 className="section-title mb-2">Related Garments</h2>
                <div className="gold-divider mb-0"></div>
              </div>
              <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="btn btn-tantu-outline">
                More {product.category} &rarr;
              </Link>
            </div>
            <div className="row g-4">
              {related.map((item) => (
                <div key={item.id} className="col-6 col-lg-3">
                  <ProductCard product={item} onQuickView={setQuickView} compact />
                </div>
              ))}
            </div>
          </section>
        )}

        {recentlyViewed.length > 0 && (
          <section className="pd-related-section">
            <h2 className="pd-recent-title">Recently Viewed</h2>
            <div className="pd-recent-row">
              {recentlyViewed.map((item) => (
                <Link key={item.id} to={`/product/${item.id}`} className="pd-recent-card">
                  {item.image ? (
                    <img src={productImageUrl(item.image)} alt={item.name} loading="lazy" />
                  ) : (
                    <div className="pd-recent-placeholder">✂</div>
                  )}
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {quickView && (
        <QuickView product={quickView} onClose={() => setQuickView(null)} />
      )}
    </section>
  );
}

export default ProductDetails;
