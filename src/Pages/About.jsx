import React from "react";
import "./About.css";

// About Module: Shares the story and tailoring philosophy of TANTU
function About() {
  return (
    <section id="about" className="about-section section-padding">
      <div className="container">
        <div className="row align-items-center gy-5">
          {/* Atelier Image */}
          <div className="col-lg-6 fade-in-section">
            <div className="about-img-wrapper">
              <img
                src="/images/about-atelier.jpg"
                alt="Inside the TANTU bespoke tailoring studio"
                className="img-fluid about-img"
              />
              <div className="about-badge-box">
                <span className="about-badge-year">Since 1989</span>
                <span className="about-badge-text">Handcrafted in India</span>
              </div>
            </div>
          </div>

          {/* Story Content */}
          <div className="col-lg-6 fade-in-section">
            <p className="section-subtitle">Our Heritage</p>
            <h2 className="section-title">The Story Behind TANTU</h2>
            <div className="gold-divider"></div>

            <p className="about-lead">
              In Sanskrit, <strong>&ldquo;Tantu&rdquo;</strong> means thread — the
              humble strand that weaves heritage, skill, and elegance into a
              single garment.
            </p>

            <p className="about-text">
              Founded in 1989 by master cutter Shri Raghavendra Kulkarni in
              Mumbai, TANTU was born from a promise to preserve authentic Indian
              bespoke tailoring. While fast fashion relies on standard sizes,
              our atelier believes clothing should adapt to you — never the
              other way around.
            </p>

            <p className="about-text">
              We source breathable handloom silks, fine merino wools, and pure
              Egyptian cottons, pairing them with traditional canvas construction
              and modern silhouettes.
            </p>

            {/* Key Craft Pillars */}
            <div className="row g-3 mt-3">
              <div className="col-sm-6">
                <div className="about-pillar">
                  <h5>Individual Pattern</h5>
                  <p className="mb-0">
                    A dedicated paper pattern drafted uniquely for every client.
                  </p>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="about-pillar">
                  <h5>Fine Fabrics</h5>
                  <p className="mb-0">
                    Curated Raymond, Linen Club, and heritage Banarasi textiles.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
