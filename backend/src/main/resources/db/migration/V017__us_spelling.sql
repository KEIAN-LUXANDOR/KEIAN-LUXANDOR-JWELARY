-- US spelling in the saved product texts: totalling -> totaling, jewellery -> jewelry.
UPDATE products
SET description = replace(description, 'totalling', 'totaling'),
    short_description = replace(short_description, 'totalling', 'totaling')
WHERE description LIKE '%totalling%' OR short_description LIKE '%totalling%';

UPDATE products
SET description = replace(replace(description, 'jewellery', 'jewelry'), 'Jewellery', 'Jewelry'),
    short_description = replace(replace(short_description, 'jewellery', 'jewelry'), 'Jewellery', 'Jewelry')
WHERE description ILIKE '%jewellery%' OR short_description ILIKE '%jewellery%';

UPDATE product_seo
SET seo_title = replace(replace(seo_title, 'jewellery', 'jewelry'), 'Jewellery', 'Jewelry'),
    meta_description = replace(replace(meta_description, 'jewellery', 'jewelry'), 'Jewellery', 'Jewelry'),
    meta_keywords = replace(replace(meta_keywords, 'jewellery', 'jewelry'), 'Jewellery', 'Jewelry')
WHERE seo_title ILIKE '%jewellery%' OR meta_description ILIKE '%jewellery%' OR meta_keywords ILIKE '%jewellery%';
