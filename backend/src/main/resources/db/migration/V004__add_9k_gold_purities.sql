-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V004
-- Add 9K gold purities
-- ============================================================

-- 1. Add 9K Yellow Gold
INSERT INTO purities (metal_type_id, name)
SELECT id, '9K'
FROM metal_types
WHERE name = 'Yellow Gold'
ON CONFLICT (metal_type_id, name) DO NOTHING;


-- 2. Add 9K Rose Gold
INSERT INTO purities (metal_type_id, name)
SELECT id, '9K'
FROM metal_types
WHERE name = 'Rose Gold'
ON CONFLICT (metal_type_id, name) DO NOTHING;


-- 3. Add 9K White Gold
INSERT INTO purities (metal_type_id, name)
SELECT id, '9K'
FROM metal_types
WHERE name = 'White Gold'
ON CONFLICT (metal_type_id, name) DO NOTHING;


-- ============================================================
-- END OF V004
-- ============================================================