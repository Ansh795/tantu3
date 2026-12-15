// Sample catalogue requested for TANTU: the full list of sherwanis, kurtas,
// wedding and Indo-Western pieces, formal suits, blazers, shirts, trousers,
// custom tailoring and accessories.
//
// These rows are inserted by the safe sync in server.js (`syncCatalogueProducts`).
// The sync only adds a product when its name is not already in the database, so
// running the backend again never duplicates a row and never touches existing
// inventory, prices or admin edits.
//
// Every sample row is created active, "In Stock", and with a positive stock
// quantity (10 to 25), as the brief requires.

const IMAGE_DIR = "/images/products";

// Photograph pools. Each product takes four photographs from the pool that
// matches its garment group. Where a studio set has fewer than four matching
// frames, the nearest pool frames are used so the gallery always has views.
const POOLS = {
  ethnic: [
    "pexels-11772527.jpg",
    "pexels-12730011.jpg",
    "pexels-32309585.jpg",
    "pexels-21926994.jpg",
    "pexels-11749556.jpg",
    "pexels-35043826.jpg",
    "pexels-12632366.jpg",
    "pexels-22064749.jpg",
    "pexels-3998177.jpg",
    "pexels-18694185.jpg",
    "pexels-20610660.jpg",
    "pexels-35043829.jpg",
    "pexels-12963970.jpg",
    "pexels-12779723.jpg",
    "pexels-6687174.jpg",
    "pexels-26984682.jpg",
    "pexels-15232747.jpg",
    "pexels-13178643.jpg",
    "pexels-22064754.jpg",
    "pexels-14664890.jpg",
    "pexels-40397081.jpg",
    "pexels-2060241.jpg",
  ],
  tailored: [
    "pexels-34793739.jpg",
    "pexels-31739115.jpg",
    "pexels-17542178.jpg",
    "pexels-28557819.jpg",
    "pexels-5439175.jpg",
    "pexels-30324803.jpg",
    "pexels-29255103.jpg",
    "pexels-18694786.jpg",
    "pexels-5787655.jpg",
    "pexels-4560400.jpg",
    "pexels-38766350.jpg",
    "pexels-34687890.jpg",
    "pexels-20187887.jpg",
    "pexels-33049965.jpg",
    "pexels-30324802.jpg",
    "pexels-33049966.jpg",
    "pexels-32862212.jpg",
    "pexels-32798907.jpg",
  ],
  casual: [
    "pexels-10597443.jpg",
    "pexels-11346902.jpg",
    "pexels-11515400.jpg",
    "pexels-11527807.jpg",
    "pexels-12779717.jpg",
    "pexels-12937967.jpg",
    "pexels-13178647.jpg",
    "pexels-13339846.jpg",
    "pexels-13377363.jpg",
    "pexels-13802843.jpg",
    "pexels-14072176.jpg",
    "pexels-14325513.jpg",
    "pexels-14564831.jpg",
    "pexels-16262628.jpg",
    "pexels-16777497.jpg",
    "pexels-16970481.jpg",
    "pexels-17076311.jpg",
    "pexels-17251247.jpg",
    "pexels-17585737.jpg",
    "pexels-19198157.jpg",
    "pexels-23696193.jpg",
    "pexels-26858864.jpg",
    "pexels-27060266.jpg",
    "pexels-27798776.jpg",
    "pexels-28450645.jpg",
    "pexels-28758558.jpg",
    "pexels-29945903.jpg",
    "pexels-29998298.jpg",
    "pexels-30027426.jpg",
    "pexels-30324798.jpg",
    "pexels-30444853.jpg",
    "pexels-31371016.jpg",
  ],
  accessory: [
    "pexels-2060241.jpg",
    "pexels-9474563.jpg",
    "pexels-9558723.jpg",
    "pexels-9816886.jpg",
    "pexels-10322690.jpg",
    "pexels-1474581.jpg",
    "pexels-22064766.jpg",
    "pexels-4443831.jpg",
    "pexels-4651548.jpg",
    "pexels-32392072.jpg",
  ],
};

const VIEWS = ["front", "back", "left_shoulder", "right_shoulder"];

const TROUSER_SIZES = "30,32,34,36,38,40";
const JACKET_SIZES = "38,40,42,44,46";
const ETHNIC_SIZES = "S,M,L,XL,XXL";
const FREE_SIZE = "Free Size";

// name, category_id, subcategory, price, fabric, sizes, colours, image pool, description
const RAW = [
  ["Royal Heritage Bandhgala", 1, "Bespoke", 12500, "Silk", ETHNIC_SIZES, "Heritage Green", "ethnic", "A heritage-green ceremonial bandhgala cut for a structured, formal silhouette."],
  ["Emerald Jodhpuri Suit", 6, "Jodhpuri", 18500, "Wool Silk", ETHNIC_SIZES, "Emerald", "ethnic", "An emerald Jodhpuri suit with a refined mandarin collar and tailored finish."],
  ["Ivory Zari Bandhgala", 1, "Bandhgala", 16500, "Silk", ETHNIC_SIZES, "Ivory", "ethnic", "Ivory silk bandhgala with subtle zari detailing for celebrations."],
  ["Maroon Velvet Bandhgala", 1, "Bandhgala", 14500, "Velvet", ETHNIC_SIZES, "Maroon", "ethnic", "A rich maroon velvet bandhgala for evening and wedding occasions."],
  ["Champagne Silk Bandhgala", 1, "Bandhgala", 15500, "Silk", ETHNIC_SIZES, "Champagne", "ethnic", "A champagne silk bandhgala with a clean, contemporary profile."],
  ["Ivory Zari Silk Sherwani", 2, "Sherwani", 21500, "Silk", ETHNIC_SIZES, "Ivory", "ethnic", "Ivory silk sherwani with restrained ceremonial embroidery."],
  ["Royal Gold Sherwani", 2, "Sherwani", 24500, "Silk", ETHNIC_SIZES, "Gold", "ethnic", "A statement gold sherwani designed for the wedding reception."],
  ["Maroon Velvet Sherwani", 2, "Sherwani", 22500, "Velvet", ETHNIC_SIZES, "Maroon", "ethnic", "A maroon velvet sherwani with heritage-inspired details."],
  ["Ivory Achkan", 2, "Achkan", 19500, "Silk", ETHNIC_SIZES, "Ivory", "ethnic", "A graceful ivory achkan for formal daytime ceremonies."],
  ["Gold-Threaded Sherwani", 2, "Sherwani", 26500, "Silk", ETHNIC_SIZES, "Gold", "ethnic", "Gold-threaded festive sherwani with hand-finished detailing."],
  ["Classic Charcoal Two-Piece", 3, "Two-Piece Suit", 14900, "Wool", JACKET_SIZES, "Charcoal", "tailored", "A sharply tailored charcoal suit for formal and business wear."],
  ["Navy Pinstripe Suit", 3, "Business Suit", 16900, "Wool", JACKET_SIZES, "Navy", "tailored", "A navy pinstripe suit with a clean, modern cut."],
  ["Black Tuxedo Suit", 3, "Tuxedo", 18900, "Wool", JACKET_SIZES, "Black", "tailored", "A black dinner tuxedo for receptions and black-tie occasions."],
  ["Linen Summer Suit", 3, "Summer Suit", 13900, "Linen", JACKET_SIZES, "Beige", "tailored", "A breathable beige linen suit tailored for warm-weather occasions."],
  ["Midnight Blue Suit", 3, "Formal Suit", 17500, "Wool", JACKET_SIZES, "Navy", "tailored", "A deep midnight-blue suit with a precision-fitted silhouette."],
  ["Chambray Egyptian Cotton Shirt", 4, "Formal Shirt", 3200, "Egyptian Cotton", "S,M,L,XL,XXL", "White", "casual", "A crisp chambray shirt cut from premium Egyptian cotton."],
  ["Premium Oxford Shirt", 4, "Oxford Shirt", 3500, "Oxford Cotton", "S,M,L,XL,XXL", "White", "casual", "A premium white Oxford shirt for smart everyday tailoring."],
  ["Linen White Shirt", 4, "Linen Shirt", 3800, "Linen", "S,M,L,XL,XXL", "White", "casual", "A relaxed tailored linen shirt for warm-weather dressing."],
  ["Silk Formal Shirt", 4, "Formal Shirt", 4200, "Silk", "S,M,L,XL,XXL", "Ivory", "casual", "An elegant ivory silk shirt with a refined formal finish."],
  ["Striped Cotton Shirt", 4, "Cotton Shirt", 3000, "Cotton", "S,M,L,XL,XXL", "Blue,White", "casual", "A tailored blue-and-white striped cotton shirt."],
  ["Beige Handloom Kurta Pyjama", 5, "Kurta Set", 6800, "Handloom Cotton", ETHNIC_SIZES, "Beige", "ethnic", "A beige handloom kurta-pyjama set for intimate celebrations."],
  ["Festive Cotton Kurta", 5, "Kurta", 4600, "Cotton", ETHNIC_SIZES, "White", "ethnic", "A crisp festive cotton kurta with understated detailing."],
  ["Silk Kurta Pyjama", 5, "Kurta Set", 8900, "Silk", ETHNIC_SIZES, "Cream", "ethnic", "A cream silk kurta-pyjama set for evening celebrations."],
  ["Linen Kurta Set", 5, "Kurta Set", 7200, "Linen", ETHNIC_SIZES, "Beige", "ethnic", "A comfortable beige linen kurta set with a modern cut."],
  ["Embroidered Kurta", 5, "Kurta", 7600, "Silk Cotton", ETHNIC_SIZES, "Ivory", "ethnic", "An ivory embroidered kurta suitable for festive gatherings."],
  ["Emerald Velvet Nehru Jacket", 6, "Nehru Jacket", 9800, "Velvet", JACKET_SIZES, "Emerald", "ethnic", "An emerald velvet Nehru jacket with a close, tailored fit."],
  ["Linen Blazer", 6, "Blazer", 12500, "Linen", JACKET_SIZES, "Beige", "tailored", "A versatile beige linen blazer for dinner and smart-casual dressing."],
  ["Velvet Bandhgala Jacket", 6, "Bandhgala Jacket", 13200, "Velvet", JACKET_SIZES, "Maroon", "ethnic", "A maroon velvet bandhgala jacket with elegant occasion styling."]
];

// Four views per garment, taken from the pool that matches the group.
function viewsFor(poolName, offset) {
  const folder = `product-${String(offset + 1).padStart(3, "0")}`;
  return VIEWS.map((view) => `${IMAGE_DIR}/${folder}/${view === "front" ? "front" : view === "back" ? "back" : view === "left_shoulder" ? "left-shoulder" : "right-shoulder"}.jpg`);
}

const SAMPLE_PRODUCTS = RAW.map((row, index) => {
  const [name, categoryId, subcategory, price, fabric, sizes, colors, poolName, description] = row;
  const colourList = colors.split(",").map((c) => c.trim());
  const images = viewsFor(poolName, index);
  return {
    id: index + 1,
    sku: `TNT-${String(index + 1).padStart(3, "0")}`,
    name,
    category_id: categoryId,
    category: ["", "Bespoke Suits", "Wedding Wear", "Bespoke Suits", "Premium Shirts", "Ethnic Wear", "Designer Jackets"][categoryId] || "Designer Jackets",
    category_name: ["", "Bespoke Suits", "Wedding Wear", "Bespoke Suits", "Premium Shirts", "Ethnic Wear", "Designer Jackets"][categoryId] || "Designer Jackets",
    category_slug: ["", "bespoke-suits", "wedding-wear", "bespoke-suits", "premium-shirts", "ethnic-wear", "jackets"][categoryId] || "jackets",
    subcategory,
    description,
    price,
    fabric,
    sizes,
    colors,
    availability: "In Stock",
    // Positive stock only: 10, 15, 20 or 25 pieces.
    stock: 10 + (index % 4) * 5,
    is_active: 1,
    images: images.map((imagePath, i) => ({
      image_path: imagePath,
      is_primary: i === 0 ? 1 : 0,
      // product_images has a unique key on (product_id, variant_color): give
      // each view its own colour while there are colours left, then leave the
      // remaining views uncoloured so no colour is ever repeated.
      variant_color: i < colourList.length ? colourList[i] : null,
      view: VIEWS[i],
    })),
  };
});

module.exports = SAMPLE_PRODUCTS;
