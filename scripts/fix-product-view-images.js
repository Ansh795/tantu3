// Replaces the broken back / left-shoulder / right-shoulder placeholder files
// with the real catalogue photographs.
//
// The old placeholders were SVG markup written into files named ".jpg". Browsers
// received them as image/jpeg, could not decode them, and showed a broken image.
// Each product's four views are defined in backend/data/catalog.js, so copy the
// real photos for those views into the product-XXX folder under the file names
// the database already references. Run once from the project root:
//
//   node scripts/fix-product-view-images.js

const fs = require("fs");
const path = require("path");
const catalog = require("../backend/data/catalog");

const PUBLIC_PRODUCTS = path.resolve(__dirname, "..", "public", "images", "products");

// Database file name for each catalogue view.
const VIEW_FILES = {
  back: "back.jpg",
  left_shoulder: "left-shoulder.jpg",
  right_shoulder: "right-shoulder.jpg",
};

let copied = 0;
let missing = 0;

for (const product of catalog.products) {
  const folder = path.join(
    PUBLIC_PRODUCTS,
    `product-${String(product.id).padStart(3, "0")}`
  );
  if (!fs.existsSync(folder)) continue;

  for (const entry of product.image_entries || []) {
    const destName = VIEW_FILES[entry.view];
    if (!destName || !entry.image_path) continue;

    const source = path.join(PUBLIC_PRODUCTS, path.basename(entry.image_path));
    if (fs.existsSync(source)) {
      fs.copyFileSync(source, path.join(folder, destName));
      copied += 1;
    } else {
      missing += 1;
      console.warn(`Missing source photo: ${source}`);
    }
  }
}

console.log(`Copied ${copied} real view photos, ${missing} source photos missing.`);
