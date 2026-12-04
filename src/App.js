import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

// Shared layout (Header + Footer appear on every page, only once)
import Layout from "./Components/Layout";

// Page modules (each one is its own separate website page / route)
import Home from "./Pages/Home";
import About from "./Pages/About";
import Services from "./Pages/Services";
import Product from "./Pages/Product";
import Gallery from "./Pages/Gallery";
import Testimonials from "./Pages/Testimonials";
import Contact from "./Pages/Contact";
import FAQs from "./Pages/FAQs";
import CTA from "./Pages/CTA";

// Main App: Uses React Router DOM to give every module its own page URL.
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/products" element={<Product />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/testimonials" element={<Testimonials />} />
          {/* Contact page also shows the reusable CTA section */}
          <Route path="/contact" element={<><Contact /><CTA /></>} />
          <Route path="/faqs" element={<FAQs />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;