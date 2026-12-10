-- TANTU database (XAMPP / MySQL / MariaDB)
CREATE DATABASE IF NOT EXISTS tantu_tailoring CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tantu_tailoring;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(30) DEFAULT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS user_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX (expires_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  fabric VARCHAR(120) DEFAULT NULL,
  sizes VARCHAR(200) DEFAULT NULL,
  colors VARCHAR(200) DEFAULT NULL,
  specifications LONGTEXT DEFAULT NULL,
  availability VARCHAR(60) DEFAULT 'In Stock',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image_path VARCHAR(255) NOT NULL,
  is_primary TINYINT(1) DEFAULT 0,
  variant_color VARCHAR(60) DEFAULT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY product_color_photo (product_id, variant_color)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(64) NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(40) DEFAULT NULL,
  color VARCHAR(60) DEFAULT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(40) DEFAULT 'Placed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(40) DEFAULT NULL,
  color VARCHAR(60) DEFAULT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  service VARCHAR(120) DEFAULT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  occasion VARCHAR(160) DEFAULT NULL,
  quote TEXT NOT NULL,
  rating TINYINT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS faqs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO categories (name, slug) VALUES
  ('Ethnic Suits', 'ethnic-suits'),
  ('Wedding Wear', 'wedding-wear'),
  ('Bespoke Suits', 'bespoke-suits'),
  ('Premium Shirts', 'shirts'),
  ('Ethnic Wear', 'ethnic-wear'),
  ('Designer Jackets', 'jackets'),
  ('Fashion Accessories', 'accessories');

INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Royal Heritage Bandhgala', 'A heritage-inspired Jodhpuri bandhgala in a refined wool blend, finished with antique brass buttons. Its tailored profile and considered details bring quiet distinction to formal gatherings and celebrations.', 18500, 'Wool blend', 'S,M,L,XL,XXL', 'Heritage Green,Charcoal,Ivory', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Emerald Jodhpuri Suit', 'This regal wool-blend Jodhpuri suit is defined by structured shoulders and precise gold piping. Its confident silhouette is designed for celebrations and formal evenings.', 21000, 'Wool blend', 'S,M,L,XL,XXL', 'Emerald,Black,Gold', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Ivory Zari Bandhgala', 'Subtle zari work lends this silk-blend bandhgala a measured touch of festive shimmer. Its clean, graceful profile is an elegant choice for celebrations and special gatherings.', 22500, 'Silk blend', 'S,M,L,XL,XXL', 'Ivory,Gold,Maroon', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Maroon Velvet Bandhgala', 'Rich velvet and antique buttons give this bandhgala a deep, polished presence. Made to order for evening events and celebrations.', 24000, 'Velvet', 'S,M,L,XL,XXL', 'Maroon,Black,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Champagne Silk Bandhgala', 'Fine silk and delicate handwork give this bandhgala a softly luminous, refined finish. A graceful choice for celebrations and evening occasions.', 23000, 'Silk', 'S,M,L,XL,XXL', 'Champagne,Ivory,Black', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Ivory Zari Silk Sherwani', 'Crafted in raw silk with subtle gold threadwork, this bespoke sherwani balances ceremonial detail with a composed silhouette. Made to order for wedding celebrations.', 26000, 'Raw silk', 'S,M,L,XL,XXL', 'Ivory,Gold,Maroon', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Royal Gold Sherwani', 'Rich gold zari embroidery gives this silk sherwani a striking, ceremonial finish. Made to order for weddings and festive occasions.', 32000, 'Silk', 'S,M,L,XL,XXL', 'Gold,Ivory,Teal', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Maroon Velvet Sherwani', 'Velvet gives this sherwani depth and a distinguished presence for wedding celebrations. Made to order with a groom-ready silhouette.', 29000, 'Velvet', 'S,M,L,XL,XXL', 'Maroon,Gold,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Ivory Achkan', 'An ivory silk achkan with fine buttons and a classic, clean-lined profile. Its understated finish suits formal gatherings and festive occasions.', 21000, 'Silk', 'S,M,L,XL,XXL', 'Ivory,Champagne,Black', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Gold Threaded Sherwani', 'Intricate gold threadwork gives this silk-blend sherwani its distinctive ceremonial character. Made to order for wedding festivities and special celebrations.', 30000, 'Silk blend', 'S,M,L,XL,XXL', 'Gold,Maroon,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Classic Charcoal Two-Piece', 'Precision-cut in Italian wool, this two-piece offers a clean, confident profile for work and formal occasions. A versatile foundation for a well-considered wardrobe.', 15999, 'Italian wool', '38,40,42,44,46', 'Charcoal,Black,Navy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Navy Pinstripe Suit', 'A navy pinstripe wool suit with a timeless two-piece silhouette, made for a polished presence at work and formal events. Its classic pattern brings quiet authority to tailored dressing.', 17500, 'Wool', '38,40,42,44,46', 'Navy,Charcoal,Burgundy', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Black Tuxedo Suit', 'A classic wool tuxedo with sleek satin lapels for a composed evening look. Made to order for formal celebrations and black-tie-inspired occasions.', 22000, 'Wool', '38,40,42,44,46', 'Black,Midnight Blue,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Linen Summer Suit', 'Breathable linen gives this summer suit an easy, lightweight feel, while its two-piece tailoring keeps the look refined. A natural choice for warm-weather events.', 12500, 'Linen', '38,40,42,44,46', 'Beige,Navy,Light Grey', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Midnight Blue Suit', 'Cut in a wool blend, this two-piece pairs a sharp silhouette with a deep, rich finish. Made to order for business, formal and evening wear.', 18500, 'Wool blend', '38,40,42,44,46', 'Midnight Blue,Charcoal,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Chambray Egyptian Cotton Shirt', 'A crisp formal shirt in Egyptian cotton, finished with mother-of-pearl buttons for a subtle touch of polish. An elevated essential for office and occasion dressing.', 3499, 'Egyptian cotton', '38,40,42,44,46', 'White,Blue,Sky Blue', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Premium Oxford Shirt', 'Classic Oxford cotton and a button-down collar define this dependable, polished shirt. Easy to style for work or smart-casual occasions.', 2600, 'Oxford cotton', '38,40,42,44,46', 'White,Light Blue,Pale Pink', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Linen White Shirt', 'Breathable linen lends this shirt a light, relaxed feel for warm-weather dressing. Its clean profile moves easily from casual gatherings to smart-casual occasions.', 2200, 'Linen', '38,40,42,44,46', 'White,Beige,Burgundy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Silk Formal Shirt', 'Softly lustrous silk brings this formal shirt a smooth, elevated finish. Made to order for occasions that call for understated polish.', 4200, 'Silk', '38,40,42,44,46', 'Ivory,Black,Crimson', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Striped Cotton Shirt', 'Crisp cotton and a distinctive stripe bring a smart, confident character to this office-ready shirt. A considered pattern for weekday and smart-casual wardrobes.', 2400, 'Cotton', '38,40,42,44,46', 'Blue/White,Grey/White,Charcoal/Orange/White', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Beige Handloom Kurta Pyjama', 'A handspun cotton-silk kurta-pyjama set with fine pintuck detailing and a tactile, understated finish. Made for festive gatherings and relaxed celebrations.', 5800, 'Cotton-silk', 'S,M,L,XL,XXL', 'Beige,Ivory,Brown', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Festive Cotton Kurta', 'This cotton kurta pairs an easy festive feel with a classic mandarin collar. A versatile choice for daytime gatherings and celebrations.', 2800, 'Cotton', 'S,M,L,XL,XXL', 'White,Blue,Cream', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Silk Kurta Pyjama', 'A silk kurta-pyjama set with a graceful sheen, designed for celebrations and traditional occasions. Made to order for a refined festive look.', 7500, 'Silk', 'S,M,L,XL,XXL', 'Cream,Gold,Crimson', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Linen Kurta Set', 'A breathable linen kurta with churidar, designed for comfortable wear and a clean, contemporary look. A versatile choice for everyday and festive styling.', 4200, 'Linen', 'S,M,L,XL,XXL', 'Beige,White,Navy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Embroidered Kurta', 'Fine threadwork gives this cotton-silk kurta a considered, artisanal touch. Made to order for celebrations and festive dressing.', 6200, 'Cotton-silk', 'S,M,L,XL,XXL', 'Ivory,Maroon,Teal', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Emerald Velvet Nehru Jacket', 'Rich velvet and gold piping define this mandarin-collar Nehru jacket. Layer it over occasionwear for a distinctive, heritage-inspired finish.', 6999, 'Velvet', 'S,M,L,XL,XXL', 'Emerald,Black,Burgundy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Linen Blazer', 'An unstructured linen blazer with a soft shoulder offers a lighter, more relaxed take on tailoring. Made for smart-casual and warm-weather dressing.', 12500, 'Linen', 'S,M,L,XL,XXL', 'Beige,Navy,Charcoal', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Velvet Bandhgala Jacket', 'Velvet gives this bandhgala jacket a rich texture and an elegant evening presence. Made to order for celebrations and special occasions.', 9500, 'Velvet', 'S,M,L,XL,XXL', 'Maroon,Black,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Tweed Jacket', 'Classic tweed brings tactile character to this heritage-inspired jacket. Its versatile profile layers easily for cooler days and smart-casual occasions.', 11000, 'Tweed', 'S,M,L,XL,XXL', 'Grey,Brown,Ochre Check', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Silk Nehru Jacket', 'Silk and fine embroidery give this Nehru jacket a polished traditional finish. Made to order as a refined layer for festive and formal looks.', 8200, 'Silk', 'S,M,L,XL,XXL', 'Ivory,Gold,Black', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Heritage Silk Pocket Square', 'A hand-rolled mulberry-silk pocket square, finished with careful detailing for a refined finishing touch. Designed to complement formal and celebratory looks.', 1200, 'Silk', 'Free Size', 'Champagne,Heritage Green,Burgundy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Hand-rolled Silk Necktie', 'A grenadine-silk necktie with a textured gold weave adds depth and quiet character to a tailored look. A polished finishing detail for business and occasionwear.', 1800, 'Silk', 'Free Size', 'Heritage Green,Charcoal,Purple', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Sterling Silver Cufflinks', 'Polished sterling-silver cufflinks are accented with enamel and gold rims for a crisp, heritage-inspired finish. A thoughtful detail for formal dressing.', 2500, 'Sterling silver', 'Free Size', 'Heritage Green,Gold,Silver', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Gold-Piped Embroidered Stole', 'A lightweight silk stole finished with gold piping and embroidery, designed to complement festive and wedding ensembles. Its elegant drape completes traditional occasionwear.', 2200, 'Silk', 'Free Size', 'Heritage Green,Ivory,Multicolor', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Gold Brooch', 'A heritage-inspired gold-plated brooch with enamel detailing, designed to bring a polished accent to a bandhgala, sherwani or formal jacket. A distinctive finishing touch for occasionwear.', 3200, 'Gold plated', 'Free Size', 'Gold,Maroon,Silver', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);

INSERT INTO testimonials (name, occasion, quote, rating) VALUES ('Aarav Deshmukh', 'Wedding Sherwani • Pune', 'My wedding Sherwani fit flawlessly from the very first trial.', 5);
INSERT INTO testimonials (name, occasion, quote, rating) VALUES ('Vikramaditya Mehta', 'Bespoke Business Suits • Mumbai', 'I have been getting my formal suits stitched at TANTU for five years. Unmatched quality.', 5);
INSERT INTO testimonials (name, occasion, quote, rating) VALUES ('Rohan & Kabir Kapoor', 'Bandhgala Suits • New Delhi', 'Ordered matching heritage green Bandhgalas. Delivered ahead of schedule.', 5);

INSERT INTO faqs (question, answer, sort_order) VALUES ('How long does it take to stitch a bespoke suit or sherwani?', 'Bespoke suits and Bandhgalas typically take 10 to 14 days, including one basted trial fitting. Wedding Sherwanis take 14 to 21 days.', 1);
INSERT INTO faqs (question, answer, sort_order) VALUES ('Can I bring my own fabric?', 'Both options are available. Choose from our curated range or bring your own cherished cloth.', 2);
INSERT INTO faqs (question, answer, sort_order) VALUES ('How many trial fittings are included?', 'Every suit, Bandhgala and Sherwani includes two scheduled fittings.', 3);
INSERT INTO faqs (question, answer, sort_order) VALUES ('Do you handle urgent alterations?', 'Yes, standard alterations are completed within 2 to 4 days.', 4);
INSERT INTO faqs (question, answer, sort_order) VALUES ('Do I need an appointment?', 'Walk-ins are welcome, though booking an appointment ensures dedicated time with our master cutter.', 5);

-- Default admin account: email=admin@tantu.com  password=admin123
INSERT INTO users (name, email, password, role) VALUES ('TANTU Admin', 'admin@tantu.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

UPDATE product_images AS image
JOIN products AS product ON product.id = image.product_id
JOIN categories AS category ON category.id = product.category_id
SET image.image_path = CASE category.slug
  WHEN 'ethnic-suits' THEN '/images/product-nehru.jpg'
  WHEN 'wedding-wear' THEN '/images/product-sherwani.svg'
  WHEN 'bespoke-suits' THEN '/images/product-suit.jpg'
  WHEN 'shirts' THEN '/images/product-shirt.jpg'
  WHEN 'ethnic-wear' THEN '/images/product-kurta.jpg'
  WHEN 'jackets' THEN '/images/product-nehru.jpg'
  WHEN 'accessories' THEN CASE
    WHEN product.name LIKE '%Pocket Square%' THEN '/images/product-pocketsquare.svg'
    WHEN product.name LIKE '%Necktie%' THEN '/images/product-tie.svg'
    WHEN product.name LIKE '%Cufflinks%' THEN '/images/product-cufflinks.svg'
    WHEN product.name LIKE '%Stole%' THEN '/images/product-stole.svg'
    ELSE '/images/accessories-5.svg'
  END
  ELSE image.image_path
END
WHERE image.is_primary = 1;

-- End of file