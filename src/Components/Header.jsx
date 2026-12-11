import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Header.css";

function Header() {
  // State to open / close the mobile hamburger menu
  const [menuOpen, setMenuOpen] = useState(false);

  // Read the cart count so we can show it as a badge
  const { count } = useCart();
  // Read the logged-in user and logout action
  const { user, logout } = useAuth();

  // When a link is clicked on mobile, close the menu again
  const closeMenu = () => setMenuOpen(false);

  // Navigation items: label + the page route it opens
  const navItems = [
    { label: "Home", path: "/" },
    { label: "About", path: "/about" },
    { label: "Services", path: "/services" },
    { label: "Products", path: "/products" },
    { label: "Gallery", path: "/gallery" },
    { label: "FAQs", path: "/faqs" },
    { label: "Contact", path: "/contact" },
  ];

  return (
    <header className="tantu-header sticky-top">
      <div className="tantu-topbar">
        <div className="container d-flex justify-content-between align-items-center">
          <span>Bespoke Indian Atelier Since 1989 &bull; 28-Point Personal Fit</span>
          <span className="d-none d-md-inline">Complimentary Trial Fittings &bull; Vadodara Atelier</span>
        </div>
      </div>
      <nav className="navbar navbar-expand-lg navbar-dark">
        <div className="container">
          {/* Brand Logo — clicking it always returns to the Home page */}
          <Link className="navbar-brand tantu-brand" to="/" onClick={closeMenu}>
            <svg className="brand-logo" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1.5"/>
              {/* Measuring tape wrapped around */}
              <path d="M8 24 C8 15.2 15.2 8 24 8 C32.8 8 40 15.2 40 24" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 4" opacity="0.6"/>
              <path d="M24 8 V40" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.6"/>
              {/* Tailor scissors */}
              <g transform="translate(24, 24) rotate(-15)">
                <ellipse cx="-6" cy="-6" rx="5" ry="9" fill="none" stroke="currentColor" strokeWidth="2"/>
                <ellipse cx="6" cy="-6" rx="5" ry="9" fill="none" stroke="currentColor" strokeWidth="2"/>
                <path d="M-6 3 L-10 14 M6 3 L10 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="-6" cy="-6" r="2" fill="currentColor"/>
                <circle cx="6" cy="-6" r="2" fill="currentColor"/>
              </g>
              {/* Thread/needle accent */}
              <path d="M14 38 Q24 42 34 38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
              <circle cx="24" cy="38" r="1.5" fill="currentColor" opacity="0.5"/>
            </svg>
            <span className="brand-text">
              <span className="brand-main">TANTU</span>
              <span className="brand-tagline">The Art of Tailoring</span>
            </span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-controls="tantuNavbar"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}
            id="tantuNavbar"
          >
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              {navItems.map((item) => (
                <li className="nav-item" key={item.path}>
                  <NavLink
                    to={item.path}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active-nav" : "")
                    }
                    end={item.path === "/"}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              {user && user.role === "admin" && (
                <li className="nav-item">
                  <NavLink
                    to="/admin"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      "nav-link" + (isActive ? " active-nav" : "")
                    }
                  >
                    Admin
                  </NavLink>
                </li>
              )}
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <Link
                  to="/contact"
                  className="btn btn-tantu-nav"
                  onClick={closeMenu}
                >
                  Book Fitting
                </Link>
              </li>

              <li className="nav-item mt-2 mt-lg-0">
                <Link
                  to="/cart"
                  className="nav-link cart-link"
                  onClick={closeMenu}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  Cart
                  <span className="cart-badge">{count}</span>
                </Link>
              </li>

              {/* Login / Logout */}
              <li className="nav-item mt-2 mt-lg-0">
                {user ? (
                  <span className="nav-user-pill">
                    <span className="nav-user-name">Hi, {user.name}</span>
                    <button
                      type="button"
                      className="btn btn-tantu-nav-outline btn-sm"
                      onClick={() => {
                        logout();
                        closeMenu();
                      }}
                    >
                      Logout
                    </button>
                  </span>
                ) : (
                  <Link
                    to="/login"
                    className="btn btn-tantu-nav-outline"
                    onClick={closeMenu}
                  >
                    Login
                  </Link>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;
