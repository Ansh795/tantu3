// Targeted viewport close-ups: header/navbar, footer, and CTA section.
const puppeteer = require("puppeteer-core");
const path = require("path");

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const OUT = path.join(__dirname, "..", "screenshots");

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

  // Header / navbar close-up (top of home)
  await page.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(OUT, "header.png") });
  console.log("Saved header.png");

  // Footer close-up (scroll to bottom of About page)
  await page.goto(BASE + "/about", { waitUntil: "networkidle2", timeout: 60000 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(OUT, "footer.png") });
  console.log("Saved footer.png");

  // CTA close-up (Contact page includes the CTA section near the bottom)
  await page.goto(BASE + "/contact", { waitUntil: "networkidle2", timeout: 60000 });
  await page.evaluate(() => {
    const el = document.querySelector("#cta");
    if (el) el.scrollIntoView();
  });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(OUT, "cta.png") });
  console.log("Saved cta.png");

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});