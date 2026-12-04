import React from "react";
import "./App.css";

// Reusable layout components (inside src/Components/)
import Header from "./Components/Header";
import Footer from "./Components/Footer";

// Page section modules (inside src/Pages/)
import Home from "./Pages/Home";
import About from "./Pages/About";
import Services from "./Pages/Services";
import Product from "./Pages/Product";
import Gallery from "./Pages/Gallery";
import Testimonials from "./Pages/Testimonials";
import CTA from "./Pages/CTA";
import FAQs from "./Pages/FAQs";
import Contact from "./Pages/Contact";

// Main App component combining all 11 TANTU modules
function App() {
  return (
    <div className="tantu-app">
      <Header />
      <main>
        <Home />
        <About />
        <Services />
        <Product />
        <Gallery />
        <Testimonials />
        <CTA />
        <FAQs />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
