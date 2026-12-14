#!/usr/bin/env node
/**
 * One-off clean-up: keep only one product in the Designer Jackets category.
 *
 * It copies the product rows and their image rows to a JSON backup first,
 * then deletes the other Designer Jackets products and their image rows.
 * Products that are in a cart or an order are never deleted.
 *
 * Usage (from the backend folder):
 *   node scripts/remove-designer-jackets.js --keep=121 --dry-run
 *   node scripts/remove-designer-jackets.js --keep=121
 */

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

const BACKEND_DIR = path.join(__dirname, "..");
const IMPORT_DIR = path.join(BACKEND_DIR, "import");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const keepArg = args.find((a) => a.startsWith("--keep="));
const keepId = keepArg ? parseInt(keepArg.split("=")[1], 10) : NaN;

if (!Number.isInteger(keepId) || keepId <= 0) {
  console.error("Usage: node scripts/remove-designer-jackets.js --keep=<product id> [--dry-run]");
  process.exit(1);
}

function connect() {
  return mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
  });
}

async function main() {
  const db = await connect();
  try {
    const [keepRows] = await db.query(
      `SELECT p.id, c.name AS category FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?`,
      [keepId]
    );
    if (keepRows.length === 0) {
      console.error(`ABORT: product #${keepId} does not exist. Nothing deleted.`);
      process.exit(1);
    }
    if (keepRows[0].category !== "Designer Jackets") {
      console.error(`ABORT: product #${keepId} is in "${keepRows[0].category}", not "Designer Jackets".`);
      process.exit(1);
    }

    const [victims] = await db.query(
      `SELECT p.id, p.name FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE c.name = 'Designer Jackets' AND p.id <> ?`,
      [keepId]
    );

    if (victims.length === 0) {
      console.log(`Nothing to delete. Product #${keepId} is the only Designer Jacket.`);
      return;
    }

    const ids = victims.map((v) => v.id);
    const placeholders = ids.map(() => "?").join(",");

    const [inUse] = await db.query(
      `SELECT DISTINCT product_id FROM cart WHERE product_id IN (${placeholders})
       UNION SELECT DISTINCT product_id FROM cart_items WHERE product_id IN (${placeholders})
       UNION SELECT DISTINCT product_id FROM order_items WHERE product_id IN (${placeholders})`,
      [...ids, ...ids, ...ids]
    );
    if (inUse.length > 0) {
      console.error(
        `ABORT: these products are in a cart or an order: ${inUse.map((r) => r.product_id).join(", ")}. Nothing deleted.`
      );
      process.exit(1);
    }

    const [productRows] = await db.query(`SELECT * FROM products WHERE id IN (${placeholders})`, ids);
    const [images] = await db.query(`SELECT * FROM product_images WHERE product_id IN (${placeholders})`, ids);

    const backupFile = path.join(
      IMPORT_DIR,
      `backup-designer-jackets-${new Date().toISOString().slice(0, 10)}.json`
    );

    console.log(`Keep: #${keepId}`);
    console.log(`Delete: ${ids.length} products -> ${ids.join(", ")}`);
    victims.forEach((v) => console.log(`  #${v.id} ${v.name}`));
    console.log(`Image rows to delete: ${images.length}`);
    console.log(`Backup file: ${path.relative(BACKEND_DIR, backupFile)}`);

    if (dryRun) {
      console.log("Dry run. Nothing changed.");
      return;
    }

    fs.writeFileSync(
      backupFile,
      JSON.stringify({ createdAt: new Date().toISOString(), kept: keepId, products: productRows, product_images: images }, null, 2),
      "utf8"
    );

    await db.beginTransaction();
    try {
      await db.query(`DELETE FROM product_images WHERE product_id IN (${placeholders})`, ids);
      await db.query(`DELETE FROM products WHERE id IN (${placeholders})`, ids);
      await db.commit();
    } catch (err) {
      await db.rollback();
      throw err;
    }

    const [[left]] = await db.query(
      `SELECT COUNT(*) AS n FROM products p JOIN categories c ON c.id = p.category_id WHERE c.name = 'Designer Jackets'`
    );
    console.log(`Deleted ${ids.length} products and ${images.length} image rows.`);
    console.log(`Designer Jackets now has ${left.n} product(s).`);
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
