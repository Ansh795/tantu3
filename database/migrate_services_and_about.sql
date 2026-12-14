-- TANTU Services & About Content Migration
-- Adds services and about_content tables for dynamic CMS-driven pages
-- Database: tantu_tailoring
-- Safe to re-run: uses IF NOT EXISTS / conditional logic.

USE tantu_tailoring;

-- 1. Services table
CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description VARCHAR(300) DEFAULT NULL,
  turnaround VARCHAR(60) DEFAULT NULL,
  highlight VARCHAR(120) DEFAULT NULL,
  sort_order INT DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. About content table (principles and process steps)
CREATE TABLE IF NOT EXISTS about_content (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('principle', 'process', 'mission', 'vision') NOT NULL,
  number VARCHAR(10) DEFAULT NULL,
  title VARCHAR(200) NOT NULL,
  text TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Seed sample services
INSERT INTO services (title, slug, description, short_description, turnaround, highlight, sort_order) VALUES
('Bespoke Suits & Bandhgalas', 'bespoke-suits-bandhgalas', 'Two-piece, three-piece, and Jodhpuri Bandhgala suits constructed with full or half-canvas structure for timeless drape.', 'Full-canvas suits and Bandhgalas', '10 – 14 Days', '2 Basted Trial Fittings', 1),
('Custom Shirts & Kurtas', 'custom-shirts-kurtas', 'Tailored formal shirts and festive kurtas stitched to your neck, shoulder, and cuff preferences using breathable cotton and linen.', 'Formal shirts and festive kurtas', '5 – 7 Days', 'Mother-of-Pearl Buttons', 2),
('Wedding & Sherwani Couture', 'wedding-sherwani-couture', 'Hand-finished wedding Sherwanis, Achkans, and coordinated groom ensembles crafted with rich Indian heritage textiles.', 'Wedding Sherwanis and groom ensembles', '14 – 21 Days', 'Custom Zari & Stole Styling', 3),
('Precision Alterations', 'precision-alterations', 'Expert tapering, sleeve adjustments, lining replacement, and jacket restyling to give existing garments a tailored finish.', 'Tapering, sleeve adjustments, restyling', '2 – 4 Days', 'Express Atelier Care', 4),
('Indo-Western & Jodhpuri Sets', 'indo-western-jodhpuri-sets', 'Contemporary Indo-Western jackets, Jodhpuri sets, and occasion separates cut for receptions, sangeets, and celebratory evenings.', 'Indo-Western jackets and Jodhpuri sets', '12 – 18 Days', 'Statement Silhouettes', 5),
('Formal Trousers & Waistcoats', 'formal-trousers-waistcoats', 'High-rise formal trousers, pleated waistcoats, and coordinating separates measured to sit cleanly with your existing jackets.', 'Formal trousers and waistcoats', '6 – 9 Days', '28-Point Measurement', 6),
('Fabric Consultation & Styling', 'fabric-consultation-styling', 'A private session with our master cutter to choose cloth, lining, buttons, and colourways for your occasion and season.', 'Private fabric consultation session', 'Same Day', 'Curated Swatch Library', 7),
('Wardrobe Fitting & Home Visits', 'wardrobe-fitting-home-visits', 'Personal measurement appointments at the atelier or by prior arrangement at home for families and wedding parties.', 'Atelier or home measurement appointments', 'By Appointment', 'Family & Groom Parties', 8);

-- 4. Seed about principles
INSERT INTO about_content (type, number, title, text, sort_order) VALUES
('principle', '01', 'Made for the individual', 'We begin with your proportions, preferences, and the way you want to feel in what you wear. The pattern and fit are shaped around you.', 1),
('principle', '02', 'Craft with intention', 'Careful cutting, considered construction, and thoughtful finishing give each garment its own character—not a one-size-fits-all result.', 2),
('principle', '03', 'Heritage, made relevant', 'We bring the spirit of Indian textile and tailoring traditions into silhouettes that feel natural for celebrations, work, and everyday life.', 3);

-- 5. Seed about process
INSERT INTO about_content (type, number, title, text, sort_order) VALUES
('process', '01', 'We listen', 'We learn about the occasion, your style, and what matters most in the garment.', 1),
('process', '02', 'We measure and make', 'Measurements, fabric, and design details guide a garment made specifically for you.', 2),
('process', '03', 'We refine the fit', 'A fitting gives us the chance to make considered adjustments before the final finish.', 3);

-- 6. Seed mission and vision
INSERT INTO about_content (type, title, text, sort_order) VALUES
('mission', 'Make personal tailoring feel personal at every step.', 'Our mission is to create well-fitting garments through a thoughtful, welcoming process—listening closely, making with care, and refining each piece around the individual.', 1),
('vision', 'A future where Indian craft is worn, valued, and renewed.', 'We envision a world where the knowledge of skilled makers continues to thrive, and where enduring craftsmanship has a meaningful place in modern wardrobes.', 2);

-- End of migration
