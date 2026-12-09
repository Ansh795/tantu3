-- TANTU database (XAMPP / MySQL / MariaDB)
CREATE DATABASE IF NOT EXISTS tantu_tailoring CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tantu_tailoring;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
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

INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Royal Heritage Bandhgala', 'Hand-tailored heritage green Jodhpuri bandhgala in fine wool blend with antique brass buttons.', 18500, 'Wool blend', 'S,M,L,XL,XXL', 'Heritage Green,Charcoal', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Emerald Jodhpuri Suit', 'Regal Jodhpuri suit with structured shoulders and gold piping.', 21000, 'Wool blend', 'S,M,L,XL,XXL', 'Emerald,Black', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Ivory Zari Bandhgala', 'Ivory bandhgala with subtle zari work for festive occasions.', 22500, 'Silk blend', 'S,M,L,XL,XXL', 'Ivory,Gold', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Maroon Velvet Bandhgala', 'Rich maroon velvet bandhgala with antique buttons.', 24000, 'Velvet', 'S,M,L,XL,XXL', 'Maroon,Black', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-suits'), 'Champagne Silk Bandhgala', 'Light champagne silk bandhgala with fine handwork.', 23000, 'Silk', 'S,M,L,XL,XXL', 'Champagne,Ivory', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Ivory Zari Silk Sherwani', 'Bespoke wedding sherwani with subtle gold threadwork.', 26000, 'Raw silk', 'S,M,L,XL,XXL', 'Ivory,Gold', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Royal Gold Sherwani', 'Royal sherwani with heavy gold zari embroidery.', 32000, 'Silk', 'S,M,L,XL,XXL', 'Gold,Ivory', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Maroon Velvet Sherwani', 'Maroon velvet sherwani for the groom.', 29000, 'Velvet', 'S,M,L,XL,XXL', 'Maroon,Gold', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Ivory Achkan', 'Classic achkan in ivory silk with fine buttons.', 21000, 'Silk', 'S,M,L,XL,XXL', 'Ivory,Champagne', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='wedding-wear'), 'Gold Threaded Sherwani', 'Sherwani with intricate gold threadwork.', 30000, 'Silk blend', 'S,M,L,XL,XXL', 'Gold,Maroon', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/wedding-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Classic Charcoal Two-Piece', 'Precision-cut formal two-piece in Italian suiting.', 15999, 'Italian wool', '38,40,42,44,46', 'Charcoal,Black', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Navy Pinstripe Suit', 'Navy pinstripe two-piece for business wear.', 17500, 'Wool', '38,40,42,44,46', 'Navy,Charcoal', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Black Tuxedo Suit', 'Classic black tuxedo with satin lapels.', 22000, 'Wool', '38,40,42,44,46', 'Black', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Linen Summer Suit', 'Breathable linen suit for warm weather.', 12500, 'Linen', '38,40,42,44,46', 'Beige,Navy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='bespoke-suits'), 'Midnight Blue Suit', 'Midnight blue two-piece with a sharp silhouette.', 18500, 'Wool blend', '38,40,42,44,46', 'Midnight Blue', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/bespoke-suits-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Chambray Egyptian Cotton Shirt', 'Crisp formal shirt with mother-of-pearl buttons.', 3499, 'Egyptian cotton', '38,40,42,44,46', 'White,Blue', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Premium Oxford Shirt', 'Classic Oxford weave with button-down collar.', 2600, 'Oxford cotton', '38,40,42,44,46', 'White,Light Blue', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Linen White Shirt', 'Breathable linen shirt for summer.', 2200, 'Linen', '38,40,42,44,46', 'White,Beige', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Silk Formal Shirt', 'Silk formal shirt with a subtle sheen.', 4200, 'Silk', '38,40,42,44,46', 'Ivory,Black', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='shirts'), 'Striped Cotton Shirt', 'Striped cotton shirt for office wear.', 2400, 'Cotton', '38,40,42,44,46', 'Blue/White,Grey/White', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/shirts-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Beige Handloom Kurta Pyjama', 'Handspun cotton-silk kurta set with pintuck detailing.', 5800, 'Cotton-silk', 'S,M,L,XL,XXL', 'Beige,Ivory', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Festive Cotton Kurta', 'Everyday festive kurta with mandarin collar.', 2800, 'Cotton', 'S,M,L,XL,XXL', 'White,Blue', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Silk Kurta Pyjama', 'Silk kurta set for celebrations.', 7500, 'Silk', 'S,M,L,XL,XXL', 'Cream,Gold', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Linen Kurta Set', 'Linen kurta with churidar for comfort.', 4200, 'Linen', 'S,M,L,XL,XXL', 'Beige,White', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='ethnic-wear'), 'Embroidered Kurta', 'Embroidered kurta with fine threadwork.', 6200, 'Cotton-silk', 'S,M,L,XL,XXL', 'Ivory,Maroon', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/ethnic-wear-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Emerald Velvet Nehru Jacket', 'Mandarin-collar jacket in rich heritage green with gold piping.', 6999, 'Velvet', 'S,M,L,XL,XXL', 'Emerald,Black', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Linen Blazer', 'Unstructured linen blazer with soft shoulder.', 12500, 'Linen', 'S,M,L,XL,XXL', 'Beige,Navy', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Velvet Bandhgala Jacket', 'Velvet bandhgala jacket for evening wear.', 9500, 'Velvet', 'S,M,L,XL,XXL', 'Maroon,Black', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Tweed Jacket', 'Classic tweed jacket with heritage styling.', 11000, 'Tweed', 'S,M,L,XL,XXL', 'Grey,Brown', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='jackets'), 'Silk Nehru Jacket', 'Silk nehru jacket with fine embroidery.', 8200, 'Silk', 'S,M,L,XL,XXL', 'Ivory,Gold', 'Made to Order');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/jackets-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Heritage Silk Pocket Square', 'Hand-rolled mulberry silk pocket square.', 1200, 'Silk', 'Free Size', 'Champagne,Heritage Green', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Hand-rolled Silk Necktie', 'Grenadine silk tie with textured gold weave.', 1800, 'Silk', 'Free Size', 'Heritage Green,Charcoal', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Sterling Silver Cufflinks', 'Enamel cufflinks with polished gold rims.', 2500, 'Sterling silver', 'Free Size', 'Heritage Green,Gold', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Gold-Piped Embroidered Stole', 'Lightweight festive stole with gold piping.', 2200, 'Silk', 'Free Size', 'Heritage Green,Ivory', 'In Stock');
SET @pid = LAST_INSERT_ID();
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-1.svg', 1);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-2.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-3.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-4.svg', 0);
INSERT INTO product_images (product_id, image_path, is_primary) VALUES (@pid, '/images/accessories-5.svg', 0);
INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) VALUES ((SELECT id FROM categories WHERE slug='accessories'), 'Gold Brooch', 'Heritage gold brooch with enamel detailing.', 3200, 'Gold plated', 'Free Size', 'Gold,Maroon', 'In Stock');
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

-- End of file