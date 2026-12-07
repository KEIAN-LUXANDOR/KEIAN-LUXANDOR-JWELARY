
-- =========================================
-- INSERT JEWELLERY CATEGORIES
-- =========================================

INSERT INTO categories (name, slug)
VALUES
    ('Rings', 'rings'),
    ('Earrings', 'earrings'),
    ('Necklaces', 'necklaces'),
    ('Bracelets', 'bracelets'),
    ('Pendants', 'pendants')
ON CONFLICT DO NOTHING;


-- =========================================
-- INSERT METAL TYPES
-- =========================================

INSERT INTO metal_types (name)
VALUES
    ('Yellow Gold'),
    ('Rose Gold'),
    ('White Gold'),
    ('Silver')
ON CONFLICT DO NOTHING;


-- =========================================
-- INSERT GOLD PURITY OPTIONS
-- =========================================

INSERT INTO purities (metal_type_id, name)

SELECT id, '14K'
FROM metal_types
WHERE name IN ('Yellow Gold', 'Rose Gold', 'White Gold')

ON CONFLICT DO NOTHING;


INSERT INTO purities (metal_type_id, name)

SELECT id, '18K'
FROM metal_types
WHERE name IN ('Yellow Gold', 'Rose Gold', 'White Gold')

ON CONFLICT DO NOTHING;


-- =========================================
-- INSERT SILVER PURITY
-- =========================================

INSERT INTO purities (metal_type_id, name)

SELECT id, '925'
FROM metal_types
WHERE name = 'Silver'

ON CONFLICT DO NOTHING;
