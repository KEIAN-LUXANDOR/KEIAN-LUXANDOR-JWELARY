-- ============================================================
-- KEIAN LUXANDOR
-- Flyway Migration V019
-- Every gold product in 9K, 14K and 18K
--
-- A product that has only 14K gets 18K, one that has only 18K
-- gets 14K. Only adds rows to product_variants: no table changes,
-- and the versions that exist stay exactly as they are.
--
-- metal_weight includes the diamonds (0.2 g per carat).
-- Weight: ESTIMATE. Only the gold changes, with the ratios of V018:
--         18K gold is heavier than 14K (x 0.85 / 0.72).
--         The workshop confirms the real weight.
-- Price:  the price of the existing version, with its gold part
--         replaced. Gold + making per gram of gold, the rates of
--         the product catalogue: 18K 11950, 14K 9760 INR.
-- Correct weights and prices later in Admin > Products.
-- ============================================================

WITH source AS (
    SELECT v.*,
           pu.name AS karat,
           v.metal_weight - 0.2 * COALESCE(v.diamond_weight, 0) AS gold_now
    FROM product_variants v
    JOIN purities pu ON pu.id = v.purity_id
    JOIN products pr ON pr.id = v.product_id
    WHERE pu.name IN ('14K', '18K')
      AND v.is_active IS DISTINCT FROM FALSE
      AND pr.status <> 'archived'
      AND v.currency = 'INR'
      AND v.metal_weight > 0.2 * COALESCE(v.diamond_weight, 0)
),
other AS (
    SELECT s.*,
           n.id AS new_purity_id,
           s.gold_now * CASE s.karat WHEN '14K' THEN 0.85 / 0.72 ELSE 0.72 / 0.85 END AS gold_new,
           CASE s.karat WHEN '14K' THEN 9760 ELSE 11950 END AS rate_now,
           CASE s.karat WHEN '14K' THEN 11950 ELSE 9760 END AS rate_new
    FROM source s
    JOIN purities n ON n.metal_type_id = s.metal_type_id
                   AND n.name = CASE s.karat WHEN '14K' THEN '18K' ELSE '14K' END
),
priced AS (
    SELECT o.*, round(o.selling_price - o.gold_now * o.rate_now + o.gold_new * o.rate_new, 0) AS new_price
    FROM other o
)
INSERT INTO product_variants (
    product_id, metal_type_id, purity_id, metal_colour, size,
    metal_weight, diamond_pieces, diamond_weight,
    selling_price, currency, stock, low_stock_threshold,
    diamond_shape, diamond_colour, diamond_clarity,
    is_active, price_calculation_mode
)
SELECT product_id, metal_type_id, new_purity_id, metal_colour, size,
       round(gold_new + 0.2 * COALESCE(diamond_weight, 0), 2), diamond_pieces, diamond_weight,
       new_price, currency, stock, low_stock_threshold,
       diamond_shape, diamond_colour, diamond_clarity,
       TRUE, 'MANUAL'
FROM priced
WHERE new_price > 0
  AND NOT EXISTS ( -- a version that already exists is left as it is
      SELECT 1 FROM product_variants x
      WHERE x.product_id = priced.product_id
        AND x.purity_id = priced.new_purity_id
        AND x.size IS NOT DISTINCT FROM priced.size
  )
ORDER BY product_id;


-- ============================================================
-- END OF V019
-- ============================================================
