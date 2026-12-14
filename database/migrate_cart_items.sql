-- TANTU - per-user cart migration (MySQL / MariaDB, XAMPP / phpMyAdmin)
-- Run once against the database the backend uses (default: tantu_tailoring).
-- The backend also runs this migration on start-up, so this file is for
-- manual installs and for reference.

CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  selected_size VARCHAR(40) NOT NULL DEFAULT '',
  selected_color VARCHAR(60) NOT NULL DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_cart_items_user (user_id),
  INDEX idx_cart_items_product (product_id),
  UNIQUE KEY uniq_cart_items_variant (user_id, product_id, selected_size, selected_color),
  CONSTRAINT fk_cart_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- If an older cart_items table already exists (with `size` / `color` and no
-- unique key), the backend adds the new columns on start-up. To do it here,
-- run the statements below once. MariaDB supports IF NOT EXISTS; on MySQL 8
-- remove IF NOT EXISTS and skip statements that report a duplicate column.

-- ALTER TABLE cart_items
--   ADD COLUMN IF NOT EXISTS selected_size VARCHAR(40) NOT NULL DEFAULT '' AFTER quantity,
--   ADD COLUMN IF NOT EXISTS selected_color VARCHAR(60) NOT NULL DEFAULT '' AFTER selected_size,
--   ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- Copy values from the old column names.
-- UPDATE cart_items SET selected_size = size WHERE (selected_size IS NULL OR selected_size = '') AND size IS NOT NULL;
-- UPDATE cart_items SET selected_color = color WHERE (selected_color IS NULL OR selected_color = '') AND color IS NOT NULL;

-- ALTER TABLE cart_items
--   ADD UNIQUE KEY uniq_cart_items_variant (user_id, product_id, selected_size, selected_color);

-- Check the result:
-- SELECT ci.id, ci.user_id, u.email, ci.product_id, ci.quantity,
--        ci.selected_size, ci.selected_color, ci.updated_at
--   FROM cart_items ci JOIN users u ON u.id = ci.user_id
--  ORDER BY ci.user_id, ci.id;
