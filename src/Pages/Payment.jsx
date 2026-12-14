import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { productImageUrl } from "../services/api";
import {
  createPaymentOrder,
  loadRazorpayScript,
  verifyPayment,
} from "../utils/payment";
import { DELIVERY_METHODS, INDIAN_STATES } from "../utils/catalog";
import "./Payment.css";

// Checkout: five steps — customer, address, delivery method, review, payment.
// The server prices the order and creates a Razorpay order; success is only
// shown after the server verifies the Razorpay signature.
const PROFILE_KEY = "tantu_checkout_profile";

const EMPTY_FORM = {
  name: "",
  mobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pin: "",
  notes: "",
  delivery_method: DELIVERY_METHODS[0].label,
};

const STEP_LABELS = ["Customer", "Address", "Delivery", "Review", "Payment"];
const STEP_ORDER = ["customer", "address", "delivery", "review", "payment"];

function readSavedProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};
  } catch {
    return {};
  }
}

function validateCustomer(form) {
  const errors = {};
  if (!form.name.trim() || form.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  }
  const digits = form.mobile.replace(/\D/g, "");
  const mobile = digits.length > 10 ? digits.slice(-10) : digits;
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    errors.mobile = "Please enter a valid 10-digit Indian mobile number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  return errors;
}

function validateAddress(form) {
  const errors = {};
  if (!form.address.trim() || form.address.trim().length < 10) {
    errors.address = "Please enter your full delivery address.";
  }
  if (!form.city.trim()) errors.city = "Please enter your city.";
  if (!form.state.trim()) errors.state = "Please select your state.";
  if (!/^[1-9]\d{5}$/.test(form.pin.trim())) {
    errors.pin = "Please enter a valid 6-digit PIN code.";
  }
  return errors;
}

function Payment() {
  const { user } = useAuth();
  const { items, count, subtotal, clearCart } = useCart();

  const [form, setForm] = useState(() => {
    const saved = readSavedProfile();
    return {
      ...EMPTY_FORM,
      ...saved,
      name: saved.name || user?.name || "",
      email: saved.email || user?.email || "",
      mobile: saved.mobile || user?.phone || "",
      notes: "",
      delivery_method: saved.delivery_method || DELIVERY_METHODS[0].label,
    };
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [step, setStep] = useState("customer");
  const [quote, setQuote] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const razorpayRef = useRef(null);

  useEffect(() => {
    if (typeof window.scrollTo === "function") window.scrollTo(0, 0);
  }, [step]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const goBack = () => {
    const index = STEP_ORDER.indexOf(step);
    setMessage({ type: "", text: "" });
    if (index > 0) setStep(STEP_ORDER[index - 1]);
  };

  const validateStep = (target) => {
    const errors =
      target === "customer" ? validateCustomer(form) : validateAddress(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setMessage({
        type: "danger",
        text: "Please correct the highlighted fields and try again.",
      });
      const firstField = Object.keys(errors)[0];
      setTimeout(() => document.getElementById(`checkout-${firstField}`)?.focus(), 60);
      return false;
    }
    return true;
  };

  const continueFromCustomer = (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });
    if (validateStep("customer")) setStep("address");
  };

  const continueFromAddress = (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });
    if (validateStep("address")) setStep("delivery");
  };

  const confirmPayment = async (response) => {
    setBusy(true);
    setStep("verifying");
    setMessage({ type: "", text: "" });

    try {
      const verified = await verifyPayment(response);
      setReceipt({
        order: verified.order || null,
        items: Array.isArray(verified.items) ? verified.items : [],
        demo: Boolean(verified.demo),
      });
      setStep("success");
      clearCart();
      razorpayRef.current = null;
    } catch (error) {
      setStep("payment");
      setMessage({
        type: "danger",
        text: `${error.message} Your order is saved as awaiting payment${
          quote?.orderId ? ` (reference #${quote.orderId})` : ""
        }.`,
      });
    } finally {
      setBusy(false);
    }
  };

  const startPayment = async () => {
    if (busy || items.length === 0) return;
    if (!validateStep("customer") || !validateStep("address")) return;

    setBusy(true);
    setMessage({ type: "", text: "" });

    try {
      const data = await createPaymentOrder({
        customer: {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.mobile.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pin.trim(),
          notes: form.notes.trim(),
        },
        delivery_method: form.delivery_method,
        items: items.map((item) => ({
          product_id: item.id,
          size: item.size,
          colour: item.colour,
          quantity: item.qty,
        })),
      });

      const nextQuote = {
        orderId: data.order_id,
        razorpayOrderId: data.order?.id,
        amount: data.order?.amount,
        currency: data.currency || "INR",
        demo: Boolean(data.demo),
        keyId: data.key_id,
        itemCount: data.item_count,
      };
      setQuote(nextQuote);

      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          name: form.name.trim(),
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pin: form.pin.trim(),
          delivery_method: form.delivery_method,
        })
      );

      if (nextQuote.demo) {
        setStep("paying");
        setBusy(false);
        return;
      }

      await loadRazorpayScript();
      if (!window.Razorpay) {
        throw new Error("The payment gateway could not be loaded. Please try again.");
      }

      const checkout = new window.Razorpay({
        key: nextQuote.keyId,
        amount: nextQuote.amount,
        currency: nextQuote.currency,
        name: "TANTU Atelier",
        description: "Bespoke tailoring order",
        order_id: nextQuote.razorpayOrderId,
        prefill: {
          name: form.name.trim(),
          email: form.email.trim(),
          contact: form.mobile.trim(),
        },
        notes: { tantu_order_id: String(nextQuote.orderId) },
        theme: { color: "#173D32" },
        handler: (response) => confirmPayment(response),
        modal: {
          ondismiss: () => {
            setBusy(false);
            setStep("payment");
            setMessage({
              type: "warning",
              text: "Payment was cancelled. Nothing was charged — your order is saved as awaiting payment.",
            });
          },
        },
      });

      razorpayRef.current = checkout;
      setStep("paying");
      setBusy(false);
      checkout.open();
    } catch (error) {
      setBusy(false);
      setStep("payment");
      setMessage({ type: "danger", text: error.message });
    }
  };

  const confirmTestPayment = () => {
    if (!quote) return;
    confirmPayment({
      razorpay_order_id: quote.razorpayOrderId,
      razorpay_payment_id: `pay_demo_${Date.now()}`,
      razorpay_signature: "demo_signature",
    });
  };

  const cancelTestPayment = () => {
    setStep("payment");
    setBusy(false);
    setMessage({
      type: "warning",
      text: "Test payment cancelled. Nothing was charged — your order is saved as awaiting payment.",
    });
  };

  const stepIndex = STEP_ORDER.indexOf(step);

  const renderStepper = () => (
    <ol className="checkout-stepper" aria-label="Checkout progress">
      {STEP_LABELS.map((label, index) => {
        const state =
          index < stepIndex || step === "success"
            ? "done"
            : index === stepIndex
            ? "current"
            : "todo";
        return (
          <li key={label} className={`checkout-step ${state}`}>
            <span className="checkout-step-dot">{index < stepIndex ? "✓" : index + 1}</span>
            <span className="checkout-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );

  // ---- Success (only after the server verified the signature) ----
  if (step === "success" && receipt) {
    return (
      <section className="payment-section section-padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card payment-success-card text-center p-5">
                <div className="success-icon mb-4">
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h2 className="section-title mb-2">Order Confirmed</h2>
                <p className="text-muted mb-4">
                  Your payment was verified by our server. Our atelier will
                  contact you to arrange your fitting.
                </p>

                <div className="payment-details card p-3 mb-4 text-start">
                  <p className="mb-2">
                    <strong>Order reference:</strong> #{receipt.order?.id}
                  </p>
                  <p className="mb-2">
                    <strong>Payment status:</strong> {receipt.order?.payment_status}
                  </p>
                  <p className="mb-2">
                    <strong>Razorpay payment ID:</strong> {receipt.order?.razorpay_payment_id}
                  </p>
                  <p className="mb-2">
                    <strong>Delivery:</strong> {form.delivery_method}
                  </p>
                  <p className="mb-0">
                    <strong>Garments:</strong> {receipt.items.length}
                  </p>
                  {receipt.demo && (
                    <p className="text-warning small mb-0 mt-2">
                      <strong>Test mode:</strong> this payment was simulated. No
                      money was charged.
                    </p>
                  )}
                </div>

                <div className="d-flex gap-2 justify-content-center flex-wrap">
                  {receipt.order?.id && user && (
                    <Link to={`/account/orders/${receipt.order.id}`} className="btn btn-tantu-primary">
                      View Order
                    </Link>
                  )}
                  <Link to="/products" className="btn btn-tantu-outline">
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

  // ---- Empty cart ----
  if (items.length === 0) {
    return (
      <section className="payment-section section-padding">
        <div className="container text-center py-5">
          <h2 className="section-title">Nothing to Check Out</h2>
          <p className="text-muted mb-4">
            Add a garment to your cart before starting the checkout.
          </p>
          <Link to="/products" className="btn btn-tantu-primary">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  // ---- Payment in progress ----
  if (step === "paying" || step === "verifying") {
    return (
      <section className="payment-section section-padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div className="card payment-form-card text-center">
                <div className="card-body">
                  <div className="spinner-border text-success mb-3" role="status">
                    <span className="visually-hidden">Processing payment...</span>
                  </div>
                  <h3 className="section-title">
                    {step === "verifying" ? "Confirming your payment" : "Complete your payment"}
                  </h3>
                  <p className="text-muted mb-4">
                    {step === "verifying"
                      ? "Our server is verifying the Razorpay signature. Please do not close this page."
                      : quote?.demo
                      ? "This is test mode. Razorpay keys are not configured, so confirm the simulated payment below."
                      : "The secure Razorpay window is open. Your amount is shown there before you pay."}
                  </p>

                  {quote?.demo && step === "paying" && (
                    <div className="demo-actions">
                      <button
                        type="button"
                        className="btn btn-tantu-gold w-100"
                        onClick={confirmTestPayment}
                        disabled={busy}
                      >
                        Confirm Test Payment
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary w-100 mt-2"
                        onClick={cancelTestPayment}
                        disabled={busy}
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  <p className="text-muted small mt-4 mb-0">
                    Order reference #{quote?.orderId} &bull; {count} garment
                    {count === 1 ? "" : "s"}
                  </p>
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
        <div className="text-center mb-4 fade-in-section">
          <p className="section-subtitle">Secure Checkout</p>
          <h2 className="section-title">Complete Your Order</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="text-muted mx-auto mb-0" style={{ maxWidth: 640 }}>
            Five short steps. The amount is quoted securely on our server and
            shown in the Razorpay window before you pay. We never see or store
            your card details.
          </p>
        </div>

        {renderStepper()}

        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card payment-form-card">
              <div className="card-header bg-light d-flex justify-content-between align-items-center">
                <h5 className="mb-0">{STEP_LABELS[Math.max(0, stepIndex)]}</h5>
                <span className="checkout-step-count">
                  Step {stepIndex + 1} of 5
                </span>
              </div>
              <div className="card-body">
                {message.text && (
                  <div className={`alert alert-${message.type}`} role="alert">
                    {message.text}
                  </div>
                )}

                {step === "customer" && (
                  <form onSubmit={continueFromCustomer} noValidate>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label htmlFor="checkout-name" className="form-label">Full Name *</label>
                        <input
                          id="checkout-name"
                          name="name"
                          type="text"
                          className={`form-control tantu-input ${fieldErrors.name ? "is-invalid" : ""}`}
                          value={form.name}
                          onChange={handleChange}
                          autoComplete="name"
                          required
                        />
                        {fieldErrors.name && <div className="invalid-feedback">{fieldErrors.name}</div>}
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="checkout-mobile" className="form-label">Mobile Number *</label>
                        <input
                          id="checkout-mobile"
                          name="mobile"
                          type="tel"
                          inputMode="numeric"
                          className={`form-control tantu-input ${fieldErrors.mobile ? "is-invalid" : ""}`}
                          placeholder="10-digit Indian mobile"
                          value={form.mobile}
                          onChange={handleChange}
                          autoComplete="tel"
                          required
                        />
                        {fieldErrors.mobile && <div className="invalid-feedback">{fieldErrors.mobile}</div>}
                      </div>
                      <div className="col-12">
                        <label htmlFor="checkout-email" className="form-label">Email Address *</label>
                        <input
                          id="checkout-email"
                          name="email"
                          type="email"
                          className={`form-control tantu-input ${fieldErrors.email ? "is-invalid" : ""}`}
                          value={form.email}
                          onChange={handleChange}
                          autoComplete="email"
                          required
                        />
                        {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                        <p className="checkout-hint mb-0">
                          Your order confirmation and fitting updates go to this address.
                        </p>
                      </div>
                      <div className="col-12 d-flex justify-content-between gap-2 mt-2">
                        <Link to="/cart" className="btn btn-tantu-outline">&larr; Back to Cart</Link>
                        <button type="submit" className="btn btn-tantu-gold">Continue to Address</button>
                      </div>
                    </div>
                  </form>
                )}

                {step === "address" && (
                  <form onSubmit={continueFromAddress} noValidate>
                    <div className="row g-3">
                      <div className="col-12">
                        <label htmlFor="checkout-address" className="form-label">Delivery Address *</label>
                        <textarea
                          id="checkout-address"
                          name="address"
                          rows="3"
                          className={`form-control tantu-input ${fieldErrors.address ? "is-invalid" : ""}`}
                          placeholder="House / flat, street, area, landmark"
                          value={form.address}
                          onChange={handleChange}
                          autoComplete="street-address"
                          required
                        />
                        {fieldErrors.address && <div className="invalid-feedback">{fieldErrors.address}</div>}
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="checkout-city" className="form-label">City *</label>
                        <input
                          id="checkout-city"
                          name="city"
                          type="text"
                          className={`form-control tantu-input ${fieldErrors.city ? "is-invalid" : ""}`}
                          value={form.city}
                          onChange={handleChange}
                          autoComplete="address-level2"
                          required
                        />
                        {fieldErrors.city && <div className="invalid-feedback">{fieldErrors.city}</div>}
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="checkout-state" className="form-label">State *</label>
                        <select
                          id="checkout-state"
                          name="state"
                          className={`form-select tantu-input ${fieldErrors.state ? "is-invalid" : ""}`}
                          value={form.state}
                          onChange={handleChange}
                          autoComplete="address-level1"
                          required
                        >
                          <option value="">Select state</option>
                          {INDIAN_STATES.map((state) => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                        {fieldErrors.state && <div className="invalid-feedback">{fieldErrors.state}</div>}
                      </div>
                      <div className="col-md-4">
                        <label htmlFor="checkout-pin" className="form-label">PIN Code *</label>
                        <input
                          id="checkout-pin"
                          name="pin"
                          type="text"
                          inputMode="numeric"
                          maxLength="6"
                          className={`form-control tantu-input ${fieldErrors.pin ? "is-invalid" : ""}`}
                          value={form.pin}
                          onChange={handleChange}
                          autoComplete="postal-code"
                          required
                        />
                        {fieldErrors.pin && <div className="invalid-feedback">{fieldErrors.pin}</div>}
                      </div>
                      <div className="col-12">
                        <label htmlFor="checkout-notes" className="form-label">
                          Notes for the Atelier (optional)
                        </label>
                        <textarea
                          id="checkout-notes"
                          name="notes"
                          rows="2"
                          className="form-control tantu-input"
                          placeholder="Alteration preferences, delivery timing, fitting notes..."
                          value={form.notes}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="col-12 d-flex justify-content-between gap-2 mt-2">
                        <button type="button" className="btn btn-tantu-outline" onClick={goBack}>
                          &larr; Back
                        </button>
                        <button type="submit" className="btn btn-tantu-gold">Continue to Delivery</button>
                      </div>
                    </div>
                  </form>
                )}

                {step === "delivery" && (
                  <div>
                    <div className="checkout-method-list">
                      {DELIVERY_METHODS.map((method) => (
                        <label
                          key={method.id}
                          className={
                            "checkout-method" +
                            (form.delivery_method === method.label ? " selected" : "")
                          }
                        >
                          <input
                            type="radio"
                            name="delivery_method"
                            value={method.label}
                            checked={form.delivery_method === method.label}
                            onChange={handleChange}
                          />
                          <span>
                            <strong>{method.label}</strong>
                            <small>{method.detail}</small>
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className="d-flex justify-content-between gap-2 mt-3">
                      <button type="button" className="btn btn-tantu-outline" onClick={goBack}>
                        &larr; Back
                      </button>
                      <button type="button" className="btn btn-tantu-gold" onClick={() => setStep("review")}>
                        Review Order
                      </button>
                    </div>
                  </div>
                )}

                {step === "review" && (
                  <div>
                    <div className="checkout-review-block">
                      <div className="checkout-review-head">
                        <h6>Customer</h6>
                        <button type="button" className="btn btn-sm btn-link" onClick={() => setStep("customer")}>Edit</button>
                      </div>
                      <p className="mb-0">{form.name} · {form.mobile} · {form.email}</p>
                    </div>
                    <div className="checkout-review-block">
                      <div className="checkout-review-head">
                        <h6>Delivery Address</h6>
                        <button type="button" className="btn btn-sm btn-link" onClick={() => setStep("address")}>Edit</button>
                      </div>
                      <p className="mb-0">
                        {form.address}, {form.city}, {form.state} — {form.pin}
                      </p>
                      {form.notes && <p className="checkout-hint mb-0">Notes: {form.notes}</p>}
                    </div>
                    <div className="checkout-review-block">
                      <div className="checkout-review-head">
                        <h6>Delivery Method</h6>
                        <button type="button" className="btn btn-sm btn-link" onClick={() => setStep("delivery")}>Edit</button>
                      </div>
                      <p className="mb-0">{form.delivery_method}</p>
                    </div>
                    <div className="checkout-review-block">
                      <div className="checkout-review-head">
                        <h6>Garments ({count})</h6>
                        <Link to="/cart" className="btn btn-sm btn-link">Edit Cart</Link>
                      </div>
                      {items.map((item) => (
                        <p className="checkout-review-item mb-1" key={`${item.id}-${item.size}-${item.colour}`}>
                          {item.name} — Size {item.size}, {item.colour}, Qty {item.qty}
                        </p>
                      ))}
                    </div>
                    <div className="d-flex justify-content-between gap-2 mt-3">
                      <button type="button" className="btn btn-tantu-outline" onClick={goBack}>
                        &larr; Back
                      </button>
                      <button type="button" className="btn btn-tantu-gold" onClick={() => setStep("payment")}>
                        Continue to Payment
                      </button>
                    </div>
                  </div>
                )}

                {step === "payment" && (
                  <div>
                    <p className="text-muted">
                      Click below to have our server quote the order and open the
                      secure Razorpay window. The payable amount is shown there
                      before you confirm.
                    </p>
                    <div className="d-flex justify-content-between gap-2 mt-2">
                      <button type="button" className="btn btn-tantu-outline" onClick={goBack} disabled={busy}>
                        &larr; Back
                      </button>
                      <button
                        type="button"
                        className="btn btn-tantu-gold btn-lg px-4"
                        onClick={startPayment}
                        disabled={busy}
                      >
                        {busy ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                            Preparing secure payment...
                          </>
                        ) : (
                          "Pay Securely"
                        )}
                      </button>
                    </div>
                    <p className="text-center text-muted small mt-3 mb-0">
                      Secured by Razorpay. TANTU never stores card or CVV details.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card order-summary">
              <div className="card-header bg-light">
                <h5 className="mb-0">Your Order ({count})</h5>
              </div>
              <div className="card-body">
                {items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}-${item.colour}`}
                    className="d-flex align-items-center gap-3 py-2 border-bottom"
                  >
                    {item.image ? (
                      <img
                        src={productImageUrl(item.image)}
                        alt={item.name}
                        className="order-item-img"
                        style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 6 }}
                      />
                    ) : (
                      <div className="order-item-img order-item-placeholder" aria-hidden="true">✂</div>
                    )}
                    <div className="flex-grow-1">
                      <h6 className="mb-0">{item.name}</h6>
                      <small className="text-muted">
                        Size {item.size} &bull; {item.colour} &bull; Qty {item.qty}
                      </small>
                    </div>
                    {Number(item.price) > 0 && (
                      <strong className="small">
                        ₹{(Number(item.price) * item.qty).toLocaleString("en-IN")}
                      </strong>
                    )}
                  </div>
                ))}
                <div className="d-flex justify-content-between mt-3">
                  <span>Subtotal</span>
                  <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Shipping</span>
                  <strong>{subtotal > 0 ? "Free" : "—"}</strong>
                </div>
                <div className="d-flex justify-content-between order-summary-total">
                  <span>Total</span>
                  <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
                </div>
                <p className="text-muted small mt-3 mb-0">
                  The atelier server recalculates this total before any charge.
                  The final amount also appears in the secure payment window.
                </p>
                <Link to="/cart" className="btn btn-tantu-primary w-100 mt-3">
                  &larr; Back to Cart
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Payment;
