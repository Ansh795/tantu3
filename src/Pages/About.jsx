import React from "react";
import { Link } from "react-router-dom";
import "./About.css";

function About() {
  const principles = [
    {
      number: "01",
      title: "Made for the individual",
      text: "We begin with your proportions, preferences, and the way you want to feel in what you wear. The pattern and fit are shaped around you.",
    },
    {
      number: "02",
      title: "Craft with intention",
      text: "Careful cutting, considered construction, and thoughtful finishing give each garment its own character—not a one-size-fits-all result.",
    },
    {
      number: "03",
      title: "Heritage, made relevant",
      text: "We bring the spirit of Indian textile and tailoring traditions into silhouettes that feel natural for celebrations, work, and everyday life.",
    },
  ];

  const process = [
    {
      number: "01",
      title: "We listen",
      text: "We learn about the occasion, your style, and what matters most in the garment.",
    },
    {
      number: "02",
      title: "We measure and make",
      text: "Measurements, fabric, and design details guide a garment made specifically for you.",
    },
    {
      number: "03",
      title: "We refine the fit",
      text: "A fitting gives us the chance to make considered adjustments before the final finish.",
    },
  ];

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container">
          <div className="about-hero-content fade-in-section">
            <p className="about-eyebrow">Our story • Our purpose</p>
            <h1>The thread that brings it all together.</h1>
            <p>
              TANTU is built around a simple belief: the best clothes are made
              with care for the person who will wear them. We bring Indian
              tailoring heritage and personal fit together, one garment at a
              time.
            </p>
            <a className="about-hero-link" href="#our-story">
              Discover our story <span aria-hidden="true">&darr;</span>
            </a>
          </div>
          <div className="about-hero-image">
            <img
              src="/images/hero-tailoring.jpg"
              alt="A tailor carefully working on a garment"
            />
            <span>Thoughtfully made. Made for you.</span>
          </div>
        </div>
      </section>

      <section id="our-story" className="about-story section-padding">
        <div className="container">
          <div className="row align-items-center gy-5">
            <div className="col-lg-5">
              <div className="about-story-image">
                <img
                  src="/images/about-atelier.jpg"
                  alt="Inside the TANTU tailoring atelier"
                  className="img-fluid"
                />
                <div className="about-badge-box">
                  <span className="about-badge-year">Since 1989</span>
                  <span className="about-badge-text">Handcrafted in India</span>
                </div>
              </div>
            </div>
            <div className="col-lg-7">
              <p className="section-subtitle">Our Heritage</p>
              <h2 className="section-title">The story behind TANTU</h2>
              <div className="gold-divider"></div>
              <p className="about-lead">
                In Sanskrit, <strong>“Tantu”</strong> means thread—the strand
                that connects craft, culture, and the person at the heart of
                every garment.
              </p>
              <p className="about-text">
                Founded in 1989 by master cutter Shri Raghavendra Kulkarni,
                TANTU grew from a commitment to preserving the personal
                experience of Indian bespoke tailoring. We believe clothing
                should work with you: your proportions, your movement, and the
                moments you are dressing for.
              </p>
              <p className="about-text">
                Our collection spans formal shirts and suits, contemporary
                jackets, and traditional occasion wear. Each piece begins with
                a conversation and takes shape through careful measurement,
                considered materials, skilled making, and attention to fit.
              </p>
              <p className="about-text mb-0">
                The result is more than a finished garment. It is a personal
                process designed to help you feel comfortable, confident, and
                unmistakably yourself.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="about-purpose section-padding">
        <div className="container">
          <div className="text-center about-section-heading">
            <p className="section-subtitle">What guides us</p>
            <h2 className="section-title">Our mission &amp; vision</h2>
            <div className="gold-divider mx-auto"></div>
          </div>
          <div className="row g-4">
            <div className="col-lg-6">
              <article className="about-purpose-card about-mission h-100">
                <span className="about-card-kicker">Our mission</span>
                <h3>Make personal tailoring feel personal at every step.</h3>
                <p>
                  Our mission is to create well-fitting garments through a
                  thoughtful, welcoming process—listening closely, making with
                  care, and refining each piece around the individual.
                </p>
              </article>
            </div>
            <div className="col-lg-6">
              <article className="about-purpose-card about-vision h-100">
                <span className="about-card-kicker">Our vision</span>
                <h3>A future where Indian craft is worn, valued, and renewed.</h3>
                <p>
                  We envision a world where the knowledge of skilled makers
                  continues to thrive, and where enduring craftsmanship has a
                  meaningful place in modern wardrobes.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="about-goals section-padding">
        <div className="container">
          <div className="row align-items-end gy-3 mb-4">
            <div className="col-lg-7">
              <p className="section-subtitle">Our commitment</p>
              <h2 className="section-title mb-0">The goals behind every stitch</h2>
            </div>
            <div className="col-lg-5">
              <p className="about-goal-intro mb-0">
                These are the standards we work toward in every consultation,
                fitting, and finished piece.
              </p>
            </div>
          </div>
          <div className="row g-4">
            {principles.map((principle) => (
              <div className="col-md-4" key={principle.number}>
                <article className="about-principle-card h-100">
                  <span className="about-principle-number">{principle.number}</span>
                  <h3>{principle.title}</h3>
                  <p className="mb-0">{principle.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="about-process section-padding">
        <div className="container">
          <div className="text-center about-section-heading">
            <p className="section-subtitle">The TANTU experience</p>
            <h2 className="section-title">From first conversation to final fitting</h2>
            <div className="gold-divider mx-auto"></div>
          </div>
          <div className="row g-4">
            {process.map((step) => (
              <div className="col-md-4" key={step.number}>
                <article className="about-process-step">
                  <span>{step.number}</span>
                  <h3>{step.title}</h3>
                  <p className="mb-0">{step.text}</p>
                </article>
              </div>
            ))}
          </div>
          <div className="about-bottom-cta text-center">
            <h2>Wear something made with you in mind.</h2>
            <p>
              Explore the collection or talk with us about your next garment.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-3">
              <Link to="/products" className="btn btn-tantu-primary">
                Explore Collection
              </Link>
              <Link to="/contact" className="btn about-contact-button">
                Get in touch
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
