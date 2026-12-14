import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { productImageUrl } from "../services/api";
import "./Cart.css";

// Cart: shows selected garments with size, colour, quantity, unit price and totals.
function Cart() {
  const {
    items,
    savedItems,
    removeItem,
    updateQty,
    saveForLater,
    moveToCart,
    removeSaved,
    clearCart,
    count,
    subtotal,
    loading,
    error,
    notice,
  } = useCart();

  if (loading) {
    return (
      <section className="cart-section section-padding">
        <div className="container text-center py-5">
          <div className="spinner-border text-secondary" role="status">
            <span className="visually-hidden">Loading your cart...</span>
          </div>
          <p className="text-muted mt-3">Loading your cart...</p>
        </div>
      </section>
    );
  }

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <section className="cart-section section-padding">
        <div className="container text-center py-5">
          {notice && (
            <div className="alert alert-info text-start mx-auto" role="status" style={{ maxWidth: 640 }}>
              {notice}
            </div>
          )}
          <h2 className="section-title">Your Cart is Empty</h2>
          <p className="text-muted mb-4">
            Browse the collection and add a garment you love. Your selection is
            saved on this device.
          </p>
          <Link to="/products" className="btn btn-tantu-primary">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Your Selection</p>
          <h2 className="section-title">Shopping Cart</h2>
          <div className="gold-divider mx-auto"></div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {notice && (
          <div className="alert alert-info" role="status">
            {notice}
          </div>
        )}

        <div className="row g-4">
          {/* Left: list of cart items */}
          <div className="col-lg-8">
            {items.length === 0 && (
              <div className="alert alert-info">
                Your cart is empty. Move a saved item back to the cart below to
                continue.
              </div>
            )}

            {items.map((item, index) => (
              <div
                key={item.cartItemId || `${item.id}-${item.size}-${item.colour}`}
                className="cart-item"
              >
                <Link to={`/product/${item.id}`}>
                  {item.image ? (
                    <img
                      src={productImageUrl(item.image)}
                      alt={item.name}
                      className="cart-item-img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="cart-item-img cart-item-placeholder" aria-hidden="true">
                      ✂
                    </div>
                  )}
                </Link>
                <div className="cart-item-info">
                  <Link
                    to={`/product/${item.id}`}
                    className="text-decoration-none"
                  >
                    <h5 className="cart-item-name">{item.name}</h5>
                  </Link>
                  <p className="cart-item-sku mb-1">
                    SKU: {item.sku || `TNT-${String(item.id).padStart(3, "0")}`}
                  </p>
                  <p className="cart-item-meta mb-1">
                    Size: {item.size || "—"} &nbsp;|&nbsp; Colour:{" "}
                    {item.colour || "—"}
                  </p>
                  <p className="cart-item-price mb-2">
                    {item.price > 0
                      ? `₹${Number(item.price).toLocaleString("en-IN")} each · ₹${(
                          item.price * item.qty
                        ).toLocaleString("en-IN")} total`
                      : "Price confirmed at checkout"}
                  </p>
                  <div className="cart-qty" aria-label={`Quantity for ${item.name}`}>
                    <button
                      type="button"
                      onClick={() => updateQty(index, item.qty - 1)}
                      disabled={item.qty <= 1}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(index, item.qty + 1)}
                      disabled={item.qty >= 20}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => saveForLater(index)}
                  >
                    Save for Later
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeItem(index)}
                    aria-label={`Remove ${item.name} from cart`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

            <div className="d-flex flex-wrap justify-content-between gap-2 mt-3">
              <Link to="/products" className="btn btn-tantu-outline">
                &larr; Continue Shopping
              </Link>
              {items.length > 0 && (
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={clearCart}
                >
                  Clear Cart
                </button>
              )}
            </div>

            {savedItems.length > 0 && (
              <div className="saved-later mt-5">
                <h3 className="saved-later-title">
                  Saved for Later ({savedItems.length})
                </h3>
                {savedItems.map((item, index) => (
                  <div
                    key={`saved-${item.id}-${item.size}-${item.colour}-${index}`}
                    className="cart-item saved-item"
                  >
                    <Link to={`/product/${item.id}`}>
                      {item.image ? (
                        <img
                          src={productImageUrl(item.image)}
                          alt={item.name}
                          className="cart-item-img"
                          loading="lazy"
                        />
                      ) : (
                        <div className="cart-item-img cart-item-placeholder" aria-hidden="true">
                          ✂
                        </div>
                      )}
                    </Link>
                    <div className="cart-item-info">
                      <Link to={`/product/${item.id}`} className="text-decoration-none">
                        <h5 className="cart-item-name">{item.name}</h5>
                      </Link>
                      <p className="cart-item-meta mb-1">
                        Size: {item.size || "—"} &nbsp;|&nbsp; Colour:{" "}
                        {item.colour || "—"}
                      </p>
                      <p className="cart-item-sku mb-0">
                        Quantity saved: {item.qty}
                      </p>
                    </div>
                    <div className="cart-item-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-tantu-primary"
                        onClick={() => moveToCart(index)}
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeSaved(index)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: order summary. The server confirms every amount at checkout. */}
          <div className="col-lg-4">
            <div className="cart-summary">
              <h4 className="cart-summary-title">Order Summary</h4>
              <div className="cart-summary-row">
                <span>Garments selected</span>
                <strong>{items.length}</strong>
              </div>
              <div className="cart-summary-row">
                <span>Total quantity</span>
                <strong>{count}</strong>
              </div>
              <hr />
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
              </div>
              <div className="cart-summary-row">
                <span>Shipping</span>
                <strong>{subtotal > 0 ? "Free" : "—"}</strong>
              </div>
              <div className="cart-summary-row cart-total">
                <span>Order Total</span>
                <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
              </div>
              <p className="cart-summary-note">
                Each piece is cut to your measurements. The server recalculates
                this total before payment, so the amount you approve is always
                the atelier price.
              </p>
              <Link
                to="/payment"
                className="btn btn-tantu-gold w-100 mt-3"
                aria-disabled={items.length === 0}
                onClick={(event) => {
                  if (items.length === 0) event.preventDefault();
                }}
              >
                Proceed to Checkout
              </Link>
              <Link to="/contact" className="btn btn-tantu-primary w-100 mt-2">
                Book a Fitting First
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Cart;
