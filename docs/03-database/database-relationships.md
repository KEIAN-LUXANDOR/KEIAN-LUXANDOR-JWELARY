# Database relationships

> **Last updated:** 7 Dec 2026

## Diagram

```
categories 1 ───< products 1 ───< product_variants >─── 1 metal_types 1 ───< purities
                      │                 │      └──────────────────────────────── >─ 1 purities
                      │                 │
                      ├──────< product_images >──── (optional) product_variants
                      │
                      └────── 1 product_seo
```

`1 ───<` means "one … has many …". `└────── 1` means "exactly one".

## In words

| Relationship | Meaning | Example |
|---|---|---|
| categories → products | One category has many products; each product has one category | Rings → "18K Yellow Gold Diamond Ring - 1.29 ct" |
| products → product_variants | One product has many buyable versions | the same ring in 14K and 18K |
| metal_types → product_variants | Each variant is made of one metal | Yellow Gold |
| metal_types → purities | Each metal has its own purities | Yellow Gold → 14K, 18K; Silver → 925 |
| purities → product_variants | Each variant has one purity | 18K |
| products → product_images | One product has many photos/videos | 10+ photos, 1 video |
| product_variants → product_images (optional) | A photo can belong to one metal version | rose-gold photo shown only when Rose Gold is picked |
| products → product_seo | Each product has exactly one SEO record (`product_id` is unique) | product 1 → `18k-yellow-gold-diamond-pendant-001` |

## Delete rules

No table deletes its children automatically. A product can't be deleted while it has variants, images or an SEO record — set `is_active = false` instead.

## Planned relationships (when the tables exist)

```
customers 1 ───< addresses
customers 1 ───< orders 1 ───< order_items >─── 1 product_variants
orders    1 ───< payments
```

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version |
| 3 Dec 2026 | Added products → product_seo |
