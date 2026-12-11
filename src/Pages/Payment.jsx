import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useRazorpay, createRazorpayOrder } from "../utils/payment";
import "./Payment.css";

// Payment Page: Handles Razorpay payment for cart items
function Payment() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const { razorpayLoaded, openPayment } = useRazorpay();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState(null);

  // Get purchase items from location state (passed from Cart)
  const purchaseItems = location.state?.purchaseItems || items;

  useEffect(() => {
    if (purchaseItems.length === 0) {
      navigate("/cart");
    }
  }, [purchaseItems, navigate]);

  const handlePayment = async () => {
    if (purchaseItems.length === 0) return;
    
    setLoading(true);
    setError("");
    try {
      // Create order on backend
      const orderResponse = await createRazorpayOrder(
        Math.round(total * 100), // Convert to paise
        {
          items: purchaseItems.map(i => `${i.name} (${i.size}/${i.colour}) x${i.qty}`).join(", "),
          user_email: user?.email || "guest",
        }
      );

      const order = orderResponse.order;
      
      // Open Razorpay checkout
      openPayment({
        key: "rzp_test_1DP5mmOlF5G5ag",
        amount: order.amount,
        orderId: order.id,
        name: user?.name || "Customer",
        email: user?.email || "customer@tantu.com",
        phone: user?.phone || "9999999999",
        notes: {
          items: purchaseItems.map(i => `${i.name} (${i.size}/${i.colour}) x${i.qty}`).join(", "),
        },
        onSuccess: async (response) => {
          // Verify payment on backend
          try {
            await fetch("http://localhost:5000/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
              }),
            });
            
            setPaymentDetails({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              amount: total,
              items: purchaseItems.length,
            });
            setSuccess(true);
            clearCart();
          } catch (verifyError) {
            setError("Payment verification failed. Please contact support.");
          }
        },
        onError: (err) => {
          setError(err || "Payment failed or cancelled");
        },
      });
    } catch (err) {
      setError(err.message || "Failed to initiate payment");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <section className="payment-section section-padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card payment-success-card text-center p-5">
                <div className="success-icon mb-4">
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h3 className="text-success mb-3">Payment Successful!</h3>
                <p className="text-muted mb-4">Your payment has been processed successfully.</p>
                
                <div className="payment-details card p-3 mb-4 text-start">
                  <p><strong>Payment ID:</strong> {paymentDetails?.paymentId}</p>
                  <p><strong>Order ID:</strong> {paymentDetails?.orderId}</p>
                  <p><strong>Amount Paid:</strong> ₹{Number(paymentDetails?.amount).toLocaleString("en-IN")}</p>
                  <p><strong>Items:</strong> {paymentDetails?.items}</p>
                </div>
                
                <p className="text-muted small mb-4">
                  A confirmation has been sent to your email/WhatsApp. Our master tailor will contact you for fitting appointment.
                </p>
                
                <div className="d-flex gap-2 justify-content-center">
                  <Link to="/products" className="btn btn-tantu-primary">
                    Continue Shopping
                  </Link>
                  <Link to="/contact" className="btn btn-tantu-gold">
                    Book Fitting
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="payment-section section-padding">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-10 col-lg-8">
            <div className="text-center mb-5 fade-in-section">
              <p className="section-subtitle">Secure Checkout</p>
              <h2 className="section-title">Complete Your Payment</h2>
              <div className="gold-divider mx-auto"></div>
            </div>

            {/* Order Summary */}
            <div className="card order-summary mb-4 fade-in-section">
              <div className="card-header bg-light">
                <h5 className="mb-0">Order Summary</h5>
              </div>
              <div className="card-body">
                {purchaseItems.map((item, index) => (
                  <div key={`${item.id}-${item.size}-${item.colour}`} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <div className="d-flex align-items-center">
                      <img 
                        src={item.image?.startsWith("http") ? item.image : `http://localhost:5000${item.image}`}
                        alt={item.name}
                        className="order-item-img me-3"
                        style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 4 }}
                      />
                      <div>
                        <h6 className="mb-0">{item.name}</h6>
                        <small className="text-muted">Size: {item.size} | Colour: {item.colour} | Qty: {item.qty}</small>
                      </div>
                    </div>
                    <span>₹{Number(item.price * item.qty).toLocaleString("en-IN")}</span>
                  </div>
                ))}
                <div className="d-flex justify-content-between mt-3">
                  <strong>Total</strong>
                  <strong className="text-success">₹{Number(total).toLocaleString("en-IN")}</strong>
                </div>
              </div>
            </div>

            {/* Payment Form */}
            <div className="card payment-form-card fade-in-section">
              <div className="card-header bg-light">
                <h5 className="mb-0">Pay with Razorpay</h5>
              </div>
              <div className="card-body">
                {error && (
                  <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    {error}
                    <button type="button" className="btn-close" data-bs-dismiss="alert"></button>
                  </div>
                )}

                <div className="mb-4">
                  <h6>Payment Methods Available:</h6>
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    <span className="badge bg-light text-dark border px-3 py-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1">
                        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                        <line x1="1" y1="10" x2="23" y2="10"></line>
                      </svg>
                      Credit / Debit Cards
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1">
                        <path d="M12 2a10 10 0 0 1 7.38 16.75M12 2a10 10 0 0 0-7.38 16.75M2 12h20"></path>
                      </svg>
                      UPI (GPay, PhonePe, Paytm)
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        <polyline points="9 22 9 12 15 12 15 22"></polyline>
                      </svg>
                      Net Banking
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1">
                        <path d="M12 2a10 10 0 0 0-10 10c0 4.5 5.5 10 10 10s10-5.5 10-10S16.5 2 12 2z"></path>
                        <path d="M12 6v6l4 2"></path>
                      </svg>
                      Wallets
                    </span>
                    <span className="badge bg-light text-dark border px-3 py-2">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1">
                        <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                        <path d="M16 3v3M8 3v3M12 17v-5M12 12v-5"></path>
                      </svg>
                      EMI
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-tantu-gold w-100 btn-lg py-3"
                  onClick={handlePayment}
                  disabled={loading || !razorpayLoaded}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Initiating Payment...
                    </>
                  ) : !razorpayLoaded ? (
                    "Loading Payment Gateway..."
                  ) : (
                    `Pay ₹${Number(total).toLocaleString("en-IN")} Securely`
                  )}
                </button>

                <p className="text-center text-muted small mt-3">
                  Secured by Razorpay. We don't store your card details.
                  <br />
                  <a href="/contact" className="text-decoration-none">Prefer WhatsApp Enquiry?</a>
                </p>
              </div>
            </div>

            <div className="text-center mt-4">
              <Link to="/cart" className="btn btn-tantu-primary">
                ← Back to Cart
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Payment;