import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";

// Layout: The shared frame for every page.
// Header and Footer live here once, so they are NOT duplicated on each page.
// <Outlet /> renders whichever page (route) is currently active.
function Layout() {
  return (
    <div className="tantu-app">
      <ScrollToTop />
      <Header />
      <main className="tantu-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default Layout;