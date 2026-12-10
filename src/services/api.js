// Central place for the backend API base URL.
// Override REACT_APP_API_BASE if the XAMPP project folder name is different.
export const API_BASE =
  process.env.REACT_APP_API_BASE || "http://localhost/tantu3/backend/api";
export const API_URL = (path) => `${API_BASE}/${path}`;

export const productImageUrl = (path) => {
  if (!path || !path.startsWith("/uploads/")) return path || "";
  const backendBase = API_BASE.replace(/\/api\/?$/, "");
  return `${backendBase}${path}`;
};