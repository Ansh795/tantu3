import React, { useState } from "react";
import "./Contact.css";
import { API_URL } from "../services/api";

// Contact Module: Displays atelier information and saves enquiry form data to MongoDB
function Contact() {
  // State to store form input values
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Bespoke Suit / Bandhgala",
    message: "",
  });

  // State for validation/submission feedback
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form state whenever an input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Validate inputs using simple JavaScript rules
  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Please enter your full name.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(formData.email.trim())) {
      return "Please enter a valid email address.";
    }

    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      return "Please enter a valid 10-digit phone number.";
    }

    if (!formData.message.trim()) {
      return "Please write a brief message or preferred appointment date.";
    }

    return "";
  };

  // Handle form submission and send data to Node.js + MongoDB backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: "", text: "" });

    const validationError = validateForm();
    if (validationError) {
      setStatusMessage({ type: "danger", text: validationError });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(API_URL("contact.php"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not submit your enquiry.");
      }

      setStatusMessage({
        type: "success",
        text: result.message || "Enquiry saved! Our master tailor will contact you shortly.",
      });

      // Reset form fields after successful submission
      setFormData({
        name: "",
        email: "",
        phone: "",
        service: "Bespoke Suit / Bandhgala",
        message: "",
      });
    } catch (error) {
      setStatusMessage({
        type: "danger",
        text: "Failed to submit enquiry. Please ensure the backend server and MongoDB are running.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="contact-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Visit or Write to Us</p>
          <h2 className="section-title">Book Your Fitting &amp; Contact Us</h2>
          <div className="gold-divider mx-auto"></div>
        </div>

        <div className="row g-4 align-items-stretch">
          {/* Left Column: Business Information */}
          <div className="col-lg-5 fade-in-section">
            <div className="contact-info-card h-100">
              <h3 className="info-heading">TANTU Atelier</h3>
              <p className="info-subtext">
                Step in for fabric consultations, personal measurements, and
                made-to-measure styling advice.
              </p>

              <div className="info-item">
                <h6>Atelier Address</h6>
                <p>42, Heritage Arcade, Kala Ghoda, Fort, Mumbai – 400001</p>
              </div>

              <div className="info-item">
                <h6>Phone &amp; WhatsApp</h6>
                <p>+91 98204 51120</p>
              </div>

              <div className="info-item">
                <h6>Email</h6>
                <p>atelier@tantutailors.in</p>
              </div>

              <div className="info-item mb-0">
                <h6>Working Hours</h6>
                <p className="mb-0">
                  Monday – Saturday: 10:30 AM – 8:30 PM
                  <br />
                  Sunday: By Prior Appointment
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Contact & Appointment Form */}
          <div className="col-lg-7 fade-in-section">
            <div className="contact-form-card h-100">
              <h4 className="form-heading mb-3">Send an Enquiry</h4>

              {/* Validation or Submission Alert */}
              {statusMessage.text && (
                <div
                  className={`alert alert-${statusMessage.type}`}
                  role="alert"
                >
                  {statusMessage.text}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="customerName" className="form-label">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      id="customerName"
                      name="name"
                      className="form-control tantu-input"
                      placeholder="e.g., Arjun Sharma"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="customerEmail" className="form-label">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="customerEmail"
                      name="email"
                      className="form-control tantu-input"
                      placeholder="e.g., arjun@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="customerPhone" className="form-label">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="customerPhone"
                      name="phone"
                      className="form-control tantu-input"
                      placeholder="e.g., 9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="tailoringService" className="form-label">
                      Select Service *
                    </label>
                    <select
                      id="tailoringService"
                      name="service"
                      className="form-select tantu-input"
                      value={formData.service}
                      onChange={handleChange}
                    >
                      <option value="Bespoke Suit / Bandhgala">
                        Bespoke Suit / Bandhgala
                      </option>
                      <option value="Wedding Sherwani">Wedding Sherwani</option>
                      <option value="Custom Shirts & Kurtas">
                        Custom Shirts &amp; Kurtas
                      </option>
                      <option value="Alterations & Restyling">
                        Alterations &amp; Restyling
                      </option>
                      <option value="General Enquiry">General Enquiry</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label htmlFor="customerMessage" className="form-label">
                      Message / Preferred Date *
                    </label>
                    <textarea
                      id="customerMessage"
                      name="message"
                      rows="4"
                      className="form-control tantu-input"
                      placeholder="Tell us about your occasion, fabric preference, or preferred appointment time..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>

                  <div className="col-12 mt-3">
                    <button
                      type="submit"
                      className="btn btn-tantu-primary w-100"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Saving Enquiry..." : "Submit Enquiry"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
