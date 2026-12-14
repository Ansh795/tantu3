import React from "react";
import { Link } from "react-router-dom";

// 404 page: shown for any URL that does not match a route.
function NotFound() {
  return (
    <section className="section-padding">
      <div className="container text-center py-5">
        <p className="section-subtitle">Page Not Found</p>
        <h1 className="section-title">This Page Has Left the Atelier</h1>
        <div className="gold-divider mx-auto"></div>
        <p className="text-muted mb-4">
          The link may be old or the address may be mistyped. Use the links
          below to continue.
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <Link to="/" className="btn btn-tantu-primary">
            Go to Home
          </Link>
          <Link to="/products" className="btn btn-tantu-outline">
            Shop the Collection
          </Link>
          <Link to="/contact" className="btn btn-tantu-gold">
            Contact the Atelier
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
