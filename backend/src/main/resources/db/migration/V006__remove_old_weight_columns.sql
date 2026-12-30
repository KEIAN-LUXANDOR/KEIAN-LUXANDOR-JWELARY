
-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V006
-- Remove obsolete gross and net weight columns
-- ============================================================

-- metal_weight is now used by the backend and API.
-- Existing product data has been migrated and verified.
-- Remove the two superseded columns.

ALTER TABLE product_variants
    DROP COLUMN gross_weight,
    DROP COLUMN net_weight;

-- ============================================================
-- END OF V006
-- ============================================================
