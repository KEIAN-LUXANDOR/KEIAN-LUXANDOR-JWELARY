-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V018
-- Add a 9K version to every product that has 14K or 18K gold
--
-- Only adds rows to product_variants. No table changes, and the
-- 14K and 18K versions stay exactly as they are.
-- The 9K purities already exist (V004).
--
-- metal_weight includes the diamonds (0.2 g per carat).
-- Weight: ESTIMATE. Only the gold gets lighter: x 0.85 from 14K,
--         x 0.72 from 18K. The workshop confirms the real weight.
-- Price:  the price of the 14K / 18K version, with its gold part
--         replaced by 9K gold. Gold + making per gram of gold, the
--         rates of the product catalogue (database/imports):
--         18K 11950, 14K 9760, 9K 7022 INR.
-- Correct weights and prices later in Admin > Products.
-- ============================================================

WITH source AS (
    -- one 14K or 18K version per product, metal and size (the rule uq_variant_options); 14K first
    SELECT DISTINCT ON (v.product_id, v.metal_type_id, v.size)
           v.*,
           p.name AS karat,
           v.metal_weight - 0.2 * COALESCE(v.diamond_weight, 0) AS gold_now
    FROM product_variants v
    JOIN purities p ON p.id = v.purity_id
    JOIN products pr ON pr.id = v.product_id
    WHERE p.name IN ('14K', '18K')
      AND v.is_active IS DISTINCT FROM FALSE
      AND pr.status <> 'archived'
      AND v.currency = 'INR'
      AND v.metal_weight > 0.2 * COALESCE(v.diamond_weight, 0)
    ORDER BY v.product_id, v.metal_type_id, v.size, p.name, v.id
),
nine AS (
    SELECT s.*,
           n.id AS nine_purity_id,
           s.gold_now * CASE s.karat WHEN '14K' THEN 0.85 ELSE 0.72 END AS gold_9k,
           CASE s.karat WHEN '14K' THEN 9760 ELSE 11950 END AS rate_now
    FROM source s
    JOIN purities n ON n.metal_type_id = s.metal_type_id AND n.name = '9K'
),
priced AS (
    SELECT n.*, round(n.selling_price - n.gold_now * n.rate_now + n.gold_9k * 7022, 0) AS price_9k
    FROM nine n
)
INSERT INTO product_variants (
    product_id, metal_type_id, purity_id, metal_colour, size,
    metal_weight, diamond_pieces, diamond_weight,
    selling_price, currency, stock, low_stock_threshold,
    diamond_shape, diamond_colour, diamond_clarity,
    is_active, price_calculation_mode
)
SELECT product_id, metal_type_id, nine_purity_id, metal_colour, size,
       round(gold_9k + 0.2 * COALESCE(diamond_weight, 0), 2), diamond_pieces, diamond_weight,
       price_9k, currency, stock, low_stock_threshold,
       diamond_shape, diamond_colour, diamond_clarity,
       TRUE, 'MANUAL'
FROM priced
WHERE price_9k > 0
  AND NOT EXISTS ( -- a product that already has 9K is left as it is
      SELECT 1 FROM product_variants x
      WHERE x.product_id = priced.product_id
        AND x.purity_id = priced.nine_purity_id
        AND x.size IS NOT DISTINCT FROM priced.size
  )
ORDER BY product_id;


-- ============================================================
-- END OF V018
-- ============================================================
