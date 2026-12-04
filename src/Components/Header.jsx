import React from "react";
import "./Header.css";

// Header Component: Displays the TANTU brand logo and responsive Bootstrap navigation menu
function Header() {
  return (
    <header className="tantu-header sticky-top">
      <nav className="navbar navbar-expand-lg navbar-dark">
        <div className="container">
          {/* Brand Logo */}
          <a className="navbar-brand tantu-brand" href="#home">
            <span className="brand-main">TANTU</span>
            <span className="brand-tagline">The Art of Tailoring</span>
          </a>

          {/* Mobile Hamburger Toggle Button (Bootstrap 5) */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#tantuNavbar"
            aria-controls="tantuNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          {/* Navigation Links */}
          <div className="collapse navbar-collapse" id="tantuNavbar">
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <li className="nav-item">
                <a className="nav-link" href="#home">
                  Home
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#about">
                  About
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#services">
                  Services
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#products">
                  Products
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#gallery">
                  Gallery
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#testimonials">
                  Testimonials
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#faqs">
                  FAQs
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#contact">
                  Contact
                </a>
              </li>
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <a className="btn btn-tantu-nav" href="#cta">
                  Book Fitting
                </a>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Header;
