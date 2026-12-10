import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Login.css";

// Login page: lets a customer log in with email and password.
function Login() {
  const { login } = useAuth();
  const { addItem } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Simple validation
    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const data = await login(email.trim(), password);
      if (data.user.role === "admin") {
        navigate("/admin");
        return;
      }

      const pendingItem = location.state?.pendingItem;
      if (pendingItem?.product && pendingItem.size && pendingItem.colour) {
        addItem(
          pendingItem.product,
          pendingItem.size,
          pendingItem.colour,
          Math.max(1, Number(pendingItem.quantity) || 1)
        );
      }
      if (location.state?.returnTo === "/cart") {
        navigate("/cart");
        return;
      }
      if (location.state?.returnTo === "/contact") {
        navigate("/contact", {
          state: { purchaseItems: location.state.purchaseItems },
        });
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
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
              <p className="section-subtitle text-center">Welcome Back</p>
              <h2 className="section-title text-center">Login to TANTU</h2>
              <div className="gold-divider mx-auto"></div>

              {["/cart", "/contact"].includes(location.state?.returnTo) && (
                <div className="alert alert-info" role="status">
                  Log in to continue with your selected product.
                </div>
              )}

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label htmlFor="loginEmail" className="form-label">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="loginEmail"
                    className="form-control tantu-input"
                    placeholder="e.g., arjun@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="loginPassword" className="form-label">
                    Password *
                  </label>
                  <input
                    type="password"
                    id="loginPassword"
                    className="form-control tantu-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-tantu-primary w-100"
                  disabled={loading}
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
              </form>

              <p className="auth-switch">
                Don't have an account?{" "}
                <Link to="/register" state={location.state}>Create one here</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;