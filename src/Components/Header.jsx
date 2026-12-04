import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./Header.css";

// Header Component: TANTU brand logo + responsive React Router navigation.
// NavLink automatically highlights the page you are currently on.
function Header() {
  // State to open / close the mobile hamburger menu
  const [menuOpen, setMenuOpen] = useState(false);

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

          {/* Mobile Hamburger Toggle Button (Bootstrap 5) */}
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

          {/* Navigation Links */}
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
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <Link
                  to="/contact"
                  className="btn btn-tantu-nav"
                  onClick={closeMenu}
                >
                  Book Fitting
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;