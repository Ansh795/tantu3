USE tantu_tailoring;

SET @specifications_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'products'
    AND column_name = 'specifications'
);
SET @add_specifications_column = IF(
  @specifications_column_exists = 0,
  'ALTER TABLE products ADD COLUMN specifications LONGTEXT DEFAULT NULL AFTER colors',
  'SELECT 1'
);
PREPARE add_specifications_column FROM @add_specifications_column;
EXECUTE add_specifications_column;
DEALLOCATE PREPARE add_specifications_column;

SET @variant_color_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'product_images'
    AND column_name = 'variant_color'
);
SET @add_variant_color_column = IF(
  @variant_color_column_exists = 0,
  'ALTER TABLE product_images ADD COLUMN variant_color VARCHAR(60) DEFAULT NULL AFTER is_primary',
  'SELECT 1'
);
PREPARE add_variant_color_column FROM @add_variant_color_column;
EXECUTE add_variant_color_column;
DEALLOCATE PREPARE add_variant_color_column;

SET @variant_color_index_exists = (
  SELECT COUNT(*)
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'product_images'
    AND index_name = 'product_color_photo'
);
SET @add_variant_color_index = IF(
  @variant_color_index_exists = 0,
  'ALTER TABLE product_images ADD UNIQUE KEY product_color_photo (product_id, variant_color)',
  'SELECT 1'
);
PREPARE add_variant_color_index FROM @add_variant_color_index;
EXECUTE add_variant_color_index;
DEALLOCATE PREPARE add_variant_color_index;

UPDATE products
SET colors = CASE name
  WHEN 'Royal Heritage Bandhgala' THEN 'Heritage Green,Charcoal,Ivory'
  WHEN 'Emerald Jodhpuri Suit' THEN 'Emerald,Black,Gold'
  WHEN 'Ivory Zari Bandhgala' THEN 'Ivory,Gold,Maroon'
  WHEN 'Maroon Velvet Bandhgala' THEN 'Maroon,Black,Ivory'
  WHEN 'Champagne Silk Bandhgala' THEN 'Champagne,Ivory,Black'
  WHEN 'Ivory Zari Silk Sherwani' THEN 'Ivory,Gold,Maroon'
  WHEN 'Royal Gold Sherwani' THEN 'Gold,Ivory,Teal'
  WHEN 'Maroon Velvet Sherwani' THEN 'Maroon,Gold,Ivory'
  WHEN 'Ivory Achkan' THEN 'Ivory,Champagne,Black'
  WHEN 'Gold Threaded Sherwani' THEN 'Gold,Maroon,Ivory'
  WHEN 'Classic Charcoal Two-Piece' THEN 'Charcoal,Black,Navy'
  WHEN 'Navy Pinstripe Suit' THEN 'Navy,Charcoal,Burgundy'
  WHEN 'Black Tuxedo Suit' THEN 'Black,Midnight Blue,Ivory'
  WHEN 'Linen Summer Suit' THEN 'Beige,Navy,Light Grey'
  WHEN 'Midnight Blue Suit' THEN 'Midnight Blue,Charcoal,Ivory'
  WHEN 'Chambray Egyptian Cotton Shirt' THEN 'White,Blue,Sky Blue'
  WHEN 'Premium Oxford Shirt' THEN 'White,Light Blue,Pale Pink'
  WHEN 'Linen White Shirt' THEN 'White,Beige,Burgundy'
  WHEN 'Silk Formal Shirt' THEN 'Ivory,Black,Crimson'
  WHEN 'Striped Cotton Shirt' THEN 'Blue/White,Grey/White,Charcoal/Orange/White'
  WHEN 'Beige Handloom Kurta Pyjama' THEN 'Beige,Ivory,Brown'
  WHEN 'Festive Cotton Kurta' THEN 'White,Blue,Cream'
  WHEN 'Silk Kurta Pyjama' THEN 'Cream,Gold,Crimson'
  WHEN 'Linen Kurta Set' THEN 'Beige,White,Navy'
  WHEN 'Embroidered Kurta' THEN 'Ivory,Maroon,Teal'
  WHEN 'Emerald Velvet Nehru Jacket' THEN 'Emerald,Black,Burgundy'
  WHEN 'Linen Blazer' THEN 'Beige,Navy,Charcoal'
  WHEN 'Velvet Bandhgala Jacket' THEN 'Maroon,Black,Ivory'
  WHEN 'Tweed Jacket' THEN 'Grey,Brown,Ochre Check'
  WHEN 'Silk Nehru Jacket' THEN 'Ivory,Gold,Black'
  WHEN 'Heritage Silk Pocket Square' THEN 'Champagne,Heritage Green,Burgundy'
  WHEN 'Hand-rolled Silk Necktie' THEN 'Heritage Green,Charcoal,Purple'
  WHEN 'Sterling Silver Cufflinks' THEN 'Heritage Green,Gold,Silver'
  WHEN 'Gold-Piped Embroidered Stole' THEN 'Heritage Green,Ivory,Multicolor'
  WHEN 'Gold Brooch' THEN 'Gold,Maroon,Silver'
END
WHERE name IN (
  'Royal Heritage Bandhgala',
  'Emerald Jodhpuri Suit',
  'Ivory Zari Bandhgala',
  'Maroon Velvet Bandhgala',
  'Champagne Silk Bandhgala',
  'Ivory Zari Silk Sherwani',
  'Royal Gold Sherwani',
  'Maroon Velvet Sherwani',
  'Ivory Achkan',
  'Gold Threaded Sherwani',
  'Classic Charcoal Two-Piece',
  'Navy Pinstripe Suit',
  'Black Tuxedo Suit',
  'Linen Summer Suit',
  'Midnight Blue Suit',
  'Chambray Egyptian Cotton Shirt',
  'Premium Oxford Shirt',
  'Linen White Shirt',
  'Silk Formal Shirt',
  'Striped Cotton Shirt',
  'Beige Handloom Kurta Pyjama',
  'Festive Cotton Kurta',
  'Silk Kurta Pyjama',
  'Linen Kurta Set',
  'Embroidered Kurta',
  'Emerald Velvet Nehru Jacket',
  'Linen Blazer',
  'Velvet Bandhgala Jacket',
  'Tweed Jacket',
  'Silk Nehru Jacket',
  'Heritage Silk Pocket Square',
  'Hand-rolled Silk Necktie',
  'Sterling Silver Cufflinks',
  'Gold-Piped Embroidered Stole',
  'Gold Brooch'
);

UPDATE products AS product
JOIN (
  SELECT 'Royal Heritage Bandhgala' AS product_name, 'A heritage-inspired Jodhpuri bandhgala in a refined wool blend, finished with antique brass buttons. Its tailored profile and considered details bring quiet distinction to formal gatherings and celebrations.' AS description
  UNION ALL SELECT 'Emerald Jodhpuri Suit', 'This regal wool-blend Jodhpuri suit is defined by structured shoulders and precise gold piping. Its confident silhouette is designed for celebrations and formal evenings.'
  UNION ALL SELECT 'Ivory Zari Bandhgala', 'Subtle zari work lends this silk-blend bandhgala a measured touch of festive shimmer. Its clean, graceful profile is an elegant choice for celebrations and special gatherings.'
  UNION ALL SELECT 'Maroon Velvet Bandhgala', 'Rich velvet and antique buttons give this bandhgala a deep, polished presence. Made to order for evening events and celebrations.'
  UNION ALL SELECT 'Champagne Silk Bandhgala', 'Fine silk and delicate handwork give this bandhgala a softly luminous, refined finish. A graceful choice for celebrations and evening occasions.'
  UNION ALL SELECT 'Ivory Zari Silk Sherwani', 'Crafted in raw silk with subtle gold threadwork, this bespoke sherwani balances ceremonial detail with a composed silhouette. Made to order for wedding celebrations.'
  UNION ALL SELECT 'Royal Gold Sherwani', 'Rich gold zari embroidery gives this silk sherwani a striking, ceremonial finish. Made to order for weddings and festive occasions.'
  UNION ALL SELECT 'Maroon Velvet Sherwani', 'Velvet gives this sherwani depth and a distinguished presence for wedding celebrations. Made to order with a groom-ready silhouette.'
  UNION ALL SELECT 'Ivory Achkan', 'An ivory silk achkan with fine buttons and a classic, clean-lined profile. Its understated finish suits formal gatherings and festive occasions.'
  UNION ALL SELECT 'Gold Threaded Sherwani', 'Intricate gold threadwork gives this silk-blend sherwani its distinctive ceremonial character. Made to order for wedding festivities and special celebrations.'
  UNION ALL SELECT 'Classic Charcoal Two-Piece', 'Precision-cut in Italian wool, this two-piece offers a clean, confident profile for work and formal occasions. A versatile foundation for a well-considered wardrobe.'
  UNION ALL SELECT 'Navy Pinstripe Suit', 'A navy pinstripe wool suit with a timeless two-piece silhouette, made for a polished presence at work and formal events. Its classic pattern brings quiet authority to tailored dressing.'
  UNION ALL SELECT 'Black Tuxedo Suit', 'A classic wool tuxedo with sleek satin lapels for a composed evening look. Made to order for formal celebrations and black-tie-inspired occasions.'
  UNION ALL SELECT 'Linen Summer Suit', 'Breathable linen gives this summer suit an easy, lightweight feel, while its two-piece tailoring keeps the look refined. A natural choice for warm-weather events.'
  UNION ALL SELECT 'Midnight Blue Suit', 'Cut in a wool blend, this two-piece pairs a sharp silhouette with a deep, rich finish. Made to order for business, formal and evening wear.'
  UNION ALL SELECT 'Chambray Egyptian Cotton Shirt', 'A crisp formal shirt in Egyptian cotton, finished with mother-of-pearl buttons for a subtle touch of polish. An elevated essential for office and occasion dressing.'
  UNION ALL SELECT 'Premium Oxford Shirt', 'Classic Oxford cotton and a button-down collar define this dependable, polished shirt. Easy to style for work or smart-casual occasions.'
  UNION ALL SELECT 'Linen White Shirt', 'Breathable linen lends this shirt a light, relaxed feel for warm-weather dressing. Its clean profile moves easily from casual gatherings to smart-casual occasions.'
  UNION ALL SELECT 'Silk Formal Shirt', 'Softly lustrous silk brings this formal shirt a smooth, elevated finish. Made to order for occasions that call for understated polish.'
  UNION ALL SELECT 'Striped Cotton Shirt', 'Crisp cotton and a distinctive stripe bring a smart, confident character to this office-ready shirt. A considered pattern for weekday and smart-casual wardrobes.'
  UNION ALL SELECT 'Beige Handloom Kurta Pyjama', 'A handspun cotton-silk kurta-pyjama set with fine pintuck detailing and a tactile, understated finish. Made for festive gatherings and relaxed celebrations.'
  UNION ALL SELECT 'Festive Cotton Kurta', 'This cotton kurta pairs an easy festive feel with a classic mandarin collar. A versatile choice for daytime gatherings and celebrations.'
  UNION ALL SELECT 'Silk Kurta Pyjama', 'A silk kurta-pyjama set with a graceful sheen, designed for celebrations and traditional occasions. Made to order for a refined festive look.'
  UNION ALL SELECT 'Linen Kurta Set', 'A breathable linen kurta with churidar, designed for comfortable wear and a clean, contemporary look. A versatile choice for everyday and festive styling.'
  UNION ALL SELECT 'Embroidered Kurta', 'Fine threadwork gives this cotton-silk kurta a considered, artisanal touch. Made to order for celebrations and festive dressing.'
  UNION ALL SELECT 'Emerald Velvet Nehru Jacket', 'Rich velvet and gold piping define this mandarin-collar Nehru jacket. Layer it over occasionwear for a distinctive, heritage-inspired finish.'
  UNION ALL SELECT 'Linen Blazer', 'An unstructured linen blazer with a soft shoulder offers a lighter, more relaxed take on tailoring. Made for smart-casual and warm-weather dressing.'
  UNION ALL SELECT 'Velvet Bandhgala Jacket', 'Velvet gives this bandhgala jacket a rich texture and an elegant evening presence. Made to order for celebrations and special occasions.'
  UNION ALL SELECT 'Tweed Jacket', 'Classic tweed brings tactile character to this heritage-inspired jacket. Its versatile profile layers easily for cooler days and smart-casual occasions.'
  UNION ALL SELECT 'Silk Nehru Jacket', 'Silk and fine embroidery give this Nehru jacket a polished traditional finish. Made to order as a refined layer for festive and formal looks.'
  UNION ALL SELECT 'Heritage Silk Pocket Square', 'A hand-rolled mulberry-silk pocket square, finished with careful detailing for a refined finishing touch. Designed to complement formal and celebratory looks.'
  UNION ALL SELECT 'Hand-rolled Silk Necktie', 'A grenadine-silk necktie with a textured gold weave adds depth and quiet character to a tailored look. A polished finishing detail for business and occasionwear.'
  UNION ALL SELECT 'Sterling Silver Cufflinks', 'Polished sterling-silver cufflinks are accented with enamel and gold rims for a crisp, heritage-inspired finish. A thoughtful detail for formal dressing.'
  UNION ALL SELECT 'Gold-Piped Embroidered Stole', 'A lightweight silk stole finished with gold piping and embroidery, designed to complement festive and wedding ensembles. Its elegant drape completes traditional occasionwear.'
  UNION ALL SELECT 'Gold Brooch', 'A heritage-inspired gold-plated brooch with enamel detailing, designed to bring a polished accent to a bandhgala, sherwani or formal jacket. A distinctive finishing touch for occasionwear.'
) AS copy ON copy.product_name = product.name
SET product.description = copy.description;

UPDATE products AS product
JOIN categories AS category ON category.id = product.category_id
SET product.specifications = JSON_OBJECT(
  'materialDetails', CONCAT(
    'Recorded base material: ', COALESCE(NULLIF(product.fabric, ''), 'not recorded'),
    '. Fibre percentages, fabric weight, weave and finish are not in the catalogue; confirm these with the atelier.'
  ),
  'colourwayDetails', JSON_OBJECT(
    SUBSTRING_INDEX(product.colors, ',', 1),
    CASE
      WHEN SUBSTRING_INDEX(product.colors, ',', 1) LIKE '%/%'
        OR SUBSTRING_INDEX(product.colors, ',', 1) LIKE '%Check%'
      THEN CONCAT(
        'Pattern option ', SUBSTRING_INDEX(product.colors, ',', 1),
        '; confirm pattern scale and exact colour balance against a physical swatch.'
      )
      ELSE CONCAT(
        SUBSTRING_INDEX(product.colors, ',', 1),
        ' shade option; confirm dye tone, fabric texture and trim contrast against a physical swatch.'
      )
    END,
    SUBSTRING_INDEX(SUBSTRING_INDEX(product.colors, ',', 2), ',', -1),
    CASE
      WHEN SUBSTRING_INDEX(SUBSTRING_INDEX(product.colors, ',', 2), ',', -1) LIKE '%/%'
        OR SUBSTRING_INDEX(SUBSTRING_INDEX(product.colors, ',', 2), ',', -1) LIKE '%Check%'
      THEN CONCAT(
        'Pattern option ', SUBSTRING_INDEX(SUBSTRING_INDEX(product.colors, ',', 2), ',', -1),
        '; confirm pattern scale and exact colour balance against a physical swatch.'
      )
      ELSE CONCAT(
        SUBSTRING_INDEX(SUBSTRING_INDEX(product.colors, ',', 2), ',', -1),
        ' shade option; confirm dye tone, fabric texture and trim contrast against a physical swatch.'
      )
    END,
    SUBSTRING_INDEX(product.colors, ',', -1),
    CASE
      WHEN SUBSTRING_INDEX(product.colors, ',', -1) LIKE '%/%'
        OR SUBSTRING_INDEX(product.colors, ',', -1) LIKE '%Check%'
      THEN CONCAT(
        'Pattern option ', SUBSTRING_INDEX(product.colors, ',', -1),
        '; confirm pattern scale and exact colour balance against a physical swatch.'
      )
      ELSE CONCAT(
        SUBSTRING_INDEX(product.colors, ',', -1),
        ' shade option; confirm dye tone, fabric texture and trim contrast against a physical swatch.'
      )
    END
  ),
  'buttonsHardware', CASE
    WHEN product.name = 'Sterling Silver Cufflinks'
      THEN 'Catalogue description: sterling-silver cufflinks with enamel and gold rims. Confirm hallmark, alloy, dimensions and fastening mechanism with the atelier.'
    WHEN product.name = 'Gold Brooch'
      THEN 'Catalogue description: gold-plated brooch with enamel detailing. Confirm base metal, pin clasp and plating details with the atelier.'
    WHEN category.slug = 'accessories'
      THEN 'No garment buttons. Confirm accessory construction and any hardware or fastening details with the atelier.'
    WHEN product.name = 'Chambray Egyptian Cotton Shirt'
      THEN 'Catalogue description names mother-of-pearl buttons. Confirm button count, size and fastening details with the atelier.'
    WHEN category.slug = 'shirts'
      THEN 'Suggested tonal shirt buttons selected to complement each colourway. Button material, count and finish require atelier confirmation.'
    WHEN product.name = 'Black Tuxedo Suit'
      THEN 'Suggested black satin-covered or tonal buttons to complement the satin lapels. Confirm the final button material, count and finish with the atelier.'
    WHEN category.slug = 'bespoke-suits'
      THEN 'Suggested horn-effect or corozo buttons for a classic tailored finish. Confirm whether the final buttons are natural, corozo or resin, plus count and finish.'
    WHEN category.slug = 'ethnic-wear'
      THEN 'Suggested tonal or fabric-covered front buttons to complement the kurta fabric and embroidery. Confirm material, count and finish with the atelier.'
    ELSE 'Suggested antique-metal, tonal or fabric-covered buttons to suit the garment and selected colourway. Confirm button material, count and finish with the atelier.'
  END,
  'necklineClosure', CASE
    WHEN product.name = 'Sterling Silver Cufflinks'
      THEN 'Accessory fastening: cufflink closure; confirm the exact mechanism and dimensions with the atelier.'
    WHEN product.name = 'Gold Brooch'
      THEN 'Accessory fastening: pin-back brooch; confirm clasp construction and dimensions with the atelier.'
    WHEN product.name = 'Heritage Silk Pocket Square'
      THEN 'No closure. Fold and place in a jacket pocket; confirm finished dimensions with the atelier.'
    WHEN product.name = 'Hand-rolled Silk Necktie'
      THEN 'No closure; designed to be tied. Confirm finished length and blade width with the atelier.'
    WHEN product.name = 'Gold-Piped Embroidered Stole'
      THEN 'No closure; designed to drape over the shoulder. Confirm finished length and width with the atelier.'
    WHEN category.slug = 'shirts' AND product.name = 'Premium Oxford Shirt'
      THEN 'Suggested button-down collar and front button placket, consistent with the catalogue description. Confirm collar shape and button placement.'
    WHEN category.slug = 'shirts'
      THEN 'Suggested formal spread collar with a front button placket. Confirm collar shape, cuff style and button placement with the atelier.'
    WHEN category.slug = 'bespoke-suits' AND product.name = 'Black Tuxedo Suit'
      THEN 'Catalogue description specifies satin lapels. Suggested single-breasted front closure; confirm lapel shape, button stance and fastening.'
    WHEN category.slug = 'bespoke-suits'
      THEN 'Suggested tailored lapel collar and single-breasted front closure. Confirm lapel width, button stance and fastening with the atelier.'
    WHEN category.slug = 'ethnic-wear'
      THEN 'Suggested mandarin collar with a front placket. Confirm collar height, placket length and fastening with the atelier.'
    WHEN category.slug = 'jackets' AND product.name IN ('Linen Blazer', 'Tweed Jacket')
      THEN 'Suggested notched lapel with a front closure appropriate to the jacket. Confirm lapel shape and button stance with the atelier.'
    WHEN category.slug = 'jackets'
      THEN 'Suggested stand collar with a front button closure, in keeping with the Nehru or bandhgala style. Confirm collar height and fastening.'
    WHEN category.slug = 'ethnic-suits'
      THEN 'Suggested structured stand collar and front button closure, in keeping with the Jodhpuri or bandhgala style. Confirm collar height and button stance.'
    ELSE 'Suggested stand collar and front closure for ceremonial wear. Confirm exact collar and fastening with the atelier.'
  END,
  'liningConstruction', CASE
    WHEN category.slug = 'accessories'
      THEN 'Garment lining is not applicable. Confirm edge finishing, backing and accessory construction with the atelier.'
    WHEN category.slug = 'shirts'
      THEN 'Suggested unlined construction with a finished collar, cuffs and placket. Confirm interlining and seam finishing for the selected fabric.'
    WHEN category.slug = 'ethnic-wear'
      THEN 'Suggested lightweight or unlined construction for comfort. Confirm inner finishing, seam allowances and any lining needed for the chosen colourway.'
    WHEN product.fabric = 'Linen'
      THEN 'Suggested breathable partial or unlined construction for warm-weather wear. Confirm lining coverage, lining fibre and seam finishing.'
    ELSE 'Suggested tailored lining for structure and comfort. Confirm lining coverage, lining fibre, seam finishing and internal construction with the atelier.'
  END,
  'fitDimensions', CASE
    WHEN category.slug = 'accessories'
      THEN CONCAT(
        'Listed size: ', COALESCE(NULLIF(product.sizes, ''), 'not recorded'),
        '. Finished dimensions and weight are not in the catalogue; request measurements before purchase.'
      )
    WHEN category.slug = 'bespoke-suits'
      THEN CONCAT(
        'Listed sizes: ', COALESCE(NULLIF(product.sizes, ''), 'not recorded'),
        '. Suggested tailored fit; confirm chest, waist, shoulder, sleeve and garment length measurements during fitting.'
      )
    WHEN category.slug = 'shirts'
      THEN CONCAT(
        'Listed sizes: ', COALESCE(NULLIF(product.sizes, ''), 'not recorded'),
        '. Suggested comfortable tailored fit; confirm collar, chest, sleeve and shirt length measurements.'
      )
    WHEN category.slug = 'ethnic-wear'
      THEN CONCAT(
        'Listed sizes: ', COALESCE(NULLIF(product.sizes, ''), 'not recorded'),
        '. Suggested straight, easy fit; confirm chest, shoulder, sleeve and kurta length measurements.'
      )
    ELSE CONCAT(
      'Listed sizes: ', COALESCE(NULLIF(product.sizes, ''), 'not recorded'),
      '. Suggested made-to-measure fit; confirm chest, shoulder, sleeve, waist and garment length during fitting.'
    )
  END,
  'craftsmanship', CASE
    WHEN product.name LIKE '%Zari%' OR product.name LIKE '%Threaded Sherwani%'
      THEN 'Draft finish: ceremonial zari or metallic-thread detailing, based on the catalogue style. Confirm embroidery technique, coverage and thread composition before publishing.'
    WHEN product.name LIKE '%Embroidered%' OR product.name = 'Silk Nehru Jacket'
      THEN 'Draft finish: decorative embroidery with considered edge finishing. Confirm stitch technique, placement and thread composition with the atelier.'
    WHEN product.name LIKE '%Handloom%' OR product.name LIKE '%Hand-rolled%'
      THEN 'Catalogue style highlights handloom or hand-rolled finishing. Confirm the specific process, artisan details and dimensions with the atelier.'
    WHEN product.name LIKE '%Pinstripe%' OR product.name LIKE '%Striped%' OR product.name = 'Tweed Jacket'
      THEN 'Draft finish: pattern alignment at seams and a clean, pressed finish. Confirm pattern matching and fabric details with the atelier.'
    WHEN category.slug = 'accessories'
      THEN 'Draft finish: refined edge or hardware finishing suited to the accessory. Confirm dimensions and workmanship details with the atelier.'
    ELSE 'Draft finish: clean seam finishing, balanced pressing and details matched to the selected colourway. Confirm final construction with the atelier.'
  END,
  'careInstructions', CASE
    WHEN category.slug = 'accessories'
      THEN 'Suggested care: follow the final material care label. Store dry and separately; avoid abrasive cleaners on silk, enamel or plated surfaces. Confirm care for the exact accessory materials.'
    WHEN product.fabric IN ('Silk', 'Silk blend', 'Raw silk', 'Velvet', 'Cotton-silk')
      THEN 'Suggested care: specialist dry cleaning is the cautious option for silk, velvet or embellished finishes. Follow the final care label and confirm cleaning instructions for the chosen fabric.'
    WHEN product.name LIKE '%Zari%' OR product.name LIKE '%Embroidered%' OR product.name LIKE '%Threaded Sherwani%'
      THEN 'Suggested care: specialist cleaning for embellished garments; avoid direct ironing over embroidery. Follow the final care label and confirm with the atelier.'
    ELSE 'Suggested care: follow the final garment care label. Confirm washing, pressing and storage instructions for the chosen fabric and finish.'
  END,
  'isSuggested', TRUE
)
WHERE product.specifications IS NULL
  AND product.name IN (
    'Royal Heritage Bandhgala',
    'Emerald Jodhpuri Suit',
    'Ivory Zari Bandhgala',
    'Maroon Velvet Bandhgala',
    'Champagne Silk Bandhgala',
    'Ivory Zari Silk Sherwani',
    'Royal Gold Sherwani',
    'Maroon Velvet Sherwani',
    'Ivory Achkan',
    'Gold Threaded Sherwani',
    'Classic Charcoal Two-Piece',
    'Navy Pinstripe Suit',
    'Black Tuxedo Suit',
    'Linen Summer Suit',
    'Midnight Blue Suit',
    'Chambray Egyptian Cotton Shirt',
    'Premium Oxford Shirt',
    'Linen White Shirt',
    'Silk Formal Shirt',
    'Striped Cotton Shirt',
    'Beige Handloom Kurta Pyjama',
    'Festive Cotton Kurta',
    'Silk Kurta Pyjama',
    'Linen Kurta Set',
    'Embroidered Kurta',
    'Emerald Velvet Nehru Jacket',
    'Linen Blazer',
    'Velvet Bandhgala Jacket',
    'Tweed Jacket',
    'Silk Nehru Jacket',
    'Heritage Silk Pocket Square',
    'Hand-rolled Silk Necktie',
    'Sterling Silver Cufflinks',
    'Gold-Piped Embroidered Stole',
    'Gold Brooch'
  );

DELETE image
FROM product_images AS image
JOIN products AS product ON product.id = image.product_id
WHERE product.name IN (
  'Royal Heritage Bandhgala',
  'Emerald Jodhpuri Suit',
  'Ivory Zari Bandhgala',
  'Maroon Velvet Bandhgala',
  'Champagne Silk Bandhgala',
  'Ivory Zari Silk Sherwani',
  'Royal Gold Sherwani',
  'Maroon Velvet Sherwani',
  'Ivory Achkan',
  'Gold Threaded Sherwani',
  'Classic Charcoal Two-Piece',
  'Navy Pinstripe Suit',
  'Black Tuxedo Suit',
  'Linen Summer Suit',
  'Midnight Blue Suit',
  'Chambray Egyptian Cotton Shirt',
  'Premium Oxford Shirt',
  'Linen White Shirt',
  'Silk Formal Shirt',
  'Striped Cotton Shirt',
  'Beige Handloom Kurta Pyjama',
  'Festive Cotton Kurta',
  'Silk Kurta Pyjama',
  'Linen Kurta Set',
  'Embroidered Kurta',
  'Emerald Velvet Nehru Jacket',
  'Linen Blazer',
  'Velvet Bandhgala Jacket',
  'Tweed Jacket',
  'Silk Nehru Jacket',
  'Heritage Silk Pocket Square',
  'Hand-rolled Silk Necktie',
  'Sterling Silver Cufflinks',
  'Gold-Piped Embroidered Stole',
  'Gold Brooch'
);

INSERT INTO product_images (product_id, image_path, is_primary, variant_color)
SELECT product.id, photo.image_path, photo.is_primary, photo.variant_color
FROM products AS product
JOIN (
  SELECT 'Royal Heritage Bandhgala' AS product_name, 'Heritage Green' AS variant_color, '/images/products/pexels-11772527.jpg' AS image_path, 1 AS is_primary
  UNION ALL SELECT 'Royal Heritage Bandhgala', 'Charcoal', '/images/products/pexels-12963970.jpg', 0
  UNION ALL SELECT 'Emerald Jodhpuri Suit', 'Emerald', '/images/products/pexels-13178643.jpg', 1
  UNION ALL SELECT 'Emerald Jodhpuri Suit', 'Black', '/images/products/pexels-40397081.jpg', 0
  UNION ALL SELECT 'Ivory Zari Bandhgala', 'Ivory', '/images/products/pexels-22064749.jpg', 1
  UNION ALL SELECT 'Ivory Zari Bandhgala', 'Gold', '/images/products/pexels-18694786.jpg', 0
  UNION ALL SELECT 'Maroon Velvet Bandhgala', 'Maroon', '/images/products/pexels-12632366.jpg', 1
  UNION ALL SELECT 'Maroon Velvet Bandhgala', 'Black', '/images/products/pexels-5787655.jpg', 0
  UNION ALL SELECT 'Champagne Silk Bandhgala', 'Champagne', '/images/products/pexels-2060241.jpg', 1
  UNION ALL SELECT 'Champagne Silk Bandhgala', 'Ivory', '/images/products/pexels-22064754.jpg', 0
  UNION ALL SELECT 'Ivory Zari Silk Sherwani', 'Ivory', '/images/products/pexels-12730011.jpg', 1
  UNION ALL SELECT 'Ivory Zari Silk Sherwani', 'Gold', '/images/products/pexels-18694185.jpg', 0
  UNION ALL SELECT 'Royal Gold Sherwani', 'Gold', '/images/products/pexels-32309585.jpg', 1
  UNION ALL SELECT 'Royal Gold Sherwani', 'Ivory', '/images/products/pexels-20610660.jpg', 0
  UNION ALL SELECT 'Maroon Velvet Sherwani', 'Maroon', '/images/products/pexels-21926994.jpg', 1
  UNION ALL SELECT 'Maroon Velvet Sherwani', 'Gold', '/images/products/pexels-3998177.jpg', 0
  UNION ALL SELECT 'Ivory Achkan', 'Ivory', '/images/products/pexels-11749556.jpg', 1
  UNION ALL SELECT 'Ivory Achkan', 'Champagne', '/images/products/pexels-12779723.jpg', 0
  UNION ALL SELECT 'Gold Threaded Sherwani', 'Gold', '/images/products/pexels-35043826.jpg', 1
  UNION ALL SELECT 'Gold Threaded Sherwani', 'Maroon', '/images/products/pexels-33923903.jpg', 0
  UNION ALL SELECT 'Classic Charcoal Two-Piece', 'Charcoal', '/images/products/pexels-34793739.jpg', 1
  UNION ALL SELECT 'Classic Charcoal Two-Piece', 'Black', '/images/products/pexels-28557819.jpg', 0
  UNION ALL SELECT 'Navy Pinstripe Suit', 'Navy', '/images/products/pexels-31739115.jpg', 1
  UNION ALL SELECT 'Navy Pinstripe Suit', 'Charcoal', '/images/products/pexels-5439175.jpg', 0
  UNION ALL SELECT 'Black Tuxedo Suit', 'Black', '/images/products/pexels-17542178.jpg', 1
  UNION ALL SELECT 'Linen Summer Suit', 'Beige', '/images/products/pexels-29255103.jpg', 1
  UNION ALL SELECT 'Linen Summer Suit', 'Navy', '/images/products/pexels-34687890.jpg', 0
  UNION ALL SELECT 'Midnight Blue Suit', 'Midnight Blue', '/images/products/pexels-5728023.jpg', 1
  UNION ALL SELECT 'Chambray Egyptian Cotton Shirt', 'White', '/images/products/pexels-13339846.jpg', 1
  UNION ALL SELECT 'Chambray Egyptian Cotton Shirt', 'Blue', '/images/products/pexels-9558723.jpg', 0
  UNION ALL SELECT 'Premium Oxford Shirt', 'White', '/images/products/pexels-14072176.jpg', 1
  UNION ALL SELECT 'Premium Oxford Shirt', 'Light Blue', '/images/products/pexels-4443831.jpg', 0
  UNION ALL SELECT 'Linen White Shirt', 'White', '/images/products/pexels-11527807.jpg', 1
  UNION ALL SELECT 'Linen White Shirt', 'Beige', '/images/products/pexels-17251247.jpg', 0
  UNION ALL SELECT 'Silk Formal Shirt', 'Ivory', '/images/products/pexels-34946649.jpg', 1
  UNION ALL SELECT 'Silk Formal Shirt', 'Black', '/images/products/pexels-37218519.jpg', 0
  UNION ALL SELECT 'Striped Cotton Shirt', 'Blue/White', '/images/products/pexels-7129351.jpg', 1
  UNION ALL SELECT 'Striped Cotton Shirt', 'Grey/White', '/images/products/pexels-14325513.jpg', 0
  UNION ALL SELECT 'Beige Handloom Kurta Pyjama', 'Beige', '/images/products/pexels-28758558.jpg', 1
  UNION ALL SELECT 'Beige Handloom Kurta Pyjama', 'Ivory', '/images/products/pexels-35542188.jpg', 0
  UNION ALL SELECT 'Festive Cotton Kurta', 'White', '/images/products/pexels-16777497.jpg', 1
  UNION ALL SELECT 'Festive Cotton Kurta', 'Blue', '/images/products/pexels-31340436.png', 0
  UNION ALL SELECT 'Silk Kurta Pyjama', 'Cream', '/images/products/pexels-12779717.jpg', 1
  UNION ALL SELECT 'Silk Kurta Pyjama', 'Gold', '/images/products/pexels-13802843.jpg', 0
  UNION ALL SELECT 'Linen Kurta Set', 'Beige', '/images/products/pexels-26858864.jpg', 1
  UNION ALL SELECT 'Linen Kurta Set', 'White', '/images/products/pexels-17585737.jpg', 0
  UNION ALL SELECT 'Embroidered Kurta', 'Ivory', '/images/products/pexels-23696193.jpg', 1
  UNION ALL SELECT 'Embroidered Kurta', 'Maroon', '/images/products/pexels-31371016.jpg', 0
  UNION ALL SELECT 'Emerald Velvet Nehru Jacket', 'Emerald', '/images/products/pexels-13178647.jpg', 1
  UNION ALL SELECT 'Emerald Velvet Nehru Jacket', 'Black', '/images/products/pexels-35313435.jpg', 0
  UNION ALL SELECT 'Linen Blazer', 'Beige', '/images/products/pexels-32798907.jpg', 1
  UNION ALL SELECT 'Linen Blazer', 'Navy', '/images/products/pexels-30324798.jpg', 0
  UNION ALL SELECT 'Velvet Bandhgala Jacket', 'Maroon', '/images/products/pexels-6468518.jpg', 1
  UNION ALL SELECT 'Velvet Bandhgala Jacket', 'Black', '/images/products/pexels-1474581.jpg', 0
  UNION ALL SELECT 'Tweed Jacket', 'Grey', '/images/products/pexels-4651548.jpg', 1
  UNION ALL SELECT 'Tweed Jacket', 'Brown', '/images/products/pexels-12937967.jpg', 0
  UNION ALL SELECT 'Silk Nehru Jacket', 'Ivory', '/images/products/pexels-22064766.jpg', 1
  UNION ALL SELECT 'Silk Nehru Jacket', 'Gold', '/images/products/pexels-27798776.jpg', 0
  UNION ALL SELECT 'Heritage Silk Pocket Square', 'Champagne', '/images/products/pexels-29998298.jpg', 1
  UNION ALL SELECT 'Heritage Silk Pocket Square', 'Heritage Green', '/images/products/pexels-5778402.jpg', 0
  UNION ALL SELECT 'Hand-rolled Silk Necktie', 'Heritage Green', '/images/products/pexels-19198157.jpg', 1
  UNION ALL SELECT 'Hand-rolled Silk Necktie', 'Charcoal', '/images/products/pexels-32392072.jpg', 0
  UNION ALL SELECT 'Sterling Silver Cufflinks', 'Heritage Green', '/images/products/pexels-17076311.jpg', 1
  UNION ALL SELECT 'Sterling Silver Cufflinks', 'Gold', '/images/products/pexels-28450645.jpg', 0
  UNION ALL SELECT 'Gold-Piped Embroidered Stole', 'Heritage Green', '/images/products/pexels-10597443.jpg', 1
  UNION ALL SELECT 'Gold-Piped Embroidered Stole', 'Ivory', '/images/products/pexels-14564831.jpg', 0
  UNION ALL SELECT 'Gold Brooch', 'Gold', '/images/products/pexels-16262628.jpg', 1
  UNION ALL SELECT 'Gold Brooch', 'Maroon', '/images/products/pexels-6259951.jpg', 0
  UNION ALL SELECT 'Royal Heritage Bandhgala', 'Ivory', '/images/products/pexels-15232747.jpg', 0
  UNION ALL SELECT 'Emerald Jodhpuri Suit', 'Gold', '/images/products/pexels-12668929.jpg', 0
  UNION ALL SELECT 'Ivory Zari Bandhgala', 'Maroon', '/images/products/pexels-26984682.jpg', 0
  UNION ALL SELECT 'Maroon Velvet Bandhgala', 'Ivory', '/images/products/pexels-33049965.jpg', 0
  UNION ALL SELECT 'Champagne Silk Bandhgala', 'Black', '/images/products/pexels-14664890.jpg', 0
  UNION ALL SELECT 'Ivory Zari Silk Sherwani', 'Maroon', '/images/products/pexels-20021569.jpg', 0
  UNION ALL SELECT 'Royal Gold Sherwani', 'Teal', '/images/products/pexels-6687208.jpg', 0
  UNION ALL SELECT 'Maroon Velvet Sherwani', 'Ivory', '/images/products/pexels-3998093.jpg', 0
  UNION ALL SELECT 'Ivory Achkan', 'Black', '/images/products/pexels-6687174.jpg', 0
  UNION ALL SELECT 'Gold Threaded Sherwani', 'Ivory', '/images/products/pexels-35043829.jpg', 0
  UNION ALL SELECT 'Classic Charcoal Two-Piece', 'Navy', '/images/products/pexels-30324802.jpg', 0
  UNION ALL SELECT 'Navy Pinstripe Suit', 'Burgundy', '/images/products/pexels-4560400.jpg', 0
  UNION ALL SELECT 'Black Tuxedo Suit', 'Midnight Blue', '/images/products/pexels-30324803.jpg', 0
  UNION ALL SELECT 'Black Tuxedo Suit', 'Ivory', '/images/products/pexels-38766350.jpg', 0
  UNION ALL SELECT 'Linen Summer Suit', 'Light Grey', '/images/products/pexels-20187887.jpg', 0
  UNION ALL SELECT 'Midnight Blue Suit', 'Charcoal', '/images/products/pexels-13377363.jpg', 0
  UNION ALL SELECT 'Midnight Blue Suit', 'Ivory', '/images/products/pexels-5544669.jpg', 0
  UNION ALL SELECT 'Chambray Egyptian Cotton Shirt', 'Sky Blue', '/images/products/pexels-8468501.jpg', 0
  UNION ALL SELECT 'Premium Oxford Shirt', 'Pale Pink', '/images/products/pexels-35415004.jpg', 0
  UNION ALL SELECT 'Linen White Shirt', 'Burgundy', '/images/products/pexels-16970481.jpg', 0
  UNION ALL SELECT 'Silk Formal Shirt', 'Crimson', '/images/products/pexels-11515400.jpg', 0
  UNION ALL SELECT 'Striped Cotton Shirt', 'Charcoal/Orange/White', '/images/products/pexels-46212.jpg', 0
  UNION ALL SELECT 'Beige Handloom Kurta Pyjama', 'Brown', '/images/products/pexels-9816886.jpg', 0
  UNION ALL SELECT 'Festive Cotton Kurta', 'Cream', '/images/products/pexels-39600327.jpg', 0
  UNION ALL SELECT 'Silk Kurta Pyjama', 'Crimson', '/images/products/pexels-10322690.jpg', 0
  UNION ALL SELECT 'Linen Kurta Set', 'Navy', '/images/products/pexels-8692315.jpg', 0
  UNION ALL SELECT 'Embroidered Kurta', 'Teal', '/images/products/pexels-30444853.jpg', 0
  UNION ALL SELECT 'Emerald Velvet Nehru Jacket', 'Burgundy', '/images/products/pexels-29945903.jpg', 0
  UNION ALL SELECT 'Linen Blazer', 'Charcoal', '/images/products/pexels-8276231.jpg', 0
  UNION ALL SELECT 'Velvet Bandhgala Jacket', 'Ivory', '/images/products/pexels-33049966.jpg', 0
  UNION ALL SELECT 'Tweed Jacket', 'Ochre Check', '/images/products/pexels-4082653.jpg', 0
  UNION ALL SELECT 'Silk Nehru Jacket', 'Black', '/images/products/pexels-9474563.jpg', 0
  UNION ALL SELECT 'Heritage Silk Pocket Square', 'Burgundy', '/images/products/pexels-27060266.jpg', 0
  UNION ALL SELECT 'Hand-rolled Silk Necktie', 'Purple', '/images/products/pexels-32862212.jpg', 0
  UNION ALL SELECT 'Sterling Silver Cufflinks', 'Silver', '/images/products/pexels-30027426.jpg', 0
  UNION ALL SELECT 'Gold-Piped Embroidered Stole', 'Multicolor', '/images/products/pexels-11346902.jpg', 0
  UNION ALL SELECT 'Gold Brooch', 'Silver', '/images/products/pexels-6701789.jpg', 0
) AS photo ON photo.product_name = product.name;

SELECT product.name, product.colors, COUNT(image.id) AS mapped_colour_photos
FROM products AS product
LEFT JOIN product_images AS image ON image.product_id = product.id
WHERE product.name IN (
  'Royal Heritage Bandhgala',
  'Emerald Jodhpuri Suit',
  'Ivory Zari Bandhgala',
  'Maroon Velvet Bandhgala',
  'Champagne Silk Bandhgala',
  'Ivory Zari Silk Sherwani',
  'Royal Gold Sherwani',
  'Maroon Velvet Sherwani',
  'Ivory Achkan',
  'Gold Threaded Sherwani',
  'Classic Charcoal Two-Piece',
  'Navy Pinstripe Suit',
  'Black Tuxedo Suit',
  'Linen Summer Suit',
  'Midnight Blue Suit',
  'Chambray Egyptian Cotton Shirt',
  'Premium Oxford Shirt',
  'Linen White Shirt',
  'Silk Formal Shirt',
  'Striped Cotton Shirt',
  'Beige Handloom Kurta Pyjama',
  'Festive Cotton Kurta',
  'Silk Kurta Pyjama',
  'Linen Kurta Set',
  'Embroidered Kurta',
  'Emerald Velvet Nehru Jacket',
  'Linen Blazer',
  'Velvet Bandhgala Jacket',
  'Tweed Jacket',
  'Silk Nehru Jacket',
  'Heritage Silk Pocket Square',
  'Hand-rolled Silk Necktie',
  'Sterling Silver Cufflinks',
  'Gold-Piped Embroidered Stole',
  'Gold Brooch'
)
GROUP BY product.id, product.name, product.colors
ORDER BY product.name;
