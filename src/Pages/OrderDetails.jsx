import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../services/api";
import { formatDate } from "../utils/catalog";
import "./Account.css";

const STEP_SEQUENCE = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

function OrderDetails() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelMsg, setCancelMsg] = useState({ type: "", text: "" });
  const [cancelBusy, setCancelBusy] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(API_URL(`account/orders/${id}`), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not load the order.");
      setData(payload);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (!user) {
      navigate("/login", { state: { returnTo: `/account/orders/${id}` }, replace: true });
      return;
    }
    load();
  }, [user, navigate, id, load]);

  const cancelOrder = async () => {
    if (!window.confirm("Cancel this order? This cannot be undone.")) return;
    setCancelBusy(true);
    setCancelMsg({ type: "", text: "" });
    try {
      const response = await fetch(API_URL(`account/orders/${id}/cancel`), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not cancel the order.");
      setCancelMsg({ type: "success", text: payload.message });
      load();
    } catch (err) {
      setCancelMsg({ type: "danger", text: err.message });
    } finally {
      setCancelBusy(false);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <section className="account-section section-padding">
        <div className="container">
          <p className="text-muted">Loading order…</p>
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="account-section section-padding">
        <div className="container">
          <div className="alert alert-warning">{error || "Order not found."}</div>
          <Link to="/account?tab=orders" className="btn btn-tantu-outline">
            &larr; Back to My Orders
          </Link>
        </div>
      </section>
    );
  }

  const { order, items, events } = data;
  const cancellable = ["Pending", "Confirmed", "Processing"].includes(order.order_status);
  const currentIndex = STEP_SEQUENCE.indexOf(order.order_status);
  const isCancelled = order.order_status === "Cancelled";

  return (
    <section className="account-section section-padding">
      <div className="container">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
          <div>
            <p className="section-subtitle">Order #{order.id}</p>
            <h1 className="section-title">Order Details</h1>
            <p className="account-email mb-0">Placed {formatDate(order.created_at)}</p>
          </div>
          <Link to="/account?tab=orders" className="btn btn-tantu-outline">
            &larr; All Orders
          </Link>
        </div>

        {cancelMsg.text && (
          <div className={`alert alert-${cancelMsg.type}`} role="status">
            {cancelMsg.text}
          </div>
        )}

        <div className="order-detail-grid">
          <div>
            <div className="order-detail-card">
              <h2 className="order-detail-title">Garments</h2>
              {items.map((item) => (
                <div className="order-item-row" key={item.id}>
                  <div className="order-item-thumb" aria-hidden="true">✂</div>
                  <div className="flex-grow-1">
                    <Link to={`/product/${item.product_id}`} className="text-decoration-none">
                      <strong className="text-dark">{item.product_name || `Product #${item.product_id}`}</strong>
                    </Link>
                    <p className="order-item-meta mb-0">
                      Size: {item.size || "—"} · Colour: {item.color || "—"} · Qty: {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
              <p className="account-fine mt-3 mb-0">
                Payment status: <strong>{order.payment_status}</strong>
                {order.razorpay_payment_id ? ` · Ref ${order.razorpay_payment_id}` : ""}
              </p>
            </div>

            <div className="order-detail-card mt-3">
              <h2 className="order-detail-title">Delivery Address</h2>
              <p className="mb-1"><strong>{order.name}</strong></p>
              <p className="mb-1 text-muted">{order.address}</p>
              <p className="mb-1 text-muted">
                {order.city}, {order.state} — {order.pincode}
              </p>
              <p className="mb-1 text-muted">Phone: {order.phone}</p>
              <p className="mb-1 text-muted">Email: {order.email}</p>
              {order.delivery_method && (
                <p className="mb-0 text-muted">Delivery: {order.delivery_method}</p>
              )}
              {order.notes && <p className="account-fine mt-2 mb-0">Notes: {order.notes}</p>}
            </div>
          </div>

          <div>
            <div className="order-detail-card">
              <h2 className="order-detail-title">Status</h2>
              <p className="mb-2">
                <span className={`order-status status-${isCancelled ? "cancelled" : "pending"}`}>
                  {order.order_status}
                </span>
              </p>
              {!isCancelled && (
                <div className="order-progress mb-3" aria-hidden="true">
                  {STEP_SEQUENCE.map((step, index) => (
                    <span
                      key={step}
                      className={
                        "order-progress-dot" +
                        (currentIndex >= index ? " done" : "")
                      }
                      title={step}
                    />
                  ))}
                </div>
              )}

              {events.length > 0 ? (
                <ul className="timeline">
                  {events.map((event, index) => (
                    <li key={`${event.created_at}-${index}`}>
                      <strong>{event.status}</strong>
                      {event.note ? ` — ${event.note}` : ""}
                      <span className="timeline-time">{formatDate(event.created_at)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="timeline-empty">No tracking updates recorded yet.</p>
              )}

              {cancellable && (
                <button
                  type="button"
                  className="btn btn-outline-danger w-100 mt-2"
                  onClick={cancelOrder}
                  disabled={cancelBusy}
                >
                  {cancelBusy ? "Cancelling…" : "Cancel Order"}
                </button>
              )}
              {!cancellable && !isCancelled && (
                <p className="account-fine mt-2 mb-0">
                  This order can no longer be cancelled online. Please contact the atelier.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrderDetails;
