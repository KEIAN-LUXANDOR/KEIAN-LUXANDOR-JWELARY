# Database tables

> **Last updated:** 7 Dec 2026 · Source: `database/schema.sql`. Update this page whenever `schema.sql` changes.

## 1. `categories` — jewelry types

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| name | VARCHAR(100) | required, unique | e.g. Rings |
| slug | VARCHAR(120) | required, unique | web name, e.g. `rings` |
| description | TEXT | | |
| is_active | BOOLEAN | default true | false = hidden |
| created_at | TIMESTAMP | default now | |

Starting data: Rings, Earrings, Necklaces, Bracelets, Pendants.

## 2. `metal_types`

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| name | VARCHAR(100) | required, unique | Yellow Gold, Rose Gold, White Gold, Silver |
| is_active | BOOLEAN | default true | |

## 3. `purities`

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| metal_type_id | BIGINT | required → `metal_types.id` | which metal |
| name | VARCHAR(30) | required; unique per metal | 14K, 18K, 925 |
| description | VARCHAR(200) | | |
| is_active | BOOLEAN | default true | |

Starting data: 14K and 18K for each gold; 925 for silver.

## 4. `products` — one row per design

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| category_id | BIGINT | required → `categories.id` | |
| sku | VARCHAR(100) | required, unique | e.g. `KL-PND-YG18-001` (format below) |
| name | VARCHAR(200) | required | e.g. 18K Yellow Gold Diamond Pendant - 3.50 ct |
| description | TEXT | | full description (lower on the product page) |
| short_description | VARCHAR(300) | | one line under the title and on product cards |
| is_active | BOOLEAN | default true | |
| created_at, updated_at | TIMESTAMP | default now | |

### SKU format

`KL` – category – metal + purity – serial number, for example `KL-PND-YG18-001`.

| Category | Code | | Metal + purity | Code |
|---|---|---|---|---|
| Rings | RNG | | Yellow Gold 14K / 18K | YG14 / YG18 |
| Earrings | EAR | | White Gold 14K / 18K | WG14 / WG18 |
| Necklaces | NCK | | Rose Gold 14K / 18K | RG14 / RG18 |
| Bracelets | BRC | | Two-tone (yellow + white) | YW14 / YW18 |
| Pendants | PND | | Silver 925 | SL925 |

The serial number is the Sr. No. from the supplier price list (GOLD_PRICE.pdf).

## 5. `product_variants` — each buyable version (metal, purity, size)

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| product_id | BIGINT | required → `products.id` | |
| metal_type_id | BIGINT | required → `metal_types.id` | |
| purity_id | BIGINT | → `purities.id` | |
| metal_colour | VARCHAR(50) | | Yellow, White, Rose, Yellow-White (two-tone) |
| size | VARCHAR(30) | | ring size etc. |
| gross_weight | NUMERIC(10,3) | | grams, total |
| net_weight | NUMERIC(10,3) | | grams, metal only |
| diamond_pieces | INTEGER | default 0 | |
| diamond_weight | NUMERIC(10,3) | default 0 | carats |
| making_charge | NUMERIC(12,2) | | |
| selling_price | NUMERIC(12,2) | required | |
| currency | CHAR(3) | default `INR` | |
| is_active | BOOLEAN | default true | |
| created_at | TIMESTAMP | default now | |

## 6. `product_images` — photos (and later videos)

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| product_id | BIGINT | required → `products.id` | |
| variant_id | BIGINT | → `product_variants.id` | set when the photo shows one metal only |
| image_url | TEXT | required | web address of the file |
| alt_text | VARCHAR(250) | | description for screen readers and Google |
| display_order | INTEGER | default 0 | 0 = first |
| is_primary | BOOLEAN | default false | main photo |

## 7. `product_seo` — web address and Google text, one row per product

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| product_id | BIGINT | required, unique → `products.id` | one SEO record per product |
| url_slug | VARCHAR(200) | required, unique | web address part, e.g. `18k-yellow-gold-diamond-pendant-001` |
| seo_title | VARCHAR(100) | | browser tab and Google title (Google shows about 60 characters) |
| meta_description | VARCHAR(300) | | Google description (Google shows about 155–160 characters) |
| meta_keywords | TEXT | | optional |
| canonical_url | TEXT | | empty = the page's own address; set only to point Google to another main page |
| created_at, updated_at | TIMESTAMP | default now | |

Slugs end with the SKU serial number (`-001`), so two products with the same name still get different addresses.

## Indexes (faster searches)

`idx_products_category`, `idx_variants_product`, `idx_images_product`, plus the unique indexes `products_sku_key`, `product_seo_product_id_key` and `product_seo_url_slug_key`.

## CSV import columns → tables

File: `database/imports/gold_price_catalogue_filled.csv`. Values are written exactly as in the lookup tables (`Rings`, `Yellow Gold`, `18K`), and prices have no commas.

| CSV column | Goes to |
|---|---|
| sku, product_name, category | `products` (category → `categories` by name) |
| metal_type, colour, purity, gross_weight, net_weight, diamond_pieces, diamond_weight, selling_price | `product_variants` |

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Documented the first 6 tables |
| 3 Dec 2026 | Metal "Gold" renamed to "Yellow Gold"; SKU format `KL-PND-YG18-001`; added table 7 `product_seo` |
| 7 Dec 2026 | Added `products.short_description` |
