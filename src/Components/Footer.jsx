import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="tantu-footer">
      <div className="container">
        <div className="row gy-4">
          <div className="col-lg-4 col-md-6">
            <h3 className="footer-brand">TANTU</h3>
            <p className="footer-subtitle">The Art of Tailoring</p>
            <p className="footer-text">
              Celebrating Indian craftsmanship and timeless bespoke tailoring.
              Every stitch is measured to reflect grace, heritage, and a fit
              crafted exclusively for you.
            </p>
          </div>

          <div className="col-lg-2 col-md-6">
            <h5 className="footer-heading">Explore</h5>
            <ul className="list-unstyled footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/faqs">FAQs</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Atelier Address</h5>
            <p className="footer-text mb-2">
              16, Vraj Complex, Near Krishna Hotel,
              <br />
              Parivar Char Rasta, Waghodia Road,
              <br />
              Vadodara, Gujarat – 390019
            </p>
            <p className="footer-text mb-1">
              <strong>Phone:</strong> +91 84691 31030
            </p>
            <p className="footer-text mb-1">
              <strong>Email:</strong> tantu@gmail.com
            </p>
            <p className="footer-text mb-0">
              <strong>Hours:</strong> Mon – Sat, 10:30 AM – 8:30 PM
            </p>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Connect With Us</h5>
            <p className="footer-text">
              Follow our latest bespoke collections, bridal couture, and
              tailoring stories.
            </p>
            <div className="d-flex gap-2 flex-wrap">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
                aria-label="Instagram"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
                aria-label="Facebook"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
                aria-label="YouTube"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.44 24.12 24.12 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.44 24.12 24.12 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
                  <polygon points="10 15 15 12 10 9" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <hr className="footer-divider" />
        <div className="text-center footer-bottom">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} TANTU – The Art of Tailoring. All
            Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;