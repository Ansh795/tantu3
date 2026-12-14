#!/usr/bin/env node
/**
 * Safe bulk product importer for TANTU.
 *
 * It reads backend/import/products.json, checks every entry, copies the
 * supplied photo files into backend/uploads/products, and inserts the
 * products into MySQL with the same shape the admin panel uses.
 *
 * It never invents a value. An entry that misses a required field, or has no
 * usable photo file, is reported and skipped. Nothing is saved for it.
 *
 * Usage (from the backend folder):
 *   node scripts/import-products.js             (import)
 *   node scripts/import-products.js --dry-run   (check only)
 *
 * Photos must already be on disk. Put them in backend/import/images/ and
 * write the file name in the entry's "images" list.
 */

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");

const BACKEND_DIR = path.join(__dirname, "..");
const IMPORT_DIR = path.join(BACKEND_DIR, "import");
const DATA_FILE = path.join(IMPORT_DIR, "products.json");
const IMAGE_SOURCE_DIR = path.join(IMPORT_DIR, "images");
const UPLOAD_DIR = path.join(BACKEND_DIR, "uploads", "products");
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const DRY_RUN = process.argv.includes("--dry-run");

function fail(message) {
  console.error("ERROR: " + message);
  process.exitCode = 1;
}

// Add a column only when it is missing. Existing rows and columns are kept.
async function ensureColumn(conn, table, column, definition) {
  const [rows] = await conn.query(
    `SELECT COUNT(*) AS total FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );
  if (Number(rows[0].total) === 0) {
    await conn.query(
      `ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`
    );
    console.log(`Added column ${table}.${column}`);
  }
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function loadEntries() {
  if (!fs.existsSync(DATA_FILE)) {
    throw new Error(`No data file at ${DATA_FILE}`);
  }
  const raw = fs.readFileSync(DATA_FILE, "utf8");
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error("products.json must contain a list of products.");
  }
  return data;
}

// Check one entry against the rules the admin panel also enforces.
function validateEntry(entry, index, categories) {
  const problems = [];
  const name = clean(entry.name);
  const description = clean(entry.description);
  const categoryKey = clean(entry.category);
  const price = Number(entry.price);
  const stock = Number(entry.stock);
  const images = Array.isArray(entry.images) ? entry.images.map(clean).filter(Boolean) : [];

  if (!name) problems.push("name is empty");
  if (!description) problems.push("description is empty");
  if (!categoryKey) problems.push("category is empty");

  const category = categories.find(
    (c) =>
      String(c.id) === categoryKey ||
      c.slug.toLowerCase() === categoryKey.toLowerCase() ||
      c.name.toLowerCase() === categoryKey.toLowerCase()
  );
  if (categoryKey && !category) problems.push(`unknown category "${categoryKey}"`);

  if (entry.price === "" || entry.price === null || entry.price === undefined || Number.isNaN(price) || price < 0) {
    problems.push("price is missing or invalid");
  }
  if (entry.stock === "" || entry.stock === null || entry.stock === undefined || Number.isNaN(stock) || stock < 0) {
    problems.push("stock is missing or invalid");
  }
  if (!images.length) problems.push("no photo file listed");

  const photoFiles = [];
  for (const fileName of images) {
    const full = path.join(IMAGE_SOURCE_DIR, fileName);
    const ext = path.extname(full).toLowerCase();
    if (path.basename(fileName) !== fileName) {
      problems.push(`photo "${fileName}" must be a plain file name inside import/images`);
    } else if (!fs.existsSync(full)) {
      problems.push(`photo "${fileName}" was not found in import/images`);
    } else if (!ALLOWED_EXT.has(ext)) {
      problems.push(`photo "${fileName}" must be JPG, PNG or WebP`);
    } else if (fs.statSync(full).size > 5 * 1024 * 1024) {
      problems.push(`photo "${fileName}" is larger than 5 MB`);
    } else {
      photoFiles.push({ fileName, full, ext });
    }
  }

  return {
    index,
    label: name || clean(entry.source_url) || `entry ${index + 1}`,
    name,
    description,
    category,
    price,
    stock,
    images: photoFiles,
    fabric: clean(entry.fabric),
    sizes: clean(entry.sizes),
    colors: clean(entry.colors),
    brand: clean(entry.brand),
    gender: clean(entry.gender),
    collection: clean(entry.collection),
    availability: clean(entry.availability) || "In Stock",
    sourceUrl: clean(entry.source_url),
    sourcePlatform: clean(entry.source_platform),
    problems,
  };
}

async function main() {
  const entries = loadEntries();
  console.log(`${entries.length} entries in import/products.json`);
  if (DRY_RUN) console.log("Dry run: nothing will be written.\n");

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: "utf8mb4",
  });

  try {
    if (!DRY_RUN) {
      // Additive only: the duplicate check needs a place to store the source URL.
      await ensureColumn(conn, "products", "source_url", "VARCHAR(500) DEFAULT NULL");
      await ensureColumn(conn, "products", "source_platform", "VARCHAR(40) DEFAULT NULL");
      await ensureColumn(conn, "products", "brand", "VARCHAR(120) DEFAULT NULL");
      try {
        await conn.query("CREATE INDEX idx_products_source_url ON products (source_url)");
      } catch {
        // Index already exists.
      }
    }

    const [categories] = await conn.query("SELECT id, name, slug FROM categories");
    const checked = entries.map((entry, i) => validateEntry(entry, i, categories));

    const imported = [];
    const skipped = [];
    const failed = [];

    for (const item of checked) {
      if (item.problems.length) {
        skipped.push(item);
        continue;
      }
      try {
        if (item.sourceUrl) {
          const [dup] = await conn.query(
            "SELECT id, name FROM products WHERE source_url = ? LIMIT 1",
            [item.sourceUrl]
          );
          if (dup.length) {
            item.duplicateOf = dup[0];
            skipped.push(item);
            continue;
          }
        }
        // Two real products can share a title, so the name is only used as a
        // duplicate check when the entry has no source URL to compare.
        if (!item.sourceUrl) {
          const [sameName] = await conn.query(
            "SELECT id, name FROM products WHERE LOWER(TRIM(name)) = LOWER(TRIM(?)) LIMIT 1",
            [item.name]
          );
          if (sameName.length) {
            item.duplicateOf = sameName[0];
            skipped.push(item);
            continue;
          }
        }

        if (DRY_RUN) {
          imported.push({ ...item, dryRun: true });
          continue;
        }

        // Copy each photo to the folder the storefront already serves.
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        const copied = [];
        for (const photo of item.images) {
          const newName = crypto.randomBytes(16).toString("hex") + photo.ext;
          fs.copyFileSync(photo.full, path.join(UPLOAD_DIR, newName));
          copied.push({ imagePath: "/uploads/products/" + newName, source: photo.fileName });
        }

        const specifications = {
          materialDetails: item.fabric ? `Recorded material: ${item.fabric}.` : "",
          fitDimensions: item.sizes ? `Listed sizes: ${item.sizes}.` : "",
          isSuggested: false,
          importedFrom: item.sourceUrl || "",
        };

        await conn.beginTransaction();
        const [result] = await conn.query(
          `INSERT INTO products
             (category_id, name, description, price, fabric, sizes, colors, specifications,
              availability, stock, is_active, gender, collection, front_image, source_url, source_platform, brand)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
          [
            item.category.id,
            item.name,
            item.description,
            item.price,
            item.fabric || null,
            item.sizes || null,
            item.colors || null,
            JSON.stringify(specifications),
            item.availability,
            item.stock,
            item.gender || null,
            item.collection || null,
            copied[0].imagePath,
            item.sourceUrl || null,
            item.sourcePlatform || null,
            item.brand || null,
          ]
        );
        const productId = Number(result.insertId);
        await conn.query(
          "UPDATE products SET sku = CONCAT('TNT-', LPAD(id, 3, '0')) WHERE id = ?",
          [productId]
        );
        for (let i = 0; i < copied.length; i++) {
          await conn.query(
            "INSERT INTO product_images (product_id, image_path, is_primary, view) VALUES (?, ?, ?, ?)",
            [productId, copied[i].imagePath, i === 0 ? 1 : 0, i === 0 ? "front" : null]
          );
        }
        await conn.commit();
        imported.push({ ...item, id: productId, images: copied });
      } catch (error) {
        await conn.rollback().catch(() => {});
        item.error = error.message;
        failed.push(item);
      }
    }

    console.log("\n=== RESULT ===");
    console.log(`Imported: ${imported.length}`);
    for (const item of imported) {
      console.log(`  OK   ${item.dryRun ? "(dry run) " : "#" + item.id + " "}${item.name}`);
    }
    console.log(`Skipped: ${skipped.length}`);
    for (const item of skipped) {
      if (item.duplicateOf) {
        console.log(`  DUP  ${item.label} -> already saved as #${item.duplicateOf.id}`);
      } else {
        console.log(`  SKIP ${item.label}: ${item.problems.join("; ")}`);
      }
    }
    console.log(`Failed: ${failed.length}`);
    for (const item of failed) {
      console.log(`  FAIL ${item.label}: ${item.error}`);
    }
    if (failed.length) process.exitCode = 1;
    if (skipped.length) process.exitCode = 2;
  } finally {
    await conn.end();
  }
}

main().catch((error) => fail(error.message));
