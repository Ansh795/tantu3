// Central place for the backend API base URL.
// If you run the PHP backend with:  php -S localhost:8080  (from the project root)
// then keep this as is. If you use XAMPP, change it to:
//   "http://localhost/tantu3/backend/api"
export const API_BASE = "http://localhost:8080/backend/api";
export const API_URL = (path) => `${API_BASE}/${path}`;