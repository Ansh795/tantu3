-- TANTU Four-View Product Image Migration
-- Adds four-side product gallery support (front, back, left_shoulder, right_shoulder)
-- Organizes images into per-product folders: public/images/products/product-NNN/
-- Safe to re-run: uses IF NOT EXISTS / conditional logic.
-- Database: tantu_tailoring

USE tantu_tailoring;

-- 1. Add `view` column to product_images if missing
SET @view_col_exists = (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'product_images' AND column_name = 'view'
);
SET @add_view_col = IF(@view_col_exists = 0,
  'ALTER TABLE product_images ADD COLUMN view ENUM("front","back","left_shoulder","right_shoulder") DEFAULT NULL AFTER variant_color',
  'SELECT 1');
PREPARE stmt FROM @add_view_col; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 2. Add four-image direct columns to products if missing
SET @fi_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name='products' AND column_name='front_image');
SET @add_fi = IF(@fi_exists=0,'ALTER TABLE products ADD COLUMN front_image VARCHAR(255) DEFAULT NULL AFTER colors','SELECT 1');
PREPARE stmt FROM @add_fi; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @bi_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name='products' AND column_name='back_image');
SET @add_bi = IF(@bi_exists=0,'ALTER TABLE products ADD COLUMN back_image VARCHAR(255) DEFAULT NULL AFTER front_image','SELECT 1');
PREPARE stmt FROM @add_bi; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @lsi_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name='products' AND column_name='left_shoulder_image');
SET @add_lsi = IF(@lsi_exists=0,'ALTER TABLE products ADD COLUMN left_shoulder_image VARCHAR(255) DEFAULT NULL AFTER back_image','SELECT 1');
PREPARE stmt FROM @add_lsi; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @rsi_exists = (SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name='products' AND column_name='right_shoulder_image');
SET @add_rsi = IF(@rsi_exists=0,'ALTER TABLE products ADD COLUMN right_shoulder_image VARCHAR(255) DEFAULT NULL AFTER left_shoulder_image','SELECT 1');
PREPARE stmt FROM @add_rsi; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- 3. Product folder mapping temp table
DROP TEMPORARY TABLE IF EXISTS tantu_product_folder_map;
CREATE TEMPORARY TABLE tantu_product_folder_map (
  product_id INT PRIMARY KEY,
  folder_name VARCHAR(64)
);
INSERT INTO tantu_product_folder_map (product_id, folder_name)
SELECT id, CONCAT('product-', LPAD(id, 3, '0')) FROM products;

-- 4. Re-path primary images to front.jpg + view='front'
UPDATE product_images AS pi
JOIN tantu_product_folder_map AS fpm ON fpm.product_id = pi.product_id
SET pi.image_path = CONCAT('/images/products/', fpm.folder_name, '/front.jpg'),
    pi.view = 'front',
    pi.is_primary = 1
WHERE pi.is_primary = 1;

-- 5. Insert missing back / left_shoulder / right_shoulder placeholder records
INSERT INTO product_images (product_id, image_path, is_primary, variant_color, view)
SELECT p.id, CONCAT('/images/products/', fpm.folder_name, '/back.jpg'), 0, NULL, 'back'
FROM products p JOIN tantu_product_folder_map fpm ON fpm.product_id = p.id
WHERE NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.view = 'back');

INSERT INTO product_images (product_id, image_path, is_primary, variant_color, view)
SELECT p.id, CONCAT('/images/products/', fpm.folder_name, '/left-shoulder.jpg'), 0, NULL, 'left_shoulder'
FROM products p JOIN tantu_product_folder_map fpm ON fpm.product_id = p.id
WHERE NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.view = 'left_shoulder');

INSERT INTO product_images (product_id, image_path, is_primary, variant_color, view)
SELECT p.id, CONCAT('/images/products/', fpm.folder_name, '/right-shoulder.jpg'), 0, NULL, 'right_shoulder'
FROM products p JOIN tantu_product_folder_map fpm ON fpm.product_id = p.id
WHERE NOT EXISTS (SELECT 1 FROM product_images pi WHERE pi.product_id = p.id AND pi.view = 'right_shoulder');

-- 6. Backfill the four direct columns on products table
UPDATE products AS p
JOIN tantu_product_folder_map AS fpm ON fpm.product_id = p.id
SET p.front_image = CONCAT('/images/products/', fpm.folder_name, '/front.jpg'),
    p.back_image = CONCAT('/images/products/', fpm.folder_name, '/back.jpg'),
    p.left_shoulder_image = CONCAT('/images/products/', fpm.folder_name, '/left-shoulder.jpg'),
    p.right_shoulder_image = CONCAT('/images/products/', fpm.folder_name, '/right-shoulder.jpg');

-- 7. Verification
SELECT p.id AS product_id, p.name AS product_name, pi.view, pi.image_path
FROM products p JOIN product_images pi ON pi.product_id = p.id
WHERE p.id <= 3 ORDER BY p.id, FIELD(pi.view,'front','back','left_shoulder','right_shoulder');
SELECT COUNT(*) AS total_image_rows FROM product_images;
SELECT COUNT(*) AS front_views FROM product_images WHERE view='front';
SELECT COUNT(*) AS back_views FROM product_images WHERE view='back';
SELECT COUNT(*) AS left_shoulder_views FROM product_images WHERE view='left_shoulder';
SELECT COUNT(*) AS right_shoulder_views FROM product_images WHERE view='right_shoulder';
-- End of migration