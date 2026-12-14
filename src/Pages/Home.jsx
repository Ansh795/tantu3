import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import Newsletter from "../Components/Newsletter";
import Testimonials from "./Testimonials";
import CTA from "./CTA";
import "./Home.css";

const CATEGORY_TAGLINES = {
  "Ethnic Suits": "Jodhpuri Bandhgalas & Heritage Tailoring",
  "Wedding Wear": "Bespoke Sherwanis & Groom Couture",
  "Bespoke Suits": "Italian Wool Two-Piece & Tuxedos",
  "Designer Jackets": "Velvet Nehru Jackets & Linen Blazers",
  "Ethnic Wear": "Handloom Cotton-Silk Kurtas",
  "Premium Shirts": "Egyptian Cotton & Oxford Weaves",
  "Fashion Accessories": "Pocket Squares, Ties & Cufflinks",
};

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pillars, setPillars] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [prodRes, catRes, aboutRes, svcRes] = await Promise.all([
          fetch(API_URL("products?limit=200")),
          fetch(API_URL("categories")),
          fetch(API_URL("about")),
          fetch(API_URL("services")),
        ]);

        if (prodRes.ok) {
          const data = await prodRes.json();
          if (active && Array.isArray(data)) setProducts(data);
        }
        if (catRes.ok) {
          const data = await catRes.json();
          if (active && Array.isArray(data)) setCategories(data);
        }
        if (aboutRes.ok) {
          const data = await aboutRes.json();
          if (active && data && data.principle) setPillars(data.principle);
        }
        if (svcRes.ok) {
          const data = await svcRes.json();
          if (active && Array.isArray(data)) setServices(data);
        }
      } catch {
        // Keep Home resilient if the API is unavailable.
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  // Build a map of category name -> representative image from products
  const categoryImages = useMemo(() => {
    const map = {};
    for (const p of products) {
      const name = p.category;
      if (name && !map[name]) {
        map[name] = p.front_image || p.image || (p.images && p.images[0]) || "";
      }
    }
    return map;
  }, [products]);

  const spotlight =
    products.find(
      (product) => Number(product.is_active ?? 1) === 1 && Number(product.stock ?? 0) > 0
    ) || products[0];

  return (
    <>
      <section id="home" className="home-hero d-flex align-items-center">
        <div className="container position-relative">
          <div className="row align-items-center gy-5">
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

              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link to="/products" className="btn btn-tantu-gold">
                  Shop the Collection
                </Link>
                <Link to="/products?collection=Wedding%20Collection" className="btn btn-hero-outline">
                  Wedding Edit
                </Link>
                <Link to="/contact" className="btn btn-hero-outline">
                  Book an Appointment
                </Link>
              </div>

              <div className="row hero-stats mt-5 g-3">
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

      {/* Shop by category */}
      <section className="home-categories-section section-padding">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-5 gap-3">
            <div>
              <p className="section-subtitle">Curated Wardrobe</p>
              <h2 className="section-title mb-2">Shop by Category</h2>
              <div className="gold-divider mb-0"></div>
            </div>
            <Link to="/products" className="btn btn-tantu-outline">
              View All Editions &rarr;
            </Link>
          </div>

          <div className="row g-4">
            {categories.map((cat) => (
              <div key={cat.id} className="col-sm-6 col-lg-4">
                <Link
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="home-category-card"
                >
                  <img
                    src={productImageUrl(categoryImages[cat.name]) || "/images/about-atelier.jpg"}
                    alt={cat.name}
                    className="home-category-img"
                    loading="lazy"
                  />
                  <div className="home-category-overlay">
                    <span className="home-category-kicker">Bespoke Edit</span>
                    <h3 className="home-category-name">{cat.name}</h3>
                    <p className="home-category-tagline mb-0">{CATEGORY_TAGLINES[cat.name] || ""}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop the look */}
      <section className="home-look-section section-padding">
        <div className="container">
          <div className="text-center mb-5">
            <p className="section-subtitle">Styled by the Atelier</p>
            <h2 className="section-title">Shop the Look</h2>
            <div className="gold-divider mx-auto"></div>
            <p className="home-featured-intro mx-auto">
              Complete looks assembled by our stylists, from ceremony to reception.
            </p>
          </div>
          <div className="row g-4">
            {[
              {
                title: "The Groom's Reception",
                image: "/images/products/pexels-12730011.jpg",
                to: "/products?collection=Wedding%20Collection",
                note: "Sherwani · Stole · Brooch",
              },
              {
                title: "Boardroom to Dinner",
                image: "/images/products/pexels-34793739.jpg",
                to: "/products?category=Bespoke%20Suits",
                note: "Two-piece suit · Shirt · Tie",
              },
              {
                title: "Festive Evening",
                image: "/images/products/pexels-11772527.jpg",
                to: "/products?category=Ethnic%20Suits",
                note: "Bandhgala · Kurta · Pocket square",
              },
            ].map((look) => (
              <div key={look.title} className="col-md-4">
                <Link to={look.to} className="home-look-card">
                  <img src={look.image} alt={look.title} loading="lazy" />
                  <div className="home-look-body">
                    <h3>{look.title}</h3>
                    <p className="mb-0">{look.note}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose TANTU */}
      <section className="home-pillars-section">
        <div className="container">
          <div className="text-center mb-4">
            <p className="section-subtitle">Why Choose TANTU</p>
            <h2 className="section-title">The Atelier Difference</h2>
            <div className="gold-divider mx-auto"></div>
          </div>
          <div className="row g-4">
            {pillars.map((pillar) => (
              <div key={pillar.number || pillar.id} className="col-sm-6 col-lg-3">
                <div className="pillar-card h-100">
                  <span className="pillar-number">{pillar.number}</span>
                  <h3 className="pillar-title">{pillar.title}</h3>
                  <p className="pillar-text mb-0">{pillar.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tailoring services */}
      <section className="home-services-section section-padding">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-5">
              <p className="section-subtitle">Tailoring Services</p>
              <h2 className="section-title">More Than a Garment</h2>
              <div className="gold-divider"></div>
              <p className="home-atelier-text">
                From the first consultation to the final press, our atelier offers
                a complete tailoring service — measurements, fittings, alterations
                and personal styling.
              </p>
              <Link to="/services" className="btn btn-tantu-primary mt-2">
                Explore All Services
              </Link>
            </div>
            <div className="col-lg-7">
              <div className="home-services-grid">
                {services.map((service) => (
                  <Link key={service.id} to="/services" className="home-service-chip">
                    <span aria-hidden="true">✂</span>
                    {service.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Spotlight garment */}
      {spotlight && (
        <section className="home-atelier-section section-padding">
          <div className="container">
            <div className="row align-items-center gy-5">
              <div className="col-lg-6">
                <div className="home-atelier-frame">
                  <img
                    src="/images/about-atelier.jpg"
                    alt="Fine fabric swatches and tailoring craft inside TANTU Atelier"
                    className="home-atelier-img"
                    loading="lazy"
                  />
                  <div className="home-atelier-badge">
                    <strong>Since 1989</strong>
                    <span>Handcrafted in India</span>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <p className="section-subtitle">The TANTU Atelier</p>
                <h2 className="section-title">Fabrics Chosen for Legacy &amp; Drape</h2>
                <div className="gold-divider"></div>
                <p className="home-atelier-text">
                  True bespoke tailoring begins long before the first chalk mark.
                  We source breathable Italian wools, luminous raw mulberry silks,
                  crisp Egyptian cottons, and textured handloom weaves so every
                  garment moves effortlessly from morning ceremonies to midnight receptions.
                </p>
                <div className="row g-3 my-4">
                  <div className="col-sm-6">
                    <div className="home-fabric-chip">
                      <strong>Italian Super 120s</strong>
                      <span>Breathable year-round suiting</span>
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="home-fabric-chip">
                      <strong>Raw Mulberry Silk</strong>
                      <span>Zari sherwanis &amp; festive bandhgalas</span>
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="home-fabric-chip">
                      <strong>Egyptian Giza Cotton</strong>
                      <span>Mother-of-pearl formal shirts</span>
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="home-fabric-chip">
                      <strong>Handspun Linen</strong>
                      <span>Unstructured blazers &amp; summer kurtas</span>
                    </div>
                  </div>
                </div>
                <div className="d-flex flex-wrap gap-3">
                  <Link to={`/product/${spotlight.id}`} className="btn btn-tantu-primary">
                    See the Signature Piece
                  </Link>
                  <Link to="/gallery" className="btn btn-tantu-outline">
                    Atelier Lookbook
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <Testimonials />
      <Newsletter />
      <CTA />
    </>
  );
}

export default Home;
