import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { productImageUrl } from "../services/api";
import "./Cart.css";

// Cart: Shows all products the customer added, with size, colour, quantity,
// the grand total, and a link to the enquiry form (instead of a fake checkout).
function Cart() {
  const { items, removeItem, updateQty, clearCart, total } = useCart();
  const { user } = useAuth();

  if (items.length === 0) {
    return (
      <section className="cart-section section-padding">
        <div className="container text-center py-5">
          <h2 className="section-title">Your Cart is Empty</h2>
          <p className="text-muted mb-4">
            Browse the collection and add something you love.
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

        <div className="row g-4">
          {/* Left: list of cart items */}
          <div className="col-lg-8">
            {items.map((item, index) => (
              <div key={`${item.id}-${item.size}-${item.colour}`} className="cart-item">
                <Link to={`/product/${item.id}`}>
                  <img
                    src={productImageUrl(item.image)}
                    alt={item.name}
                    className="cart-item-img"
                  />
                </Link>
                <div className="cart-item-info">
                  <Link to={`/product/${item.id}`} className="text-decoration-none">
                    <h5 className="cart-item-name">{item.name}</h5>
                  </Link>
                  <p className="cart-item-meta mb-1">
                    Size: {item.size} &nbsp;|&nbsp; Colour: {item.colour}
                  </p>
                  <p className="cart-item-price mb-2">
                    &#8377;{Number(item.price).toLocaleString("en-IN")}
                  </p>
                  <div className="pd-qty">
                    <button
                      type="button"
                      onClick={() => updateQty(index, Math.max(1, item.qty - 1))}
                    >
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(index, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="cart-item-end">
                  <strong>
                    &#8377;{Number(item.price * item.qty).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger mt-2"
                    onClick={() => removeItem(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right: order summary */}
          <div className="col-lg-4">
            <div className="cart-summary">
              <h4 className="cart-summary-title">Order Summary</h4>
              <div className="cart-summary-row">
                <span>Total Items</span>
                <strong>{items.reduce((s, it) => s + it.qty, 0)}</strong>
              </div>
              <hr />
              <div className="cart-summary-row cart-total">
                <span>Total Price</span>
                <strong>&#8377;{Number(total).toLocaleString("en-IN")}</strong>
              </div>
              <Link
                to="/payment"
                state={
                  user
                    ? { purchaseItems: items }
                    : { returnTo: "/payment", purchaseItems: items }
                }
                className="btn btn-tantu-gold w-100 mt-3"
              >
                Proceed to Payment
              </Link>
              <Link to="/contact" className="btn btn-tantu-primary w-100 mt-2">
                Or: Book Fitting / Enquire via WhatsApp
              </Link>
              <button
                type="button"
                className="btn btn-outline-light btn-sm w-100 mt-3 opacity-75"
                onClick={clearCart}
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Cart;