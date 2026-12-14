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
  // A. Sherwani Collection (Wedding Wear, id 2)
  ["Royal Wedding Sherwani", 2, "Sherwani", 32900, "Raw silk", ETHNIC_SIZES, "Maroon,Ivory,Gold", "ethnic",
    "A groom's sherwani in raw silk with hand-worked zari on the collar, placket and cuffs. Cut long, with a structured stand collar."],
  ["Ivory Embroidered Sherwani", 2, "Sherwani", 30500, "Silk blend", ETHNIC_SIZES, "Ivory,Champagne,Gold", "ethnic",
    "Ivory sherwani with tonal thread embroidery across the chest and a fine gold edge on the hem."],
  ["Maroon Wedding Sherwani", 2, "Sherwani", 29900, "Velvet", ETHNIC_SIZES, "Maroon,Black,Ivory", "ethnic",
    "Deep maroon velvet sherwani with antique buttons and a softly padded shoulder for a groom-ready shape."],
  ["Black Royal Sherwani", 2, "Sherwani", 31500, "Silk blend", ETHNIC_SIZES, "Black,Charcoal,Gold", "ethnic",
    "Black sherwani with gold zari borders, built for evening ceremonies and reception photographs."],
  ["Beige Wedding Sherwani", 2, "Sherwani", 27500, "Silk", ETHNIC_SIZES, "Beige,Ivory,Champagne", "ethnic",
    "Beige silk sherwani with delicate self-textured weave and a clean, minimal embroidered placket."],
  ["Gold Embroidered Sherwani", 2, "Sherwani", 34900, "Silk blend", ETHNIC_SIZES, "Gold,Ivory,Maroon", "ethnic",
    "Gold-toned sherwani with dense thread work on the yoke, finished with a matching dupatta."],
  ["Indo-Western Sherwani", 2, "Sherwani", 28900, "Suiting fabric", ETHNIC_SIZES, "Navy,Black,Charcoal", "ethnic",
    "An Indo-Western sherwani with a jacket-style lapel over an asymmetric front, made for reception events."],
  ["Designer Jodhpuri Sherwani", 2, "Sherwani", 29900, "Wool blend", ETHNIC_SIZES, "Heritage Green,Black,Navy", "ethnic",
    "Jodhpuri-style sherwani with a short stand collar, welt pockets and a tailored waist for a sharp line."],

  // B. Kurta and Ethnic Wear (Ethnic Wear, id 5)
  ["Classic White Kurta Pajama", 5, "Kurta", 3490, "Cotton", ETHNIC_SIZES, "White,Ivory,Beige", "ethnic",
    "Straight-cut white cotton kurta with a mandarin collar, paired with a matching drawstring pajama."],
  ["Black Kurta Pajama", 5, "Kurta", 3690, "Cotton blend", ETHNIC_SIZES, "Black,Charcoal,Navy", "ethnic",
    "Black kurta set in a soft cotton blend, cut for all-day comfort at festive gatherings."],
  ["Navy Blue Kurta Set", 5, "Kurta", 3990, "Cotton silk", ETHNIC_SIZES, "Navy,Black,Ivory", "ethnic",
    "Navy cotton-silk kurta with a tonal placket and slim churidar, finished with a subtle sheen."],
  ["Festive Embroidered Kurta", 5, "Kurta", 5490, "Silk blend", ETHNIC_SIZES, "Maroon,Gold,Ivory", "ethnic",
    "Festive kurta with thread embroidery on the neckline and cuffs, made for puja and celebration wear."],
  ["Pathani Suit", 5, "Kurta", 4290, "Cotton", ETHNIC_SIZES, "Black,Grey,Beige", "ethnic",
    "Pathani suit with a relaxed cut, side pockets and a matching salwar in sturdy cotton."],
  ["Chikankari Kurta", 5, "Kurta", 5990, "Cotton", ETHNIC_SIZES, "White,Ivory,Sky Blue", "ethnic",
    "Cotton kurta with hand-guided chikankari thread work across the front panel."],
  ["Linen Kurta", 5, "Kurta", 3290, "Linen", ETHNIC_SIZES, "Beige,White,Olive", "ethnic",
    "Breathable linen kurta with a half placket and side slits, made for warm-weather days."],
  ["Printed Festive Kurta", 5, "Kurta", 3990, "Cotton", ETHNIC_SIZES, "Blue,Maroon,Beige", "ethnic",
    "Cotton kurta with an all-over printed motif and a contrast inner placket."],
  ["Nehru Jacket with Kurta", 5, "Kurta", 7490, "Cotton silk", ETHNIC_SIZES, "Heritage Green,Ivory,Navy", "ethnic",
    "Kurta and Nehru jacket set. The jacket has a mandarin collar, five buttons and a clean front."],
  ["Traditional Waistcoat Set", 5, "Kurta", 7990, "Jacquard", ETHNIC_SIZES, "Beige,Maroon,Gold", "ethnic",
    "Kurta and jacquard waistcoat set, with a woven pattern and a self-covered button line."],

  // C. Wedding and Indo-Western Collection (Wedding Wear, id 2)
  ["Royal Indo-Western Outfit", 2, "Indo-Western", 25900, "Suiting fabric", JACKET_SIZES, "Black,Navy,Maroon", "ethnic",
    "Indo-Western outfit with a longline jacket, asymmetric hem and a matching trouser."],
  ["Floral Wedding Jacket", 2, "Indo-Western", 18900, "Silk", JACKET_SIZES, "Ivory,Beige,Blue", "ethnic",
    "Silk wedding jacket with an embroidered floral vine, worn over a plain kurta or shirt."],
  ["Embroidered Wedding Jacket", 2, "Indo-Western", 19900, "Silk blend", JACKET_SIZES, "Gold,Maroon,Navy", "ethnic",
    "Wedding jacket with dense thread work on the lapel and cuffs, cut to sit over a bandhgala."],
  ["Reception Suit", 2, "Indo-Western", 22900, "Wool blend", JACKET_SIZES, "Navy,Black,Charcoal", "ethnic",
    "Reception suit with a textured weave, satin trim on the lapel and a tapered trouser."],
  ["Designer Bandhgala", 2, "Indo-Western", 21900, "Wool blend", JACKET_SIZES, "Heritage Green,Black,Ivory", "ethnic",
    "Bandhgala with a structured stand collar, welt pockets and a shaped waist."],
  ["Wedding Three-Piece Outfit", 2, "Indo-Western", 26900, "Wool blend", JACKET_SIZES, "Ivory,Gold,Navy", "ethnic",
    "Three-piece wedding outfit: jacket, waistcoat and trouser, cut from one cloth so the tone matches."],
  ["Premium Engagement Outfit", 2, "Indo-Western", 24900, "Silk blend", JACKET_SIZES, "Champagne,Ivory,Maroon", "ethnic",
    "Engagement outfit with a soft-sheen jacket and a hand-finished placket."],
  ["Traditional Wedding Waistcoat", 2, "Indo-Western", 8990, "Jacquard", ETHNIC_SIZES, "Gold,Maroon,Beige", "ethnic",
    "Jacquard wedding waistcoat with a woven motif and a five-button front."],

  // D. Blazers and Jackets (Designer Jackets, id 6)
  ["Black Classic Blazer", 6, "Blazer", 8900, "Wool blend", JACKET_SIZES, "Black,Charcoal,Navy", "tailored",
    "Single-breasted black blazer with notch lapels and two flap pockets."],
  ["Navy Blue Blazer", 6, "Blazer", 8900, "Wool blend", JACKET_SIZES, "Navy,Black,Grey", "tailored",
    "Navy blazer with a soft shoulder, cut to wear over a shirt or a fine polo."],
  ["Beige Casual Blazer", 6, "Blazer", 7900, "Cotton-linen", JACKET_SIZES, "Beige,Ivory,Olive", "tailored",
    "Beige cotton-linen blazer with patch pockets, made for day events and travel."],
  ["Textured Wedding Blazer", 6, "Blazer", 11900, "Silk blend", JACKET_SIZES, "Ivory,Gold,Maroon", "tailored",
    "Wedding blazer in a textured silk blend with a self-patterned lapel."],
  ["Velvet Blazer", 6, "Blazer", 10900, "Velvet", JACKET_SIZES, "Maroon,Black,Heritage Green", "tailored",
    "Velvet blazer with a soft pile, tonal buttons and a clean front."],
  ["Double-Breasted Blazer", 6, "Blazer", 9900, "Wool blend", JACKET_SIZES, "Navy,Black,Grey", "tailored",
    "Double-breasted blazer with peak lapels and a shaped waist."],
  ["Linen Summer Blazer", 6, "Blazer", 7490, "Linen", JACKET_SIZES, "Beige,White,Sky Blue", "tailored",
    "Unlined linen blazer with a relaxed shoulder for warm weather."],
  ["Nehru Jacket", 6, "Jacket", 4990, "Silk blend", ETHNIC_SIZES, "Heritage Green,Beige,Black", "tailored",
    "Nehru jacket with a mandarin collar and a five-button front, worn over a kurta or shirt."],
  ["Denim Jacket", 6, "Jacket", 4590, "Denim", ETHNIC_SIZES, "Indigo,Black,Light Blue", "tailored",
    "Denim jacket with a button front, flap pockets and a straight hem."],
  ["Premium Casual Jacket", 6, "Jacket", 5990, "Cotton twill", ETHNIC_SIZES, "Olive,Navy,Beige", "tailored",
    "Casual jacket with a stand collar, zip front and side pockets."],

  // E. Shirts (Premium Shirts, id 4)
  ["White Formal Shirt", 4, "Shirt", 2490, "Cotton poplin", ETHNIC_SIZES, "White,Ivory,Sky Blue", "casual",
    "White formal shirt in cotton poplin with a semi-cutaway collar and a regular fit."],
  ["Black Formal Shirt", 4, "Shirt", 2590, "Cotton", ETHNIC_SIZES, "Black,Charcoal,Navy", "casual",
    "Black formal shirt with a clean placket and a stiffened collar for evening wear."],
  ["Sky Blue Formal Shirt", 4, "Shirt", 2490, "Cotton", ETHNIC_SIZES, "Sky Blue,White,Blue", "casual",
    "Sky blue office shirt in a breathable cotton weave with a button-down collar."],
  ["Premium Linen Shirt", 4, "Shirt", 3290, "Linen", ETHNIC_SIZES, "Beige,White,Olive", "casual",
    "Linen shirt with a soft collar and a relaxed cut, made for summer days."],
  ["Casual Cotton Shirt", 4, "Shirt", 2190, "Cotton", ETHNIC_SIZES, "Blue,Beige,White", "casual",
    "Everyday cotton shirt with a curved hem and a single chest pocket."],
  ["Striped Shirt", 4, "Shirt", 2390, "Cotton", ETHNIC_SIZES, "Blue,White,Grey", "casual",
    "Striped cotton shirt with a fine vertical line and a button-down collar."],
  ["Checked Shirt", 4, "Shirt", 2390, "Cotton", ETHNIC_SIZES, "Red,Blue,Beige", "casual",
    "Checked shirt in a brushed cotton weave with a pointed collar."],
  ["Printed Casual Shirt", 4, "Shirt", 2290, "Viscose", ETHNIC_SIZES, "Blue,Green,Black", "casual",
    "Printed casual shirt with a soft drape and a camp collar."],
  ["Slim-Fit Shirt", 4, "Shirt", 2490, "Cotton blend", ETHNIC_SIZES, "White,Navy,Black", "casual",
    "Slim-fit shirt with a tapered body and darts at the back for a close line."],
  ["Wedding Dress Shirt", 4, "Shirt", 3490, "Cotton silk", ETHNIC_SIZES, "Ivory,White,Champagne", "casual",
    "Wedding dress shirt in cotton silk with a pleated front and cufflink-ready double cuffs."],

  // F. Trousers and Bottom Wear (Trousers, id 8)
  ["Formal Black Trousers", 8, "Trousers", 2490, "Wool blend", TROUSER_SIZES, "Black,Charcoal,Navy", "tailored",
    "Formal black trousers with a flat front, side pockets and a press-creased leg."],
  ["Navy Blue Formal Trousers", 8, "Trousers", 2490, "Wool blend", TROUSER_SIZES, "Navy,Black,Grey", "tailored",
    "Navy formal trousers cut to sit with a blazer, with a straight leg and belt loops."],
  ["Beige Chinos", 8, "Trousers", 1990, "Cotton twill", TROUSER_SIZES, "Beige,Olive,Navy", "tailored",
    "Beige cotton chinos with a slim leg and a soft wash finish."],
  ["Slim-Fit Trousers", 8, "Trousers", 2190, "Cotton blend", TROUSER_SIZES, "Black,Navy,Grey", "tailored",
    "Slim-fit trousers with a tapered leg and a low-rise waist."],
  ["Classic Straight-Fit Trousers", 8, "Trousers", 2290, "Poly-wool", TROUSER_SIZES, "Charcoal,Black,Beige", "tailored",
    "Straight-fit trousers with a full leg and a clean front."],
  ["Linen Trousers", 8, "Trousers", 2390, "Linen", TROUSER_SIZES, "Beige,White,Olive", "tailored",
    "Linen trousers with a drawstring waist and an easy straight leg."],
  ["Wedding Formal Pants", 8, "Trousers", 2990, "Wool blend", TROUSER_SIZES, "Ivory,Black,Navy", "tailored",
    "Wedding formal pants with a satin side stripe and a sharp centre crease."],
  ["Casual Cotton Pants", 8, "Trousers", 1990, "Cotton", TROUSER_SIZES, "Beige,Olive,Black", "tailored",
    "Casual cotton pants with a relaxed leg, made for everyday wear."],
  ["Pleated Formal Trousers", 8, "Trousers", 2590, "Wool blend", TROUSER_SIZES, "Grey,Charcoal,Navy", "tailored",
    "Pleated formal trousers with a wide waistband and a full, comfortable leg."],
  ["Tailored Waistcoat and Trouser Set", 8, "Trousers", 8990, "Wool blend", JACKET_SIZES, "Charcoal,Navy,Black", "tailored",
    "Waistcoat and trouser set cut from one cloth, with a five-button waistcoat and a tapered trouser."],

  // G. Custom Tailoring (Custom Tailoring, id 9) - made to measure only.
  ["Custom Wedding Suit", 9, "Custom Tailoring", 24900, "Wool or wool blend", JACKET_SIZES, "Charcoal,Navy,Ivory", "tailored",
    "Made to measure wedding suit. Share your measurements after ordering; the atelier cuts the jacket and trouser to your fit."],
  ["Bespoke Formal Suit", 9, "Custom Tailoring", 22900, "Wool", JACKET_SIZES, "Charcoal,Black,Navy", "tailored",
    "Bespoke formal suit built on your measurements, with a fitting step before the final finish."],
  ["Custom Sherwani", 9, "Custom Tailoring", 31900, "Raw silk or velvet", ETHNIC_SIZES, "Ivory,Maroon,Gold", "ethnic",
    "Made to measure sherwani. Choose the cloth and embroidery level; measurements are taken before cutting."],
  ["Custom Kurta", 9, "Custom Tailoring", 4490, "Cotton or silk", ETHNIC_SIZES, "White,Beige,Navy", "ethnic",
    "Made to measure kurta, cut to your chest, shoulder and length. Measurements are required."],
  ["Custom Blazer", 9, "Custom Tailoring", 11900, "Wool or linen", JACKET_SIZES, "Navy,Charcoal,Beige", "tailored",
    "Made to measure blazer with your choice of lapel, pocket and lining. Measurements are required."],
  ["Custom Shirt", 9, "Custom Tailoring", 2790, "Cotton", ETHNIC_SIZES, "White,Blue,Ivory", "casual",
    "Made to measure shirt with your collar, cuff and fit choice. Measurements are required."],
  ["Custom Trousers", 9, "Custom Tailoring", 2990, "Wool or cotton", TROUSER_SIZES, "Black,Navy,Beige", "tailored",
    "Made to measure trousers with your waist, rise and leg shape. Measurements are required."],
  ["Custom Three-Piece Suit", 9, "Custom Tailoring", 28900, "Wool", JACKET_SIZES, "Charcoal,Navy,Black", "tailored",
    "Made to measure three-piece suit: jacket, waistcoat and trouser cut to one set of measurements."],

  // H. Accessories (Fashion Accessories, id 7)
  ["Premium Necktie", 7, "Accessories", 1290, "Silk", FREE_SIZE, "Navy,Maroon,Heritage Green", "accessory",
    "Silk necktie with a hand-finished tip, cut to a classic 8 cm width."],
  ["Bow Tie", 7, "Accessories", 990, "Silk", FREE_SIZE, "Black,Navy,Ivory", "accessory",
    "Pre-tied silk bow tie with an adjustable band for a comfortable fit."],
  ["Pocket Square", 7, "Accessories", 690, "Silk", FREE_SIZE, "Ivory,Gold,Maroon", "accessory",
    "Silk pocket square with a hand-rolled edge, sized for a jacket breast pocket."],
  ["Cufflinks", 7, "Accessories", 1490, "Brass, gold plated", FREE_SIZE, "Gold,Silver,Black", "accessory",
    "Gold-plated cufflinks with an enamel face and a hinged back."],
  ["Formal Belt", 7, "Accessories", 1190, "Leather", "32,34,36,38,40", "Black,Brown", "accessory",
    "Full-grain leather belt with a slim brushed-metal buckle."],
  ["Wedding Brooch", 7, "Accessories", 1590, "Brass, stone set", FREE_SIZE, "Gold,Silver", "accessory",
    "Wedding brooch with stone detailing and a secure pin clasp."],
  ["Men's Scarf", 7, "Accessories", 1390, "Wool-silk", FREE_SIZE, "Beige,Charcoal,Heritage Green", "accessory",
    "Wool-silk scarf with a soft hand and a fringed edge."],
  ["Premium Waistcoat", 7, "Accessories", 5990, "Wool blend", JACKET_SIZES, "Charcoal,Navy,Beige", "tailored",
    "Single-breasted waistcoat with a five-button front and an adjustable back strap."],
  ["Tie and Pocket Square Set", 7, "Accessories", 1890, "Silk", FREE_SIZE, "Navy,Maroon,Gold", "accessory",
    "Matching silk necktie and pocket square, packed as one set."],
  ["Suit Accessories Set", 7, "Accessories", 2990, "Silk, leather", FREE_SIZE, "Black,Brown,Navy", "accessory",
    "Gift set with a necktie, pocket square, cufflinks and a leather belt."],
];

// Four views per garment, taken from the pool that matches the group.
function viewsFor(poolName, offset) {
  const pool = POOLS[poolName] || POOLS.casual;
  return VIEWS.map((_view, i) => `${IMAGE_DIR}/${pool[(offset * 7 + i) % pool.length]}`);
}

const SAMPLE_PRODUCTS = RAW.map((row, index) => {
  const [name, categoryId, subcategory, price, fabric, sizes, colors, poolName, description] = row;
  const colourList = colors.split(",").map((c) => c.trim());
  const images = viewsFor(poolName, index);
  return {
    name,
    category_id: categoryId,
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
