import { API_BASE } from "../services/api";

// Small helpers for the checkout. The browser only ever receives an order id
// and a public key from the server; the secret key stays on the backend.

const PAYMENT_API = `${API_BASE}/payment`;

// Load the Razorpay Checkout script once, when it is first needed.
export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }

    const existing = document.querySelector("script[data-razorpay-checkout]");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Payment gateway could not be loaded.")));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Payment gateway could not be loaded."));
    document.body.appendChild(script);
  });
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

// Step 1: send the cart and delivery details to the server.
// The server prices the order and creates the Razorpay order.
export async function createPaymentOrder(payload) {
  let response;
  try {
    response = await fetch(`${PAYMENT_API}/create-order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the atelier server. Please check your connection.");
  }

  const data = await readJson(response);
  if (!response.ok) {
    throw new Error(data.message || "Could not start the payment.");
  }
  return data;
}

// Step 2: the server checks the Razorpay signature before we show success.
export async function verifyPayment(payload) {
  let response;
  try {
    response = await fetch(`${PAYMENT_API}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Could not reach the atelier server to confirm the payment.");
  }

  const data = await readJson(response);
  if (!response.ok || data.success !== true) {
    throw new Error(data.message || "Payment verification failed.");
  }
  return data;
}
