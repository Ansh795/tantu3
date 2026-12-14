// Shared catalogue helpers and option lists used across the storefront.

export const SWATCH_MAP = {
  "Heritage Green": "#245744",
  Emerald: "#08734f",
  Charcoal: "#454545",
  Grey: "#858585",
  Black: "#242321",
  Ivory: "#f4efdf",
  Gold: "#c5a15a",
  Maroon: "#762f3d",
  Champagne: "#dfc9a1",
  Teal: "#137d7b",
  Navy: "#26395b",
  Burgundy: "#792d3c",
  "Midnight Blue": "#202d4d",
  "Light Grey": "#b7b9b8",
  White: "#ffffff",
  Blue: "#527ca9",
  "Sky Blue": "#84b8dc",
  "Light Blue": "#a5c9e6",
  "Pale Pink": "#e6b3bd",
  Beige: "#d8c6a5",
  Crimson: "#a6283b",
  Brown: "#754b35",
  Cream: "#f3ead6",
  Purple: "#73528d",
  "Onion Pink": "#c9828f",
  Olive: "#6b7448",
  Wine: "#722f37",
  "Ochre Check": "#b88a4d",
  Silver: "#bdc2c7",
  "Grey/White": "linear-gradient(135deg, #777 0 50%, #fff 50%)",
  "Blue/White": "linear-gradient(135deg, #4875a6 0 50%, #fff 50%)",
  "Charcoal/Orange/White":
    "linear-gradient(135deg, #292929 0 34%, #dc882e 34% 67%, #f5f2e9 67%)",
  Multicolor:
    "conic-gradient(#2c6e49, #e1b54a, #a3263e, #316ca5, #73528d, #2c6e49)",
};

export function swatchStyle(colour) {
  return { background: SWATCH_MAP[colour] || "#dedbd3" };
}

export const GENDERS = ["Men", "Women"];

export const COLLECTIONS = [
  "Wedding Collection",
  "Festive Collection",
  "Office Wear",
  "Casual Collection",
  "Premium Collection",
  "Custom Tailoring",
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const DELIVERY_METHODS = [
  {
    id: "standard",
    label: "Standard Atelier Delivery",
    detail: "Hand-finished and dispatched in 10–14 working days after fitting.",
  },
  {
    id: "express",
    label: "Priority Tailoring",
    detail: "Expedited atelier slot with dispatch in 5–7 working days.",
  },
  {
    id: "studio",
    label: "Collect from the Vadodara Atelier",
    detail: "Try the finished garment at the atelier before taking it home.",
  },
];

// Display a date in a friendly, timezone-stable Indian format.
export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const REVIEW_LABELS = {
  5: "Excellent",
  4: "Very good",
  3: "Good",
  2: "Fair",
  1: "Poor",
};
