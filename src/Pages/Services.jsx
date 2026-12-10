import React from "react";
import { Link } from "react-router-dom";
import "./Services.css";

function Services() {
  const services = [
    {
      number: "01",
      title: "Bespoke Suits & Bandhgalas",
      productFilter: "suits",
      category: "Formal & occasion wear",
      description:
        "Two-piece, three-piece, and Jodhpuri Bandhgala suits constructed with full or half-canvas structure for a timeless drape.",
      highlights: [
        "Personal fit and pattern",
        "Canvas construction options",
        "Details chosen around your style",
      ],
      turnaround: "10 – 14 days",
      image: "/images/product-suit.jpg",
      imageAlt: "A tailored formal suit",
    },
    {
      number: "02",
      title: "Custom Shirts & Kurtas",
      productFilter: "shirts-kurtas",
      category: "Everyday & festive",
      description:
        "Formal shirts and festive kurtas tailored to your neck, shoulder, and cuff preferences in breathable cotton and linen.",
      highlights: [
        "Collar, cuff, and fit preferences",
        "Cotton and linen choices",
        "Made for work or celebration",
      ],
      turnaround: "5 – 7 days",
      image: "/images/product-kurta.jpg",
      imageAlt: "A tailored festive kurta",
    },
    {
      number: "03",
      title: "Wedding & Sherwani Couture",
      productFilter: "wedding",
      category: "For your celebration",
      description:
        "Hand-finished Sherwanis, Achkans, and coordinated groom ensembles shaped around your celebration and personal style.",
      highlights: [
        "Sherwanis and Achkans",
        "Coordinated groom ensembles",
        "Personalised finishing details",
      ],
      turnaround: "14 – 21 days",
      image: "/images/product-nehru.jpg",
      imageAlt: "A heritage green formal jacket with gold detailing",
    },
    {
      number: "04",
      title: "Precision Alterations",
      productFilter: "alterations",
      category: "Refresh & refine",
      description:
        "Tapering, sleeve adjustments, lining replacement, and jacket restyling to give your existing garments a considered fit.",
      highlights: [
        "Sleeve and trouser adjustments",
        "Lining replacement",
        "Jacket restyling and refinement",
      ],
      turnaround: "2 – 4 days",
      image: "/images/hero-tailoring.jpg",
      imageAlt: "A tailor carefully working on a garment",
    },
  ];

  const fittingSteps = [
    {
      number: "01",
      title: "Tell us what you need",
      description:
        "Share your occasion, preferred style, and the details that matter to you.",
    },
    {
      number: "02",
      title: "Get measured and fitted",
      description:
        "We take your measurements and guide you through fabrics and design choices.",
    },
    {
      number: "03",
      title: "Refine the details",
      description:
        "At your fitting, we make any finishing adjustments before your garment is ready.",
    },
  ];

  return (
    <div id="services" className="services-page">
      <section className="services-hero">
        <div className="container">
          <div className="services-hero-copy fade-in-section">
            <p className="services-eyebrow">TANTU • Bespoke tailoring</p>
            <h1>Made for your fit. Crafted for your moment.</h1>
            <p>
              From a perfectly balanced work suit to the outfit you will
              remember for a lifetime, our services bring personal fit and
              thoughtful craftsmanship together.
            </p>
            <Link to="/contact" className="btn btn-tantu-gold">
              Book a Consultation
            </Link>
          </div>
          <div className="services-hero-photo">
            <img
              src="/images/about-atelier.jpg"
              alt="A glimpse inside the TANTU tailoring atelier"
            />
            <div className="services-photo-caption">
              <span>Measured with care</span>
              <span>Finished by hand</span>
            </div>
          </div>
          <div className="services-hero-highlights">
            <div>
              <span className="services-highlight-mark">01</span>
              <p>Personal measurements</p>
            </div>
            <div>
              <span className="services-highlight-mark">02</span>
              <p>Thoughtful design choices</p>
            </div>
            <div>
              <span className="services-highlight-mark">03</span>
              <p>Fit refined at your trial</p>
            </div>
          </div>
        </div>
      </section>

      <section className="services-collection section-padding">
        <div className="container">
          <div className="text-center services-section-heading">
            <p className="section-subtitle">What we do</p>
            <h2 className="section-title">Our Tailoring Services</h2>
            <div className="gold-divider mx-auto"></div>
            <p className="services-intro mx-auto">
              Choose a service to begin. Each piece is shaped through personal
              measurement, careful making, and a fitting tailored to you.
            </p>
          </div>

          <div className="row g-4">
            {services.map((service) => (
              <div
                key={service.number}
                className="col-lg-6 fade-in-section"
              >
                <Link
                  to={`/products?service=${service.productFilter}`}
                  className="service-card-link"
                  aria-label={`View products for ${service.title}`}
                >
                  <article className="service-card h-100">
                    <div className="service-image-wrap">
                      <img
                        src={service.image}
                        alt={service.imageAlt}
                        className="service-image"
                        loading="lazy"
                      />
                      <span className="service-number">{service.number}</span>
                      <span className="service-image-label">{service.category}</span>
                    </div>
                    <div className="service-card-body">
                      <h3 className="service-title">{service.title}</h3>
                      <p className="service-desc">{service.description}</p>
                      <ul className="service-highlights">
                        {service.highlights.map((highlight) => (
                          <li key={highlight}>{highlight}</li>
                        ))}
                      </ul>
                      <div className="service-footer">
                        <div className="service-delivery">
                          <span className="service-turnaround-label">
                            Typical turnaround
                          </span>
                          <span className="service-turnaround">
                            {service.turnaround}
                          </span>
                        </div>
                        <span className="service-link">
                          View products <span aria-hidden="true">&rarr;</span>
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="services-fitting section-padding">
        <div className="container">
          <div className="text-center services-section-heading">
            <p className="section-subtitle">A personal process</p>
            <h2 className="section-title">Your fitting, step by step</h2>
            <div className="gold-divider mx-auto"></div>
          </div>
          <div className="services-process-grid">
            {fittingSteps.map((step) => (
              <div key={step.number}>
                <article className="services-step">
                  <span className="services-step-number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p className="mb-0">{step.description}</p>
                </article>
              </div>
            ))}
          </div>
          <div className="services-bottom-cta">
            <div>
              <p className="services-eyebrow">Let’s make it yours</p>
              <h2>Have something special in mind?</h2>
              <p className="mb-0">
                Talk to our team about a fitting, an occasion, or a garment you
                would like us to alter.
              </p>
            </div>
            <Link to="/contact" className="btn btn-tantu-gold">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Services;
