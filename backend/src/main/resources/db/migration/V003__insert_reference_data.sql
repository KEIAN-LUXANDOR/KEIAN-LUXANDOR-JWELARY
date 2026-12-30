
-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V003
-- Insert initial reference data
-- ============================================================


-- ============================================================
-- 1. PRODUCT CATEGORIES
-- ============================================================

INSERT INTO categories (name, slug)
VALUES
    ('Rings', 'rings'),
    ('Earrings', 'earrings'),
    ('Necklaces', 'necklaces'),
    ('Bracelets', 'bracelets'),
    ('Pendants', 'pendants')
ON CONFLICT DO NOTHING;


-- ============================================================
-- 2. METAL TYPES
-- ============================================================

INSERT INTO metal_types (name)
VALUES
    ('Yellow Gold'),
    ('Rose Gold'),
    ('White Gold'),
    ('Silver')
ON CONFLICT DO NOTHING;


-- ============================================================
-- 3. GOLD PURITIES - 14K
-- ============================================================

INSERT INTO purities (metal_type_id, name)
SELECT id, '14K'
FROM metal_types
WHERE name IN (
    'Yellow Gold',
    'Rose Gold',
    'White Gold'
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- 4. GOLD PURITIES - 18K
-- ============================================================

INSERT INTO purities (metal_type_id, name)
SELECT id, '18K'
FROM metal_types
WHERE name IN (
    'Yellow Gold',
    'Rose Gold',
    'White Gold'
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- 5. SILVER PURITY - 925
-- ============================================================

INSERT INTO purities (metal_type_id, name)
SELECT id, '925'
FROM metal_types
WHERE name = 'Silver'
ON CONFLICT DO NOTHING;


-- ============================================================
-- END OF V003
-- ============================================================
