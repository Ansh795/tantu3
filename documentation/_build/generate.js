// Generates the TANTU college presentation (.pptx) using REAL page screenshots.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const SHOTS = path.join(__dirname, "..", "screenshots");
const OUT = path.join(__dirname, "..", "TANTU_Project_Presentation.tmp.pptx");

// ---- Theme ----
const GREEN = "173D32";
const BEIGE = "F5EFE3";
const GOLD = "BD9B68";
const WHITE = "FFFDF8";
const CHARCOAL = "292929";
const HEAD = "Georgia"; // elegant serif, available on Windows
const BODY = "Segoe UI";

// Read PNG pixel size (width/height) from the IHDR chunk.
function pngSize(file) {
  const buf = fs.readFileSync(file);
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

// Fit an image inside a box, preserving aspect ratio (contain).
function fit(file, bx, by, bw, bh) {
  const { w: iw, h: ih } = pngSize(file);
  const scale = Math.min(bw / iw, bh / ih);
  const w = iw * scale;
  const h = ih * scale;
  return { x: bx + (bw - w) / 2, y: by + (bh - h) / 2, w, h };
}

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pptx.author = "Ansh Solanki";
pptx.title = "TANTU - Tailor Shop Website";

const W = 13.333;
const H = 7.5;

// Draw a framed screenshot inside a content box.
function addFramedImage(slide, file, bx, by, bw, bh) {
  // white card with gold border behind the image
  slide.addShape(pptx.ShapeType.rect, {
    x: bx, y: by, w: bw, h: bh,
    fill: { color: WHITE },
    line: { color: GOLD, width: 1.5 },
    shadow: { type: "outer", color: "888888", blur: 6, offset: 2, angle: 90, opacity: 0.35 },
  });
  const f = fit(file, bx + 0.12, by + 0.12, bw - 0.24, bh - 0.24);
  slide.addImage({ path: file, x: f.x, y: f.y, w: f.w, h: f.h });
}

// Standard content-slide chrome: top gold bar, title, subtitle.
function chrome(slide, title, subtitle) {
  slide.background = { color: BEIGE };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.14, fill: { color: GOLD }, line: { color: GOLD } });
  slide.addText(title, {
    x: 0.6, y: 0.32, w: W - 1.2, h: 0.8,
    fontFace: HEAD, fontSize: 30, bold: true, color: GREEN, align: "left", valign: "middle",
  });
  if (subtitle) {
    slide.addText(subtitle.toUpperCase(), {
      x: 0.62, y: 1.08, w: W - 1.2, h: 0.35,
      fontFace: BODY, fontSize: 12, color: GOLD, bold: true, charSpacing: 3, align: "left",
    });
  }
  slide.addShape(pptx.ShapeType.rect, { x: 0.6, y: 1.5, w: 1.1, h: 0.05, fill: { color: GOLD }, line: { color: GOLD } });
}

// URL pill
function urlPill(slide, text, x, y) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w: 3.0, h: 0.42, rectRadius: 0.08,
    fill: { color: GREEN }, line: { color: GOLD, width: 1 },
  });
  slide.addText(text, {
    x, y, w: 3.0, h: 0.42, fontFace: "Consolas", fontSize: 13, color: WHITE,
    align: "center", valign: "middle",
  });
}

// Bullet list
function bullets(slide, items, x, y, w, h, size = 15) {
  slide.addText(
    items.map((t) => ({ text: t, options: { bullet: { code: "25CF" }, color: CHARCOAL } })),
    { x, y, w, h, fontFace: BODY, fontSize: size, align: "left", valign: "top", lineSpacingMultiple: 1.15, paraSpaceAfter: 6 }
  );
}

// Speaker notes helper
function notes(slide, text) {
  slide.addNotes(text);
}

/* ============================ SLIDE 1 — COVER ============================ */
{
  const s = pptx.addSlide();
  s.background = { color: GREEN };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: H, fill: { color: GOLD }, line: { color: GOLD } });
  // framed hero image on the right
  addFramedImage(s, path.join(SHOTS, "home.png"), 7.0, 1.2, 5.9, 5.1);
  s.addText("TANTU", { x: 0.7, y: 1.3, w: 6.1, h: 1.2, fontFace: HEAD, fontSize: 60, bold: true, color: WHITE });
  s.addText("The Art of Tailoring", { x: 0.75, y: 2.5, w: 6.0, h: 0.6, fontFace: HEAD, fontSize: 24, italic: true, color: GOLD });
  s.addShape(pptx.ShapeType.rect, { x: 0.78, y: 3.2, w: 1.4, h: 0.05, fill: { color: GOLD }, line: { color: GOLD } });
  s.addText("Full Stack Web Development Project", { x: 0.75, y: 3.45, w: 6.0, h: 0.5, fontFace: BODY, fontSize: 18, color: BEIGE });
  s.addText(
    [
      { text: "Student: ", options: { bold: true, color: GOLD } },
      { text: "Ansh Solanki", options: { color: WHITE } },
    ],
    { x: 0.75, y: 4.4, w: 6.0, h: 0.45, fontFace: BODY, fontSize: 18 }
  );
  s.addText("College Project Presentation", { x: 0.75, y: 4.9, w: 6.0, h: 0.45, fontFace: BODY, fontSize: 16, color: BEIGE });
  notes(s, "Good morning everyone. My name is Ansh Solanki. This is my Full Stack Web Development project called TANTU - The Art of Tailoring. It is a complete tailoring shop website with a React frontend and a Node.js, Express and MongoDB backend. I will walk you through each page and the technology behind it.");
}

/* ===================== SLIDE 2 — PROJECT INTRODUCTION ==================== */
{
  const s = pptx.addSlide();
  chrome(s, "Project Introduction", "What is TANTU?");
  bullets(s, [
    "TANTU is a professional website for an Indian tailoring shop.",
    "The name comes from the Sanskrit word 'tantu', meaning thread.",
    "It presents tailoring services and bespoke garments online.",
    "Customers can browse products and book an appointment.",
    "Problem it solves: small tailors had no online presence, so customers could not see designs or contact the shop easily.",
  ], 0.6, 1.8, 6.1, 5.0, 16);
  addFramedImage(s, path.join(SHOTS, "about.png"), 6.95, 1.75, 5.9, 5.2);
  notes(s, "TANTU is a website for a premium Indian tailoring shop. 'Tantu' is a Sanskrit word meaning thread. The website shows the shop's services and products online and lets customers book a fitting. The main problem it solves is that a local tailor had no online presence, so customers could not view designs or easily contact the shop. This website gives the shop a professional online identity.");
}

/* ======================= SLIDE 3 — OBJECTIVES =========================== */
{
  const s = pptx.addSlide();
  chrome(s, "Project Objectives", "Goals of the project");
  const cards = [
    ["Online Presence", "Present tailoring services on the internet."],
    ["Showcase Products", "Display suits, sherwanis, kurtas and more."],
    ["Better Communication", "Contact form saves customer enquiries."],
    ["Easy Browsing", "Separate pages with smooth navigation."],
  ];
  cards.forEach((c, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 6.15, y = 1.9 + row * 2.35;
    s.addShape(pptx.ShapeType.roundRect, { x, y, w: 5.9, h: 2.05, rectRadius: 0.1, fill: { color: WHITE }, line: { color: GOLD, width: 1.25 } });
    s.addText(c[0], { x: x + 0.3, y: y + 0.25, w: 5.3, h: 0.6, fontFace: HEAD, fontSize: 22, bold: true, color: GREEN });
    s.addText(c[1], { x: x + 0.3, y: y + 0.95, w: 5.3, h: 0.9, fontFace: BODY, fontSize: 15, color: CHARCOAL });
  });
  notes(s, "My objectives were four. First, give the tailoring shop an online presence. Second, display the products and designs clearly. Third, improve communication by saving customer enquiries through a contact form. Fourth, provide an easy browsing experience using separate pages for every module with smooth navigation.");
}

/* ====================== SLIDE 4 — TECHNOLOGIES ========================== */
{
  const s = pptx.addSlide();
  chrome(s, "Technologies Used", "Tools behind TANTU");
  const tech = [
    ["HTML", "Page structure"],
    ["CSS", "Styling and animations"],
    ["JavaScript", "Logic and interactivity"],
    ["React.js", "Component-based frontend"],
    ["Bootstrap 5", "Responsive grid and navbar"],
    ["React Router DOM", "Separate page routes"],
    ["Node.js", "Backend runtime"],
    ["Express.js", "API server framework"],
    ["MongoDB + Mongoose", "Database (products & enquiries)"],
  ];
  tech.forEach((t, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.6 + col * 4.1, y = 1.85 + row * 1.65;
    s.addShape(pptx.ShapeType.roundRect, { x, y, w: 3.85, h: 1.4, rectRadius: 0.08, fill: { color: WHITE }, line: { color: GOLD, width: 1 } });
    s.addText(t[0], { x: x + 0.2, y: y + 0.18, w: 3.45, h: 0.55, fontFace: HEAD, fontSize: 19, bold: true, color: GREEN });
    s.addText(t[1], { x: x + 0.2, y: y + 0.75, w: 3.45, h: 0.5, fontFace: BODY, fontSize: 13, color: CHARCOAL });
  });
  notes(s, "The frontend uses HTML, CSS and JavaScript inside React.js. I used Bootstrap 5 for the responsive grid and navigation, and React Router DOM so every module has its own page. The backend uses Node.js with the Express.js framework. The database is MongoDB, connected through Mongoose. This is a real full stack project, not just a static design.");
}

/* --------- Generic module slide builder (screenshot + URL + purpose) ----- */
function moduleSlide({ title, subtitle, img, url, purpose, note }) {
  const s = pptx.addSlide();
  chrome(s, title, subtitle);
  urlPill(s, url, 0.6, 1.75);
  s.addText("Purpose", { x: 0.6, y: 2.4, w: 4.6, h: 0.4, fontFace: HEAD, fontSize: 18, bold: true, color: GREEN });
  bullets(s, purpose, 0.6, 2.85, 4.7, 3.9, 15);
  addFramedImage(s, path.join(SHOTS, img), 5.55, 1.7, 7.25, 5.35);
  notes(s, note);
  return s;
}

/* ============================ SLIDE 5 — HOME ============================ */
moduleSlide({
  title: "Home Page", subtitle: "Module 1", img: "home.png", url: "/  (Home)",
  purpose: [
    "Welcoming hero section with the TANTU brand.",
    "Short introduction and key numbers (35+ years).",
    "Buttons: Explore Collection and Book an Appointment.",
    "Featured tailoring banner image.",
  ],
  note: "This is the Home page, the first page visitors see. It has a hero banner that introduces TANTU, shows the shop's experience with key numbers like 35 years, and two buttons. 'Explore Collection' goes to the Products page and 'Book an Appointment' goes to the Contact page.",
});

/* ==================== SLIDE 6 — HEADER & NAVIGATION ===================== */
{
  const s = pptx.addSlide();
  chrome(s, "Header & Navigation", "Shared on every page");
  bullets(s, [
    "Fixed header with the TANTU logo (click = Home).",
    "Menu links to all 8 pages using React Router.",
    "Active page is highlighted in gold.",
    "Responsive: collapses to a hamburger on mobile.",
  ], 0.6, 1.8, 5.0, 4.6, 16);
  addFramedImage(s, path.join(SHOTS, "header.png"), 5.7, 1.7, 7.1, 2.55);
  addFramedImage(s, path.join(SHOTS, "mobile-menu.png"), 5.7, 4.4, 7.1, 2.65);
  notes(s, "The header appears on every page and is not repeated in the code. The logo always takes you back Home. The menu uses React Router links, and the page you are on is highlighted in gold. On a phone the menu collapses into a hamburger icon, as you can see in the second picture. I tested every link and it opens the correct page.");
}

/* =========================== SLIDE 7 — ABOUT =========================== */
moduleSlide({
  title: "About Us", subtitle: "Module 2", img: "about.png", url: "/about",
  purpose: [
    "Tells the story and heritage of TANTU.",
    "Founded in 1989 in Mumbai by a master cutter.",
    "Explains the fabrics and hand-craft pillars.",
    "Builds trust with an atelier image.",
  ],
  note: "The About page tells the story of the shop. It explains that TANTU was founded in 1989 in Mumbai and focuses on hand-crafted, made-to-measure clothing. It shows the atelier image and the shop's key values, which builds trust with the customer.",
});

/* ========================== SLIDE 8 — SERVICES ========================= */
moduleSlide({
  title: "Services", subtitle: "Module 3", img: "services.png", url: "/services",
  purpose: [
    "Lists the tailoring services in clean cards.",
    "Bespoke Suits, Shirts & Kurtas, Wedding Wear.",
    "Each card shows a delivery time estimate.",
    "Helps customers choose the right service.",
  ],
  note: "The Services page shows the four main tailoring services as cards: bespoke suits and bandhgalas, shirts and kurtas, wedding sherwani couture, and alterations. Each card also shows how many days the work takes, so customers know what to expect.",
});

/* ========================== SLIDE 9 — PRODUCTS ========================= */
moduleSlide({
  title: "Products", subtitle: "Module 4", img: "products.png", url: "/products",
  purpose: [
    "Products are loaded live from MongoDB via the API.",
    "Category filter buttons (Suits, Sherwani, etc.).",
    "Shows price in Rupees and an Enquire button.",
    "Loading spinner and error handling included.",
  ],
  note: "The Products page is dynamic. It fetches the product list from the Node and MongoDB backend through an API, so the data is real and not hard-coded. There are category filter buttons, prices in Rupees, and an Enquire button on each product that opens the Contact page. If the backend is off, it shows a friendly message with a Retry button.",
});

/* =========================== SLIDE 10 — GALLERY ======================== */
moduleSlide({
  title: "Gallery", subtitle: "Module 5", img: "gallery.png", url: "/gallery",
  purpose: [
    "Photo lookbook of garments and the atelier.",
    "Grid of images with hover zoom effect.",
    "Captions describe each craft and fabric.",
    "Shows the quality of the tailoring work.",
  ],
  note: "The Gallery page is a visual lookbook. It shows a grid of garment and atelier photos with a smooth zoom effect on hover. Each image has a short caption describing the craft or fabric. This page shows the quality of the shop's work visually.",
});

/* ======================== SLIDE 11 — TESTIMONIALS ====================== */
moduleSlide({
  title: "Testimonials", subtitle: "Module 6", img: "testimonials.png", url: "/testimonials",
  purpose: [
    "Shows reviews from happy customers.",
    "Five-star rating with each review.",
    "Customer name and occasion (wedding, suits).",
    "Builds trust and social proof.",
  ],
  note: "The Testimonials page shows feedback from customers with a five-star rating, the customer's name and the occasion, such as a wedding sherwani or business suits. Reviews act as social proof and help new customers trust the shop.",
});

/* ========================== SLIDE 12 — CONTACT ========================= */
moduleSlide({
  title: "Contact", subtitle: "Module 7", img: "contact.png", url: "/contact",
  purpose: [
    "Shows address, phone, email and working hours.",
    "Enquiry form with name, email, phone, service.",
    "Validation checks inputs before sending.",
    "Form data is saved to MongoDB; success shown.",
  ],
  note: "The Contact page has the shop's address, phone, email and working hours on the left. On the right is an enquiry form. The form validates the name, email and phone number before sending. When submitted, the data is sent to the Express API and saved in MongoDB, and the customer sees a real success message. I tested this and the data was saved correctly.",
});

/* ============================ SLIDE 13 — FAQS ========================== */
moduleSlide({
  title: "FAQs", subtitle: "Module 8", img: "faqs.png", url: "/faqs",
  purpose: [
    "Answers common customer questions.",
    "Uses a Bootstrap accordion (click to expand).",
    "Covers delivery time, fabrics, fittings.",
    "Reduces repeat questions to the shop.",
  ],
  note: "The FAQs page uses a Bootstrap accordion. The customer clicks a question to expand the answer. It covers common doubts like how long stitching takes, whether they can bring their own fabric, and how many fittings are included. This reduces repeated questions to the shop.",
});

/* ============================= SLIDE 14 — CTA ========================== */
{
  const s = pptx.addSlide();
  chrome(s, "Call To Action (CTA)", "Reusable section");
  bullets(s, [
    "A reusable section shown on the Contact page.",
    "Encourages the visitor to book an appointment.",
    "Big gold button links to the Contact form.",
    "Uses the same heritage theme and animation.",
  ], 0.6, 1.8, 5.0, 4.6, 16);
  addFramedImage(s, path.join(SHOTS, "cta.png"), 5.7, 1.75, 7.1, 5.2);
  notes(s, "The Call To Action section is reusable and appears on the Contact page. It invites the customer to book a personal appointment with a large gold button that jumps to the enquiry form. It uses the same green and gold theme and a gentle fade-in animation to grab attention.");
}

/* ============================ SLIDE 15 — FOOTER ======================== */
{
  const s = pptx.addSlide();
  chrome(s, "Footer", "Shared on every page");
  bullets(s, [
    "Appears at the bottom of every page.",
    "Quick links to the main pages.",
    "Atelier address, phone and email.",
    "Social links and copyright line.",
  ], 0.6, 1.8, 5.0, 4.6, 16);
  addFramedImage(s, path.join(SHOTS, "footer.png"), 5.7, 1.75, 7.1, 5.2);
  notes(s, "The Footer is shared across all pages. It has quick navigation links, the atelier address, phone and email, social media links, and a copyright line. Because it is placed once in the layout, it stays consistent everywhere and is not duplicated in the code.");
}

/* ===================== SLIDE 16 — BACKEND ARCHITECTURE ================= */
{
  const s = pptx.addSlide();
  chrome(s, "Backend Architecture", "Node.js + Express + MongoDB");
  // three boxes with arrows
  const boxY = 2.3, boxH = 1.9, boxW = 3.3;
  const bx = [0.7, 5.0, 9.3];
  const labels = [
    ["React Frontend", "Pages call the API using fetch()"],
    ["Express API (Node.js)", "Routes: /api/products, /api/enquiries"],
    ["MongoDB Database", "Collections: products, enquiries"],
  ];
  labels.forEach((l, i) => {
    s.addShape(pptx.ShapeType.roundRect, { x: bx[i], y: boxY, w: boxW, h: boxH, rectRadius: 0.1, fill: { color: i === 1 ? GREEN : WHITE }, line: { color: GOLD, width: 1.5 } });
    s.addText(l[0], { x: bx[i] + 0.2, y: boxY + 0.35, w: boxW - 0.4, h: 0.7, fontFace: HEAD, fontSize: 18, bold: true, color: i === 1 ? WHITE : GREEN, align: "center" });
    s.addText(l[1], { x: bx[i] + 0.2, y: boxY + 1.05, w: boxW - 0.4, h: 0.7, fontFace: BODY, fontSize: 12, color: i === 1 ? BEIGE : CHARCOAL, align: "center" });
    if (i < 2) {
      s.addText("\u2192", { x: bx[i] + boxW - 0.05, y: boxY + 0.55, w: 0.75, h: 0.8, fontFace: BODY, fontSize: 34, bold: true, color: GOLD, align: "center" });
    }
  });
  bullets(s, [
    "server.js runs the Express app on port 5000.",
    "Mongoose models define Product and Enquiry.",
    "CORS enabled so React (port 3000) can connect.",
  ], 0.7, 4.6, 12.0, 2.2, 15);
  notes(s, "This diagram shows the backend architecture. The React frontend calls the API using fetch. The API is built with Node.js and Express and runs on port 5000. It exposes routes like /api/products and /api/enquiries. The data is stored in MongoDB through Mongoose models. CORS is enabled so the frontend on port 3000 can talk to the backend. The server seeds six sample products automatically if the database is empty.");
}

/* ========================= SLIDE 17 — DATABASE ========================= */
{
  const s = pptx.addSlide();
  chrome(s, "Database Design", "MongoDB collections");
  s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 1.85, w: 5.9, h: 4.6, rectRadius: 0.1, fill: { color: WHITE }, line: { color: GOLD, width: 1.25 } });
  s.addText("products", { x: 0.9, y: 2.05, w: 5.3, h: 0.5, fontFace: HEAD, fontSize: 22, bold: true, color: GREEN });
  bullets(s, ["name", "description", "price", "image", "category"], 0.9, 2.7, 5.2, 3.4, 16);
  s.addShape(pptx.ShapeType.roundRect, { x: 6.85, y: 1.85, w: 5.9, h: 4.6, rectRadius: 0.1, fill: { color: WHITE }, line: { color: GOLD, width: 1.25 } });
  s.addText("enquiries", { x: 7.15, y: 2.05, w: 5.3, h: 0.5, fontFace: HEAD, fontSize: 22, bold: true, color: GREEN });
  bullets(s, ["name", "email", "phone", "service", "message", "createdAt"], 7.15, 2.7, 5.2, 3.4, 16);
  notes(s, "The MongoDB database has two collections. The products collection stores name, description, price, image and category for each garment. The enquiries collection stores the customer's name, email, phone, selected service, message and the date. These match the Mongoose schemas in the backend.");
}

/* ==================== SLIDE 18 — INTEGRATION / API ===================== */
{
  const s = pptx.addSlide();
  chrome(s, "Frontend - Backend Integration", "API endpoints tested");
  const rows = [
    ["GET", "/api/health", "Checks server + database status"],
    ["GET", "/api/products", "Returns all products from MongoDB"],
    ["POST", "/api/enquiries", "Validates and saves contact form"],
  ];
  rows.forEach((r, i) => {
    const y = 1.9 + i * 1.25;
    s.addShape(pptx.ShapeType.roundRect, { x: 0.6, y, w: 12.1, h: 1.05, rectRadius: 0.08, fill: { color: WHITE }, line: { color: GOLD, width: 1 } });
    s.addText(r[0], { x: 0.8, y: y + 0.28, w: 1.2, h: 0.5, fontFace: "Consolas", fontSize: 16, bold: true, color: r[0] === "GET" ? GREEN : GOLD });
    s.addText(r[1], { x: 2.0, y: y + 0.28, w: 3.6, h: 0.5, fontFace: "Consolas", fontSize: 15, color: CHARCOAL });
    s.addText(r[2], { x: 5.7, y: y + 0.28, w: 6.8, h: 0.5, fontFace: BODY, fontSize: 14, color: CHARCOAL });
  });
  s.addText("All three endpoints were tested and returned correct results.", { x: 0.6, y: 5.9, w: 12.0, h: 0.5, fontFace: BODY, fontSize: 14, italic: true, color: GREEN });
  notes(s, "This slide shows the three API endpoints and how the frontend and backend connect. GET /api/health confirms the server and database are connected. GET /api/products returns the products that the Products page displays. POST /api/enquiries receives the contact form, validates it, and saves it. I tested all three and they returned the correct results.");
}

/* ========================== SLIDE 19 — TESTING ========================= */
{
  const s = pptx.addSlide();
  chrome(s, "Testing Results", "What I verified");
  bullets(s, [
    "Backend health: status ok, database connected.",
    "Products API returned all 6 seeded products.",
    "Contact form saved an enquiry with a real DB id.",
    "All 8 page routes open correctly and navigate.",
    "Direct URL access, refresh and back/forward work.",
    "Browser console: no errors on any page.",
  ], 0.6, 1.8, 12.0, 4.9, 17);
  notes(s, "I tested the whole project. The backend health check showed the database connected and the products API returned all six products. I submitted the contact form and confirmed the enquiry was saved with a real database id. I opened every page route, tested direct URL access, refresh and the back and forward buttons, and all worked. Finally, the browser console showed no errors on any page.");
}

/* ======================= SLIDE 20 — RESPONSIVE ========================= */
{
  const s = pptx.addSlide();
  chrome(s, "Responsive Design", "Mobile, tablet and desktop");
  bullets(s, [
    "Layout adapts to phone, tablet and desktop.",
    "Bootstrap grid + custom media queries.",
    "Navigation collapses to a hamburger menu.",
    "Images and cards resize automatically.",
  ], 0.6, 1.8, 4.6, 4.6, 16);
  addFramedImage(s, path.join(SHOTS, "mobile-home.png"), 5.4, 1.7, 3.5, 5.3);
  addFramedImage(s, path.join(SHOTS, "mobile-menu.png"), 9.1, 1.7, 3.6, 5.3);
  notes(s, "The website is responsive. On a phone the layout stacks into a single column and the navigation collapses into a hamburger menu, as shown in these two mobile screenshots. On tablet and desktop the full menu and multi-column grids appear. This is handled by the Bootstrap grid and a few custom media queries.");
}

/* ========================= SLIDE 21 — CONCLUSION ======================= */
{
  const s = pptx.addSlide();
  s.background = { color: GREEN };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.14, fill: { color: GOLD }, line: { color: GOLD } });
  s.addText("Thank You", { x: 0.8, y: 2.2, w: 11.7, h: 1.2, fontFace: HEAD, fontSize: 54, bold: true, color: WHITE, align: "center" });
  s.addText("TANTU - The Art of Tailoring", { x: 0.8, y: 3.5, w: 11.7, h: 0.6, fontFace: HEAD, fontSize: 24, italic: true, color: GOLD, align: "center" });
  s.addText("Full Stack Web Development Project  |  Ansh Solanki", { x: 0.8, y: 4.4, w: 11.7, h: 0.5, fontFace: BODY, fontSize: 16, color: BEIGE, align: "center" });
  notes(s, "To conclude, TANTU is a complete full stack tailoring website with eight separate pages, a responsive design, and a working Node, Express and MongoDB backend. Thank you for listening. I am happy to answer any questions.");
}

pptx.writeFile({ fileName: OUT }).then(() => {
  console.log("Presentation written to:", OUT);
}).catch((e) => {
  console.error("Failed to write presentation:", e);
  process.exit(1);
});