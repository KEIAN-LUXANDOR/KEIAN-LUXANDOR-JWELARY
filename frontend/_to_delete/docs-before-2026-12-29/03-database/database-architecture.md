# Database architecture

> **Last updated:** 28 Dec 2026  
> **Database:** PostgreSQL 17  
> **Current Flyway migration version:** V019  
> **Local environment:** Docker on Windows  
> **Schema management:** Flyway only

> Related: [tables and rules](database-tables.md) · [relationships](database-relationships.md) · [tests](../06-testing/testing-documentation.md#5-database)

## 1. Architecture overview

Keian Luxandor uses PostgreSQL to store jewellery catalogue information and Spring Boot to access and manage that information.

The backend uses Spring Data JPA/Hibernate for database operations and Flyway for version-controlled database migrations.

Flyway is the only active method for creating and updating the database schema. This applies to both fresh database installations and existing databases.

```mermaid
flowchart TD
    A["Next.js frontend"] -->|"HTTP REST API"| B["Spring Boot backend"]
    B --> C["Spring Data JPA / Hibernate"]
    C --> D["PostgreSQL 17"]
    E["Flyway migrations"] --> D
    F["Docker volume: keian-db"] --> D
    D --> G["Products"]
    D --> H["Product variants"]
    D --> I["Media, SEO and tags"]
```

### Main responsibilities

| Component | Responsibility |
|---|---|
| Next.js frontend | Displays the jewellery catalogue and admin interface |
| Spring Boot backend | Handles product APIs, business logic and database operations |
| Spring Data JPA / Hibernate | Maps Java entities to PostgreSQL tables |
| PostgreSQL | Stores product, variant, pricing and related data |
| Flyway | Creates and updates the schema using numbered migrations |
| Docker | Runs PostgreSQL locally and preserves database data in a volume |

## 2. Local database setup

| Item | Value |
|---|---|
| Database | PostgreSQL 17 in Docker |
| Container | `keian-postgres` |
| Database name | `keian_jewellery` |
| Database user | `keian` |
| Port | 5432 |
| Data stored in | Docker volume `keian-db` |
| Backend port | 8080 |
| JDBC connection | `jdbc:postgresql://localhost:5432/keian_jewellery` |

The local database runs independently inside Docker.

The backend connects to PostgreSQL through its configured JDBC connection.

**Important:**

- The local database password is for development only.
- Use a different strong password for Azure.
- Production credentials must be stored securely, such as in Azure Key Vault.
- Do not commit database passwords or production credentials to Git.

## 3. Project database files

### Flyway migrations

Active migration location:

`backend/src/main/resources/db/migration/`

| File | Purpose |
|---|---|
| `V001__create_core_schema.sql` | Initial core database schema for fresh installations |
| `V002__create_store_settings.sql` | Store settings table |
| `V003__insert_reference_data.sql` | Reference data |
| `V004__add_9k_gold_purities.sql` | Adds 9K gold purities |
| `V005__add_metal_weight.sql` | Adds `metal_weight` and migrates existing metal weights |
| `V006__remove_old_weight_columns.sql` | Removes obsolete `gross_weight` and `net_weight` columns |
| `V007__add_variant_pricing_snapshots.sql` | Adds `price_calculation_mode` and the price snapshot columns to `product_variants` (existing variants become `MANUAL`) |
| `V008__create_banners.sql` | Home page banner table |
| `V009__create_customers_and_orders.sql` | Customer accounts, addresses and orders |
| `V010__password_reset.sql` | Password reset for customers |
| `V011__product_url_slugs.sql` | Web address for every product |
| `V012__create_collections_and_menus.sql` | Collections and menus |
| `V013__gold_weight_in_descriptions.sql` | Gold weight in the automatic descriptions |
| `V014__customer_cart.sql` | Saved bag |
| `V015__customer_wishlist.sql` | Saved wishlist |
| `V016__inquiries_and_newsletter.sql` | Inbox and newsletter |
| `V017__us_spelling.sql` | US spelling in saved texts |
| `V018__add_9k_to_existing_products.sql` | A 9K version for every 14K / 18K product |
| `V019__add_missing_14k_and_18k.sql` | The missing 14K or 18K version for every product |

Flyway records migration history in:

`flyway_schema_history`

This table tracks migration versions, descriptions, execution status and other migration metadata.

**Migration rules:**

- Every new database change must use a new numbered Flyway migration.
- Do not edit an already-applied migration.
- Do not reuse an existing migration version.
- Test a migration before using it in production.
- Verify existing data after structural changes.
- Keep historical migrations because they document how the database reached its current structure.
- Do not make manual schema changes that bypass Flyway.

### Old manual SQL files (deleted)

Before Flyway, the schema was built from `database/schema.sql`, `seed-data.sql` and `updates/001`–`004`.
They were **deleted on 17 Dec 2026** (Flyway in `backend/src/main/resources/db/migration/` replaces them; their history is in Git and in the database backups in `database/backups/`).

- Use Flyway migrations for every new database installation and schema change.
- Do not recreate `database/schema.sql` or a `database/updates/` folder.

### Other database files

| File or folder | Purpose |
|---|---|
| `backend/src/main/resources/db/migration/` | Active Flyway migrations |
| `database/imports/` | Catalogue import files |
| `database/backups/` | Local database backup files |
| `database/docker-compose.yml` | Starts the local PostgreSQL container |

## 4. Database migration workflow

Flyway applies pending migrations when the Spring Boot application starts, provided Flyway is configured and enabled.

```mermaid
flowchart TD
    A["Developer creates a new migration"] --> B["Place SQL in backend db/migration"]
    B --> C["Start Spring Boot"]
    C --> D["Flyway validates migration history"]
    D --> E{"Pending migration?"}
    E -->|"Yes"| F["Apply migration"]
    F --> G["Record version in flyway_schema_history"]
    G --> H["Hibernate validates entity mappings"]
    H --> I["Backend starts"]
    E -->|"No"| H
    H --> J["Test database and APIs"]
```

### Fresh database initialization

For a new empty database:

1. Start PostgreSQL using the project's Docker Compose configuration.
2. Create an empty database with the required connection settings.
3. Start the Spring Boot backend.
4. Flyway applies V001 through V019 in version order.
5. Hibernate validates the entity mappings.
6. Verify the database tables and application APIs.

No standalone schema SQL file or manual update script is required.

### Existing database migration

The existing Keian Luxandor database was adopted by Flyway using a baseline.

The baseline records the existing database state. Flyway then applies subsequent pending migrations.

The verified existing database history is:

1. Baseline record for the existing database before Flyway adoption.
2. V002 – Create store settings.
3. V003 – Insert reference data.
4. V004 – Add 9K gold purities.
5. V005 – Add metal weight.
6. V006 – Remove old weight columns.
7. V007 – Add variant pricing snapshots.
8. V008 to V019 – see the table above. All ran by themselves when the backend started.

**Important:** V001 created the initial schema for fresh installations. It was not executed again against the existing database because that database already contained its schema when Flyway adoption took place.

### Migration process

1. Check the current database structure and existing migration history.
2. Create a new migration file using the next available version.
3. Write the SQL migration.
4. Review foreign keys, indexes, constraints and data-preservation requirements.
5. Start the backend so Flyway can apply the pending migration.
6. Confirm Flyway reports successful validation and migration.
7. Confirm Hibernate validates the entity mappings.
8. Verify existing records and affected API responses.
9. Update the relevant database documentation.

### Important safety rules

- Never edit old migrations that have already been applied.
- Never delete a migration simply because its changes are no longer needed in the current schema.
- Remove obsolete database columns through a new migration after checking all dependencies.
- Preserve existing product and business data.
- Check the migration history before retrying a failed migration.
- Do not use `docker compose down -v` unless intentionally resetting the database; it deletes the Docker volume and its data.

## 5. Current migration status

**Current schema version: V019**

| Version | Migration | Fresh database | Existing database |
|---|---|---|---|
| V001 | Create core schema | Applied | Baseline already represents the existing schema |
| V002 | Create store settings | Applied | Applied |
| V003 | Insert reference data | Applied | Applied |
| V004 | Add 9K gold purities | Applied | Applied |
| V005 | Add metal weight | Applied | Applied |
| V006 | Remove old weight columns | Applied | Applied |
| V007 | Add variant pricing snapshots | Applied by Flyway at backend start | Applied by Flyway at backend start (check with the query in §10 "Check Flyway migration history") |
| V008 | Home page banner table | Applied | Applied |
| V009 | Customer accounts, addresses and orders | Applied | Applied |
| V010 | Password reset for customers | Applied | Applied |
| V011 | Web address for every product | Applied | Applied |
| V012 | Collections and menus | Applied | Applied |
| V013 | Gold weight in the automatic descriptions | Applied | Applied |
| V014 | Saved bag | Applied | Applied |
| V015 | Saved wishlist | Applied | Applied |
| V016 | Inbox and newsletter | Applied | Applied |
| V017 | US spelling in saved texts | Applied | Applied |
| V018 | A 9K version for every 14K / 18K product | Applied | Applied |
| V019 | The missing 14K or 18K version for every product | Applied | Applied |

Both fresh and existing database initialization paths were tested successfully.

### Weight migration

The product variant weight structure was simplified.

Previously, the database used `gross_weight` and `net_weight`. The new structure uses one metal-weight field and one diamond-weight field.

```mermaid
flowchart TD
    A["Existing product_variants"] --> B["V005: Add metal_weight"]
    B --> C["Copy gross_weight values to metal_weight"]
    C --> D["Update Java entities and API responses"]
    D --> E["Verify all existing variant weights"]
    E --> F["V006: Drop gross_weight and net_weight"]
    F --> G["Current database structure"]
    G --> H["metal_weight: grams"]
    G --> I["diamond_weight: carats"]
```

### Current weight verification

Verified on 15 Dec 2026:

| Verification | Result |
|---|---:|
| Total product variants | 54 |
| Variants with metal weight | 54 |
| Variants missing metal weight | 0 |
| `gross_weight` column | Removed |
| `net_weight` column | Removed |

Existing variant records and selling prices were preserved.

## 6. Tables

The database contains the following main tables:

| Table | Purpose |
|---|---|
| `categories` | Jewellery categories |
| `metal_types` | Gold and silver types |
| `purities` | Metal purity options |
| `products` | One row per jewellery design |
| `product_variants` | Buyable product versions, weights, diamonds, prices and stock |
| `product_images` | Product images and videos |
| `product_seo` | Product SEO information |
| `product_tags` | Product labels and filtering tags |
| `store_settings` | Store configuration and settings |

See [database-tables.md](database-tables.md) for the current documented table structures.

## 7. Product data flow

```mermaid
flowchart TD
    A["Admin adds a product"] --> B["Admin Product API"]
    B --> C["products"]
    B --> D["product_variants"]
    B --> E["product_images"]
    B --> F["product_seo"]
    B --> G["product_tags"]
    C --> H["Customer Product API"]
    D --> H
    E --> H
    H --> I["Next.js product page"]
```

A product represents one jewellery design. Its variants store the selectable metal, purity, size, weights, diamond details, selling price and stock.

The customer API returns active products. The Admin Product API can access products in all supported statuses.

## 8. Current data (28 Dec 2026)

| What | Rows / details |
|---|---|
| Products | 5 rings, DDLR-001 to DDLR-005 (IDs 1–5), all active |
| Product variants | 45: each ring in 3 gold colors × 9K, 14K, 18K |
| Media | 75: each ring has 12 photos and 3 videos |
| Categories | 5 |
| Collections made in the admin | 1, hidden and empty ("neww", a test) |
| Orders | 0 |
| Product tags | The 5 rings are tagged for their menu pages (28 Dec 2026) |

The 53 products of the first import (December 2026) were taken out on 24 Dec 2026. The backup from before that is `database/backups/keian_jewellery_before_product_reset_2026-12-24.dump`.

To inspect current database counts, run this query in PowerShell:

```powershell
docker exec keian-postgres psql -U keian -d keian_jewellery -c "SELECT 'products' AS table_name, COUNT(*) FROM products UNION ALL SELECT 'variants', COUNT(*) FROM product_variants UNION ALL SELECT 'media', COUNT(*) FROM product_images UNION ALL SELECT 'seo', COUNT(*) FROM product_seo UNION ALL SELECT 'tags', COUNT(*) FROM product_tags;"
```

### Check weight data

```powershell
docker exec keian-postgres psql -U keian -d keian_jewellery -c "SELECT COUNT(*) AS total_variants, COUNT(metal_weight) AS variants_with_metal_weight, COUNT(*) FILTER (WHERE metal_weight IS NULL) AS missing_metal_weight FROM product_variants;"
```

### Check current weight columns

```powershell
docker exec keian-postgres psql -U keian -d keian_jewellery -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name IN ('gross_weight', 'net_weight', 'metal_weight') ORDER BY column_name;"
```

Expected result: only `metal_weight` is present among these three columns.

## 9. Product lifecycle and deletion

The backend supports archive, restore and permanent deletion.

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> Archived: Archive
    Archived --> Active: Restore
    Archived --> Deleted: Permanent delete
    Deleted --> [*]
```

| Operation | API | Database behaviour |
|---|---|---|
| Archive | `DELETE /api/admin/products/{id}` | Changes status to `archived` |
| Restore | `PUT /api/admin/products/{id}/restore` | Changes status to `active` |
| Permanent delete | `DELETE /api/admin/products/{id}/permanent` | Removes related records and product record |

Permanent deletion removes product media metadata, SEO, tags and variants before deleting the main product record.

The deletion is performed in a database transaction. Shared category, metal type and purity records are not deleted.

Actual media files in external storage are not deleted by the current implementation.

## 10. PowerShell commands

Run these commands from the project root unless stated otherwise.

### Start PostgreSQL

```powershell
docker compose -f .\database\docker-compose.yml up -d
```

### Check container status

```powershell
docker compose -f .\database\docker-compose.yml ps
```

### Connect to PostgreSQL

```powershell
docker exec -it keian-postgres psql -U keian -d keian_jewellery
```

Useful psql commands:

```sql
\dt
\d products
\d product_variants
\q
```

### Check Flyway migration history

```powershell
docker exec keian-postgres psql -U keian -d keian_jewellery -c "SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;"
```

Check that the migration history contains the expected successful baseline and migration records for the current database.

### Start backend and allow Flyway to run

Open a PowerShell terminal in the `backend` folder:

```powershell
.\mvnw.cmd "-Duser.timezone=UTC" spring-boot:run
```

Check the startup log for successful Flyway validation and migration, followed by successful Spring Boot startup.

### Stop PostgreSQL

Run from the project root:

```powershell
docker compose -f .\database\docker-compose.yml down
```

This stops the container but retains the Docker volume.

**Never use the following unless intentionally deleting all local database data:**

```powershell
docker compose -f .\database\docker-compose.yml down -v
```

## 11. Database backup and recovery

Backups are important before migrations and other major database changes.

### Create a backup

From the project root:

```powershell
New-Item -ItemType Directory -Force ".\database\backups"

docker exec keian-postgres pg_dump -U keian -d keian_jewellery -f /tmp/backup.sql

docker cp keian-postgres:/tmp/backup.sql ".\database\backups\keian_jewellery_YYYY-MM-DD.sql"
```

Replace `YYYY-MM-DD` with the actual backup date.

Using `docker cp` avoids PowerShell changing the file's text encoding.

### Restore a backup

Restoring a backup replaces the current database. Confirm the backup file and understand the consequences before running these commands.

```powershell
docker cp ".\database\backups\keian_jewellery_YYYY-MM-DD.sql" keian-postgres:/tmp/restore.sql

docker exec keian-postgres psql -U keian -d postgres -c "DROP DATABASE keian_jewellery WITH (FORCE)" -c "CREATE DATABASE keian_jewellery OWNER keian"

docker exec keian-postgres psql -U keian -d keian_jewellery -v ON_ERROR_STOP=1 -f /tmp/restore.sql
```

### Backup rules

- Keep backups in `database/backups/`.
- Keep database backups outside Git.
- The root `.gitignore` excludes `database/backups/`.
- Never commit production database backups or credentials to GitHub.
- Verify a backup before relying on it for recovery.

## 12. Database design rules

- Table and column names use lowercase with underscores.
- Primary keys use `BIGINT` identity columns.
- Monetary values use `NUMERIC(12,2)` with a currency field.
- Metal weight uses `NUMERIC(10,3)` in grams.
- Diamond weight uses `NUMERIC(10,3)` in carats.
- Dates and times use `TIMESTAMPTZ`.
- Products use `active`, `draft` or `archived` status.
- `status` is the only product publication-status field.
- Database constraints protect important data relationships.
- Images and videos are represented by database metadata and links, not binary files.
- All new database schema changes must use numbered Flyway migrations.
- Flyway is the only active schema creation and migration mechanism.
- Historical migrations must remain unchanged.

## 13. Future database work

The following features are planned and are not yet implemented in the current database:

- [ ] Import the silver catalogue.
- [ ] Add future collections such as Engagement Rings, Wedding Rings and Bead Strands.
- [ ] Customers and customer addresses.
- [ ] Orders and order items.
- [ ] Payments and payment records.
- [ ] Admin users and access control.
- [ ] Coupons and offers.
- [x] Website banners (V008).
- [ ] Reviews.
- [x] Central metal, diamond and making-charge rates (`store_settings`) with price snapshots on each variant (V007).
- [ ] History of rate changes (today only the latest rates are kept).
- [ ] Azure database hosting and automated backups.
- [ ] Azure Blob Storage for product media.

## 14. Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version; gold catalogue imported; `product_seo` added. |
| 7 Dec 2026 | `short_description` added; import documented. |
| 8 Dec 2026 | Product status, product type, badge, variant stock, compare-at price, diamond details and `product_tags`. |
| 9 Dec 2026 | Backend connection and Admin API test product 54 documented. |
| 10 Dec 2026 | Existing database changes for constraints, product status, `updated_at`, time zones and media support documented. |
| 11 Dec 2026 | Media structure, product lifecycle and permanent deletion documented; test products 55 and 56 permanently deleted. |
| 14 Dec 2026 | Store settings and exchange-rate documentation updated. |
| 15 Dec 2026 | Updated database architecture for Flyway V001–V006 and the new `metal_weight` structure. |
| 15 Dec 2026 | Documented removal of obsolete weight columns and verification of all 54 variants. |
| 16 Dec 2026 | Updated database architecture to establish Flyway as the only active schema management method; documented the existing database baseline, fresh database migration process and archived legacy SQL files. |
| 17 Dec 2026 | Added Flyway V007 (variant pricing mode and price snapshots) and the central pricing rate keys. |
| 17 Dec 2026 | Deleted the old pre-Flyway SQL files (`database/backups/legacy-sql-before-flyway-cleanup/`). `database/` now holds only `docker-compose.yml`, `backups/` (dumps) and `imports/` (catalogue CSV). |
| 23 Dec 2026 | Flyway V008 to V019 added to the lists; current version V019. V018 and V019 only add product versions, no table changes. |
| 28 Dec 2026 | "Current data" corrected to the 5 rings; tags for the menu pages added. No table changes. |
