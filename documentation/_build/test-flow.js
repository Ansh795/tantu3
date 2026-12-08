// End-to-end test of the Amazon/Flipkart-style product flow.
const puppeteer = require("puppeteer-core");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = "http://localhost:3000";
const out = [];
const errors = [];

const clickByText = async (page, text) =>
  page.evaluate((t) => {
    const el = Array.from(document.querySelectorAll("button, a"))
      .find((b) => b.textContent.trim() === t);
    if (el) el.click();
    return !!el;
  }, text);

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

  // 1) Products listing
  await page.goto(BASE + "/products", { waitUntil: "networkidle2" });
  await page.waitForSelector(".product-card-link", { timeout: 20000 });
  const totalCards = await page.$$eval(".product-card-link", (a) => a.length);
  out.push(`Listing shows ${totalCards} product cards (expected 10): ${totalCards === 10 ? "PASS" : "FAIL"}`);

  // 2) Search
  await page.type(".product-search", "sherwani");
  await new Promise((r) => setTimeout(r, 400));
  const searchCards = await page.$$eval(".product-card-link", (a) => a.length);
  const searchName = await page.$eval(".product-name", (e) => e.textContent).catch(() => "");
  out.push(`Search 'sherwani' -> ${searchCards} card(s), name="${searchName}": ${searchCards === 1 ? "PASS" : "FAIL"}`);
  // clear search
  await page.click(".product-search", { clickCount: 3 });
  await page.keyboard.press("Backspace");
  await new Promise((r) => setTimeout(r, 300));

  // 3) Click first product card -> details page (client-side route change)
  await page.click(".product-card-link");
  await page.waitForFunction(() => location.pathname.startsWith("/product/"), { timeout: 15000 });
  await page.waitForSelector(".pd-name", { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 500));
  const detailPath = await page.evaluate(() => location.pathname);
  const detailName = await page.$eval(".pd-name", (e) => e.textContent);
  const detailPrice = await page.$eval(".pd-price", (e) => e.textContent.trim());
  out.push(`Card click -> ${detailPath} | ${detailName} | ${detailPrice}: ${/\/product\/memory_/.test(detailPath) ? "PASS" : "FAIL"}`);

  // 4) Prevent add without size/colour
  const before = await page.$eval(".cart-badge", (e) => e.textContent.trim());
  await clickByText(page, "Add to Cart");
  await new Promise((r) => setTimeout(r, 300));
  const msg = await page.$eval(".pd-message", (e) => e.textContent).catch(() => "");
  const afterBad = await page.$eval(".cart-badge", (e) => e.textContent.trim());
  out.push(`Add without size/colour blocked (msg="${msg}", count ${before}->${afterBad}): ${before === afterBad && msg ? "PASS" : "FAIL"}`);

  // 5) Select size, colour, quantity, add
  await page.click(".pd-option"); // first size
  await page.click(".pd-swatch"); // first colour
  // increase quantity to 2
  await page.evaluate(() => {
    const plus = Array.from(document.querySelectorAll(".pd-qty button")).find((b) => b.textContent.trim() === "+");
    plus.click(); plus.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  const qty = await page.$eval(".pd-qty span", (e) => e.textContent.trim());
  await clickByText(page, "Add to Cart");
  await new Promise((r) => setTimeout(r, 400));
  const afterGood = await page.$eval(".cart-badge", (e) => e.textContent.trim());
  out.push(`Quantity set to ${qty}; after Add, cart count ${afterBad}->${afterGood}: ${Number(afterGood) === Number(before) + Number(qty) ? "PASS" : "FAIL"}`);

  // 6) Cart page
  await page.goto(BASE + "/cart", { waitUntil: "networkidle2" });
  await page.waitForSelector(".cart-item", { timeout: 10000 });
  const cartItem = await page.$eval(".cart-item-name", (e) => e.textContent);
  const cartMeta = await page.$eval(".cart-item-meta", (e) => e.textContent.trim());
  const cartTotal = await page.$eval(".cart-total strong", (e) => e.textContent.trim());
  out.push(`Cart item="${cartItem}" | ${cartMeta} | total ${cartTotal}: PASS`);

  // 7) Direct URL access to a details page (refresh test)
  await page.goto(BASE + "/product/memory_3", { waitUntil: "networkidle2" });
  await page.waitForSelector(".pd-name", { timeout: 15000 });
  const directName = await page.$eval(".pd-name", (e) => e.textContent);
  out.push(`Direct URL /product/memory_3 -> "${directName}": ${directName ? "PASS" : "FAIL"}`);

  await browser.close();
  console.log(out.join("\n"));
  console.log("\nCONSOLE ERRORS:", errors.length ? errors.join(" | ") : "NONE");
})().catch((e) => { console.error(e); process.exit(1); });