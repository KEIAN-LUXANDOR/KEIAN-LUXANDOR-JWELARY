
# Backend Architecture

> **Last updated:** 23 Dec 2026  
> **Folder:** `backend/`  
> **Status:** Products, collections, menus, banners, uploads, customer accounts, orders, bag, wishlist, inbox, newsletter and settings are implemented. Payments, sending emails, coupons, offers, reviews and staff accounts are still pending.

Related: [API documentation](../04-api/api-documentation.md) · [Database architecture](../03-database/database-architecture.md) · [Testing](../06-testing/testing-documentation.md)

## 1. Technology and setup

| Item | Current setup |
|---|---|
| Language | Java 21 target (PC currently has JDK 25) |
| Framework | Spring Boot 4.2.0 |
| Data access | Spring Data JPA and Hibernate |
| Web | Spring Web MVC |
| Validation | Jakarta Validation |
| Security | Spring Security (stateless), BCrypt, JWT (jjwt) |
| Database driver | PostgreSQL JDBC |
| Build tool | Maven Wrapper (`mvnw` / `mvnw.cmd`) |
| Database | PostgreSQL 17 |
| Database name | `keian_jewellery` |
| Database migration | Flyway, current version V019 |
| Editor | Spring Tools for Eclipse (STS) 5.4 |
| Backend port | 8080 |
| Root Java package | `com.keianluxandor.backend` |

Spring Security protects every `/api/admin/**` endpoint with a JWT (one admin account, no roles yet). See [Security](../05-security/security-documentation.md).

## 2. Backend architecture

```mermaid
flowchart TD
    A["Customer website"] --> B["ProductController"]
    C["Admin panel"] --> D["AdminProductController"]
    C --> E["AdminSettingsController"]

    B --> F["ProductService"]
    D --> G["AdminProductService"]
    E --> H["StoreSettingsService"]

    F --> I["Repositories"]
    G --> I
    H --> I

    I --> J["Spring Data JPA / Hibernate"]
    J --> K[("PostgreSQL")]

    L["Flyway migrations"] --> K
    M["ApiExceptionHandler"] -. "API error responses" .-> B
    M -.-> D
    M -.-> E
```

The backend follows a feature-based layered structure.

```text
Controller → Service → Repository → PostgreSQL
              Business     JPA
              rules
```

- **Controller:** Receives HTTP requests and returns API responses.
- **Service:** Applies business rules and coordinates operations.
- **Repository:** Reads and writes database records through JPA.
- **Entity:** Represents a database table.
- **DTO / Response:** Defines the JSON received or returned by the API.

## 3. Configuration

Main configuration file:

`backend/src/main/resources/application.properties`

| Setting | Local PC | Azure |
|---|---|---|
| `server.port` | `8080` | Configurable |
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/keian_jewellery` | Set through `DB_URL` |
| `spring.datasource.username` | `keian` | Set through `DB_USER` |
| `spring.datasource.password` | From `database/.env` | Set through `DB_PASSWORD` / Key Vault |
| `spring.jpa.hibernate.ddl-auto` | `validate` | `validate` |
| `spring.jpa.open-in-view` | `false` | `false` |

Database connection settings support environment-variable overrides:

- `DB_URL`
- `DB_USER`
- `DB_PASSWORD` (no default: on your PC it is read from `database/.env`, a private file; see `database/.env.example`)

Admin sign-in settings (environment variables, **no defaults** except the token lifetime):

| Setting | Environment variable | Meaning |
|---|---|---|
| `app.security.admin.email` | `ADMIN_EMAIL` | The admin's email |
| `app.security.admin.password-hash` | `ADMIN_PASSWORD_HASH` | BCrypt hash of the admin password (never the password itself) |
| `app.security.jwt.secret` | `JWT_SECRET` | Key used to sign tokens (long random value) |
| `app.security.jwt.expiration-ms` | `JWT_EXPIRATION_MS` | Token lifetime, default `2592000000` (30 days; was 1 hour until 21 Dec 2026) |

Tests use their own values in `src/test/resources/application.properties`.

Do not put real credentials, passwords or keys in documentation or source control.

### Hibernate schema validation

The backend uses:

```properties
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
```

Hibernate checks whether the entity mappings match the database structure when the application starts.

Hibernate does not create or update the database schema automatically.

### Time zone

`BackendApplication.java` sets the default JVM time zone to UTC before Spring starts.

This avoids the Windows `Asia/Calcutta` time-zone compatibility issue encountered during PostgreSQL testing.

Log timestamps ending in `Z` represent UTC.

## 4. Database migrations

Database changes are managed using Flyway.

Migration folder:

`backend/src/main/resources/db/migration/`

### Applied migrations

| Version | Migration | Purpose | Status |
|---|---|---|---|
| V001 | `V001__create_core_schema.sql` | Create core database tables | Applied |
| V002 | `V002__create_store_settings.sql` | Create store settings | Applied |
| V003 | `V003__insert_reference_data.sql` | Insert reference data | Applied |
| V004 | `V004__add_9k_gold_purities.sql` | Add 9K gold purities | Applied |
| V005 | `V005__add_metal_weight.sql` | Add `metal_weight` and copy existing gross weight values | Applied |
| V006 | `V006__remove_old_weight_columns.sql` | Remove obsolete `gross_weight` and `net_weight` | Applied |
| V007 | `V007__add_variant_pricing_snapshots.sql` | Pricing mode and price snapshot columns on `product_variants` | Applied |
| V008 | `V008__create_banners.sql` | Home page banner table | Applied |
| V009 | `V009__create_customers_and_orders.sql` | Customer accounts, addresses and orders | Applied |
| V010 | `V010__password_reset.sql` | Password reset for customers | Applied |
| V011 | `V011__product_url_slugs.sql` | Web address for every product | Applied |
| V012 | `V012__create_collections_and_menus.sql` | Collections and menus | Applied |
| V013 | `V013__gold_weight_in_descriptions.sql` | Gold weight in the automatic descriptions | Applied |
| V014 | `V014__customer_cart.sql` | Saved bag | Applied |
| V015 | `V015__customer_wishlist.sql` | Saved wishlist | Applied |
| V016 | `V016__inquiries_and_newsletter.sql` | Inbox and newsletter | Applied |
| V017 | `V017__us_spelling.sql` | US spelling in saved texts | Applied |
| V018 | `V018__add_9k_to_existing_products.sql` | A 9K version for every 14K / 18K product | Applied |
| V019 | `V019__add_missing_14k_and_18k.sql` | The missing 14K or 18K version for every product | Applied |

```mermaid
flowchart TD
    A["Backend starts"] --> B["Flyway validates migrations"]
    B --> C{"New migration available?"}
    C -->|Yes| D["Apply pending migration"]
    C -->|No| E["Use current schema"]
    D --> E
    E --> F["Hibernate validates entities"]
    F --> G["Spring Boot starts"]
```

### Important migration rules

1. Never edit a migration that has already been applied.
2. Create a new versioned Flyway migration for each future database structure or reference-data change.
3. Let Flyway apply pending migrations when the backend starts.
4. Keep Hibernate `ddl-auto=validate`.
5. Use `backend/src/main/resources/db/migration/` as the only active migration directory.
6. Do not create schema changes outside Flyway.
7. Preserve the existing Flyway migration history when backing up, restoring or moving the database.
8. Back up the database before significant migration or deployment operations.

### Fresh database initialization

Flyway is responsible for creating and updating the schema for both fresh and existing databases.

For a fresh database:

1. Create an empty PostgreSQL database.
2. Configure the backend database connection.
3. Start the Spring Boot application.
4. Flyway validates and applies the available versioned migrations.
5. Hibernate validates the resulting database structure.

Do not initialize a fresh database by manually running the former `database/schema.sql` or `database/seed-data.sql` files.

### Old manual SQL files (deleted)

They were **deleted on 17 Dec 2026** (Flyway in `backend/src/main/resources/db/migration/` replaces them; their history is in Git and in the database backups in `database/backups/`).

## 5. Project folders

The following is the logical feature structure. Refer to the actual source folders when adding or modifying classes.

```text
backend/
├── pom.xml
├── mvnw
├── mvnw.cmd
└── src/
    └── main/
        ├── resources/
        │   ├── application.properties
        │   └── db/
        │       └── migration/
        │           ├── V001__create_core_schema.sql
        │           ├── V002__create_store_settings.sql
        │           ├── V003__insert_reference_data.sql
        │           ├── V004__add_9k_gold_purities.sql
        │           ├── V005__add_metal_weight.sql
        │           ├── V006__remove_old_weight_columns.sql
        │           └── V007__add_variant_pricing_snapshots.sql
        └── java/
            └── com/keianluxandor/backend/
                ├── BackendApplication.java
                ├── common/
                │   └── ApiExceptionHandler.java
                ├── auth/
                ├── security/
                ├── category/
                ├── metal/
                ├── product/
                ├── settings/
                └── admin/
                    ├── product/
                    └── settings/
```

### Feature responsibilities

| Package | Responsibility |
|---|---|
| `common/` | Shared API exception handling |
| `category/` | Product categories |
| `metal/` | Metal types and purities |
| `product/` | Customer product API, entities, repositories and responses |
| `auth/` | Admin sign-in (`/api/auth/login`, `/api/auth/me`) |
| `security/` | Spring Security setup, JWT creation and checking, security settings |
| `settings/` | Store settings, exchange rate, jewellery pricing rates and the price calculator |
| `admin/settings/` | Admin settings endpoints |
| `admin/product/` | Admin product creation, editing, media and lifecycle management |

### Main classes

| Class | Responsibility |
|---|---|
| `BackendApplication.java` | Starts the Spring Boot application |
| `ApiExceptionHandler.java` | Handles API exceptions |
| `Product.java` | Product entity |
| `ProductVariant.java` | Product variant and pricing/weight fields |
| `ProductImage.java` | Product image and video metadata |
| `ProductSeo.java` | Product SEO data |
| `ProductController.java` | Customer product endpoints |
| `ProductService.java` | Customer product response mapping |
| `ProductResponse.java` | Customer product JSON |
| `AdminProductController.java` | Admin product endpoints |
| `AdminProductService.java` | Admin product business logic |
| `AdminProductRequest.java` | Admin product request structure |
| `AdminProductResponse.java` | Admin product response structure |
| `StoreSettingsService.java` | Store setting retrieval and updates |
| `PublicSettingsController.java` | Public settings endpoint |
| `AdminSettingsController.java` | Admin exchange-rate and jewellery pricing endpoints |
| `JewelleryPricingService.java` | Reads and saves the five central pricing rates in `store_settings` |
| `JewelleryPriceCalculator.java` | Works out metal, diamond and making cost and the total for a `CALCULATED` variant |
| `SecurityConfig.java` | Which addresses are public and which need a token; BCrypt password encoder |
| `JwtService.java` / `JwtAuthenticationFilter.java` | Creates tokens; checks the `Authorization: Bearer` header on each request |
| `SecurityProperties.java` | `app.security.*` settings |
| `AdminAuthController.java` / `AdminAuthService.java` | Admin sign-in and "who am I" |

Planned feature areas include customer authentication, staff accounts with roles, customer profiles, addresses, orders and payments. They must not be treated as implemented until their code and tests are complete.

## 6. Product and variant structure

A product can have multiple variants. Each variant can have its own metal, purity, weight, price, stock and other specifications.

### Current weight fields

| Database / API field | Meaning | Unit |
|---|---|---|
| `metal_weight` / `metalWeight` | Gold or silver metal weight | Grams |
| `diamond_weight` / `diamondWeight` | Total diamond weight | Carats |

The previous database fields `gross_weight` and `net_weight` were removed by Flyway V006.

### Weight migration

```mermaid
flowchart TD
    A["Existing gross_weight values"] --> B["V005 adds metal_weight"]
    B --> C["Existing values copied"]
    C --> D["Verify all 54 variants"]
    D --> E["V006 removes gross_weight and net_weight"]
    E --> F["Current entity and API use metal_weight"]
```

### Verified database result

| Check | Result |
|---|---:|
| Total variants | 54 |
| Variants with metal weight | 54 |
| Missing metal weight | 0 |
| Current Flyway version | V006 |

The original selling prices were preserved during the migration.

## 7. API endpoints

### Customer product endpoints

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| GET | `/api/products` | List active products | ✅ |
| GET | `/api/products?tag=rings` | Filter by category slug | ✅ |
| GET | `/api/products/{id}` | Get one active product | ✅ |

The `tag` query parameter matches a category or a product tag (since 22 Dec 2026).

### Admin product endpoints

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| GET | `/api/admin/products` | List products including draft and archived | ✅ |
| GET | `/api/admin/products/{id}` | Read product and related data | ✅ |
| POST | `/api/admin/products` | Create product | ✅ |
| PUT | `/api/admin/products/{id}` | Update product | ✅ |
| DELETE | `/api/admin/products/{id}` | Archive product | ✅ |
| PUT | `/api/admin/products/{id}/restore` | Restore archived product | ✅ |
| DELETE | `/api/admin/products/{id}/permanent` | Permanently delete product | ✅ |
| DELETE | `/api/admin/products/{productId}/media/{mediaId}` | Delete an individual media record | ✅ |

### Settings endpoints

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| GET | `/api/settings/public` | Public exchange-rate settings | Implemented |
| GET | `/api/admin/settings/exchange-rate` | Read admin exchange rate | Implemented |
| PUT | `/api/admin/settings/exchange-rate` | Update admin exchange rate | Implemented |
| GET / PUT | `/api/admin/settings/jewellery-pricing` | Read / save central pricing rates | Implemented (Admin → Pricing) |
| GET, PUT | `/api/settings/shipping` (public), `/api/admin/settings/shipping` | Shipping rules | Implemented |
| GET, PUT | `/api/settings/home-page` (public), `/api/admin/settings/home-page` | Products of "Pieces We Love" (`HomePageSettingsService`) | Implemented |
| GET, PUT | `/api/settings/site-images` (public), `/api/admin/settings/site-images` | Pictures of the header, home page and footer (`SiteImagesService`) | Implemented |
| POST | `/api/auth/login` | Admin sign-in, returns JWT | Implemented and tested |
| GET | `/api/auth/me` | Signed-in admin | Implemented and tested |

The `store_settings` table is created by Flyway V002.

The exchange-rate endpoints are implemented, but the complete admin-to-database-to-customer workflow must be verified before marking the feature fully tested.

See [API documentation](../04-api/api-documentation.md) for request and response formats.

## 8. Backend business rules

### Product status

The `status` field controls product visibility.

| Status | Meaning | Customer shop |
|---|---|---|
| `draft` | Not published | Hidden |
| `active` | Published | Visible |
| `archived` | Archived | Hidden |

The JSON `active` value is derived from the product status.

### Product deletion

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active: Publish
    Active --> Archived: Archive
    Archived --> Active: Restore
    Archived --> Deleted: Permanent delete
    Deleted --> [*]
```

- Archive keeps the product and related records.
- Restore changes an archived product back to active.
- Permanent deletion removes the product and its associated database records.

### Product variants

- Each variant must reference a valid metal type and compatible purity.
- Selling price cannot be negative.
- Stock and stock-threshold values use their configured defaults when omitted.
- A product can contain multiple variants.
- Stock equal to zero does not automatically hide a product; made-to-order products may still be available.

### Media

- Supported media types are `IMAGE` and `VIDEO`.
- Multiple media records can belong to one product.
- Gallery display order is stored.
- Only an image can be the primary image.
- A product can have at most one primary image.
- Video thumbnails are supported.
- The customer API keeps `images` for image URLs and `media` for the full media details.

Photos and videos are uploaded in the admin (`POST /api/admin/media`) and kept by the backend, served at `/media`. Azure Blob Storage is not implemented yet.

### Pricing and currency

- Product selling prices are stored in INR.
- The website displays USD using the configured `usd_to_inr` exchange rate.
- Store settings are stored in `store_settings`.
- The exchange rate has a default value of 96 when the setting is missing or invalid, according to the current service implementation.
- Each variant has `price_calculation_mode`: `CALCULATED` (new variants by default) or `MANUAL` (all variants created before V007, or when Admin chooses it).
- `CALCULATED`: selling price = gold 24K rate × karat/24 (or 925 silver rate) × metal weight + diamond rate × diamond weight + making charge per gram × metal weight. The rates used are saved on the variant (V007 snapshot).
- `MANUAL`: Admin enters the selling price; it is required and cannot be negative.
- Changing central rates does **not** reprice existing variants; they change only when saved again.

### Error handling

The shared `ApiExceptionHandler` handles API errors.

| Situation | Expected HTTP status |
|---|---|
| Missing product | 404 |
| Invalid request | 400 |
| Database constraint violation | 409 |
| Not signed in / bad or expired token | 401 |
| Insufficient permission | 403 once roles exist |

Some current 400/404 responses still use standard response bodies without a detailed explanation. See [API documentation](../04-api/api-documentation.md#errors).

### Security

All `/api/admin/**` endpoints need a valid admin JWT (401 otherwise). Public: `/api/products/**`, `/api/settings/public`, `/api/auth/login`.

Do not expose the backend admin API publicly until roles, login rate limiting, HTTPS and production secrets are done.

## 9. Run the backend locally

### Step 1 — Start PostgreSQL

From the project root:

```powershell
docker compose -f ".\database\docker-compose.yml" up -d
```

Check the container:

```powershell
docker ps --filter "name=keian-postgres"
```

### Step 2 — Start Spring Boot

Open a terminal in `backend/`:

```powershell
.\mvnw.cmd "-Duser.timezone=UTC" spring-boot:run
```

Alternatively, in STS:

1. Open the backend project.
2. Locate `BackendApplication.java`.
3. Right-click it.
4. Select **Run As → Spring Boot App**.

### Step 3 — Verify startup

The console should show that:

- Flyway migrations are validated.
- Hibernate schema validation succeeds.
- PostgreSQL connects successfully.
- Tomcat starts on port 8080.
- `BackendApplication` starts successfully.

### Step 4 — Test the customer API

Open:

`http://localhost:8080/api/products`

The backend should return the active product list.

The root address `http://localhost:8080/` may return HTTP 404. This is expected because the API endpoints are under `/api/...`.

### Step 5 — Stop the backend

Use the red Stop button in STS or press `Ctrl+C` in the terminal running Maven.

## 10. Troubleshooting

| Problem | What to check |
|---|---|
| Backend cannot connect to PostgreSQL | Docker container status, port 5432 and database credentials |
| Flyway migration fails | Migration filename, SQL syntax and Flyway history |
| Hibernate schema-validation error | Entity mappings versus the current database schema |
| Port 8080 already in use | Another backend process may still be running |
| Product endpoint returns 404 | Product ID and active status |
| Admin request returns 409 | Duplicate SKU, invalid variant or another database constraint |
| API response contains an unexpected field | Check the response DTO and service mapping |

For database schema issues, create a new Flyway migration where required. Do not try to fix an existing Flyway-managed database by rerunning archived SQL files or manually recreating the entire schema.

## 11. Build progress

| # | Work | Status |
|---|---|---|
| 1 | Spring Boot setup and PostgreSQL connection | ✅ |
| 2 | Customer Products API | ✅ |
| 3 | Product entities, variants, status, stock and tags | ✅ |
| 4 | Admin Product API | ✅ |
| 5 | Status-based visibility and database constraint handling | ✅ |
| 6 | Product images and videos | ✅ |
| 7 | Individual media deletion | ✅ |
| 8 | Product archive, restore and permanent deletion | ✅ |
| 9 | Flyway migrations through V019 | ✅ |
| 10 | Replace gross/net weight fields with metal weight | ✅ |
| 11 | Customer and admin API weight-field verification | ✅ |
| 12 | Exchange-rate settings | 🟡 Implemented; complete workflow needs verification |
| 13 | Comprehensive automated backend tests | 🟡 Admin authentication integration tests (10 cases) |
| 14 | Spring Security, authentication and roles | 🟡 Sign-in + JWT done (one admin); roles pending |
| 14b | Jewellery pricing rates and calculated variant prices | 🟡 Backend done; admin screen pending |
| 15 | Customer profiles and addresses | ⬜ |
| 16 | Orders and payments | ⬜ |
| 17 | Azure Blob Storage uploads | ⬜ |

Detailed test records: [Testing documentation](../06-testing/testing-documentation.md).

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Initial backend architecture documentation. |
| 7 Dec 2026 | Spring Boot project created, PostgreSQL connected, UTC configuration and Customer Products API implemented. |
| 8 Dec 2026 | Product status, variants, stock, diamond details, tags and Admin Product API implemented. |
| 9 Dec 2026 | Admin Product API tested with Postman. |
| 10 Dec 2026 | Status-only visibility, data rules, 409 error handling and multiple product media support added. |
| 11 Dec 2026 | Backend documentation checked against implementation; product archive, restore and permanent deletion test results recorded. |
| 14 Dec 2026 | Store settings and exchange-rate API documentation added. |
| 15 Dec 2026 | Flyway V005 and V006 documented; obsolete gross/net weight fields removed; media deletion, product lifecycle, API weight fields and backend startup verification updated. |
| 16 Dec 2026 | Updated database migration guidance to use Flyway exclusively for fresh and existing databases; documented the archival-only legacy SQL backup location. |
| 17 Dec 2026 | Spring Security + JWT admin sign-in (`auth/`, `security/`), `app.security.*` settings, jewellery pricing rates and price calculator, Flyway V007, updated build progress. |
| 17 Dec 2026 | Old pre-Flyway SQL files deleted. |
| 23 Dec 2026 | Flyway V008 to V019, home page products and website pictures in `store_settings`; order items carry the name of the metal that was bought. |
