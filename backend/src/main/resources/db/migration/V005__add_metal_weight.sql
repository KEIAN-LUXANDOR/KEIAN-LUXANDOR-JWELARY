
-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V005
-- Add single metal weight field
-- ============================================================

-- 1. Add the new metal weight column.
-- Keep it nullable temporarily while the backend is updated.
ALTER TABLE product_variants
ADD COLUMN metal_weight NUMERIC(10, 3);

-- 2. Copy existing gross weight into the new field.
-- Existing product weights and selling prices remain unchanged.
UPDATE product_variants
SET metal_weight = gross_weight
WHERE gross_weight IS NOT NULL;

-- ============================================================
-- END OF V005
-- ============================================================
