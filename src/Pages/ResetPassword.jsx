import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../services/api";
import "./Login.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 6) {
      setMessage({ type: "danger", text: "Password must be at least 6 characters." });
      return;
    }
    if (password !== confirm) {
      setMessage({ type: "danger", text: "The two passwords do not match." });
      return;
    }
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const response = await fetch(API_URL("auth/reset-password"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not reset the password.");
      setMessage({ type: "success", text: data.message });
      setDone(true);
    } catch (err) {
      setMessage({ type: "danger", text: err.message });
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
              <h2 className="section-title text-center">Set a New Password</h2>
              <div className="gold-divider mx-auto"></div>

              {!token && (
                <div className="alert alert-warning">
                  This page needs a reset link. Start again from{" "}
                  <Link to="/forgot-password">Forgot Password</Link>.
                </div>
              )}

              {message.text && (
                <div className={`alert alert-${message.type}`} role="status">
                  {message.text}
                </div>
              )}

              {!done && token && (
                <form onSubmit={submit} noValidate>
                  <div className="mb-3">
                    <label htmlFor="resetPassword" className="form-label">New Password *</label>
                    <input
                      id="resetPassword"
                      type="password"
                      className="form-control tantu-input"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="resetConfirm" className="form-label">Confirm New Password *</label>
                    <input
                      id="resetConfirm"
                      type="password"
                      className="form-control tantu-input"
                      value={confirm}
                      onChange={(event) => setConfirm(event.target.value)}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-tantu-primary w-100" disabled={busy}>
                    {busy ? "Updating…" : "Update Password"}
                  </button>
                </form>
              )}

              <p className="auth-switch">
                <Link to="/login">Back to Login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ResetPassword;
