import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import "./Contact.css";
import { useAuth } from "../context/AuthContext";

// Contact Module: Displays atelier information and saves enquiries to MySQL.
function Contact() {
  const { user } = useAuth();
  const location = useLocation();
  const purchaseMessage = (Array.isArray(location.state?.purchaseItems)
    ? location.state.purchaseItems
    : []
  )
    .map(
      (item) =>
        `${item.name} — Size: ${item.size}, Colour: ${item.colour}, Quantity: ${item.qty}`
    )
    .join("\n");

  // Reuse the signed-in customer's account details and saved service preference.
  const [formData, setFormData] = useState(() => {
    const defaults = {
      name: "",
      email: "",
      phone: "",
      service: "Bespoke Suit / Bandhgala",
      message: "",
    };
    try {
      const savedProfile = JSON.parse(localStorage.getItem("tantu_contact_profile")) || {};
      const profileMatchesUser =
        user && savedProfile.email?.toLowerCase() === user.email?.toLowerCase();
      const profile = user && !profileMatchesUser ? {} : savedProfile;
      return {
        ...defaults,
        ...profile,
        name: user?.name || profile.name || "",
        email: user?.email || profile.email || "",
        phone: user?.phone || profile.phone || "",
        message: purchaseMessage,
      };
    } catch {
      return defaults;
    }
  });

  // State for validation/submission feedback
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form state whenever an input changes
  const handleChange = (e) => {
    const updated = {
      ...formData,
      [e.target.name]: e.target.value,
    };
    setFormData(updated);

    // Only retain information customers use again: identity and service.
    // The appointment message is intentionally not copied to a new enquiry.
    if (["name", "email", "phone", "service"].includes(e.target.name)) {
      localStorage.setItem(
        "tantu_contact_profile",
        JSON.stringify({
          name: updated.name,
          email: updated.email,
          phone: updated.phone,
          service: updated.service,
        })
      );
    }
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

  // Handle form submission and redirect to WhatsApp with enquiry details.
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
      // Build WhatsApp message with form data
      const whatsappNumber = "919106481518"; // +91 9106481518
      const message = encodeURIComponent(
        `New Enquiry from TANTU Website\n\n` +
        `Name: ${formData.name}\n` +
        `Email: ${formData.email}\n` +
        `Phone: ${formData.phone}\n` +
        `Service: ${formData.service}\n` +
        `Message: ${formData.message}`
      );
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;
      
      // Open WhatsApp in new tab
      window.open(whatsappUrl, "_blank");

      setStatusMessage({
        type: "success",
        text: "Opening WhatsApp... Please send the message to complete your enquiry.",
      });

      // Keep reusable customer details while clearing the one-off appointment message.
      setFormData({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        service: formData.service,
        message: "",
      });
      localStorage.setItem(
        "tantu_contact_profile",
        JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
        })
      );
    } catch (error) {
      setStatusMessage({
        type: "danger",
        text: error.message || "Failed to open WhatsApp. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="tantu-page-banner">
        <div className="container fade-in-section">
          <p className="section-subtitle">Visit or Write to Us</p>
          <h2 className="section-title">Book Your Fitting &amp; Contact Us</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="tantu-page-banner-text">
            Reserve a private consultation with our master cutter for custom
            measurements, fabric swatches, and occasion styling.
          </p>
        </div>
      </div>

      <div className="container py-5">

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
                <p>16, Vraj Complex, Near Krishna Hotel, Parivar Char Rasta, Waghodia Road, Vadodara, Gujarat – 390019</p>
              </div>

              <div className="info-item">
                <h6>Phone &amp; WhatsApp</h6>
                <p>+91 84691 31030</p>
              </div>

              <div className="info-item">
                <h6>Email</h6>
                <p>tantu@gmail.com</p>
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

              {user && !formData.phone && (
                <p className="small text-muted" role="status">
                  Your account does not have a phone number yet. Add it once and
                  we’ll remember it for your next enquiry.
                </p>
              )}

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
