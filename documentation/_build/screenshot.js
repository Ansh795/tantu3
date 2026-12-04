// Captures REAL screenshots of each TANTU page using the installed Chrome.
// Also collects browser console errors so we can report a clean console.
const puppeteer = require("puppeteer-core");
const path = require("path");
const fs = require("fs");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const OUT = path.join(__dirname, "..", "screenshots");
fs.mkdirSync(OUT, { recursive: true });

const pages = [
  { name: "home", route: "/", wait: ".home-hero" },
  { name: "about", route: "/about", wait: "#about" },
  { name: "services", route: "/services", wait: "#services" },
  { name: "products", route: "/products", wait: ".product-card" },
  { name: "gallery", route: "/gallery", wait: "#gallery" },
  { name: "testimonials", route: "/testimonials", wait: "#testimonials" },
  { name: "contact", route: "/contact", wait: "#contact" },
  { name: "faqs", route: "/faqs", wait: "#faqs" },
];

const consoleErrors = [];

async function settle(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (e) {}
    }
    // wait for all images to finish loading
    const imgs = Array.from(document.images);
    await Promise.all(
      imgs.map(
        (img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.onload = img.onerror = res;
              })
      )
    );
  });
  await new Promise((r) => setTimeout(r, 1300)); // allow fade-in animations
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
  });

  // ---- Desktop full-page screenshots ----
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`[home] ${msg.text()}`);
  });
  page.on("pageerror", (err) => consoleErrors.push(`[pageerror] ${err.message}`));

  for (const p of pages) {
    await page.goto(BASE + p.route, { waitUntil: "networkidle2", timeout: 60000 });
    try {
      await page.waitForSelector(p.wait, { timeout: 20000 });
    } catch (e) {
      console.log(`WARN: selector ${p.wait} not found on ${p.route}`);
    }
    await settle(page);
    const file = path.join(OUT, `${p.name}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log("Saved", file);
  }

  // ---- Mobile screenshots (responsive) ----
  const m = await browser.newPage();
  await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true });
  await m.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 });
  await settle(m);
  await m.screenshot({ path: path.join(OUT, "mobile-home.png"), fullPage: false });
  console.log("Saved mobile-home.png");

  // open the mobile menu and capture it
  try {
    await m.click(".navbar-toggler");
    await new Promise((r) => setTimeout(r, 600));
    await m.screenshot({ path: path.join(OUT, "mobile-menu.png"), fullPage: false });
    console.log("Saved mobile-menu.png");
  } catch (e) {
    console.log("WARN: could not open mobile menu", e.message);
  }

  await browser.close();

  console.log("\n=== CONSOLE ERRORS ===");
  console.log(consoleErrors.length ? consoleErrors.join("\n") : "NONE");
})().catch((err) => {
  console.error("Screenshot script failed:", err);
  process.exit(1);
});