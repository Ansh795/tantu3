import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Register.css";

// Register page: lets a new customer create an account.
function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Simple validation
    if (!name.trim() || !email.trim() || !password.trim() || !confirm.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate("/"); // go to Home after successful registration
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section section-padding">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="auth-card">
              <p className="section-subtitle text-center">Join TANTU</p>
              <h2 className="section-title text-center">Create an Account</h2>
              <div className="gold-divider mx-auto"></div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="regName" className="form-label">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="regName"
                    className="form-control tantu-input"
                    placeholder="e.g., Arjun Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="regEmail" className="form-label">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="regEmail"
                    className="form-control tantu-input"
                    placeholder="e.g., arjun@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="regPassword" className="form-label">
                    Password *
                  </label>
                  <input
                    type="password"
                    id="regPassword"
                    className="form-control tantu-input"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="regConfirm" className="form-label">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    id="regConfirm"
                    className="form-control tantu-input"
                    placeholder="Re-enter your password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-tantu-primary w-100"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Register"}
                </button>
              </form>

              <p className="auth-switch">
                Already have an account? <Link to="/login">Login here</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Register;