import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { API_URL, productImageUrl } from "../services/api";
import { uniqueCommaSeparatedValues } from "../utils/productOptions";
import "./ProductDetails.css";

const colourSwatches = {
  "Heritage Green": "#245744",
  Emerald: "#08734f",
  Charcoal: "#454545",
  Grey: "#858585",
  Black: "#242321",
  Ivory: "#f4efdf",
  Gold: "#c5a15a",
  Maroon: "#762f3d",
  Champagne: "#dfc9a1",
  "Champagne Beige": "#dfc9a1",
  "Muted Gold": "#c5a15a",
  Teal: "#137d7b",
  Navy: "#26395b",
  Burgundy: "#792d3c",
  "Midnight Blue": "#202d4d",
  "Light Grey": "#b7b9b8",
  White: "#fff",
  Blue: "#527ca9",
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
  "Ochre Check": "#b88a4d",
  Silver: "#bdc2c7",
  Multicolor:
    "conic-gradient(#2c6e49, #e1b54a, #a3263e, #316ca5, #73528d, #2c6e49)",
};

function getColourSwatch(colour) {
  return { background: colourSwatches[colour] || "#dedbd3" };
}

function findColourForImage(product, image) {
  if (!product?.color_images) return "";
  const target = productImageUrl(image);
  const match = Object.entries(product.color_images).find(
    ([, variantImage]) => productImageUrl(variantImage) === target
  );
  return match?.[0] || "";
}

// ProductDetails: Opens when a customer clicks a product card.
// It reads the product id from the URL, fetches that product from MySQL,
// and lets the customer choose size, colour
// and quantity before adding it to the cart.
function ProductDetails() {
  // useParams() gives us the :id value from the URL (/product/:id)
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The currently shown image (for the 5-photo gallery)
  const [activeImage, setActiveImage] = useState("");

  // Customer choices
  const [size, setSize] = useState("");
  const [colour, setColour] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

   // Fetch the selected product from the same database-backed catalogue.
  useEffect(() => {
    if (!id) return;
    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
         const response = await fetch(
           API_URL(`products/${id}`)
         );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || data.message || "Product not found.");
        }
        setProduct(data);
      } catch (err) {
        setProduct(null);
        setError(err.message || "Could not load this product. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // When a product loads, show its first image in the gallery
  useEffect(() => {
    if (product) {
      const first =
        product.images && product.images.length > 0
          ? product.images[0]
          : product.image;
      setActiveImage(productImageUrl(first));
      setSize("");
      setColour("");
      setQuantity(1);
      setMessage("");
    }
  }, [product]);

  useEffect(() => {
    const variantImage = product?.color_images?.[colour];
    if (variantImage) {
      setActiveImage(productImageUrl(variantImage));
    }
  }, [colour, product]);

  // Decide which sizes to show based on the product category
  const getSizes = (category) => {
    const c = (category || "").toLowerCase();
    if (c.includes("accessor")) return ["Free Size"];
    if (c.includes("shirt") || c.includes("kurta"))
      return ["38", "40", "42", "44", "46"];
    return ["XS", "S", "M", "L", "XL", "XXL"];
  };

  // Add to Cart: check that size and colour are selected first
  const handleAddToCart = (buyNow = false) => {
    if (product.availability === "Out of Stock") {
      setMessage("This product is currently out of stock.");
      return;
    }
    if (!size) {
      setMessage("Please select a size first.");
      return;
    }
    if (!colour) {
      setMessage("Please select a colour first.");
      return;
    }
    setMessage("");
    const purchaseItems = [
      {
        name: product.name,
        size,
        colour,
        qty: quantity,
      },
    ];
    if (!user) {
      navigate("/login", {
        state: {
          returnTo: "/contact",
          pendingItem: { product, size, colour, quantity },
          purchaseItems,
        },
      });
      return;
    }

    addItem(product, size, colour, quantity);
    if (buyNow) {
      navigate("/contact", { state: { purchaseItems } });
    } else {
      setMessage("Added to cart successfully.");
    }
  };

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
  const savedColourDetail = specifications.colourwayDetails?.[colour] || "";
  const matchingColourPrefix = [
    `${colour} shade option`,
    `pattern option ${colour}`,
  ].find((prefix) => savedColourDetail.toLowerCase().startsWith(prefix.toLowerCase()));
  const selectedColourDetail = matchingColourPrefix
    ? savedColourDetail.slice(matchingColourPrefix.length).replace(/^[;,:.\s-]+/, "")
    : savedColourDetail ||
      `Confirm the ${colour} fabric tone and trim against a physical swatch.`;

  return (
    <section className="pd-section section-padding">
      <div className="container">
        {/* Back link */}
        <Link to="/products" className="pd-back">
          &larr; Back to Products
        </Link>

        <div className="row g-4 align-items-start mt-2">
          {/* Left: Product image gallery */}
          <div className="col-lg-6 fade-in-section">
            <div className="pd-image-frame">
              <img
                src={activeImage || productImageUrl(product.image)}
                alt={product.name}
                className="pd-image"
              />
              {colour && (
                <span className="pd-active-colour-pill">
                  Colourway: {colour}
                </span>
              )}
            </div>

            {/* Thumbnail gallery */}
            <div className="pd-gallery">
              {(product.images && product.images.length > 0
                ? product.images
                : [product.image]
              ).map((img, index) => (
                <button
                  key={index}
                  type="button"
                  className={`pd-thumb ${
                    activeImage === productImageUrl(img) ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveImage(productImageUrl(img));
                    const selectedColour = findColourForImage(product, img);
                    if (selectedColour) setColour(selectedColour);
                  }}
                >
                  <img
                    src={productImageUrl(img)}
                    alt={`${product.name} view ${index + 1}`}
                  />
                </button>
              ))}
            </div>
            <p className="pd-photo-note">
              Licensed stock photography is illustrative; your bespoke garment
              is made to your selected specifications.
            </p>
          </div>

          {/* Right: Product information and choices */}
          <div className="col-lg-6 fade-in-section">
            <span className="pd-category">{product.category}</span>
            <h2 className="pd-name">{product.name}</h2>
            <p className="pd-price">
              &#8377;{Number(product.price).toLocaleString("en-IN")}
            </p>
            <p className={`pd-stock ${product.availability === "Out of Stock" ? "unavailable" : ""}`}>
              {product.availability || "In Stock"}
            </p>
            <p className="pd-desc">{product.description}</p>

            {/* Size selection */}
            <div className="pd-block">
              <h6 className="pd-label">Select Size</h6>
              <div className="d-flex flex-wrap gap-2">
                {(sizes.length ? sizes : getSizes(product.category)).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`pd-option ${size === s ? "selected" : ""}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Colour selection */}
            <div className="pd-block">
              <h6 className="pd-label">Select Colour</h6>
              <div className="pd-colour-options" role="group" aria-label="Select colour">
                {(colours.length
                  ? colours
                  : ["Heritage Green", "Champagne Beige", "Charcoal", "Muted Gold"]
                ).map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`pd-colour-option ${colour === c ? "selected" : ""}`}
                    onClick={() => setColour(c)}
                    aria-label={`Select ${c} colour`}
                    aria-pressed={colour === c}
                  >
                    <span className="pd-colour-dot" style={getColourSwatch(c)} aria-hidden="true" />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity selector */}
            <div className="pd-block">
              <h6 className="pd-label">Quantity</h6>
              <div className="pd-qty">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <section className="pd-spec-card" aria-labelledby="pd-spec-title">
              <h3 id="pd-spec-title">Product details</h3>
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
                      <small>{selectedColourDetail}</small>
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

            {/* Feedback message */}
            {message && <p className="pd-message">{message}</p>}

            {/* Action buttons */}
            <div className="d-flex flex-wrap gap-3 mt-3">
              <button
                type="button"
                className="btn btn-tantu-primary"
                onClick={() => handleAddToCart(false)}
                disabled={product.availability === "Out of Stock"}
              >
                Add to Cart
              </button>
              <button
                type="button"
                className="btn btn-tantu-gold"
                onClick={() => handleAddToCart(true)}
                disabled={product.availability === "Out of Stock"}
              >
                Buy Now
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
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;