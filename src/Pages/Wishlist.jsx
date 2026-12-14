import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../Components/ProductCard";
import QuickView from "../Components/QuickView";
import "./Wishlist.css";

function Wishlist() {
  const { items, count, removeItem } = useWishlist();
  const { user } = useAuth();
  const [quickView, setQuickView] = useState(null);

  return (
    <section className="wishlist-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Your Edit</p>
          <h1 className="section-title">Wishlist</h1>
          <div className="gold-divider mx-auto"></div>
          <p className="text-muted mb-0">
            {count > 0
              ? `${count} garment${count === 1 ? "" : "s"} saved for later.`
              : "Tap the heart on any garment to keep it here."}
          </p>
        </div>

        {!user && count > 0 && (
          <div className="alert alert-info wishlist-hint" role="status">
            Your wishlist is saved on this device.{" "}
            <Link to="/login">Log in</Link> and it will follow you to any device.
          </div>
        )}

        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon" aria-hidden="true">♡</div>
            <h3>Your wishlist is empty</h3>
            <p>
              Save the pieces you are considering and come back to them when you
              are ready to book a fitting.
            </p>
            <Link to="/products" className="btn btn-tantu-primary">
              Browse the Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="row g-4">
              {items.map((product) => (
                <div key={product.id} className="col-6 col-md-6 col-xl-4">
                  <ProductCard product={product} onQuickView={setQuickView} />
                </div>
              ))}
            </div>
            <div className="d-flex flex-wrap justify-content-between gap-2 mt-5">
              <Link to="/products" className="btn btn-tantu-outline">
                &larr; Continue Shopping
              </Link>
              <div className="d-flex gap-2 flex-wrap">
                {items.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => {
                      if (window.confirm("Remove every garment from your wishlist?")) {
                        items.forEach((item) => removeItem(item.id));
                      }
                    }}
                  >
                    Clear Wishlist
                  </button>
                )}
                <Link to="/cart" className="btn btn-tantu-primary">
                  Go to Cart
                </Link>
              </div>
            </div>
          </>
        )}
      </div>

      {quickView && (
        <QuickView product={quickView} onClose={() => setQuickView(null)} />
      )}
    </section>
  );
}

export default Wishlist;
