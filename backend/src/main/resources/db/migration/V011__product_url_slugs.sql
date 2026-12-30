-- Every product gets a readable web address (product_seo.url_slug), e.g.
-- "18K Yellow Gold Diamond Ring - 1.29 ct" → 18k-yellow-gold-diamond-ring-1-29-ct
-- Accented letters become plain ones (Étoile → etoile). Only products that don't have one yet. When two products would get the same address,
-- or the address is already taken, the product id is added at the end (…-ring-1-29-ct-12).
WITH base AS (
    SELECT p.id,
           trim(BOTH '-' FROM regexp_replace(
               lower(translate(p.name, 'áàâäãåāéèêëēíìîïīóòôöõøōúùûüūçñýÁÀÂÄÃÅĀÉÈÊËĒÍÌÎÏĪÓÒÔÖÕØŌÚÙÛÜŪÇÑÝ', 'aaaaaaaeeeeeiiiiiooooooouuuuucnyaaaaaaaeeeeeiiiiiooooooouuuuucny')),
               '[^a-z0-9]+', '-', 'g')) AS s
    FROM products p
    WHERE NOT EXISTS (SELECT 1 FROM product_seo ps WHERE ps.product_id = p.id)
),
named AS (
    SELECT id, CASE WHEN s = '' THEN 'product' ELSE left(s, 180) END AS s
    FROM base
),
ranked AS (
    SELECT id, s, count(*) OVER (PARTITION BY s) AS same
    FROM named
)
INSERT INTO product_seo (product_id, url_slug)
SELECT id,
       CASE
           WHEN same > 1 OR s = 'product'
                OR EXISTS (SELECT 1 FROM product_seo ps WHERE ps.url_slug = ranked.s)
               THEN s || '-' || id
           ELSE s
       END
FROM ranked;
