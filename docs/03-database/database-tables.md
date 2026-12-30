# Database tables

> **Last updated:** 29 Dec 2026 · **Database migration version:** Flyway V019.  
> **Schema change history:** `backend/src/main/resources/db/migration/`.  
> Update this page whenever a database structure or migration changes.

> Related: [database architecture](database-architecture.md) · [relationships](database-relationships.md)

## 1. `categories` — jewellery types

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| name | VARCHAR(100) | required, unique | e.g. Rings |
| slug | VARCHAR(120) | required, unique | Web name, e.g. `rings` (used by `?tag=`) |
| description | TEXT | | |
| is_active | BOOLEAN | default true | false = hidden |
| created_at | TIMESTAMPTZ | default now | |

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
| metal_type_id | BIGINT | required → `metal_types.id` | Which metal this purity belongs to |
| name | VARCHAR(30) | required; unique per metal | 9K, 14K, 18K, 925 |
| description | VARCHAR(200) | | |
| is_active | BOOLEAN | default true | |

Available purities include 9K, 14K and 18K for gold, and 925 for silver. 22K is not sold.

**Now (28 Dec 2026):** the database holds the 5 rings DDLR-001 to DDLR-005, 9 versions each (3 gold colors × 9K, 14K, 18K). The next paragraph describes the first catalogue, for which V018 and V019 were written.

**Products and metals of the first catalogue (23 Dec 2026):** all 53 products have a 9K, a 14K and an 18K version (159 active-catalogue variants). The original version (26 × 14K, 27 × 18K) is the first one and opens first on the website. The other two were added by V018 and V019:
- Weights are **estimates**: only the gold changes, not the diamonds (0.2 g per carat). 9K = 0.85 × the 14K gold or 0.72 × the 18K gold. **The workshop must confirm them before selling.**
- Prices are Manual and follow the catalogue formula: gold weight without diamonds × rate (18K ₹11,950, 14K ₹9,760, 9K ₹7,022 per gram, making included) + ₹20,000 per carat. The 9K rate was worked out from the other two.
- No product is made in silver yet.

## 4. `products` — one row per design

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| category_id | BIGINT | required → `categories.id` | |
| sku | VARCHAR(100) | required, unique | e.g. `KL-PND-YG18-001` |
| name | VARCHAR(200) | required | |
| short_description | VARCHAR(300) | | One line under the title and on product cards |
| description | TEXT | | Full description |
| status | VARCHAR(20) | required, default `active`; only `active`, `draft`, `archived` | The **only** "is it live?" field |
| product_type | VARCHAR(60) | | e.g. Pendant |
| badge | VARCHAR(50) | | Label, e.g. New Arrival |
| created_at | TIMESTAMPTZ | default now | |
| updated_at | TIMESTAMPTZ | default now | Set automatically on every change |

| Status | Shop | Meaning |
|---|---|---|
| `active` | shown | Published |
| `draft` | hidden | Not ready |
| `archived` | hidden | Removed, but kept for records (admin "Delete" does this) |

### Product lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft: Create product
    Draft --> Active: Publish
    Active --> Archived: Archive
    Archived --> Active: Restore
    Archived --> [*]: Permanent delete
```

### Product lifecycle and database behaviour

Product lifecycle operations use the existing `products` table and its `status` column. No additional database column or table is required.

| Operation | Database behaviour | Result |
|---|---|---|
| Archive | Updates `products.status` to `archived` | Product and its related records remain in the database |
| Restore | Updates `products.status` to `active` | Product becomes active again with its existing related records |
| Permanent delete | Deletes related product records and then the product record | Product and its associated database records are permanently removed |

**Archive:**
- Does not delete the product row.
- Preserves product variants, media records, SEO information and tags.
- Archived products remain available through the Admin Product API.

**Restore:**
- Only an archived product can be restored.
- Changes its status back to `active`.
- Preserves its existing variants, pricing, stock, media records, SEO information and tags.

**Permanent deletion:**

The current backend performs permanent deletion in a transaction. It removes associated database records in the following order:

1. `product_images` — product image and video metadata.
2. `product_seo` — product SEO information.
3. `product_tags` — product tags.
4. `product_variants` — product variants.
5. `products` — main product record.

This order ensures dependent product records are removed before the main product record.

Important:
- Shared records in `categories`, `metal_types` and `purities` are not deleted.
- Permanent deletion cannot be reversed using the restore operation.
- The photo and video files stay in `backend/uploads`. Only the database rows are deleted; file clean-up is not built yet.

### SKU format

`KL` – category – metal + purity – serial number. Example: `KL-PND-YG18-001`.

| Category | Code | Metal + purity | Code |
|---|---|---|---|
| Rings | RNG | Yellow Gold 14K / 18K | YG14 / YG18 |
| Earrings | EAR | White Gold 14K / 18K | WG14 / WG18 |
| Necklaces | NCK | Rose Gold 14K / 18K | RG14 / RG18 |
| Bracelets | BRC | Two-tone (yellow + white) | YW14 / YW18 |
| Pendants | PND | Silver 925 | SL925 |

The serial number is the Sr. No. from the supplier price list.

## 5. `product_variants` — each buyable version

Each product can have one or more variants. A variant stores its metal, purity, weight, diamond details, price and stock.

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| product_id | BIGINT | required → `products.id` | |
| metal_type_id | BIGINT | required → `metal_types.id` | |
| purity_id | BIGINT | → `purities.id`, **must belong to the same metal** | |
| metal_colour | VARCHAR(50) | | Yellow, White, Rose, Yellow-White |
| size | VARCHAR(30) | | Ring size etc. |
| metal_weight | NUMERIC(10,3) | | Metal weight in grams |
| diamond_pieces | INTEGER | default 0 | Number of diamonds |
| diamond_weight | NUMERIC(10,3) | default 0 | Total diamond weight in carats |
| making_charge | NUMERIC(12,2) | | |
| selling_price | NUMERIC(12,2) | required | The price customers pay. For `CALCULATED` variants the backend sets it to `calculated_total` |
| compare_at_price | NUMERIC(12,2) | | "Was" price |
| currency | CHAR(3) | default `INR` | |
| stock | INTEGER | required, default 0, not negative | 0 does **not** hide the product (made to order) |
| low_stock_threshold | INTEGER | required, default 2, not negative | When the admin sees a low-stock warning |
| diamond_shape | VARCHAR(30) | | |
| diamond_colour | VARCHAR(10) | | |
| diamond_clarity | VARCHAR(10) | | |
| is_active | BOOLEAN | default true | Variant shown or hidden |
| created_at | TIMESTAMPTZ | default now | |
| price_calculation_mode | VARCHAR(20) | required, default `MANUAL`, `CALCULATED` or `MANUAL` (V007) | How `selling_price` is set |
| base_metal_rate_per_gram | NUMERIC(12,4) | ≥ 0 (V007) | 24K gold or 925 silver rate used, INR |
| metal_purity_multiplier | NUMERIC(5,4) | > 0 (V007) | karat ÷ 24 for gold (9K 0.375, 14K 0.5833, 18K 0.75); 1 for silver |
| metal_rate_per_gram | NUMERIC(12,4) | ≥ 0 (V007) | base rate × purity |
| metal_cost | NUMERIC(12,2) | ≥ 0 (V007) | metal rate × `metal_weight` |
| diamond_rate_per_carat | NUMERIC(12,4) | ≥ 0 (V007) | rate used |
| diamond_cost | NUMERIC(12,2) | ≥ 0 (V007) | rate × `diamond_weight` |
| making_charge_rate_per_gram | NUMERIC(12,4) | ≥ 0 (V007) | gold or silver making rate used |
| calculated_making_charge | NUMERIC(12,2) | ≥ 0 (V007) | making rate × `metal_weight` |
| calculated_total | NUMERIC(12,2) | ≥ 0 (V007) | metal + diamond + making |
| pricing_calculated_at | TIMESTAMPTZ | (V007) | when the price was last calculated |

**Price snapshots (V007, 16 Dec 2026):** the V007 columns keep the rates and amounts used when a `CALCULATED`
variant was last saved. They are empty for `MANUAL` variants. All variants that existed before V007 became `MANUAL`
and kept their prices. Changing the central rates in `store_settings` never changes existing prices by itself.

### Weight fields

The current database uses two separate weight measurements:

- **`metal_weight`** — weight of the metal used in the product, measured in grams.
- **`diamond_weight`** — total diamond weight, measured in carats.

The previous `gross_weight` and `net_weight` columns have been removed. They are not part of the current database structure.

### Weight migration diagram

```mermaid
flowchart TD
    A["Existing product_variants"] --> B["V005: Add metal_weight"]
    B --> C["Copy gross_weight values"]
    C --> D["Update Java backend and API"]
    D --> E["Verify existing variant data"]
    E --> F["V006: Remove gross_weight and net_weight"]
    F --> G["Current database"]
    G --> H["metal_weight (grams)"]
    G --> I["diamond_weight (carats)"]
```

### Weight migration history

| Migration | Change |
|---|---|
| V005 — `V005__add_metal_weight.sql` | Added `metal_weight` and copied existing `gross_weight` values into it. |
| V006 — `V006__remove_old_weight_columns.sql` | Removed the obsolete `gross_weight` and `net_weight` columns after the backend was updated. |

**V006 verification (15 Dec 2026):**

| Check | Result |
|---|---:|
| Total product variants | 54 |
| Variants with `metal_weight` | 54 |
| Variants missing `metal_weight` | 0 |
| Remaining `gross_weight` column | No |
| Remaining `net_weight` column | No |

The migration preserved the existing variant records and selling prices.

One product cannot have two variants with the same **metal + purity + size**.

## 6. `product_images` — images and videos

The name stayed `product_images`, but since update 002 it holds **images and videos**.

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| product_id | BIGINT | required → `products.id` | |
| variant_id | BIGINT | → `product_variants.id` (optional) | The gold color the photo or video is shown for: any variant of the product in that metal. Empty = shown for every color |
| image_url | TEXT | required | Link to the image **or video** |
| media_type | VARCHAR(20) | required, default `IMAGE`; only `IMAGE` or `VIDEO` | Identifies the media type |
| thumbnail_url | TEXT | optional | Preview picture for a video |
| alt_text | VARCHAR(250) | | Description for screen readers and Google |
| display_order | INTEGER | default 0 | Position in the gallery |
| is_primary | BOOLEAN | default false | Main image |

- A product can have many images and videos.
- Only an **image** can be the main image, and only **one** primary image is allowed per product.
- Database checks reject unsupported media types and prevent videos from being marked as primary.
- Only links are stored. Today the files are in `backend/uploads`; later in Azure Blob Storage, without a change of this table.
- Example: product KLJ001 with 3 photos in each of 3 gold colors has 9 rows: `/media/KLJ001-Y-1.webp` … for yellow, `/media/KLJ001-R-1.webp` … for rose, `/media/KLJ001-W-1.webp` … for white. One color link works for 9K, 14K and 18K.
- Product media records can be created and updated through the Admin Product API's product POST and PUT requests.
- An individual media record can be deleted through the Admin Product API without deleting the product itself.
- Permanent product deletion removes all associated media records from this table.

## 7. `product_seo` — web address and Google text

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| product_id | BIGINT | required, unique → `products.id` | One per product |
| url_slug | VARCHAR(200) | required, unique | The product's web address: `/product/<url_slug>`. Lower case, letters, numbers and dashes. Products without one got it from their name in Flyway V011 (id added when the name's address was taken); the admin makes one from the name when it is left empty |
| seo_title | VARCHAR(100) | | Browser and Google title |
| meta_description | VARCHAR(300) | | Google description |
| meta_keywords | TEXT | | |
| canonical_url | TEXT | | |
| created_at | TIMESTAMPTZ | default now | |
| updated_at | TIMESTAMPTZ | default now | Set automatically on every change |

## 8. `product_tags` — labels for menus and filters

| Column | Type | Rules | Meaning |
|---|---|---|---|
| product_id | BIGINT | → `products.id` | |
| tag | VARCHAR(60) | required | e.g. `new-arrivals`, `gifts`, `bead-strands` |

Primary key `(product_id, tag)`: the same tag once per product. `GET /api/products?tag=` matches the category or any of these tags (since 22 Dec 2026).

## 9. `store_settings` — settings staff change in the admin panel

Added by migration 004 (14 Dec 2026); now Flyway V002.

| Column | Type | Rules | Meaning |
|---|---|---|---|
| setting_key | VARCHAR(60) | primary key | e.g. `usd_to_inr` |
| setting_value | VARCHAR(500) | required | the value as text, e.g. `96` |
| updated_at | TIMESTAMPTZ | required, default now | set by the backend on every save |

| Key | Meaning | Default |
|---|---|---|
| `usd_to_inr` | Rupees per 1 US dollar. Product prices are INR; the website divides by this to show USD. Set in Admin → Pricing → Exchange rate (1–10000). | `96` |
| `gold_24k_per_gram` | 24K gold rate, INR per gram | none: set it before using calculated prices |
| `silver_925_per_gram` | 925 silver rate, INR per gram | none |
| `diamond_per_carat` | Diamond rate, INR per carat | none |
| `gold_making_per_gram` | Gold making charge, INR per gram of metal | none |
| `silver_making_per_gram` | Silver making charge, INR per gram of metal | none |
| `shipping_free_from_usd`, `shipping_us_usd`, `shipping_international_usd` | Shipping rules in whole US dollars (Admin → Settings → Shipping) | `500`, `25`, `60` |
| `home_product_ids` | Products of "Pieces We Love" on the home page, in order: `48,2,51` (Admin → Pages → Home Page). No row = the website picks up to 8; empty = this part is hidden | no row |
| `image_<place>` | A picture changed in Admin → Pages. Places: `header_logo`, `footer_logo`, `menu_<id>`, `hero`, `hero_phone`, `category_<rings/earrings/necklaces/bracelets/pendants>`, `story_proposal`, `story_gift`, `craft`, `beads`. No row = the website's own picture | no row |

A banner video is one address with its cover picture: `/media/b.mp4#cover=/media/a.webp` (`hero`, `hero_phone`, and the banner table's two image columns).

The five pricing keys are saved through `PUT /api/admin/settings/jewellery-pricing` (Admin → Pricing).

Not linked to other tables.

## `banners` {#planned-banners}

Created by Flyway `V008__create_banners.sql`. Used by Admin → Banners and the home page banner (API: §8a.4).

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT identity | primary key | |
| title | VARCHAR(160) | required | Heading |
| subtitle | VARCHAR(160) | | Small capitals above the heading |
| body_text | VARCHAR(400) | | Line under the heading (`text` in JSON) |
| image_url | VARCHAR(500) | required | Wide photo (about 2200 × 1100) or video |
| mobile_image_url | VARCHAR(500) | | Tall phone photo (about 800 × 1000) or video; empty = the one above is used |
| layout | VARCHAR(20) | `wide` or `full` (check constraint), default `wide` | |
| cta_label | VARCHAR(80) | | Button text |
| cta_link | VARCHAR(300) | | Button link |
| placement | VARCHAR(40) | required, default `home-hero` | Where it shows |
| position | INTEGER | required, default 1 | Order; the first active one shows |
| is_active | BOOLEAN | required, default true | |
| created_at / updated_at | TIMESTAMPTZ | default now | |

Index `idx_banners_placement (placement, is_active, position)`. Not linked to other tables.

## `customers`, `customer_addresses`, `orders`, `order_items`, `order_events` (Flyway V009)

| Table | What it holds | Key rules |
|---|---|---|
| `customers` | first/last name, email (lower case, unique), phone, `password_hash` (BCrypt), `status` active/blocked, `marketing_opt_in`, notes | `customers_email_key` unique |
| `customer_addresses` | a customer's saved addresses (`is_default`, `position`) | deleted with the customer |
| `orders` | `order_number` (KL-10001 from `order_number_seq`), `customer_id` (NULL = guest), email, `status`, `payment_method`, `payment_status`, USD `subtotal`/`shipping`/`total`, `usd_to_inr` used, shipping address copy, `tracking_number`, notes | status / payment checks; customer link set to NULL if the customer is deleted |
| `order_items` | product and variant IDs, copied sku, name, metal, size, image, `quantity`, `unit_price` (USD), `unit_price_inr`, `line_total` | product/variant links set to NULL if those are deleted, so old orders stay readable |
| `order_events` | an order's history: status, note, time | deleted with the order |

## `password_reset_tokens` and `customers.password_version` (Flyway V010)

| Column | Meaning |
|---|---|
| `customers.password_version` | Goes up on every password change; sign-in tokens from before stop working |
| `password_reset_tokens.customer_id` | The account (deleted with it) |
| `token_hash` | SHA-256 of the emailed token (unique). The token itself is never stored |
| `expires_at` / `used_at` | Valid 30 minutes; used once (a reset uses up every open link of the account) |

## `collections` and `site_menus` (Flyway V012)

**`collections`** — Admin → Collections; each is a page at `/collections/<slug>`.

| Column | Type | Rules | Meaning |
|---|---|---|---|
| id | BIGINT | primary key | |
| slug | VARCHAR(60) | required, unique, `^[a-z0-9]+(-[a-z0-9]+)*$` | Web address; also the tag its products carry in `product_tags` |
| name | VARCHAR(120) | required | Page title |
| description | VARCHAR(600) | | Shown under the title |
| image_url | VARCHAR(500) | `/…` or `https://…` | Share picture |
| seo_title, meta_description | VARCHAR(100), VARCHAR(300) | | Google text (empty = name / description) |
| is_active | BOOLEAN | default true | Hidden collections are not shown or listed |
| position | INTEGER | default 0 | Order in lists |

**`site_menus`** — Admin → Menus. `menu_key` (`main` or `footer`, primary key), `items` (JSONB: the whole menu), `updated_at`. No row = the website's built-in menu.

## `customer_cart_items` (Flyway V014)

The bag of a signed-in customer: `customer_id`, `product_id` (both deleted together with the customer / product), `metal`, `size` (`''` = none), `qty` (1–20), `position`, `updated_at`. One row per customer + product + metal + size. No prices.

## `customer_wishlist_items` (Flyway V015)

The wishlist of a signed-in customer: `customer_id` + `product_id` (primary key, deleted together with the customer / product), `position`, `created_at`.

## `inquiries` and `newsletter_subscribers` (Flyway V016)

**`inquiries`** — Admin → Inbox: `kind` (`message` / `appointment`), `name`, `email`, `phone`, `topic`, `message`, `meeting_type`, `preferred_date`, `preferred_time`, `time_zone`, `status` (`new` / `replied` / `closed`), `notes` (team only), `created_at`, `updated_at`.
**`newsletter_subscribers`** — `email` (unique, lower case), `created_at`.

## Rules enforced by the database

These stop bad data even if the backend has a bug. If a save breaks one, the API answers **409 Conflict**.

| Name | Table | Rule | Added by |
|---|---|---|---|
| `uq_purities_id_metal` | purities | Lets variants check purity + metal together | 001 |
| `fk_variant_purity_matches_metal` | product_variants | Purity must belong to the variant's metal (no "Rose Gold 925") | 001 |
| `uq_variant_options` | product_variants | No two variants of one product with the same metal + purity + size (checked at the end of each save) | 001 |
| `chk_product_images_media_type` | product_images | `media_type` must be `IMAGE` or `VIDEO` | 002; included in schema.sql |
| `chk_product_images_primary_image` | product_images | A video cannot be the main image | 002; included in schema.sql |
| `uq_product_images_one_primary` | product_images | At most one main image per product; only images can be primary | 001, changed by 002; included in schema.sql |
| status check | products | `active`, `draft` or `archived` only | schema |
| stock checks | product_variants | `stock` and `low_stock_threshold` not negative | schema |
| unique | several | `sku`, `url_slug`, category `name`/`slug`, metal `name`, one SEO row per product | schema |

**Automatic:** the trigger function `set_updated_at()` sets `updated_at` on every change to `products` and `product_seo`.

## Indexes (faster searches)

| Index | Table | Columns |
|---|---|---|
| `idx_products_category` | products | category_id |
| `idx_variants_product` | product_variants | product_id |
| `idx_images_product` | product_images | product_id |
| `idx_product_images_gallery` | product_images | product_id, display_order, id |
| `idx_product_tags_tag` | product_tags | tag |

The gallery index `idx_product_images_gallery` was introduced by update 002.

## CSV import columns → tables

File: `database/imports/gold_price_catalogue_filled.csv`

| CSV column | Goes to |
|---|---|
| sku, product_name, category | `products` |
| metal_type, colour, purity | `product_variants` |
| gross_weight (source metal weight), diamond_pieces, diamond_weight, selling_price | `product_variants` |

**Important:** `gross_weight` in the historical supplier CSV is a source-file heading, not a current database column. Its existing values were migrated into `product_variants.metal_weight`. The database no longer stores `gross_weight` or `net_weight`.

Descriptions, SEO, media and tags are added separately.

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First 6 tables documented; "Gold" renamed "Yellow Gold"; SKU format; `product_seo`. |
| 7 Dec 2026 | `products.short_description`. |
| 8 Dec 2026 | Product status, `product_type`, `badge`; variant stock, compare-at price, diamond details; `product_tags`. |
| 10 Dec 2026 | Update 001: purity/metal rule, one main image, no duplicate variants, `products.is_active` removed, automatic `updated_at`, `TIMESTAMPTZ`. |
| 10 Dec 2026 | Update 002: `media_type`, `thumbnail_url`, video rules, gallery index. |
| 11 Dec 2026 | Updated source-of-truth reference: media columns, checks, primary-image index and gallery index from update 002 are documented for fresh installations. |
| 11 Dec 2026 | Documented product archive, restore and permanent deletion database behaviour, including related-record deletion order. No database schema migration was required for these backend API changes. |
| 14 Dec 2026 | Migration 004: `store_settings` and exchange rate `usd_to_inr`. |
| 15 Dec 2026 | Flyway V005: added `product_variants.metal_weight` and migrated existing metal-weight values from `gross_weight`. |
| 15 Dec 2026 | Flyway V006: removed obsolete `gross_weight` and `net_weight` columns after backend updates and verification. All 54 variants retained their metal weights. |
| 17 Dec 2026 | Flyway V007: `product_variants.price_calculation_mode` and price snapshot columns; pricing rate keys in `store_settings`. |
| 21 Dec 2026 | Planned `banners` table for the admin-managed home page banner. |
| 21 Dec 2026 | `banners` created (Flyway V008). `categories.description` is now used by the admin Categories screen. |
| 22 Dec 2026 | Customer accounts and orders (Flyway V009). |
| 22 Dec 2026 | Password reset tokens and `customers.password_version` (Flyway V010). |
| 23 Dec 2026 | Flyway V018 and V019: every product in 9K, 14K and 18K (106 new variants, estimated weights). New `store_settings` keys `home_product_ids` and `image_…`. |
| 23 Dec 2026 | Flyway V017: US spelling in saved product texts (totaling, jewelry). |
| 23 Dec 2026 | Flyway V016: `inquiries`, `newsletter_subscribers`. |
| 23 Dec 2026 | Flyway V015: `customer_wishlist_items`. |
| 29 Dec 2026 | `product_images`: how a photo is linked to its gold color, with an example. No table changes. |
| 23 Dec 2026 | Flyway V014: `customer_cart_items`. |
| 23 Dec 2026 | Flyway V013: gold weight added to the automatic product descriptions. |
| 23 Dec 2026 | Flyway V012: `collections` and `site_menus`. |
| 22 Dec 2026 | Flyway V011: every product gets a `product_seo.url_slug` (web address) made from its name. Stock is now for the team only: orders don't check it (made to order) and it never goes below 0. |
