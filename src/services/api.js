// Central place for the backend API base URL.
// Defaults to the Node.js/Express + MySQL backend (port 5000);
// set REACT_APP_API_BASE to http://localhost/tantu3/backend/api to use Apache/PHP instead.
export const API_BASE =
  process.env.REACT_APP_API_BASE || "http://localhost:5000/api";
export const API_URL = (path) => `${API_BASE}/${path}`;

export const productImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  if (path.startsWith("/uploads/")) {
    const backendBase = API_BASE.replace(/\/api\/?$/, "");
    return `${backendBase}${path}`;
  }
  return path;
};
