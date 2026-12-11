import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, productImageUrl } from "../services/api";
import Testimonials from "./Testimonials";
import CTA from "./CTA";
import "./Home.css";

const CURATED_CATEGORIES = [
  {
    name: "Ethnic Suits",
    tagline: "Jodhpuri Bandhgalas & Heritage Tailoring",
    image: "/images/products/pexels-11772527.jpg",
  },
  {
    name: "Wedding Wear",
    tagline: "Bespoke Sherwanis & Groom Couture",
    image: "/images/products/pexels-12730011.jpg",
  },
  {
    name: "Bespoke Suits",
    tagline: "Italian Wool Two-Piece & Tuxedos",
    image: "/images/products/pexels-34793739.jpg",
  },
  {
    name: "Designer Jackets",
    tagline: "Velvet Nehru Jackets & Linen Blazers",
    image: "/images/products/pexels-13178647.jpg",
  },
  {
    name: "Ethnic Wear",
    tagline: "Handloom Cotton-Silk Kurtas",
    image: "/images/products/pexels-28758558.jpg",
  },
  {
    name: "Premium Shirts",
    tagline: "Egyptian Cotton & Oxford Weaves",
    image: "/images/products/pexels-13339846.jpg",
  },
];

const ATELIER_PILLARS = [
  {
    number: "01",
    title: "28-Point Measurement",
    text: "Every shoulder slope, posture angle, and cuff length is recorded individually.",
  },
  {
    number: "02",
    title: "Curated Heritage Mills",
    text: "Fine Italian wools, raw mulberry silks, Egyptian cottons, and handspun linens.",
  },
  {
    number: "03",
    title: "Master Hand-Cutting",
    text: "Individual paper patterns drafted from scratch for each patron since 1989.",
  },
  {
    number: "04",
    title: "Basted Trial Fittings",
    text: "Two dedicated atelier fittings ensure effortless drape before final pressing.",
  },
];

// Home Module: Flagship landing experience with Hero, Atelier Pillars, Curated Categories,
// Live Featured Creations, Testimonials, and Booking CTA.
function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    let active = true;
    const loadFeatured = async () => {
      try {
        const res = await fetch(API_URL("products.php"));
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data) || data.length === 0) return;

        // Pick one signature garment across distinct categories for balanced showcase
        const picked = [];
        const seenCats = new Set();
        for (const item of data) {
          if (!seenCats.has(item.category) && item.image) {
            picked.push(item);
            seenCats.add(item.category);
          }
          if (picked.length >= 6) break;
        }
        setFeaturedProducts(picked.length ? picked : data.slice(0, 6));
      } catch {
        // Keep Home resilient if API is unavailable
      }
    };
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section id="home" className="home-hero d-flex align-items-center">
        <div className="container position-relative">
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

                {/* Accent image: a glimpse inside the atelier */}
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

      {/* Craftsmanship Pillars Strip */}
      <section className="home-pillars-section">
        <div className="container">
          <div className="row g-4">
            {ATELIER_PILLARS.map((pillar) => (
              <div key={pillar.number} className="col-sm-6 col-lg-3">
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

      {/* Curated Wardrobe Categories */}
      <section className="home-categories-section section-padding">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-5 gap-3">
            <div>
              <p className="section-subtitle">Curated Wardrobe</p>
              <h2 className="section-title mb-2">Explore by Silhouette</h2>
              <div className="gold-divider mb-0"></div>
            </div>
            <Link to="/products" className="btn btn-tantu-outline">
              View All 35 Editions &rarr;
            </Link>
          </div>

          <div className="row g-4">
            {CURATED_CATEGORIES.map((cat) => (
              <div key={cat.name} className="col-sm-6 col-lg-4">
                <Link
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="home-category-card"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="home-category-img"
                    loading="lazy"
                  />
                  <div className="home-category-overlay">
                    <span className="home-category-kicker">Bespoke Edit</span>
                    <h3 className="home-category-name">{cat.name}</h3>
                    <p className="home-category-tagline mb-0">{cat.tagline}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Atelier & Fabric Heritage Split */}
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
                <Link to="/about" className="btn btn-tantu-primary">
                  Our Heritage Story
                </Link>
                <Link to="/gallery" className="btn btn-tantu-outline">
                  View Atelier Lookbook
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Featured Creations from MySQL Catalogue */}
      {featuredProducts.length > 0 && (
        <section className="home-featured-section section-padding">
          <div className="container">
            <div className="text-center mb-5">
              <p className="section-subtitle">From Our Live Catalogue</p>
              <h2 className="section-title">Signature Tailored Creations</h2>
              <div className="gold-divider mx-auto"></div>
              <p className="home-featured-intro mx-auto">
                Each creation is crafted to order in multiple colourways with
                hand-finished lapels, antique buttons, and personal trial fittings.
              </p>
            </div>

            <div className="row g-4">
              {featuredProducts.map((product) => {
                const pid = product.id ?? product._id;
                return (
                  <div key={pid} className="col-md-6 col-lg-4">
                    <Link to={`/product/${pid}`} className="home-product-card">
                      <div className="home-product-img-wrap">
                        <img
                          src={productImageUrl(product.image)}
                          alt={product.name}
                          className="home-product-img"
                          loading="lazy"
                        />
                        <span className="home-product-badge">{product.category}</span>
                      </div>
                      <div className="home-product-body">
                        <div className="d-flex justify-content-between align-items-baseline gap-2">
                          <h4 className="home-product-name">{product.name}</h4>
                          <span className="home-product-price">
                            &#8377;{Number(product.price).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <p className="home-product-desc mb-2">{product.description}</p>
                        <span className="home-product-cta">
                          Explore Garment &amp; Colourways &rarr;
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <Testimonials />
      <CTA />
    </>
  );
}

export default Home;
