-- TANTU Database (tantu_db) - XAMPP / MySQL / MariaDB
-- Compatible with phpMyAdmin import
-- Database name: tantu_db

CREATE DATABASE IF NOT EXISTS tantu_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tantu_db;

-- ============================================
-- 1. USERS TABLE (customers + admins)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(30) DEFAULT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- 2. ADMIN SESSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS admin_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (expires_at)
) ENGINE=InnoDB;

-- ============================================
-- 3. CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- 4. PRODUCTS TABLE (with four-view images)
-- ============================================
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  fabric VARCHAR(120) DEFAULT NULL,
  internal_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  front_image VARCHAR(255) DEFAULT NULL,
  back_image VARCHAR(255) DEFAULT NULL,
  left_shoulder_image VARCHAR(255) DEFAULT NULL,
  right_shoulder_image VARCHAR(255) DEFAULT NULL,
  left_image VARCHAR(255) DEFAULT NULL,
  right_image VARCHAR(255) DEFAULT NULL,
  model_3d_url VARCHAR(500) DEFAULT NULL,
  available_sizes VARCHAR(200) DEFAULT NULL,
  available_colours VARCHAR(200) DEFAULT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  availability VARCHAR(60) DEFAULT 'In Stock',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 5. CARTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS carts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(64) NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(40) DEFAULT NULL,
  color VARCHAR(60) DEFAULT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX (session_id)
) ENGINE=InnoDB;

-- ============================================
-- 6. CART_ITEMS TABLE (one cart per logged-in user)
-- Every row belongs to one user_id. The unique key prevents duplicate rows
-- for the same product variant, and the indexes keep cart reads fast.
-- ============================================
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
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 7. ADDRESSES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  mobile VARCHAR(30) NOT NULL,
  email VARCHAR(255) NOT NULL,
  house_flat VARCHAR(100) NOT NULL,
  street_address TEXT NOT NULL,
  landmark VARCHAR(200) DEFAULT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  is_default TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 8. ORDERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  razorpay_order_id VARCHAR(100) DEFAULT NULL,
  customer_name VARCHAR(100) NOT NULL,
  mobile VARCHAR(30) NOT NULL,
  email VARCHAR(255) NOT NULL,
  delivery_address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  order_status ENUM('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled') DEFAULT 'Pending',
  payment_status ENUM('Created', 'Pending', 'Paid', 'Failed', 'Refunded') DEFAULT 'Created',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- 9. ORDER_ITEMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  selected_size VARCHAR(40) DEFAULT NULL,
  selected_colour VARCHAR(60) DEFAULT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price_paid DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- 10. PAYMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  gateway VARCHAR(50) NOT NULL DEFAULT 'razorpay',
  transaction_id VARCHAR(100) NOT NULL,
  razorpay_payment_id VARCHAR(100) DEFAULT NULL,
  razorpay_order_id VARCHAR(100) DEFAULT NULL,
  razorpay_signature VARCHAR(255) DEFAULT NULL,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  payment_status ENUM('Created', 'Pending', 'Paid', 'Failed', 'Refunded') DEFAULT 'Created',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  UNIQUE KEY unique_transaction (transaction_id)
) ENGINE=InnoDB;

-- ============================================
-- SAMPLE CATEGORIES
-- ============================================
INSERT INTO categories (name, slug) VALUES
  ('Formal Suits', 'formal-suits'),
  ('Wedding Suits', 'wedding-suits'),
  ('Blazers', 'blazers'),
  ('Shirts', 'shirts'),
  ('Trousers', 'trousers'),
  ('Jackets', 'jackets'),
  ('Designer Suits', 'designer-suits'),
  ('Wedding Wear', 'wedding-wear'),
  ('Traditional Wear', 'traditional-wear'),
  ('Custom Outfits', 'custom-outfits'),
  ('Accessories', 'accessories'),
  ('Premium Collection', 'premium-collection'),
  ('New Arrivals', 'new-arrivals'),
  ('Custom Tailoring', 'custom-tailoring');

-- ============================================
-- SAMPLE PRODUCTS (with four-view images)
-- Each product has front, back, left_shoulder, right_shoulder images
-- NOTE: Images use SVG placeholders. Replace with real product photos.
-- All four images belong to the SAME garment in the SAME colour.
-- ============================================





INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='wedding-wear'), 'Ivory Zari Silk Sherwani', 'Crafted in raw silk with subtle gold threadwork, this bespoke sherwani balances ceremonial detail with a composed silhouette. Made to order for wedding celebrations.', 'Raw silk', 26000, '/images/wedding-wear-1.svg', '/images/wedding-wear-2.svg', '/images/wedding-wear-3.svg', '/images/wedding-wear-4.svg', 'S,M,L,XL,XXL', 'Ivory,Gold,Maroon', 5, 'Made to Order');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='wedding-wear'), 'Royal Gold Sherwani', 'Rich gold zari embroidery gives this silk sherwani a striking, ceremonial finish. Made to order for weddings and festive occasions.', 'Silk', 32000, '/images/wedding-wear-1.svg', '/images/wedding-wear-2.svg', '/images/wedding-wear-3.svg', '/images/wedding-wear-4.svg', 'S,M,L,XL,XXL', 'Gold,Ivory,Teal', 4, 'Made to Order');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='wedding-wear'), 'Maroon Velvet Sherwani', 'Velvet gives this sherwani depth and a distinguished presence for wedding celebrations. Made to order with a groom-ready silhouette.', 'Velvet', 29000, '/images/wedding-wear-1.svg', '/images/wedding-wear-2.svg', '/images/wedding-wear-3.svg', '/images/wedding-wear-4.svg', 'S,M,L,XL,XXL', 'Maroon,Gold,Ivory', 5, 'Made to Order');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='wedding-wear'), 'Ivory Achkan', 'An ivory silk achkan with fine buttons and a classic, clean-lined profile. Its understated finish suits formal gatherings and festive occasions.', 'Silk', 21000, '/images/wedding-wear-1.svg', '/images/wedding-wear-2.svg', '/images/wedding-wear-3.svg', '/images/wedding-wear-4.svg', 'S,M,L,XL,XXL', 'Ivory,Champagne,Black', 7, 'In Stock');




INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='shirts'), 'Chambray Egyptian Cotton Shirt', 'A crisp formal shirt in Egyptian cotton, finished with mother-of-pearl buttons for a subtle touch of polish.', 'Egyptian cotton', 3499, '/images/shirts-1.svg', '/images/shirts-2.svg', '/images/shirts-3.svg', '/images/shirts-4.svg', '38,40,42,44,46', 'White,Blue,Sky Blue', 20, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='shirts'), 'Premium Oxford Shirt', 'Classic Oxford cotton and a button-down collar define this dependable, polished shirt.', 'Oxford cotton', 2600, '/images/shirts-1.svg', '/images/shirts-2.svg', '/images/shirts-3.svg', '/images/shirts-4.svg', '38,40,42,44,46', 'White,Light Blue,Pale Pink', 25, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='shirts'), 'Linen White Shirt', 'Breathable linen lends this shirt a light, relaxed feel for warm-weather dressing.', 'Linen', 2200, '/images/shirts-1.svg', '/images/shirts-2.svg', '/images/shirts-3.svg', '/images/shirts-4.svg', '38,40,42,44,46', 'White,Beige,Burgundy', 18, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Beige Handloom Kurta Pyjama', 'A handspun cotton-silk kurta-pyjama set with fine pintuck detailing and a tactile, understated finish.', 'Cotton-silk', 5800, '/images/ethnic-wear-1.svg', '/images/ethnic-wear-2.svg', '/images/ethnic-wear-3.svg', '/images/ethnic-wear-4.svg', 'S,M,L,XL,XXL', 'Beige,Ivory,Brown', 14, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Festive Cotton Kurta', 'This cotton kurta pairs an easy festive feel with a classic mandarin collar.', 'Cotton', 2800, '/images/ethnic-wear-1.svg', '/images/ethnic-wear-2.svg', '/images/ethnic-wear-3.svg', '/images/ethnic-wear-4.svg', 'S,M,L,XL,XXL', 'White,Blue,Cream', 20, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='jackets'), 'Emerald Velvet Nehru Jacket', 'Rich velvet and gold piping define this mandarin-collar Nehru jacket.', 'Velvet', 6999, '/images/jackets-1.svg', '/images/jackets-2.svg', '/images/jackets-3.svg', '/images/jackets-4.svg', 'S,M,L,XL,XXL', 'Emerald,Black,Burgundy', 10, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='jackets'), 'Linen Blazer', 'An unstructured linen blazer with a soft shoulder offers a lighter, more relaxed take on tailoring.', 'Linen', 12500, '/images/jackets-1.svg', '/images/jackets-2.svg', '/images/jackets-3.svg', '/images/jackets-4.svg', 'S,M,L,XL,XXL', 'Beige,Navy,Charcoal', 8, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='accessories'), 'Heritage Silk Pocket Square', 'A hand-rolled mulberry-silk pocket square, finished with careful detailing.', 'Silk', 1200, '/images/accessories-1.svg', '/images/accessories-2.svg', '/images/accessories-3.svg', '/images/accessories-4.svg', 'Free Size', 'Champagne,Heritage Green,Burgundy', 30, 'In Stock');

INSERT INTO products (category_id, product_name, description, fabric, internal_price, front_image, back_image, left_shoulder_image, right_shoulder_image, available_sizes, available_colours, stock_quantity, availability) VALUES
((SELECT id FROM categories WHERE slug='accessories'), 'Hand-rolled Silk Necktie', 'A grenadine-silk necktie with a textured gold weave adds depth and quiet character.', 'Silk', 1800, '/images/accessories-1.svg', '/images/accessories-2.svg', '/images/accessories-3.svg', '/images/accessories-4.svg', 'Free Size', 'Heritage Green,Charcoal,Purple', 25, 'In Stock');

-- ============================================
-- DEFAULT ADMIN ACCOUNT
-- email: admin@tantu.com  password: admin123
-- ============================================
INSERT INTO users (name, email, password, role) VALUES
  ('TANTU Admin', 'admin@tantu.com', '$2y$10$4ZCV5VutoRAHmc28ff6OOefmNDwGJglMYg/qPRQvHaZb1Y/JSd9iW', 'admin');

-- ============================================
-- SAMPLE TESTIMONIALS
-- ============================================
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  occasion VARCHAR(160) DEFAULT NULL,
  quote TEXT NOT NULL,
  rating TINYINT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO testimonials (name, occasion, quote, rating) VALUES
  ('Aarav Deshmukh', 'Wedding Sherwani • Pune', 'My wedding Sherwani fit flawlessly from the very first trial.', 5),
  ('Vikramaditya Mehta', 'Bespoke Business Suits • Mumbai', 'I have been getting my formal suits stitched at TANTU for five years. Unmatched quality.', 5),
  ('Rohan & Kabir Kapoor', 'Bandhgala Suits • New Delhi', 'Ordered matching heritage green Bandhgalas. Delivered ahead of schedule.', 5);

-- ============================================
-- SAMPLE FAQS
-- ============================================
CREATE TABLE IF NOT EXISTS faqs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO faqs (question, answer, sort_order) VALUES
  ('How long does it take to stitch a bespoke suit or sherwani?', 'Bespoke suits and Bandhgalas typically take 10 to 14 days, including one basted trial fitting. Wedding Sherwanis take 14 to 21 days.', 1),
  ('Can I bring my own fabric?', 'Both options are available. Choose from our curated range or bring your own cherished cloth.', 2),
  ('How many trial fittings are included?', 'Every suit, Bandhgala and Sherwani includes two scheduled fittings.', 3),
  ('Do you handle urgent alterations?', 'Yes, standard alterations are completed within 2 to 4 days.', 4),
  ('Do I need an appointment?', 'Walk-ins are welcome, though booking an appointment ensures dedicated time with our master cutter.', 5);

-- End of SQL file
