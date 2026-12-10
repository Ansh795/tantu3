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
             16,vraj-complex,near-krishnahotel,
              <br />
              parivar char rasta,waghodia road,vadodara,gujrat-390019,
            </p>
            <p className="footer-text mb-1">
              <strong>Phone:</strong> +91 8469131030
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
              >
                Instagram
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
              >
                Facebook
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="social-pill"
              >
                YouTube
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