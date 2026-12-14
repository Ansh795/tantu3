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
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h5 className="footer-heading">Atelier Address</h5>
            <p className="footer-text mb-2">
              16, Vraj Complex, Near Krishna Hotel,
              <br />
              Parivar Char Rasta, Waghodia Road,
              <br />
              Vadodara, Gujarat – 390019, India
            </p>
            <p className="footer-text mb-1">
              <strong>Phone:</strong>{" "}
              <a href="tel:+918469131030" className="footer-contact-link">
                +91 84691 31030
              </a>
            </p>
            <p className="footer-text mb-1">
              <strong>Email:</strong>{" "}
              <a href="mailto:tantu@gmail.com" className="footer-contact-link">
                tantu@gmail.com
              </a>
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
                href="https://wa.me/918469131030"
                target="_blank"
                rel="noreferrer"
                className="social-icon"
                aria-label="WhatsApp the atelier"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884a9.82 9.82 0 0 1 6.988 2.897 9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                </svg>
              </a>
              <a
                href="tel:+918469131030"
                className="social-icon"
                aria-label="Call the atelier"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </a>
              <a
                href="mailto:tantu@gmail.com"
                className="social-icon"
                aria-label="Email the atelier"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m2 7 10 6 10-6" />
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