import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// ScrollToTop: Makes every new page open scrolled to the top,
// so navigating between pages feels like a real multi-page website.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;