#!/usr/bin/env node
/**
 * One-off clean-up: delete every product in one category.
 *
 * It copies the product rows and their image rows to a JSON backup first,
 * then deletes them in one transaction. Products that are in a cart or an
 * order are never deleted; the script stops instead.
 *
 * Cart and order rows are backed up too. Without --force the script stops
 * when a product is in a cart or an order; with --force it goes ahead and
 * lets the database cascade delete those cart and order lines.
 *
 * Usage (from the backend folder):
 *   node scripts/remove-category-products.js --category="Ethnic Suits" --dry-run
 *   node scripts/remove-category-products.js --category="Ethnic Suits" --force
 */

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

const BACKEND_DIR = path.join(__dirname, "..");
const IMPORT_DIR = path.join(BACKEND_DIR, "import");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const catArg = args.find((a) => a.startsWith("--category="));
const category = catArg ? catArg.slice("--category=".length).replace(/^"|"$/g, "") : "";

if (!category) {
  console.error('Usage: node scripts/remove-category-products.js --category="<category name>" [--dry-run]');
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
    const [catRows] = await db.query("SELECT id FROM categories WHERE name = ?", [category]);
    if (catRows.length === 0) {
      console.error(`ABORT: category "${category}" does not exist. Nothing deleted.`);
      process.exit(1);
    }

    const [victims] = await db.query(
      `SELECT p.id, p.name FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE c.name = ? ORDER BY p.id`,
      [category]
    );

    if (victims.length === 0) {
      console.log(`Nothing to delete. "${category}" has no products.`);
      return;
    }

    const ids = victims.map((v) => v.id);
    const q = ids.map(() => "?").join(",");

    const [inUse] = await db.query(
      `SELECT DISTINCT product_id FROM cart WHERE product_id IN (${q})
       UNION SELECT DISTINCT product_id FROM cart_items WHERE product_id IN (${q})
       UNION SELECT DISTINCT product_id FROM order_items WHERE product_id IN (${q})`,
      [...ids, ...ids, ...ids]
    );
    const [cartRows] = await db.query(`SELECT * FROM cart WHERE product_id IN (${q})`, ids);
    const [cartItemRows] = await db.query(`SELECT * FROM cart_items WHERE product_id IN (${q})`, ids);
    const [orderItemRows] = await db.query(`SELECT * FROM order_items WHERE product_id IN (${q})`, ids);

    if (inUse.length > 0 && !force) {
      console.error(
        `ABORT: these products are in a cart or an order: ${inUse.map((r) => r.product_id).join(", ")}. ` +
          `Nothing deleted. Add --force to delete them and their cart and order lines anyway.`
      );
      process.exit(1);
    }
    if (inUse.length > 0) {
      console.log(
        `WARNING: ${inUse.map((r) => r.product_id).join(", ")} are in a cart or an order. ` +
          `Their ${cartRows.length} cart rows, ${cartItemRows.length} cart item rows and ` +
          `${orderItemRows.length} order item rows will be deleted with them (saved in the backup).`
      );
    }

    const [productRows] = await db.query(`SELECT * FROM products WHERE id IN (${q})`, ids);
    const [images] = await db.query(`SELECT * FROM product_images WHERE product_id IN (${q})`, ids);

    const slug = category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const backupFile = path.join(IMPORT_DIR, `backup-${slug}-${new Date().toISOString().slice(0, 10)}.json`);

    console.log(`Category: ${category}`);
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
      JSON.stringify(
        {
          createdAt: new Date().toISOString(),
          category,
          products: productRows,
          product_images: images,
          cart: cartRows,
          cart_items: cartItemRows,
          order_items: orderItemRows,
        },
        null,
        2
      ),
      "utf8"
    );

    await db.beginTransaction();
    try {
      await db.query(`DELETE FROM product_images WHERE product_id IN (${q})`, ids);
      await db.query(`DELETE FROM products WHERE id IN (${q})`, ids);
      await db.commit();
    } catch (err) {
      await db.rollback();
      throw err;
    }

    const [[left]] = await db.query(
      `SELECT COUNT(*) AS n FROM products p JOIN categories c ON c.id = p.category_id WHERE c.name = ?`,
      [category]
    );
    console.log(`Deleted ${ids.length} products and ${images.length} image rows.`);
    console.log(`"${category}" now has ${left.n} product(s).`);
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error("Failed:", err.message);
  process.exit(1);
});
