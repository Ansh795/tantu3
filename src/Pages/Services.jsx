import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../services/api";
import "./Services.css";

// One distinct, verified photograph (or designed placeholder) per service.
// No image URL appears twice. Photos are men's clothing only.
const SERVICE_VISUALS = [
  {
    slug: "bespoke-suits-bandhgalas",
    match: ["bespoke", "bandhgala", "formal suit"],
    image: "/images/products/pexels-31739115.jpg",
    alt: "Man wearing a tailored navy formal suit with a tie",
    icon: "suit",
  },
  {
    slug: "custom-shirts-kurtas",
    match: ["shirt", "kurta"],
    image: "/images/products/pexels-14072176.jpg",
    alt: "Man wearing a crisp white tailored formal shirt",
    icon: "shirt",
  },
  {
    slug: "wedding-sherwani-couture",
    match: ["wedding", "sherwani", "groom"],
    image: "/images/products/pexels-3998177.jpg",
    alt: "Indian groom wearing an embroidered cream sherwani with a stole",
    icon: "crown",
  },
  {
    slug: "precision-alterations",
    match: ["alter", "repair", "restyle"],
    image: "/images/services/alterations-placeholder.svg",
    alt: "Designed TANTU illustration of a needle and thread for precision alterations",
    icon: "needle",
  },
  {
    slug: "indo-western-jodhpuri-sets",
    match: ["indo-western", "jodhpuri", "indo western"],
    image: "/images/products/pexels-5787655.jpg",
    alt: "Groom wearing a navy bandhgala jacket with a turban",
    icon: "jodhpuri",
  },
  {
    slug: "formal-trousers-waistcoats",
    match: ["trouser", "waistcoat", "three-piece"],
    image: "/images/products/pexels-34687890.jpg",
    alt: "Man wearing a navy three-piece suit with a waistcoat",
    icon: "trousers",
  },
  {
    slug: "fabric-consultation-styling",
    match: ["fabric", "cloth", "consultation", "styling"],
    image: "/images/products/pexels-6259951.jpg",
    alt: "Close view of suiting fabric on a blazer lapel with a gold brooch",
    icon: "fabric",
  },
  {
    slug: "wardrobe-fitting-home-visits",
    match: ["fitting", "measure", "home visit", "wardrobe"],
    image: "/images/services/measurements-placeholder.svg",
    alt: "Designed TANTU illustration of a measuring tape for personal measurement",
    icon: "measure",
  },
];

const ICON_PATHS = {
  suit: (
    <>
      <path d="M9 3l3 3 3-3 4 2v4l-2 1v9H7v-9L5 9V5z" />
      <path d="M12 6v13" />
    </>
  ),
  shirt: (
    <>
      <path d="M8 3l4 2 4-2 4 3-2 3v10H6V9L4 6z" />
      <path d="M9 8l3 2 3-2" />
    </>
  ),
  crown: (
    <>
      <path d="M4 17l-1-9 5 3 4-6 4 6 5-3-1 9z" />
      <path d="M5 20h14" />
    </>
  ),
  needle: (
    <>
      <path d="M20 4L9 15" />
      <path d="M20 4l-1 4-4-1z" />
      <path d="M9 15a4 4 0 1 0 4 4" />
    </>
  ),
  jodhpuri: (
    <>
      <circle cx="12" cy="6" r="3" />
      <path d="M4 21l2-6 6-2 6 2 2 6" />
      <path d="M10 13v8M14 13v8" />
    </>
  ),
  trousers: (
    <>
      <path d="M7 3h10l1 18h-5l-1-9-1 9H6z" />
      <path d="M7 7h10" />
    </>
  ),
  fabric: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18M3 14h18M8 5v14M16 5v14" />
    </>
  ),
  measure: (
    <>
      <path d="M3 9h18v6H3z" />
      <path d="M7 9v3M11 9v3M15 9v3M19 9v3" />
    </>
  ),
};

function iconFor(name) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name] || ICON_PATHS.suit}
    </svg>
  );
}

// Build one visual per service. Exact slug first, then title keywords, then the
// first image not used yet on this page, so two cards can never share a photo.
function buildServiceVisuals(services) {
  const used = new Set();
  const list = [];

  services.forEach((service) => {
    const haystack = `${service.title || ""} ${service.description || ""} ${service.short_description || ""}`.toLowerCase();
    const bySlug = SERVICE_VISUALS.find((entry) => entry.slug === service.slug);
    const byTitle = SERVICE_VISUALS.find(
      (entry) => !used.has(entry.image) && entry.match.some((word) => haystack.includes(word))
    );
    const free = SERVICE_VISUALS.find((entry) => !used.has(entry.image));
    const chosen = bySlug || byTitle || free || SERVICE_VISUALS[0];

    used.add(chosen.image);
    list.push(chosen);
  });

  return list;
}

function Services() {
  const [servicesList, setServicesList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(API_URL("services"));
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) setServicesList(data);
        }
      } catch {
        // Keep resilient if API unavailable.
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const visuals = buildServiceVisuals(servicesList);

  return (
    <section id="services" className="services-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">What We Craft</p>
          <h2 className="section-title">Our Tailoring Services</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            From everyday crisp office wear to milestone wedding attire, every
            garment goes through personal measurement, careful cutting and a
            fitting that feels just right.
          </p>
        </div>
      </div>

      <div className="container py-5">
        {loading && (
          <div className="text-center py-5">
            <p className="text-muted mb-0">Loading services…</p>
          </div>
        )}

        {!loading && servicesList.length === 0 && (
          <div className="text-center py-5">
            <p className="text-muted mb-3">Services are being updated. Please check back soon.</p>
            <Link to="/contact" className="btn btn-tantu-primary">Contact the Atelier</Link>
          </div>
        )}

        {!loading && servicesList.length > 0 && (
          <div className="row g-4">
            {servicesList.map((service, index) => {
              const visual = visuals[index] || SERVICE_VISUALS[0];
              return (
                <div key={service.id || index} className="col-md-6 col-lg-4 fade-in-section">
                  <article className="service-card h-100">
                    <div className="service-media">
                      <img src={visual.image} alt={visual.alt} loading="lazy" />
                      <span className="service-pill">{service.highlight || "TANTU Service"}</span>
                    </div>
                    <div className="service-body">
                      <div className="service-top">
                        <span className="service-number">
                          {String(service.sort_order || index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="service-title">{service.title}</h3>
                        <span className="service-icon">{iconFor(visual.icon)}</span>
                      </div>
                      <p className="service-desc">{service.description}</p>
                      <div className="service-footer">
                        <span className="service-turnaround">
                          <span className="service-turnaround-label">Delivery</span>
                          {service.turnaround || "By appointment"}
                        </span>
                        <Link to="/contact" className="service-book-link">
                          Explore Service <span aria-hidden="true">&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        )}

        <div className="services-cta fade-in-section">
          <div className="services-cta-copy">
            <p className="section-subtitle mb-2">Personal Tailoring</p>
            <h2 className="services-cta-title">Made to fit your life.</h2>
            <p className="services-cta-text mb-0">
              Book a consultation and let our atelier craft something distinctly yours.
            </p>
          </div>
          <div className="services-cta-actions">
            <Link to="/contact" className="btn btn-tantu-gold">Book an Appointment</Link>
            <Link to="/products" className="btn btn-tantu-outline">Explore Products</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Services;
