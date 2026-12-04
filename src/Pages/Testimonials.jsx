import React from "react";
import "./Testimonials.css";

// Testimonials Module: Displays customer reviews and ratings
function Testimonials() {
  const reviews = [
    {
      name: "Aarav Deshmukh",
      occasion: "Wedding Sherwani • Pune",
      quote:
        "My wedding Sherwani fit flawlessly from the very first trial. The gold embroidery and shoulder structure felt royal yet comfortable all evening.",
    },
    {
      name: "Vikramaditya Mehta",
      occasion: "Bespoke Business Suits • Mumbai",
      quote:
        "I have been getting my formal suits and cotton shirts stitched at TANTU for five years. Their collar finishing and trouser drape are unmatched.",
    },
    {
      name: "Rohan & Kabir Kapoor",
      occasion: "Bandhgala Suits • New Delhi",
      quote:
        "Ordered matching heritage green Bandhgalas for our family reception. TANTU delivered ahead of schedule with zero last-minute alterations.",
    },
  ];

  return (
    <section id="testimonials" className="testimonials-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Client Stories</p>
          <h2 className="section-title">Words From Our Patrons</h2>
          <div className="gold-divider mx-auto"></div>
        </div>

        <div className="row g-4">
          {reviews.map((review, index) => (
            <div key={index} className="col-md-4 fade-in-section">
              <div className="testimonial-card h-100">
                <div className="testimonial-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                <p className="testimonial-quote">&ldquo;{review.quote}&rdquo;</p>
                <div className="testimonial-author mt-auto pt-3">
                  <h5 className="mb-0">{review.name}</h5>
                  <small>{review.occasion}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
