import React from "react";
import { Link } from "react-router-dom";
import Testimonials from "./Testimonials";
import "./Home.css";

// Home Module: Welcome section with brand name, tagline, banner, and call-to-action buttons
function Home() {
  return (
    <>
      <section id="home" className="home-hero d-flex align-items-center">
        <div className="container">
          <div className="row align-items-center gy-5">
            {/* Left Column: Welcome Text */}
            <div className="col-lg-7 fade-in-section">
              <span className="hero-badge">Bespoke Indian Atelier • Est. 1989</span>
              <h1 className="hero-title mt-3">
                TANTU <span className="hero-title-accent">– The Art of Tailoring</span>
              </h1>
              <p className="hero-description mt-3">
                Where timeless Indian craftsmanship meets contemporary precision.
                From regal Bandhgalas and wedding Sherwanis to razor-sharp bespoke
                suits and crisp shirts, every garment is hand-cut to your exact
                posture and personality.
              </p>

              {/* Hero Action Buttons */}
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link to="/products" className="btn btn-tantu-gold">
                  Explore Collection
                </Link>
                <Link to="/contact" className="btn btn-hero-outline">
                  Book an Appointment
                </Link>
                <Link to="/about" className="btn btn-hero-outline">
                  More Info
                </Link>
              </div>

              {/* Brand Highlights */}
              <div className="row hero-stats mt-5 pt-4 g-3">
                <div className="col-4">
                  <h4 className="stat-number">35+</h4>
                  <p className="stat-label mb-0">Years of Heritage</p>
                </div>
                <div className="col-4">
                  <h4 className="stat-number">12,000+</h4>
                  <p className="stat-label mb-0">Bespoke Garments</p>
                </div>
                <div className="col-4">
                  <h4 className="stat-number">100%</h4>
                  <p className="stat-label mb-0">Hand-Measured Fit</p>
                </div>
              </div>
            </div>

            {/* Right Column: Featured Banner Image */}
            <div className="col-lg-5 fade-in-section">
              <div className="hero-image-frame">
                <img
                  src="/images/hero-tailoring.jpg"
                  alt="Master tailor crafting bespoke menswear at TANTU"
                  className="img-fluid hero-banner-img"
                />
                <div className="hero-caption-card">
                  <span className="caption-gold">Signature Craft</span>
                  <p className="mb-0">28-point personal measurement &amp; trial fittings</p>
                </div>

                {/* Added accent image: a glimpse inside the atelier */}
                <div className="hero-accent">
                  <img
                    src="/images/about-atelier.jpg"
                    alt="A glimpse inside the TANTU bespoke atelier"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Testimonials />
    </>
  );
}

export default Home;
