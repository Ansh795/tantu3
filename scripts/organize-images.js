const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const MYSQL = "c:\\xampp\\mysql\\bin\\mysql.exe";
const DB = "tantu_tailoring";
const PUBLIC_IMG = path.resolve("public/images/products");

function mysqlQuery(sql) {
  const out = execSync(`"${MYSQL}" -u root -e "${sql}"`, {
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
  const lines = out.trim().split("\n").filter((l) => l.trim() && !l.startsWith("+") && !l.includes("COLUMN_NAME"));
  return lines;
}

// Placeholder SVG clearly labelled as an illustrative placeholder (not a real photograph)
function placeholderSvg(label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" role="img" aria-label="${label} view placeholder">
  <rect width="800" height="1000" fill="#F5F0E3"/>
  <rect x="40" y="40" width="720" height="920" fill="none" stroke="#C99A3E" stroke-width="2" rx="20"/>
  <text x="400" y="430" font-family="Arial, sans-serif" font-size="24" fill="#8A7A52" text-anchor="middle" font-weight="bold">${label}</text>
  <text x="400" y="470" font-family="Arial, sans-serif" font-size="16" fill="#5A5E59" text-anchor="middle">Illustrative placeholder</text>
  <text x="400" y="495" font-family="Arial, sans-serif" font-size="14" fill="#5A5E59" text-anchor="middle">Actual photograph not yet available</text>
  <line x1="400" y1="560" x2="400" y2="570" stroke="#C99A3E" stroke-width="2"/>
  <text x="400" y="600" font-family="Arial, sans-serif" font-size="13" fill="#8A7A52" text-anchor="middle">TANTU &mdash; ${label}</text>
</svg>`;
}

// Primary (front) photo mapping per product from assign_product_photos.sql (is_primary=1)
const frontImageByProduct = {
  1: "pexels-11772527.jpg",   // Royal Heritage Bandhgala - Heritage Green
  2: "pexels-13178643.jpg",   // Emerald Jodhpuri Suit - Emerald
  3: "pexels-22064749.jpg",   // Ivory Zari Bandhgala - Ivory
  4: "pexels-12632366.jpg",   // Maroon Velvet Bandhgala - Maroon
  5: "pexels-2060241.jpg",    // Champagne Silk Bandhgala - Champagne
  6: "pexels-12730011.jpg",   // Ivory Zari Silk Sherwani - Ivory
  7: "pexels-32309585.jpg",   // Royal Gold Sherwani - Gold
  8: "pexels-21926994.jpg",   // Maroon Velvet Sherwani - Maroon
  9: "pexels-11749556.jpg",   // Ivory Achkan - Ivory
  10: "pexels-35043826.jpg",  // Gold Threaded Sherwani - Gold
  11: "pexels-34793739.jpg",  // Classic Charcoal Two-Piece - Charcoal
  12: "pexels-31739115.jpg",  // Navy Pinstripe Suit - Navy
  13: "pexels-17542178.jpg",  // Black Tuxedo Suit - Black
  14: "pexels-29255103.jpg",  // Linen Summer Suit - Beige
  15: "pexels-5728023.jpg",   // Midnight Blue Suit - Midnight Blue
  16: "pexels-13339846.jpg",  // Chambray Egyptian Cotton Shirt - White
  17: "pexels-14072176.jpg",  // Premium Oxford Shirt - White
  18: "pexels-11527807.jpg",  // Linen White Shirt - White
  19: "pexels-34946649.jpg",  // Silk Formal Shirt - Ivory
  20: "pexels-7129351.jpg",   // Striped Cotton Shirt - Blue/White
  21: "pexels-28758558.jpg",  // Beige Handloom Kurta Pyjama - Beige
  22: "pexels-16777497.jpg",  // Festive Cotton Kurta - White
  23: "pexels-12779717.jpg",  // Silk Kurta Pyjama - Cream
  24: "pexels-26858864.jpg",  // Linen Kurta Set - Beige
  25: "pexels-23696193.jpg",  // Embroidered Kurta - Ivory
  26: "pexels-13178647.jpg",  // Emerald Velvet Nehru Jacket - Emerald
  27: "pexels-32798907.jpg",  // Linen Blazer - Beige
  28: "pexels-6468518.jpg",   // Velvet Bandhgala Jacket - Maroon
  29: "pexels-4651548.jpg",   // Tweed Jacket - Grey
  30: "pexels-22064766.jpg",  // Silk Nehru Jacket - Ivory
  31: "pexels-29998298.jpg",  // Heritage Silk Pocket Square - Champagne
  32: "pexels-19198157.jpg",  // Hand-rolled Silk Necktie - Heritage Green
  33: "pexels-17076311.jpg",  // Sterling Silver Cufflinks - Heritage Green
  34: "pexels-10597443.jpg",  // Gold-Piped Embroidered Stole - Heritage Green
  35: "pexels-16262628.jpg",  // Gold Brooch - Gold
};

const srcDir = path.resolve("public/images/products");

let created = 0;
let skipped = 0;

for (let id = 1; id <= 35; id++) {
  const folder = `product-${String(id).padStart(3, "0")}`;
  const folderPath = path.join(PUBLIC_IMG, folder);
  fs.mkdirSync(folderPath, { recursive: true });

  const frontFile = frontImageByProduct[id];
  const srcPath = path.join(srcDir, frontFile);
  const frontDest = path.join(folderPath, "front.jpg");

  // Copy real front photo if it exists
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, frontDest);
  } else {
    // Fallback: use a placeholder labelled clearly if real photo missing
    fs.writeFileSync(frontDest, placeholderSvg(`Front - Product ${id} (photo missing)`));
    skipped++;
    continue;
  }

  // Create clearly-labelled placeholders for back / left-shoulder / right-shoulder
  fs.writeFileSync(path.join(folderPath, "back.jpg"), placeholderSvg("Back View - Placeholder"));
  fs.writeFileSync(path.join(folderPath, "left-shoulder.jpg"), placeholderSvg("Left Shoulder View - Placeholder"));
  fs.writeFileSync(path.join(folderPath, "right-shoulder.jpg"), placeholderSvg("Right Shoulder View - Placeholder"));

  created++;
}

console.log(`Organized ${created} product folders (front photos copied), ${skipped} skipped.`);

// Verify
for (let id = 1; id <= 3; id++) {
  const folder = `product-${String(id).padStart(3, "0")}`;
  const f = path.join(PUBLIC_IMG, folder);
  console.log(folder, fs.readdirSync(f));
}