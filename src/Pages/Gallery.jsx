import React from "react";
import "./Gallery.css";

// Gallery Module: Showcases bespoke garments and atelier artistry with smooth CSS zoom
function Gallery() {
  const galleryItems = [
    {
      image: "/images/hero-tailoring.jpg",
      title: "Master Cutting Table",
      subtitle: "Precision chalk drafting & hand shears",
    },
    {
      image: "/images/product-bandhgala.svg",
      title: "Royal Bandhgala",
      subtitle: "Heritage green wool-blend formal jacket",
    },
    {
      image: "/images/product-sherwani.svg",
      title: "Bridal Groom Sherwani",
      subtitle: "Ivory raw silk with zari collar work",
    },
    {
      image: "/images/about-atelier.jpg",
      title: "The Kala Ghoda Atelier",
      subtitle: "Curated textiles & private fitting room",
    },
    {
      image: "/images/product-kurta.jpg",
      title: "Festive Handloom Kurta",
      subtitle: "Champagne silk-cotton pintuck finish",
    },
    {
      image: "/images/product-nehru.jpg",
      title: "Velvet Nehru Jacket",
      subtitle: "Rich emerald tone with gold piping",
    },
  ];

  return (
    <section id="gallery" className="gallery-section section-padding">
      <div className="container">
        <div className="text-center mb-5 fade-in-section">
          <p className="section-subtitle">Lookbook</p>
          <h2 className="section-title">Craftsmanship Gallery</h2>
          <div className="gold-divider mx-auto"></div>
          <p className="gallery-intro mx-auto">
            A closer look at our studio craft, fabric textures, and finished
            bespoke silhouettes.
          </p>
        </div>

        <div className="row g-4">
          {galleryItems.map((item, index) => (
            <div key={index} className="col-sm-6 col-lg-4 fade-in-section">
              <div className="gallery-card">
                <img
                  src={item.image}
                  alt={item.title}
                  className="gallery-img"
                />
                <div className="gallery-overlay">
                  <h5>{item.title}</h5>
                  <p className="mb-0">{item.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Gallery;
