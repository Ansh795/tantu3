import React from "react";
import "./FAQs.css";

// FAQs Module: Uses a Bootstrap 5 Accordion to answer common tailoring questions
function FAQs() {
  const faqList = [
    {
      id: "faqOne",
      question: "How long does it take to stitch a bespoke suit or sherwani?",
      answer:
        "Bespoke suits and Bandhgalas typically take 10 to 14 days, including one basted trial fitting. Wedding Sherwanis take 14 to 21 days depending on handwork detailing.",
      openByDefault: true,
    },
    {
      id: "faqTwo",
      question: "Can I bring my own fabric, or do you provide fabrics?",
      answer:
        "Both options are available! You can choose from our curated range of Raymond, Linen Club, and Indian silk-cotton fabrics at the atelier, or bring your own cherished cloth.",
      openByDefault: false,
    },
    {
      id: "faqThree",
      question: "How many trial fittings are included in bespoke tailoring?",
      answer:
        "Every suit, Bandhgala, and Sherwani includes two scheduled fittings — an initial canvas trial and a final finishing check before delivery.",
      openByDefault: false,
    },
    {
      id: "faqFour",
      question: "Do you handle urgent alterations and restyling?",
      answer:
        "Yes, standard alterations such as trouser hemming, jacket tapering, and sleeve adjustments are completed within 2 to 4 days.",
      openByDefault: false,
    },
    {
      id: "faqFive",
      question: "Do I need an appointment before visiting TANTU?",
      answer:
        "Walk-ins are always welcome, though booking an appointment through our Contact form ensures dedicated time with our master cutter.",
      openByDefault: false,
    },
  ];

  return (
    <section id="faqs" className="faqs-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Questions &amp; Answers</p>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <div className="gold-divider mx-auto"></div>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-8 fade-in-section">
            {/* Bootstrap 5 Accordion */}
            <div className="accordion tantu-accordion" id="tantuFaqAccordion">
              {faqList.map((faq) => (
                <div className="accordion-item" key={faq.id}>
                  <h2 className="accordion-header" id={`heading-${faq.id}`}>
                    <button
                      className={`accordion-button ${
                        faq.openByDefault ? "" : "collapsed"
                      }`}
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${faq.id}`}
                      aria-expanded={faq.openByDefault ? "true" : "false"}
                      aria-controls={faq.id}
                    >
                      {faq.question}
                    </button>
                  </h2>
                  <div
                    id={faq.id}
                    className={`accordion-collapse collapse ${
                      faq.openByDefault ? "show" : ""
                    }`}
                    aria-labelledby={`heading-${faq.id}`}
                    data-bs-parent="#tantuFaqAccordion"
                  >
                    <div className="accordion-body">{faq.answer}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQs;
