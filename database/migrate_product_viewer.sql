-- TANTU - product viewer columns (MySQL / MariaDB, XAMPP / phpMyAdmin)
-- Adds an optional 3D model URL and true left / right side photographs.
-- Run once against the database the backend uses (default: tantu_tailoring).
-- The backend also adds these columns on start-up; existing rows are kept.

ALTER TABLE products
  ADD COLUMN model_3d_url VARCHAR(500) DEFAULT NULL,
  ADD COLUMN left_image VARCHAR(255) DEFAULT NULL,
  ADD COLUMN right_image VARCHAR(255) DEFAULT NULL;

-- Example: attach a real 3D model and side photos to one product.
-- Use a path under the backend /uploads folder, or a full https URL.
-- UPDATE products
--    SET model_3d_url = '/uploads/models/royal-heritage-bandhgala.glb',
--        left_image = '/images/ethnic-suits-left.svg',
--        right_image = '/images/ethnic-suits-right.svg'
--  WHERE id = 1;

-- Check what is set:
-- SELECT id, name, model_3d_url, front_image, back_image, left_image, right_image
--   FROM products ORDER BY id;

-- NOTE: a missing model_3d_url is not an error. The product page then shows
-- the four-photo 360 degree view, clearly labelled as photographs.
