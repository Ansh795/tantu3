# Generates database/tantupro_db.sql with 7 categories, 35 products, FAQs, testimonials.
import os

OUT = r"C:\Users\Ansh_Solanki\Desktop\project\tantu3\database\tantupro_db.sql"
os.makedirs(os.path.dirname(OUT), exist_ok=True)

SLUG = {
    "Ethnic Suits": "ethnic-suits",
    "Wedding Wear": "wedding-wear",
    "Bespoke Suits": "bespoke-suits",
    "Premium Shirts": "shirts",
    "Ethnic Wear": "ethnic-wear",
    "Designer Jackets": "jackets",
    "Fashion Accessories": "accessories",
}

# 5 products per category: (name, description, price, fabric, sizes, colors, availability)
PRODUCTS = {
 "Ethnic Suits": [
  ("Royal Heritage Bandhgala", "Hand-tailored heritage green Jodhpuri bandhgala in fine wool blend with antique brass buttons.", 18500, "Wool blend", "S,M,L,XL,XXL", "Heritage Green,Charcoal", "In Stock"),
  ("Emerald Jodhpuri Suit", "Regal Jodhpuri suit with structured shoulders and gold piping.", 21000, "Wool blend", "S,M,L,XL,XXL", "Emerald,Black", "Made to Order"),
  ("Ivory Zari Bandhgala", "Ivory bandhgala with subtle zari work for festive occasions.", 22500, "Silk blend", "S,M,L,XL,XXL", "Ivory,Gold", "In Stock"),
  ("Maroon Velvet Bandhgala", "Rich maroon velvet bandhgala with antique buttons.", 24000, "Velvet", "S,M,L,XL,XXL", "Maroon,Black", "Made to Order"),
  ("Champagne Silk Bandhgala", "Light champagne silk bandhgala with fine handwork.", 23000, "Silk", "S,M,L,XL,XXL", "Champagne,Ivory", "In Stock"),
 ],
 "Wedding Wear": [
  ("Ivory Zari Silk Sherwani", "Bespoke wedding sherwani with subtle gold threadwork.", 26000, "Raw silk", "S,M,L,XL,XXL", "Ivory,Gold", "Made to Order"),
  ("Royal Gold Sherwani", "Royal sherwani with heavy gold zari embroidery.", 32000, "Silk", "S,M,L,XL,XXL", "Gold,Ivory", "Made to Order"),
  ("Maroon Velvet Sherwani", "Maroon velvet sherwani for the groom.", 29000, "Velvet", "S,M,L,XL,XXL", "Maroon,Gold", "Made to Order"),
  ("Ivory Achkan", "Classic achkan in ivory silk with fine buttons.", 21000, "Silk", "S,M,L,XL,XXL", "Ivory,Champagne", "In Stock"),
  ("Gold Threaded Sherwani", "Sherwani with intricate gold threadwork.", 30000, "Silk blend", "S,M,L,XL,XXL", "Gold,Maroon", "Made to Order"),
 ],
 "Bespoke Suits": [
  ("Classic Charcoal Two-Piece", "Precision-cut formal two-piece in Italian suiting.", 15999, "Italian wool", "38,40,42,44,46", "Charcoal,Black", "In Stock"),
  ("Navy Pinstripe Suit", "Navy pinstripe two-piece for business wear.", 17500, "Wool", "38,40,42,44,46", "Navy,Charcoal", "Made to Order"),
  ("Black Tuxedo Suit", "Classic black tuxedo with satin lapels.", 22000, "Wool", "38,40,42,44,46", "Black", "Made to Order"),
  ("Linen Summer Suit", "Breathable linen suit for warm weather.", 12500, "Linen", "38,40,42,44,46", "Beige,Navy", "In Stock"),
  ("Midnight Blue Suit", "Midnight blue two-piece with a sharp silhouette.", 18500, "Wool blend", "38,40,42,44,46", "Midnight Blue", "Made to Order"),
 ],
 "Premium Shirts": [
  ("Chambray Egyptian Cotton Shirt", "Crisp formal shirt with mother-of-pearl buttons.", 3499, "Egyptian cotton", "38,40,42,44,46", "White,Blue", "In Stock"),
  ("Premium Oxford Shirt", "Classic Oxford weave with button-down collar.", 2600, "Oxford cotton", "38,40,42,44,46", "White,Light Blue", "In Stock"),
  ("Linen White Shirt", "Breathable linen shirt for summer.", 2200, "Linen", "38,40,42,44,46", "White,Beige", "In Stock"),
  ("Silk Formal Shirt", "Silk formal shirt with a subtle sheen.", 4200, "Silk", "38,40,42,44,46", "Ivory,Black", "Made to Order"),
  ("Striped Cotton Shirt", "Striped cotton shirt for office wear.", 2400, "Cotton", "38,40,42,44,46", "Blue/White,Grey/White", "In Stock"),
 ],
 "Ethnic Wear": [
  ("Beige Handloom Kurta Pyjama", "Handspun cotton-silk kurta set with pintuck detailing.", 5800, "Cotton-silk", "S,M,L,XL,XXL", "Beige,Ivory", "In Stock"),
  ("Festive Cotton Kurta", "Everyday festive kurta with mandarin collar.", 2800, "Cotton", "S,M,L,XL,XXL", "White,Blue", "In Stock"),
  ("Silk Kurta Pyjama", "Silk kurta set for celebrations.", 7500, "Silk", "S,M,L,XL,XXL", "Cream,Gold", "Made to Order"),
  ("Linen Kurta Set", "Linen kurta with churidar for comfort.", 4200, "Linen", "S,M,L,XL,XXL", "Beige,White", "In Stock"),
  ("Embroidered Kurta", "Embroidered kurta with fine threadwork.", 6200, "Cotton-silk", "S,M,L,XL,XXL", "Ivory,Maroon", "Made to Order"),
 ],
 "Designer Jackets": [
  ("Emerald Velvet Nehru Jacket", "Mandarin-collar jacket in rich heritage green with gold piping.", 6999, "Velvet", "S,M,L,XL,XXL", "Emerald,Black", "In Stock"),
  ("Linen Blazer", "Unstructured linen blazer with soft shoulder.", 12500, "Linen", "S,M,L,XL,XXL", "Beige,Navy", "In Stock"),
  ("Velvet Bandhgala Jacket", "Velvet bandhgala jacket for evening wear.", 9500, "Velvet", "S,M,L,XL,XXL", "Maroon,Black", "Made to Order"),
  ("Tweed Jacket", "Classic tweed jacket with heritage styling.", 11000, "Tweed", "S,M,L,XL,XXL", "Grey,Brown", "In Stock"),
  ("Silk Nehru Jacket", "Silk nehru jacket with fine embroidery.", 8200, "Silk", "S,M,L,XL,XXL", "Ivory,Gold", "Made to Order"),
 ],
 "Fashion Accessories": [
  ("Heritage Silk Pocket Square", "Hand-rolled mulberry silk pocket square.", 1200, "Silk", "Free Size", "Champagne,Heritage Green", "In Stock"),
  ("Hand-rolled Silk Necktie", "Grenadine silk tie with textured gold weave.", 1800, "Silk", "Free Size", "Heritage Green,Charcoal", "In Stock"),
  ("Sterling Silver Cufflinks", "Enamel cufflinks with polished gold rims.", 2500, "Sterling silver", "Free Size", "Heritage Green,Gold", "In Stock"),
  ("Gold-Piped Embroidered Stole", "Lightweight festive stole with gold piping.", 2200, "Silk", "Free Size", "Heritage Green,Ivory", "In Stock"),
  ("Gold Brooch", "Heritage gold brooch with enamel detailing.", 3200, "Gold plated", "Free Size", "Gold,Maroon", "In Stock"),
 ],
}

FAQS = [
 ("How long does it take to stitch a bespoke suit or sherwani?",
  "Bespoke suits and Bandhgalas typically take 10 to 14 days, including one basted trial fitting. Wedding Sherwanis take 14 to 21 days."),
 ("Can I bring my own fabric?",
  "Both options are available. Choose from our curated range or bring your own cherished cloth."),
 ("How many trial fittings are included?",
  "Every suit, Bandhgala and Sherwani includes two scheduled fittings."),
 ("Do you handle urgent alterations?",
  "Yes, standard alterations are completed within 2 to 4 days."),
 ("Do I need an appointment?",
  "Walk-ins are welcome, though booking an appointment ensures dedicated time with our master cutter."),
]

TESTIMONIALS = [
 ("Aarav Deshmukh", "Wedding Sherwani • Pune", "My wedding Sherwani fit flawlessly from the very first trial.", 5),
 ("Vikramaditya Mehta", "Bespoke Business Suits • Mumbai", "I have been getting my formal suits stitched at TANTU for five years. Unmatched quality.", 5),
 ("Rohan & Kabir Kapoor", "Bandhgala Suits • New Delhi", "Ordered matching heritage green Bandhgalas. Delivered ahead of schedule.", 5),
]

sql = []
sql.append("-- TANTU database (XAMPP / MySQL / MariaDB)")
sql.append("CREATE DATABASE IF NOT EXISTS tantu_tailoring CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
sql.append("USE tantu_tailoring;")
sql.append("")

# users
sql.append("""CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;""")

# categories
sql.append("""CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;""")

# products
sql.append("""CREATE TABLE IF NOT EXISTS products (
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
) ENGINE=InnoDB;""")

# product_images
sql.append("""CREATE TABLE IF NOT EXISTS product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image_path VARCHAR(255) NOT NULL,
  is_primary TINYINT(1) DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;""")

# cart
sql.append("""CREATE TABLE IF NOT EXISTS cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(64) NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(40) DEFAULT NULL,
  color VARCHAR(60) DEFAULT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;""")

# orders
sql.append("""CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  total DECIMAL(10,2) NOT NULL,
  status VARCHAR(40) DEFAULT 'Placed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;""")

# order_items
sql.append("""CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  size VARCHAR(40) DEFAULT NULL,
  color VARCHAR(60) DEFAULT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;""")

# contact_messages
sql.append("""CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  service VARCHAR(120) DEFAULT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;""")

# testimonials
sql.append("""CREATE TABLE IF NOT EXISTS testimonials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  occasion VARCHAR(160) DEFAULT NULL,
  quote TEXT NOT NULL,
  rating TINYINT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;""")

# faqs
sql.append("""CREATE TABLE IF NOT EXISTS faqs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;""")
sql.append("")

# Categories insert
sql.append("INSERT INTO categories (name, slug) VALUES")
cat_rows = []
for i, (cat, _) in enumerate(PRODUCTS.items(), start=1):
    cat_rows.append(f"  ('{cat}', '{SLUG[cat]}')")
sql.append(",\n".join(cat_rows) + ";")
sql.append("")

# Products insert (5 per category)
# We need category id mapping: insert order = insertion above. Use subquery by slug.
pid = 1
for cat, items in PRODUCTS.items():
    slug = SLUG[cat]
    for idx, (name, desc, price, fabric, sizes, colors, avail) in enumerate(items, start=1):
        img = f"/images/{slug}-{idx}.svg"
        sql.append(
            f"INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, availability) "
            f"VALUES ((SELECT id FROM categories WHERE slug='{slug}'), "
            f"'{name.replace(chr(39), chr(39)+chr(39))}', "
            f"'{desc.replace(chr(39), chr(39)+chr(39))}', "
            f"{price}, '{fabric}', '{sizes}', '{colors}', '{avail}');"
        )
        sql.append("SET @pid = LAST_INSERT_ID();")
        # product_images: 5 images
        for i in range(1, 6):
            is_primary = 1 if i == 1 else 0
            sql.append(
                f"INSERT INTO product_images (product_id, image_path, is_primary) VALUES "
                f"(@pid, '/images/{slug}-{i}.svg', {is_primary});"
            )
        pid += 1

# Testimonials
sql.append("")
for name, occ, quote, rating in TESTIMONIALS:
    sql.append(
        f"INSERT INTO testimonials (name, occasion, quote, rating) VALUES "
        f"('{name}', '{occ}', '{quote.replace(chr(39), chr(39)+chr(39))}', {rating});"
    )

# FAQs
sql.append("")
for i, (q, a) in enumerate(FAQS, start=1):
    sql.append(
        f"INSERT INTO faqs (question, answer, sort_order) VALUES "
        f"('{q.replace(chr(39), chr(39)+chr(39))}', '{a.replace(chr(39), chr(39)+chr(39))}', {i});"
    )

# Admin user (password: admin123)
sql.append("")
sql.append("-- Default admin account: email=admin@tantu.com  password=admin123")
sql.append("INSERT INTO users (name, email, password, role) VALUES ('TANTU Admin', 'admin@tantu.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');")

sql.append("")
sql.append("-- End of file")

with open(OUT, "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("SQL written:", OUT)
PY