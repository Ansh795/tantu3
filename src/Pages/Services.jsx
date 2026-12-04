import React from "react";
import "./Services.css";

// Services Module: Displays bespoke Indian & formal tailoring services
function Services() {
  const servicesList = [
    {
      number: "01",
      title: "Bespoke Suits & Bandhgalas",
      description:
        "Two-piece, three-piece, and Jodhpuri Bandhgala suits constructed with full or half-canvas structure for timeless drape.",
      turnaround: "10 – 14 Days",
    },
    {
      number: "02",
      title: "Custom Shirts & Kurtas",
      description:
        "Tailored formal shirts and festive kurtas stitched to your neck, shoulder, and cuff preferences using breathable cotton and linen.",
      turnaround: "5 – 7 Days",
    },
    {
      number: "03",
      title: "Wedding & Sherwani Couture",
      description:
        "Hand-finished wedding Sherwanis, Achkans, and coordinated groom ensembles crafted with rich Indian heritage textiles.",
      turnaround: "14 – 21 Days",
    },
    {
      number: "04",
      title: "Precision Alterations",
      description:
        "Expert tapering, sleeve adjustments, lining replacement, and jacket restyling to give existing garments a tailored finish.",
      turnaround: "2 – 4 Days",
    },
  ];

  return (
    <section id="services" className="services-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">What We Craft</p>
          <h2 className="section-title">Our Tailoring Services</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="services-intro mx-auto">
            From everyday crisp office wear to milestone wedding attire, every
            garment goes through personal measurement, cutting, and trial.
          </p>
        </div>

        <div className="row g-4">
          {servicesList.map((service) => (
            <div key={service.number} className="col-md-6 col-lg-3 fade-in-section">
              <div className="service-card h-100">
                <span className="service-number">{service.number}</span>
                <h4 className="service-title">{service.title}</h4>
                <p className="service-desc">{service.description}</p>
                <div className="service-footer">
                  <span>Delivery: {service.turnaround}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
