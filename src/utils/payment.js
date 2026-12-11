import React, { useEffect, useState } from "react";

// Razorpay Payment Utility
// Usage: const { loadRazorpay, openPayment } = useRazorpay();
// Then call openPayment({ amount, orderId, name, email, phone, onSuccess, onError })

export function useRazorpay() {
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    if (window.Razorpay) {
      setRazorpayLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => console.error("Razorpay script failed to load");
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) document.body.removeChild(script);
    };
  }, []);

  const openPayment = (options) => {
    if (!razorpayLoaded) {
      console.error("Razorpay not loaded yet");
      options.onError?.("Payment system not ready. Please try again.");
      return;
    }

    const razorpayOptions = {
      key: options.key || "rzp_test_1DP5mmOlF5G5ag", // Test key - replace with your live key
      amount: options.amount, // Amount in paise (₹100 = 10000)
      currency: options.currency || "INR",
      name: options.name || "TANTU Atelier",
      description: options.description || "Custom Tailoring Order",
      order_id: options.orderId, // Optional: pre-created order from backend
      handler: (response) => {
        options.onSuccess?.(response);
      },
      prefill: {
        name: options.name || "",
        email: options.email || "",
        contact: options.phone || "",
      },
      notes: options.notes || {},
      theme: {
        color: "#173D32", // TANTU brand color
      },
      modal: {
        ondismiss: () => {
          options.onError?.("Payment cancelled by user");
        },
      },
    };

    const rzp = new window.Razorpay(razorpayOptions);
    rzp.open();
  };

  return { razorpayLoaded, openPayment };
}

// Create order on backend (call this before opening payment)
export async function createRazorpayOrder(amount, notes = {}) {
  try {
    const response = await fetch("http://localhost:5000/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, notes }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to create order");
    return data;
  } catch (error) {
    console.error("Create order error:", error);
    throw error;
  }
}

// Verify payment on backend
export async function verifyRazorpayPayment(paymentId, orderId, signature) {
  try {
    const response = await fetch("http://localhost:5000/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, orderId, signature }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Payment verification failed");
    return data;
  } catch (error) {
    console.error("Verify payment error:", error);
    throw error;
  }
}