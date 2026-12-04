import React from "react";
import ReactDOM from "react-dom/client";

// Import Bootstrap 5 CSS and JS Bundle (needed for navbar toggle and FAQ accordion)
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "./index.css";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
