import React from "react";
import { Link } from "react-router-dom";
import "./CTA.css";

// CTA Module: Encourages visitors to book a personal tailoring appointment
function CTA() {
  return (
    <section id="cta" className="cta-section fade-in-section">
      <div className="container text-center">
        <p className="cta-subtitle">Private Atelier Experience</p>
        <h2 className="cta-title">
          Ready for a Garment Tailored Exclusively to You?
        </h2>
        <p className="cta-text mx-auto">
          Schedule a one-on-one session with our master cutter for fabric
          selection, styling guidance, and 28-point personal measurements.
        </p>
        <Link to="/contact" className="btn btn-tantu-gold btn-lg mt-2">
          Book an Appointment
        </Link>
      </div>
    </section>
  );
}

export default CTA;
