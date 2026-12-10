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
    { label: "Testimonials", path: "/testimonials" },
    { label: "FAQs", path: "/faqs" },
    { label: "Contact", path: "/contact" },
  ];

  return (
    <header className="tantu-header sticky-top">
      <nav className="navbar navbar-expand-lg navbar-dark">
        <div className="container">
          {/* Brand Logo — clicking it always returns to the Home page */}
          <Link className="navbar-brand tantu-brand" to="/" onClick={closeMenu}>
            <span className="brand-main">TANTU</span>
            <span className="brand-tagline">The Art of Tailoring</span>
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
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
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
                  Cart
                  <span className="cart-badge">{count}</span>
                </Link>
              </li>

              {/* Login / Logout */}
              <li className="nav-item mt-2 mt-lg-0">
                {user ? (
                  <span className="nav-link d-flex align-items-center gap-2">
                    Hi, {user.name}
                    <button
                      type="button"
                      className="btn btn-tantu-nav btn-sm"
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
                    className="btn btn-tantu-nav"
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