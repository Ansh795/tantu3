import React, { useState } from "react";
import { API_URL } from "../services/api";
import "./Newsletter.css";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const subscribe = async (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setState({ type: "danger", text: "Please enter a valid email address." });
      return;
    }
    setBusy(true);
    setState({ type: "", text: "" });
    try {
      const response = await fetch(API_URL("newsletter"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not subscribe.");
      setState({ type: "success", text: data.message });
      setEmail("");
    } catch (error) {
      setState({ type: "danger", text: error.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="newsletter-section">
      <div className="container">
        <div className="newsletter-panel">
          <div className="newsletter-copy">
            <span className="newsletter-kicker">The Atelier Letter</span>
            <h2 className="newsletter-title">Private previews &amp; seasonal edits</h2>
            <p className="newsletter-text mb-0">
              New collections, fabric drops and fitting days at the Vadodara
              atelier — a short letter, never more than twice a month.
            </p>
          </div>
          <form className="newsletter-form" onSubmit={subscribe} noValidate>
            <label htmlFor="newsletter-email" className="visually-hidden">
              Email address
            </label>
            <div className="newsletter-row">
              <input
                id="newsletter-email"
                type="email"
                className="form-control"
                placeholder="your@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
              <button className="btn btn-tantu-gold" type="submit" disabled={busy}>
                {busy ? "Joining…" : "Subscribe"}
              </button>
            </div>
            {state.text && (
              <p
                className={`newsletter-message text-${state.type === "danger" ? "danger" : "success"} mb-0`}
                role="status"
              >
                {state.text}
              </p>
            )}
            <p className="newsletter-fine mb-0">
              Unsubscribe at any time. We never share your email.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
