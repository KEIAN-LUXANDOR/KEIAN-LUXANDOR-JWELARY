-- Adds the gold weight to the automatic product descriptions:
--   "A ring crafted in 18K yellow gold, set with 26 diamonds totalling 1.29 ct."
-- → "A ring crafted in 18K yellow gold totalling 2.34 g, set with 26 diamonds totalling 1.29 ct."
-- Only sentences of exactly this form are changed (never a hand-written text), and only for products with
-- one active variant that has a metal weight. New products get this sentence from the admin's product form
-- (frontend: lib/admin/products/autoDescription.ts).
WITH weights AS (
    SELECT product_id, to_char(min(metal_weight), 'FM999990.00') AS grams
    FROM product_variants
    WHERE is_active IS DISTINCT FROM FALSE
    GROUP BY product_id
    HAVING count(*) = 1 AND min(metal_weight) > 0
)
UPDATE products p
SET short_description = regexp_replace(p.short_description, rule.pattern, '\1 totalling ' || w.grams || ' g\2'),
    description = regexp_replace(p.description, rule.pattern, '\1 totalling ' || w.grams || ' g\2')
FROM weights w,
     (SELECT '^(A (?:ring|pair of earrings|necklace|bracelet|pendant) crafted in [0-9]+K [a-z -]+gold)(, set with (?:[0-9]+ diamonds totalling [0-9.]+ ct|a single [0-9.]+ ct diamond)\.)$' AS pattern) rule
WHERE w.product_id = p.id
  AND (p.short_description ~ rule.pattern OR p.description ~ rule.pattern);
