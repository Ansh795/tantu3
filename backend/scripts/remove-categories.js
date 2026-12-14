#!/usr/bin/env node
/**
 * One-off clean-up: delete categories, keeping one.
 *
 * The database cascades a category delete to its products and their image
 * rows. The script saves the categories, products and image rows to a JSON
 * backup first, then deletes in one transaction.
 *
 * Usage (from the backend folder):
 *   node scripts/remove-categories.js --keep="Ethnic Suits" --dry-run
 *   node scripts/remove-categories.js --keep="Ethnic Suits"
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
const keep = keepArg ? keepArg.slice("--keep=".length).replace(/^"|"$/g, "") : "";

if (!keep) {
  console.error('Usage: node scripts/remove-categories.js --keep="<category name>" [--dry-run]');
  process.exit(1);
}

async function main() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
  });
  try {
    const [keepRows] = await db.query("SELECT id, name FROM categories WHERE name = ?", [keep]);
    if (keepRows.length === 0) {
      console.error(`ABORT: category "${keep}" does not exist. Nothing deleted.`);
      process.exit(1);
    }

    const [victims] = await db.query("SELECT id, name FROM categories WHERE name <> ? ORDER BY id", [keep]);
    if (victims.length === 0) {
      console.log(`Nothing to delete. "${keep}" is the only category.`);
      return;
    }

    const ids = victims.map((v) => v.id);
    const q = ids.map(() => "?").join(",");

    const [products] = await db.query(`SELECT * FROM products WHERE category_id IN (${q})`, ids);
    const productIds = products.map((p) => p.id);
    const pq = productIds.length ? productIds.map(() => "?").join(",") : "NULL";
    const [images] = productIds.length
      ? await db.query(`SELECT * FROM product_images WHERE product_id IN (${pq})`, productIds)
      : [[]];

    console.log(`Keep category: ${keep} (#${keepRows[0].id})`);
    console.log(`Delete categories: ${victims.length}`);
    victims.forEach((v) => console.log(`  #${v.id} ${v.name}`));
    console.log(`Products that will go with them: ${products.length}`);
    console.log(`Image rows that will go with them: ${images.length}`);

    const backupFile = path.join(
      IMPORT_DIR,
      `backup-categories-${new Date().toISOString().slice(0, 10)}.json`
    );
    console.log(`Backup file: ${path.relative(BACKEND_DIR, backupFile)}`);

    if (dryRun) {
      console.log("Dry run. Nothing changed.");
      return;
    }

    fs.writeFileSync(
      backupFile,
      JSON.stringify(
        {
          createdAt: new Date().toISOString(),
          keptCategory: keep,
          categories: victims,
          products,
          product_images: images,
        },
        null,
        2
      ),
      "utf8"
    );

    await db.beginTransaction();
    try {
      if (productIds.length) {
        await db.query(`DELETE FROM product_images WHERE product_id IN (${pq})`, productIds);
        await db.query(`DELETE FROM products WHERE id IN (${pq})`, productIds);
      }
      await db.query(`DELETE FROM categories WHERE id IN (${q})`, ids);
      await db.commit();
    } catch (err) {
      await db.rollback();
      throw err;
    }

    const [left] = await db.query("SELECT id, name FROM categories ORDER BY id");
    const [[pc]] = await db.query("SELECT COUNT(*) AS n FROM products");
    console.log(`Deleted ${victims.length} categories, ${products.length} products, ${images.length} image rows.`);
    console.log(`Categories left: ${left.map((c) => `${c.id} ${c.name}`).join(", ")}`);
    console.log(`Products left: ${pc.n}`);
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
