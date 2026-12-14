import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import "./About.css";

const CRAFTSMANSHIP = {
  image: "/images/products/pexels-34793739.jpg",
  alt: "Close-up of men's suit tailoring and stitching detail",
  title: "Our Craftsmanship",
  text:
    "Every TANTU garment is shaped by skilled hands. From the first chalk line to the final press, we focus on clean construction, balanced drape and finishing that holds its character over time.",
  points: [
    "Precise suit stitching and structured construction",
    "Hand-finished details for a refined look",
    "Measured fitting that respects posture and movement",
  ],
};

const FABRIC_SELECTION = {
  image: "/images/about-atelier.jpg",
  alt: "Premium tailoring fabrics and materials in the TANTU atelier",
  title: "Quality & Fabric Selection",
  text:
    "The right fabric defines how a garment feels, falls and lasts. We select premium textiles for comfort, texture and durability, helping you choose materials that suit the season, the occasion and your personal style.",
  points: [
    "Premium suit fabrics and breathable natural textiles",
    "Colours and textures chosen for Indian occasions and modern wear",
    "Honest guidance on care, comfort and longevity",
  ],
};

const WHY_CHOOSE = [
  {
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 16.9 6.2 20l1.1-6.5L2.6 8.8l6.5-.9L12 2z" />
      </svg>
    ),
    title: "Premium Quality Fabrics",
    text: "Carefully selected materials that feel luxurious and wear beautifully.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 3l2 2-6 6 2 2 6-6 2 2 2-2-6-6-2 2zM4 15l3 3 2-2-3-3-2 2zm9.5-1.5L12 15l5 5 2-2-5.5-4.5z" />
      </svg>
    ),
    title: "Expert Tailoring",
    text: "Experienced craftsmanship that brings precision to every stitch and seam.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h10v2H7V4zm-2 4h14v2H5V8zm2 4h10v2H7v-2zm-2 4h14v2H5v-2z" />
      </svg>
    ),
    title: "Modern Fashion Collections",
    text: "Classic menswear refreshed with contemporary cuts, colours and styling.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0v1H5v-1z" />
      </svg>
    ),
    title: "Personalized Styling",
    text: "Guidance that helps you choose what suits your fit, taste and occasion.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 2h4v2h-1v3.1a6 6 0 11-2 0V4h-1V2zm2 7a4 4 0 100 8 4 4 0 000-8z" />
      </svg>
    ),
    title: "Attention to Detail",
    text: "From fabric choice to final button, every detail is considered with care.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7-4.4-7-10.2A4.8 4.8 0 0112 8a4.8 4.8 0 017 2.8C19 16.6 12 21 12 21zm0-9.2a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4z" />
      </svg>
    ),
    title: "Customer-Focused Experience",
    text: "A warm, trustworthy experience built around your comfort and confidence.",
  },
];

const COLLECTION = [
  {
    title: "Wedding Sherwani",
    image: "/images/products/pexels-12730011.jpg",
    alt: "Indian groom wearing a premium wedding sherwani",
    link: "/products?category=Wedding%20Wear",
  },
  {
    title: "Traditional Kurta",
    image: "/images/products/pexels-28758558.jpg",
    alt: "Traditional men's kurta for festive and cultural occasions",
    link: "/products?category=Ethnic%20Wear",
  },
  {
    title: "Formal Suit",
    image: "/images/products/pexels-17542178.jpg",
    alt: "Men's formal tailored suit",
    link: "/products?category=Bespoke%20Suits",
  },
  {
    title: "Blazer",
    image: "/images/products/pexels-13178647.jpg",
    alt: "Men's premium blazer and jacket styling",
    link: "/products?category=Designer%20Jackets",
  },
  {
    title: "Premium Shirt",
    image: "/images/products/pexels-14072176.jpg",
    alt: "Premium tailored men's shirt",
    link: "/products?category=Premium%20Shirts",
  },
  {
    title: "Indo-Western Outfit",
    image: "/images/products/pexels-11772527.jpg",
    alt: "Men's Indo-Western bandhgala outfit",
    link: "/products?category=Ethnic%20Wear",
  },
];

const VALUES = [
  { number: "01", title: "Quality", text: "We never compromise on the fabric, fit or finish that defines a garment." },
  { number: "02", title: "Creativity", text: "We blend tradition with fresh ideas to create style that feels personal." },
  { number: "03", title: "Craftsmanship", text: "Every piece carries the skill, patience and pride of true tailoring." },
  { number: "04", title: "Customer Satisfaction", text: "Your comfort and confidence are the measure of everything we make." },
];

function About() {
  useEffect(() => {
    const nodes = document.querySelectorAll(".about-reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      {/* 1. Hero */}
      <section className="about-hero" aria-label="About TANTU">
        <div className="about-hero-media" aria-hidden="true">
          <img
            src="/images/products/pexels-6687174.jpg"
            alt=""
            className="about-hero-image"
            fetchPriority="high"
            decoding="async"
          />
          <span className="about-hero-overlay"></span>
        </div>
        <div className="container about-hero-inner">
          <p className="about-eyebrow about-reveal">About TANTU</p>
          <h1 className="about-hero-title about-reveal">
            Crafting Style.
            <span className="about-hero-title-accent">Defining Elegance.</span>
          </h1>
          <p className="about-hero-lead about-reveal">
            At TANTU, we bring together traditional Indian craftsmanship and
            modern men&apos;s fashion to create timeless clothing experiences.
          </p>
          <div className="about-hero-actions about-reveal">
            <a className="btn btn-tantu-gold" href="#our-story">Discover Our Story</a>
            <Link className="btn about-btn-outline-light" to="/products">Explore Collection</Link>
          </div>
        </div>
        <a className="about-scroll-cue" href="#our-story" aria-label="Scroll to our story">
          <span>Scroll</span>
          <span className="about-scroll-line" aria-hidden="true"></span>
        </a>
      </section>

      {/* 2. Our Story */}
      <section id="our-story" className="about-story section-padding">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6 about-reveal">
              <div className="about-story-media">
                <div className="about-story-frame">
                  <img
                    src="/images/products/pexels-34687890.jpg"
                    alt="Tailor working on a garment in a professional tailoring studio"
                    className="about-story-photo"
                    loading="lazy"
                  />
                </div>
                <div className="about-story-badge">
                  <span className="about-story-badge-top">Crafted With</span>
                  <span className="about-story-badge-year">Pride</span>
                  <span className="about-story-badge-bottom">Made for Modern Men</span>
                </div>
              </div>
            </div>
            <div className="col-lg-6 about-reveal">
              <p className="section-subtitle">Our Brand Story</p>
              <h2 className="section-title">The Story Behind TANTU</h2>
              <div className="gold-divider"></div>
              <p className="about-lead">
                TANTU was created with a vision to make premium men&apos;s
                fashion and personalized tailoring accessible through a modern
                shopping experience.
              </p>
              <p className="about-text">
                We believe that every outfit should reflect confidence,
                individuality and craftsmanship. From the first measurement to
                the final stitch, our work is guided by respect for tradition
                and a clear understanding of the modern Indian man.
              </p>
              <p className="about-text mb-0">
                Whether it is a wedding sherwani, a sharp formal suit or an
                everyday tailored shirt, TANTU is built to help you look and
                feel your best with clothing made thoughtfully and worn proudly.
              </p>
              <div className="about-signature">
                <span className="about-signature-line" aria-hidden="true"></span>
                <span className="about-signature-text">The Art of Tailoring</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="about-purpose section-padding">
        <div className="container">
          <div className="text-center about-section-heading about-reveal">
            <p className="section-subtitle">What Guides Us</p>
            <h2 className="section-title">Our Mission &amp; Vision</h2>
            <div className="gold-divider mx-auto"></div>
            <p className="about-section-intro mx-auto">
              A clear purpose shapes every garment we design, tailor and deliver.
            </p>
          </div>
          <div className="row g-4">
            <div className="col-md-6 about-reveal">
              <article className="about-purpose-card about-purpose-mission">
                <div className="about-purpose-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="8" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <span className="about-card-kicker">Our Mission</span>
                <h3>Quality tailoring, made personal.</h3>
                <p>
                  To provide quality men&apos;s fashion and personalized
                  tailoring with a convenient and enjoyable customer experience.
                </p>
              </article>
            </div>
            <div className="col-md-6 about-reveal">
              <article className="about-purpose-card about-purpose-vision">
                <div className="about-purpose-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
                    <circle cx="12" cy="12" r="2.8" />
                  </svg>
                </div>
                <span className="about-card-kicker">Our Vision</span>
                <h3>A trusted name in modern men&apos;s fashion.</h3>
                <p>
                  To become a trusted destination for modern men&apos;s fashion by
                  combining traditional craftsmanship with contemporary styles.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Craftsmanship */}
      <section className="about-craft section-padding">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-6 about-reveal">
              <div className="about-media-card">
                <img src={CRAFTSMANSHIP.image} alt={CRAFTSMANSHIP.alt} loading="lazy" />
              </div>
            </div>
            <div className="col-lg-6 about-reveal">
              <p className="section-subtitle">Our Craftsmanship</p>
              <h2 className="section-title">{CRAFTSMANSHIP.title}</h2>
              <div className="gold-divider"></div>
              <p className="about-text">{CRAFTSMANSHIP.text}</p>
              <ul className="about-point-list">
                {CRAFTSMANSHIP.points.map((point) => (
                  <li key={point}><span className="about-point-dot" aria-hidden="true"></span>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Fabric Selection */}
      <section className="about-fabric section-padding">
        <div className="container">
          <div className="row align-items-center g-4 g-lg-5 flex-lg-row-reverse">
            <div className="col-lg-6 about-reveal">
              <div className="about-media-card">
                <img src={FABRIC_SELECTION.image} alt={FABRIC_SELECTION.alt} loading="lazy" />
              </div>
            </div>
            <div className="col-lg-6 about-reveal">
              <p className="section-subtitle">Fabric & Materials</p>
              <h2 className="section-title">{FABRIC_SELECTION.title}</h2>
              <div className="gold-divider"></div>
              <p className="about-text">{FABRIC_SELECTION.text}</p>
              <ul className="about-point-list">
                {FABRIC_SELECTION.points.map((point) => (
                  <li key={point}><span className="about-point-dot" aria-hidden="true"></span>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Why Choose TANTU */}
      <section className="about-why section-padding">
        <div className="container">
          <div className="text-center about-section-heading about-reveal">
            <p className="section-subtitle">Why Choose TANTU</p>
            <h2 className="section-title">Made for the Way You Live</h2>
            <div className="gold-divider mx-auto"></div>
            <p className="about-section-intro mx-auto">
              More than clothing, we offer a considered experience from fabric to final fit.
            </p>
          </div>
          <div className="row g-4">
            {WHY_CHOOSE.map((item) => (
              <div className="col-md-6 col-lg-4 about-reveal" key={item.title}>
                <article className="about-feature-card">
                  <div className="about-feature-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p className="mb-0">{item.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Fashion Collection */}
      <section className="about-collection section-padding">
        <div className="container">
          <div className="text-center about-section-heading about-reveal">
            <p className="section-subtitle">Our Fashion Collection</p>
            <h2 className="section-title">Dressed for Every Occasion</h2>
            <div className="gold-divider mx-auto"></div>
            <p className="about-section-intro mx-auto">
              From wedding celebrations to everyday elegance, discover menswear crafted with character.
            </p>
          </div>
          <div className="row g-4">
            {COLLECTION.map((item) => (
              <div className="col-sm-6 col-lg-4 about-reveal" key={item.title}>
                <Link to={item.link} className="about-collection-card">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <div className="about-collection-overlay">
                    <span className="about-collection-kicker">TANTU Collection</span>
                    <h3>{item.title}</h3>
                    <span className="about-collection-cta">Explore &rarr;</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Values */}
      <section className="about-values section-padding">
        <div className="container">
          <div className="row align-items-end g-3 mb-4 mb-lg-5">
            <div className="col-lg-6 about-reveal">
              <p className="section-subtitle">Our Values</p>
              <h2 className="section-title mb-0">The Principles We Stand By</h2>
            </div>
            <div className="col-lg-6 about-reveal">
              <p className="about-section-intro mb-0">
                These values guide how we work, what we make and how we serve every customer.
              </p>
            </div>
          </div>
          <div className="row g-4">
            {VALUES.map((value) => (
              <div className="col-md-6 col-lg-3 about-reveal" key={value.title}>
                <article className="about-value-card">
                  <span className="about-value-number">{value.number}</span>
                  <h3>{value.title}</h3>
                  <p className="mb-0">{value.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CTA */}
      <section className="about-cta section-padding">
        <div className="container">
          <div className="about-cta-box about-reveal">
            <p className="about-eyebrow">Your Style, Tailored</p>
            <h2>Discover Your Signature Style</h2>
            <p className="about-cta-text">
              Explore our collection and find clothing that reflects your personality.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-3">
              <Link to="/products" className="btn btn-tantu-gold">Explore Products</Link>
              <Link to="/contact" className="btn about-btn-outline-light">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
