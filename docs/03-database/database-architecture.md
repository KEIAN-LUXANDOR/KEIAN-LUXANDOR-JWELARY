# Database architecture

> **Last updated:** 7 Dec 2026 · Folder: `database/`

## Setup

| Item | Value (on your PC) |
|---|---|
| Database | PostgreSQL 17 in Docker |
| Container | `keian-postgres` |
| Database name | `keian_jewellery` |
| User / password | `keian` / `keian-dev-password` (**local only** — use a different one on Azure) |
| Port | 5432 |
| Data kept in | Docker volume `keian-db` |

## Files

| File | Purpose |
|---|---|
| `database/docker-compose.yml` | Starts PostgreSQL |
| `database/schema.sql` | Creates the tables |
| `database/seed-data.sql` | Adds categories, metals and purities |
| `database/imports/gold_price_catalogue_filled.csv` | Gold catalogue from GOLD_PRICE.pdf (53 products: 31 rings, 10 bracelets, 8 earrings, 4 pendants) — **imported** |

## How to run (PowerShell, inside the `database` folder)

```powershell
docker compose up -d                                                                  # start the database
Get-Content schema.sql    | docker compose exec -T db psql -U keian -d keian_jewellery   # create tables
Get-Content seed-data.sql | docker compose exec -T db psql -U keian -d keian_jewellery   # add starting data
docker compose exec db psql -U keian -d keian_jewellery -c "\dt"                     # list tables
```

`docker compose down` stops it (data is kept). `docker compose down -v` **deletes all data**.

Note: PowerShell doesn't support `< schema.sql`, which is why the commands above use `Get-Content … |`.

## Current data (7 Dec 2026)

| Table | Rows |
|---|---|
| categories | 5 |
| metal_types | 4 (Yellow Gold, Rose Gold, White Gold, Silver) |
| purities | 7 |
| products | 53 (IDs 1–53, with names and short descriptions) |
| product_variants | 53 (total value ₹54,95,423) |
| product_seo | 53 |
| product_images | 0 |

## How the gold catalogue was imported

All steps ran in psql inside a transaction (`BEGIN` … check … `COMMIT`), so a failed step saves nothing.

1. Copy the CSV into the container: `docker cp imports\gold_price_catalogue_filled.csv keian-postgres:/tmp/`
2. Create a practice table `staging_gold_catalogue` with the 11 CSV columns and load it with `\copy … WITH (FORMAT csv, HEADER true)`.
3. Check it: 53 rows, 53 unique SKUs, every category, metal + purity pair found in the lookup tables, no missing prices, net weight ≤ gross weight.
4. Insert into `products` (category looked up by name; `ON CONFLICT (sku) DO NOTHING` skips existing SKUs).
5. Insert into `product_variants` (metal and purity looked up by name; product found by SKU).
6. Verify: 53 products, 53 variants, every value equal to the CSV, total ₹54,95,423.
7. Drop the practice table.

Note: PostgreSQL never reuses an ID, even after `ROLLBACK`. If an import is undone and run again, the IDs continue from the next number.

## Design rules

- Table and column names: lowercase with `_` (`product_variants`, `selling_price`).
- Every table has `id BIGINT GENERATED ALWAYS AS IDENTITY`.
- Money: `NUMERIC(12,2)`; weights: `NUMERIC(10,3)` in grams.
- Hide instead of delete: `is_active = false`.
- Photos and videos are **not** stored in the database, only their web address (`image_url`).

## Tables

See [database-tables.md](database-tables.md) and [database-relationships.md](database-relationships.md).

## To do

- [x] Import the gold catalogue into `products` + `product_variants` (3 Dec 2026)
- [x] `product_seo` table and SEO records (3 Dec 2026)
- [x] `products.short_description` (7 Dec 2026)
- [ ] Import the silver catalogue (SILVER_PRICE.pdf: own CSV, SKUs like `KL-PND-SL925-001`, has a labour / making charge column)
- [ ] Columns the admin panel form needs: status (active / draft / archived), stock, diamond shape / colour / clarity, tags
- [ ] Support video in `product_images` (for example, add a `media_type` column: `image` / `video`)
- [ ] Categories the website also uses: Engagement Rings, Wedding Rings, Bead Strands
- [ ] Tables for customers, addresses, orders, order items, payments, admin users, coupons, offers, banners, reviews
- [ ] Decide: automatic table creation from the backend (Flyway) instead of running `schema.sql` by hand
- [ ] Backups (automatic on Azure)

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version |
| 3 Dec 2026 | Gold catalogue imported; `product_seo` added |
| 7 Dec 2026 | `short_description` added; current data and import steps documented |
