// Click-through navigation test: verifies each menu link, active highlight,
// logo -> Home, and browser back/forward.
const puppeteer = require("puppeteer-core");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";

const results = [];
const errors = [];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 800 });
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  await page.goto(BASE + "/", { waitUntil: "networkidle2" });

  const items = [
    ["About", "/about", "#about"],
    ["Services", "/services", "#services"],
    ["Products", "/products", ".product-card"],
    ["Gallery", "/gallery", "#gallery"],
    ["Testimonials", "/testimonials", "#testimonials"],
    ["FAQs", "/faqs", "#faqs"],
    ["Contact", "/contact", "#contact"],
  ];

  for (const [label, route, sel] of items) {
    // click the nav link by its visible text
    await page.evaluate((lbl) => {
      const a = Array.from(document.querySelectorAll(".navbar-nav .nav-link"))
        .find((x) => x.textContent.trim() === lbl);
      if (a) a.click();
    }, label);
    await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 20000 }).catch(() => {});
    await new Promise((r) => setTimeout(r, 400));
    const path = await page.evaluate(() => location.pathname);
    const active = await page.evaluate(() => {
      const el = document.querySelector(".navbar-nav .nav-link.active-nav");
      return el ? el.textContent.trim() : null;
    });
    let visible = true;
    try { await page.waitForSelector(sel, { timeout: 4000 }); } catch { visible = false; }
    results.push(`${label}: url=${path} active="${active}" sectionVisible=${visible} ${path === route && active === label ? "PASS" : "FAIL"}`);
  }

  // Logo click returns Home
  await page.evaluate(() => document.querySelector(".navbar-brand").click());
  await page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {});
  await new Promise((r) => setTimeout(r, 400));
  const homePath = await page.evaluate(() => location.pathname);
  results.push(`Logo->Home: url=${homePath} ${homePath === "/" ? "PASS" : "FAIL"}`);

  // Back / forward
  await page.goBack({ waitUntil: "networkidle2" }).catch(() => {});
  await new Promise((r) => setTimeout(r, 300));
  const backPath = await page.evaluate(() => location.pathname);
  await page.goForward({ waitUntil: "networkidle2" }).catch(() => {});
  await new Promise((r) => setTimeout(r, 300));
  const fwdPath = await page.evaluate(() => location.pathname);
  results.push(`Back: url=${backPath}  Forward: url=${fwdPath}`);

  await browser.close();
  console.log(results.join("\n"));
  console.log("\nCONSOLE ERRORS:", errors.length ? errors.join(" | ") : "NONE");
})().catch((e) => { console.error(e); process.exit(1); });