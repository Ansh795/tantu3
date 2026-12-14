import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../services/api";
import "./FAQs.css";

const DEFAULT_FAQS = [
  {
    question: "How long does it take to stitch a bespoke suit or sherwani?",
    answer:
      "Bespoke suits and Bandhgalas typically take 10 to 14 days, including one basted trial fitting. Wedding Sherwanis take 14 to 21 days depending on handwork detailing.",
  },
  {
    question: "Can I bring my own fabric, or do you provide fabrics?",
    answer:
      "Both options are available! You can choose from our curated range of Raymond, Linen Club, and Indian silk-cotton fabrics at the atelier, or bring your own cherished cloth.",
  },
  {
    question: "How many trial fittings are included in bespoke tailoring?",
    answer:
      "Every suit, Bandhgala, and Sherwani includes two scheduled fittings — an initial canvas trial and a final finishing check before delivery.",
  },
  {
    question: "Do you handle urgent alterations and restyling?",
    answer:
      "Yes, standard alterations such as trouser hemming, jacket tapering, and sleeve adjustments are completed within 2 to 4 days.",
  },
  {
    question: "Do I need an appointment before visiting TANTU?",
    answer:
      "Walk-ins are always welcome, though booking an appointment through our Contact form ensures dedicated time with our master cutter.",
  },
  {
    question: "How is the price of a bespoke garment decided?",
    answer:
      "Every garment is quoted personally by the atelier after you choose the fabric, lining, handwork and detailing. A transparent written quote is shared at your fitting or at secure checkout, so you always know what you are approving before any work begins.",
  },
  {
    question: "Do you offer home delivery or shipping outside Vadodara?",
    answer:
      "Yes, we ship pan-India via trusted courier partners. Delivery takes 2-5 business days after final fitting. Shipping charges, if any, are confirmed with your quote. International shipping is available on request.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept Cash, UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, and Bank Transfer. A 50% advance is required to begin work, with balance due on delivery. EMI options available via partner banks.",
  },
  {
    question: "How do I know my size if I order online?",
    answer:
      "Our Product Details page has a size guide for each category. For bespoke orders, we recommend visiting the atelier for professional measurements. If remote, we provide a self-measurement guide with video instructions.",
  },
  {
    question: "Can you replicate a design from a photo or magazine?",
    answer:
      "Absolutely! Bring reference photos or sketches. Our master cutter will discuss feasibility, suggest fabric alternatives, and provide a custom quote. We specialize in recreating heritage and celebrity-inspired looks.",
  },
  {
    question: "What if the garment doesn't fit perfectly after delivery?",
    answer:
      "We offer complimentary post-delivery adjustments within 30 days. Minor tweaks (sleeve length, waist suppression, trouser break) are free. Major reconstruction is assessed case-by-case with transparent pricing.",
  },
  {
    question: "Do you stitch ladies' garments like lehengas, blouses, or gowns?",
    answer:
      "Currently we specialize in menswear and unisex tailoring (suits, sherwanis, bandhgalas, kurtas, shirts, jackets, accessories). We can recommend trusted ladies' wear ateliers in Vadodara.",
  },
  {
    question: "How do I care for silk, velvet, or embroidered garments?",
    answer:
      "Dry clean only for silk, velvet, brocade, and embroidered pieces. Store in breathable garment bags (provided) with cedar blocks. Avoid plastic covers. Press on low heat with a pressing cloth. Detailed care card included with every order.",
  },
];

// FAQs Module: Loads FAQs from the backend with curated fallback and Bootstrap 5 Accordion
function FAQs() {
  const [faqList, setFaqList] = useState(DEFAULT_FAQS);

  useEffect(() => {
    let active = true;
    fetch(API_URL("faqs.php"))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setFaqList(data);
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="faqs" className="faqs-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">Questions &amp; Answers</p>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            Everything you need to know about bespoke timelines, fabric
            selection, trial fittings, and express alterations.
          </p>
        </div>
      </div>

      <div className="container py-5">

        <div className="row justify-content-center">
          <div className="col-lg-8 fade-in-section">
            {/* Bootstrap 5 Accordion */}
            <div className="accordion tantu-accordion" id="tantuFaqAccordion">
              {faqList.map((faq, index) => {
                const faqId = `faqItem${index}`;
                const openByDefault = index === 0;
                return (
                  <div className="accordion-item" key={faqId}>
                    <h2 className="accordion-header" id={`heading-${faqId}`}>
                      <button
                        className={`accordion-button ${openByDefault ? "" : "collapsed"
                          }`}
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#${faqId}`}
                        aria-expanded={openByDefault ? "true" : "false"}
                        aria-controls={faqId}
                      >
                        {faq.question}
                      </button>
                    </h2>
                    <div
                      id={faqId}
                      className={`accordion-collapse collapse ${openByDefault ? "show" : ""
                        }`}
                      aria-labelledby={`heading-${faqId}`}
                      data-bs-parent="#tantuFaqAccordion"
                    >
                      <div className="accordion-body">{faq.answer}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center mt-5">
              <p className="text-muted mb-3">
                Have a specific fabric or timeline question for your event?
              </p>
              <Link to="/contact" className="btn btn-tantu-primary">
                Ask Our Master Cutter
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQs;
