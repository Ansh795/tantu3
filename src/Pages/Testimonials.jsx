import React, { useEffect, useState } from "react";
import { API_URL } from "../services/api";
import "./Testimonials.css";

const DEFAULT_REVIEWS = [
  {
    name: "Aarav Deshmukh",
    occasion: "Wedding Sherwani • Pune",
    quote:
      "My wedding Sherwani fit flawlessly from the very first trial. The gold embroidery and shoulder structure felt royal yet comfortable all evening.",
    rating: 5,
  },
  {
    name: "Vikramaditya Mehta",
    occasion: "Bespoke Business Suits • Mumbai",
    quote:
      "I have been getting my formal suits and cotton shirts stitched at TANTU for five years. Their collar finishing and trouser drape are unmatched.",
    rating: 5,
  },
  {
    name: "Rohan & Kabir Kapoor",
    occasion: "Bandhgala Suits • New Delhi",
    quote:
      "Ordered matching heritage green Bandhgalas for our family reception. TANTU delivered ahead of schedule with zero last-minute alterations.",
    rating: 5,
  },
];

// Testimonials Module: Loads patron reviews from the backend with curated fallback
function Testimonials() {
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);

  useEffect(() => {
    let active = true;
    fetch(API_URL("testimonials.php"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setReviews(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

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
                <span className="testimonial-quote-mark" aria-hidden="true">&ldquo;</span>
                <div className="testimonial-stars">
                  {Array.from({ length: Number(review.rating) || 5 }).map((_, i) => (
                    <span key={i}>&#9733;</span>
                  ))}
                </div>
                <p className="testimonial-quote">&ldquo;{review.quote}&rdquo;</p>
                <div className="testimonial-author mt-auto pt-3">
                  <h5 className="mb-0">{review.name}</h5>
                  <small>{review.occasion}</small>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="testimonial-demo-note text-center mt-4 mb-0">
          Sample client stories shown for this preview. Verified reviews are
          added as each commission is completed.
        </p>
      </div>
    </section>
  );
}

export default Testimonials;
