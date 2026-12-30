
-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V007
-- Add product variant pricing snapshots
--
-- Existing variants:
--   Preserve existing selling prices.
--   Set pricing mode to MANUAL.
--
-- New variants:
--   The backend explicitly sets CALCULATED mode.
--
-- Central rate changes never automatically update
-- existing product variant prices.
-- ============================================================


-- ============================================================
-- 1. PRICING MODE
-- ============================================================

ALTER TABLE product_variants
ADD COLUMN price_calculation_mode VARCHAR(20)
    NOT NULL DEFAULT 'MANUAL';

ALTER TABLE product_variants
ADD CONSTRAINT chk_variant_price_calculation_mode
CHECK (
    price_calculation_mode IN ('CALCULATED', 'MANUAL')
);


-- ============================================================
-- 2. METAL PRICING SNAPSHOT
-- ============================================================

-- Original 24K gold or 925 silver base rate.
ALTER TABLE product_variants
ADD COLUMN base_metal_rate_per_gram NUMERIC(12, 4);

-- Gold purity multiplier: 9/24, 14/24 or 18/24.
-- Silver uses 1.0000.
ALTER TABLE product_variants
ADD COLUMN metal_purity_multiplier NUMERIC(5, 4);

-- Effective metal rate after applying purity.
ALTER TABLE product_variants
ADD COLUMN metal_rate_per_gram NUMERIC(12, 4);

-- Metal rate multiplied by metal weight.
ALTER TABLE product_variants
ADD COLUMN metal_cost NUMERIC(12, 2);


-- ============================================================
-- 3. DIAMOND PRICING SNAPSHOT
-- ============================================================

ALTER TABLE product_variants
ADD COLUMN diamond_rate_per_carat NUMERIC(12, 4);

ALTER TABLE product_variants
ADD COLUMN diamond_cost NUMERIC(12, 2);


-- ============================================================
-- 4. MAKING CHARGE SNAPSHOT
-- ============================================================

ALTER TABLE product_variants
ADD COLUMN making_charge_rate_per_gram NUMERIC(12, 4);

ALTER TABLE product_variants
ADD COLUMN calculated_making_charge NUMERIC(12, 2);


-- ============================================================
-- 5. CALCULATED TOTAL AND TIMESTAMP
-- ============================================================

ALTER TABLE product_variants
ADD COLUMN calculated_total NUMERIC(12, 2);

ALTER TABLE product_variants
ADD COLUMN pricing_calculated_at TIMESTAMPTZ;


-- ============================================================
-- 6. SNAPSHOT VALUE VALIDATION
-- ============================================================

ALTER TABLE product_variants
ADD CONSTRAINT chk_variant_pricing_snapshot_non_negative
CHECK (
    (base_metal_rate_per_gram IS NULL
        OR base_metal_rate_per_gram >= 0)
    AND
    (metal_purity_multiplier IS NULL
        OR metal_purity_multiplier > 0)
    AND
    (metal_rate_per_gram IS NULL
        OR metal_rate_per_gram >= 0)
    AND
    (metal_cost IS NULL OR metal_cost >= 0)
    AND
    (diamond_rate_per_carat IS NULL
        OR diamond_rate_per_carat >= 0)
    AND
    (diamond_cost IS NULL OR diamond_cost >= 0)
    AND
    (making_charge_rate_per_gram IS NULL
        OR making_charge_rate_per_gram >= 0)
    AND
    (calculated_making_charge IS NULL
        OR calculated_making_charge >= 0)
    AND
    (calculated_total IS NULL OR calculated_total >= 0)
);


-- ============================================================
-- END OF V007
-- ============================================================
