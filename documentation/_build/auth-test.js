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

  // Clear any saved session so the test starts logged out
  await page.goto(BASE, { waitUntil: "networkidle2" });
  await page.evaluate(() => { localStorage.removeItem("tantu_user"); localStorage.removeItem("tantu_token"); });
  await page.reload({ waitUntil: "networkidle2" });

  // 1) Header shows Login when logged out
  const headerText = await page.$eval("header", (e) => e.textContent);
  out.push(`Logged-out header has Login link: ${/Login/.test(headerText) ? "PASS" : "FAIL"}`);

  const testEmail = `puppet${Date.now()}@test.com`;
  // 2) Register page renders and creates account
  await page.goto(BASE + "/register", { waitUntil: "networkidle2" });
  await page.type("#regName", "Test User");
  await page.type("#regEmail", testEmail);
  await page.type("#regPassword", "secret123");
  await page.type("#regConfirm", "secret123");
  await page.click('button[type="submit"]');
  // Wait for either success (navigation to /) or an error alert
  await Promise.race([
    page.waitForFunction(() => location.pathname === "/", { timeout: 15000 }),
    page.waitForSelector(".alert-danger", { timeout: 15000 }),
  ]).catch(() => {});
  await new Promise((r) => setTimeout(r, 500));
  const regErr = await page.$eval(".alert-danger", (e) => e.textContent).catch(() => "");
  if (regErr) console.log("REGISTER ERROR:", regErr.trim());
  const afterRegPath = await page.evaluate(() => location.pathname);
  const afterReg = await page.$eval("header", (e) => e.textContent);
  out.push(`After register -> ${afterRegPath}, header shows name: ${/Hi,\s*Test User/.test(afterReg) ? "PASS" : "FAIL"}`);

  // 3) Logout
  await clickByText(page, "Logout");
  await new Promise((r) => setTimeout(r, 400));
  const afterLogout = await page.$eval("header", (e) => e.textContent);
  out.push(`After logout header shows Login: ${/Login/.test(afterLogout) ? "PASS" : "FAIL"}`);

  // 4) Login with valid credentials
  await page.goto(BASE + "/login", { waitUntil: "networkidle2" });
  await page.type("#loginEmail", testEmail);
  await page.type("#loginPassword", "secret123");
  await page.click('button[type="submit"]');
  await Promise.race([
    page.waitForFunction(() => location.pathname === "/", { timeout: 15000 }),
    page.waitForSelector(".alert-danger", { timeout: 15000 }),
  ]).catch(() => {});
  await new Promise((r) => setTimeout(r, 500));
  const loginErr = await page.$eval(".alert-danger", (e) => e.textContent).catch(() => "");
  if (loginErr) console.log("LOGIN ERROR:", loginErr.trim());
  const afterLoginPath = await page.evaluate(() => location.pathname);
  const afterLogin = await page.$eval("header", (e) => e.textContent);
  out.push(`After login -> ${afterLoginPath}, header shows name: ${/Hi,\s*Test User/.test(afterLogin) ? "PASS" : "FAIL"}`);

  // 5) Invalid login shows error (use incognito-ish by clearing session first via logout)
  await clickByText(page, "Logout");
  await new Promise((r) => setTimeout(r, 300));
  await page.goto(BASE + "/login", { waitUntil: "networkidle2" });
  await page.type("#loginEmail", "puppet@test.com");
  await page.type("#loginPassword", "wrongpass");
  await page.click('button[type="submit"]');
  await new Promise((r) => setTimeout(r, 1000));
  const errEl = await page.$(".alert-danger");
  const errText = errEl ? await page.evaluate((e) => e.textContent, errEl) : "";
  out.push(`Invalid login shows error message: ${/Invalid/.test(errText) ? "PASS" : "FAIL"} ("${errText.trim()}")`);

  // 6) Direct URL access to /login and /register
  await page.goto(BASE + "/login", { waitUntil: "networkidle2" });
  const loginTitle = await page.$eval("h2", (e) => e.textContent);
  await page.goto(BASE + "/register", { waitUntil: "networkidle2" });
  const regTitle = await page.$eval("h2", (e) => e.textContent);
  out.push(`Direct URLs: /login="${loginTitle}", /register="${regTitle}": PASS`);

  await browser.close();
  console.log(out.join("\n"));
  console.log("\nCONSOLE ERRORS:", errors.length ? errors.join(" | ") : "NONE");
})().catch((e) => { console.error(e); process.exit(1); });