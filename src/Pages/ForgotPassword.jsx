import React, { useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../services/api";
import "./Login.css";

// Forgot password: creates a one-time reset token. This project has no email
// delivery configured, so the reset link is shown on screen (and logged on the
// server) instead of claiming an email was sent.
function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(API_URL("auth/forgot-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not start a reset.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-section section-padding">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="auth-card">
              <p className="section-subtitle text-center">Account Help</p>
              <h2 className="section-title text-center">Forgot Password</h2>
              <div className="gold-divider mx-auto"></div>

              <p className="text-muted text-center small">
                Enter the email on your TANTU account and we will create a
                one-time reset link.
              </p>

              {error && <div className="alert alert-danger" role="alert">{error}</div>}

              {result && (
                <div className="alert alert-info" role="status">
                  <p className="mb-2">{result.message}</p>
                  {result.reset_url && (
                    <>
                      <p className="small mb-2">
                        Email delivery is not set up in this project, so your
                        reset link is shown here:
                      </p>
                      <Link to={result.reset_url} className="btn btn-sm btn-tantu-primary">
                        Open Reset Link
                      </Link>
                    </>
                  )}
                </div>
              )}

              <form onSubmit={submit} noValidate>
                <div className="mb-3">
                  <label htmlFor="forgotEmail" className="form-label">Email Address *</label>
                  <input
                    id="forgotEmail"
                    type="email"
                    className="form-control tantu-input"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="e.g., arjun@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-tantu-primary w-100" disabled={busy}>
                  {busy ? "Creating link…" : "Send Reset Link"}
                </button>
              </form>

              <p className="auth-switch">
                Remembered it? <Link to="/login">Back to Login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ForgotPassword;
