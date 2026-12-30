# Testing

> **Last updated:** 29 Dec 2026  
> **This is the central record for project test results.** Other documents should link here instead of duplicating detailed test records.

Related: [API documentation](../04-api/api-documentation.md) · [Database tables](../03-database/database-tables.md) · [Database architecture](../03-database/database-architecture.md)

## 1. How to run the tests

### Website and admin panel (`frontend/`)

Run these commands from the `frontend/` folder.

| Command | Checks |
|---|---|
| `npm run typecheck` | TypeScript types |
| `npm run lint` | Code style |
| `npm run build` | Production build and related checks |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:e2e` | Browser-based admin tests (Playwright) |

First-time Playwright setup:

```powershell
npx playwright install chromium
```

Test locations include:

| Folder | Tests |
|---|---|
| `frontend/src/test/admin/components/` | ConfirmDialog, DataTable, StatusBadge, TagInput |
| `frontend/src/test/admin/features/` | Analytics, auth and permissions, marketing, mock data, pricing, product utilities, photo names, Excel and CSV import |
| `frontend/src/test/admin/e2e/` | Admin browser tests |

The shop pages still need broader automated test coverage.

### Backend (`backend/`)

Run from the `backend/` folder.

```powershell
.\mvnw.cmd test
```

To compile the backend without running tests:

```powershell
.\mvnw.cmd "-Duser.timezone=UTC" -DskipTests compile
```

To start the backend:

```powershell
.\mvnw.cmd "-Duser.timezone=UTC" spring-boot:run
```

The backend requires the local PostgreSQL database to be running.

Flyway validates migration history and applies pending migrations during application startup.

In Spring Tool Suite (STS), you can also right-click the project and select **Run As → Maven test**.

The existing basic Spring Boot test is `BackendApplicationTests`. Comprehensive automated tests for the product and admin APIs are still required.

Planned backend test coverage:

| Type | Tool | Example |
|---|---|---|
| Unit | JUnit 5 + Mockito | Product mapping, weight and price calculations |
| API | Spring Boot Test + MockMvc | Unknown product returns 404; admin create returns 201 |
| Database | Testcontainers (PostgreSQL) | Duplicate variant is rejected |
| Integration | Spring Boot Test | Product create, update, archive, restore and deletion |

### API manual testing

1. Start Docker Desktop and the PostgreSQL container.
2. Start the backend from `backend/`.
3. Send requests using Postman or PowerShell.
4. Check both the HTTP response and the corresponding database records.
5. Use temporary test SKUs beginning with `KL-TEST-`.
6. Clean up temporary records after testing.

See the [API documentation](../04-api/api-documentation.md) for the endpoint list and request formats.

## 2. Testing workflow

```mermaid
flowchart TD
    A["Make a code or database change"] --> B["Compile or validate"]
    B --> C["Run relevant automated tests"]
    C --> D["Start backend if required"]
    D --> E["Test API responses"]
    E --> F["Verify PostgreSQL data"]
    F --> G["Record results in this document"]
    G --> H["Update related documentation"]
```

A successful compilation does not mean that API behaviour, database persistence or the complete feature has been tested. Record each type of verification separately.

## 3. Customer Products API — 7 Dec 2026

| Test | Request | Expected | Result |
|---|---|---|---|
| Product list | `GET /api/products` | 53 active products | ✅ |
| Category filter | `GET /api/products?tag=pendants` | Pendants only | ✅ 4 products |
| Unknown product | `GET /api/products/999` | HTTP 404 | ✅ |
| Product JSON | `GET /api/products/1` | Product and variants returned | ✅ |

Catalogue value recorded at import: INR 5,495,423 for 53 products.

## 4. Admin Product API — 9 Dec 2026

Original test product:

- ID: `54`
- SKU: `KL-TEST-PND-YG18-001`
- Category: Pendants
- Metal: 18K Yellow Gold
- Original test values: gross weight 2.500 g, net weight 2.000 g, diamond weight 0.500 ct.
- Variant ID: 54
- SEO ID: 54

The gross and net weight fields above describe the historical test record and are not current database fields.

| # | Request | Expected | Result |
|---|---|---|---|
| 1 | `POST /api/admin/products` | Product created as draft with variant and SEO | ✅ |
| 2 | `GET /api/admin/products/54` | Product returned | ✅ |
| 3 | `PUT /api/admin/products/54` | Product details and price updated | ✅ |
| 4 | `DELETE /api/admin/products/54` | Product archived, not physically deleted | ✅ |
| 5 | `GET /api/admin/products/54` | Archived product still returned by admin API | ✅ |

Product 54 remains archived. It is not a permanently deleted product.

## 5. Product archive, restore and permanent deletion

Temporary test products were used. Existing catalogue products were not used for destructive tests.

### Test product ID 55

SKU: `KL-TEST-DELETE-20261211-001`

| Test | Expected | Result |
|---|---|---|
| Create temporary product | Product created | ✅ |
| `DELETE /api/admin/products/55/permanent` | HTTP 204 | ✅ |
| `GET /api/admin/products/55` | HTTP 404 | ✅ |
| Check `products` | No row for ID 55 | ✅ |
| Check `product_variants` | No associated rows | ✅ |
| Check `product_images` | No associated rows | ✅ |
| Check `product_seo` | No associated rows | ✅ |
| Check `product_tags` | No associated rows | ✅ |

### Test product ID 56

SKU: `KL-TEST-RESTORE-20261211-001`

| # | Request or action | Expected | Result |
|---|---|---|---|
| 1 | Create temporary product | Product created with variant and tags | ✅ |
| 2 | `DELETE /api/admin/products/56` | Status becomes `archived` | ✅ |
| 3 | `GET /api/admin/products/56` | Archived product still available to admin | ✅ |
| 4 | `PUT /api/admin/products/56/restore` | Status changes to `active` | ✅ |
| 5 | Check restored product | Variant, price, stock and tags preserved | ✅ |
| 6 | `DELETE /api/admin/products/56/permanent` | HTTP 204 | ✅ |
| 7 | `GET /api/admin/products/56` | HTTP 404 | ✅ |

### Verified lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active: Publish
    Active --> Archived: Archive
    Archived --> Active: Restore
    Archived --> PermanentlyDeleted: Permanent delete
    PermanentlyDeleted --> [*]
```

- **Archive:** Changes the product status to `archived`; the record remains in the database.
- **Restore:** Changes the product status back to `active`; existing product information is preserved.
- **Permanent deletion:** Removes the product and its associated database records.

Both temporary test products, IDs 55 and 56, were permanently deleted and verified. Product 54 remains archived.

## 6. Product images and videos — 10–15 Dec 2026

Product used for media testing: ID `1`, SKU `KL-PND-YG18-001`.

### Media functionality — 10 Dec

Original test media records:

| Media ID | Type | Order | Main image |
|---|---|---:|---|
| 1 | IMAGE | 1 | No |
| 2 | VIDEO | 2 | No |
| 3 | IMAGE | 3 | Yes |
| 4 | VIDEO | 4 | No |

| Test | Expected | Result |
|---|---|---|
| Add images and videos | Multiple records saved for one product | ✅ |
| Shop API `media` | Media details returned, including ID, type, URL, thumbnail, alt text, order and main flag | ✅ |
| Shop API `images` | Image links only | ✅ |
| Switch main image (1 → 3) | Only image 3 is primary | ✅ |
| IMAGE → VIDEO | Type updated and thumbnail saved | ✅ |
| VIDEO → IMAGE | Type updated and video thumbnail cleared | ✅ |
| Change gallery order | New order saved | ✅ |
| Check PostgreSQL | Records match API response | ✅ |

The original test links used `example.com` placeholders. Real file uploads, browser playback and Azure Blob Storage were not tested.

### Placeholder media cleanup — 11 Dec

Historical cleanup script:

`003-remove-test-media.sql` (old manual update, deleted 17 Dec 2026)

This script was part of the former manual SQL update process. It has been archived and must not be executed again. The cleanup was tested on a separate PostgreSQL test database before being applied to the original local database.

| Check | Expected | Result |
|---|---|---|
| Test cleanup migration | Placeholder records deleted | ✅ |
| Verify test database | No placeholder media records | ✅ |
| Verify original database before cleanup | Four original records still present | ✅ |
| Back up original database | Backup created | ✅ |
| Apply cleanup to original database | Four placeholder records removed | ✅ |
| Verify product 1 | No placeholder media records | ✅ |

Backup recorded:

`database/backups/keian_jewellery_before_migration_003.sql`

Backup size: 55,452 bytes.

### Individual media deletion — 15 Dec

After the backend was restarted, individual media deletion was tested using product ID 1.

| Test | Expected | Result |
|---|---|---|
| `DELETE /api/admin/products/1/media/5` | HTTP 204 | ✅ |
| `DELETE /api/admin/products/1/media/6` | HTTP 204 | ✅ |
| Check product 1 media records | No remaining media rows | ✅ |

**Current state:** Product 1 has zero `product_images` records. The media table and API functionality remain in place.

Still not tested:

- Real image and video uploads.
- Browser playback with real media URLs.
- Azure Blob Storage integration.

## 7. Database testing

### Legacy database update 001 — 10 Dec

Historical manual SQL update:

`001-fix-constraints.sql` (old manual update, deleted 17 Dec 2026)

This update was tested on a separate PostgreSQL database before being applied to the local database. Its SQL file is now archived. Do not execute it again; future database changes must use Flyway migrations.

| Test | Expected | Result |
|---|---|---|
| Fresh schema versus updated schema | Matching database structure | ✅ |
| Rose Gold + purity 925 | Combination rejected | ✅ |
| Rose Gold + 18K | Combination allowed | ✅ |
| Second primary image for one product | Rejected | ✅ |
| Duplicate variant | Rejected | ✅ |
| Invalid status `live` | Rejected | ✅ |
| Update product | `updated_at` changes automatically | ✅ |
| Existing data violates a rule | Update stops and identifies the issue | ✅ |
| Apply update 001 twice | No error | ✅ |

### Legacy database update 002 — 10 Dec

Historical manual SQL update:

`002-product-media-support.sql` (old manual update, deleted 17 Dec 2026)

Media support and related database rules were tested through the backend and PostgreSQL.

The corresponding schema changes were also included in the former `database/schema.sql` for fresh database installations at that time.

Both the old schema file and update script are now archived. Fresh database installations must use Flyway V001–V006 rather than the archived SQL files.

### Legacy database update 003 — 11 Dec

Historical placeholder media cleanup was tested separately and then applied to the original local database after a backup.

The archived script is retained for historical reference. See the media cleanup results above.

### Current Flyway migration testing — 15 Dec

The current backend database uses Flyway migrations exclusively.

**Fresh database test:**

| Migration | Purpose | Result |
|---|---|---|
| V001 | Create core schema | ✅ Applied |
| V002 | Create store settings | ✅ Applied |
| V003 | Insert reference data | ✅ Applied |
| V004 | Add 9K gold purities | ✅ Applied |
| V005 | Add `metal_weight` and copy existing gross weights | ✅ Applied |
| V006 | Remove obsolete `gross_weight` and `net_weight` columns | ✅ Applied |

All six migrations completed successfully on a fresh database.

**Existing database test:**

The existing local database had its original schema before Flyway adoption. Flyway was configured with a baseline record and then applied the subsequent migrations.

| History record | Purpose | Result |
|---|---|---|
| Baseline | Existing database before Flyway adoption | ✅ |
| V002 | Create store settings | ✅ Applied |
| V003 | Insert reference data | ✅ Applied |
| V004 | Add 9K gold purities | ✅ Applied |
| V005 | Add `metal_weight` and copy existing gross weights | ✅ Applied |
| V006 | Remove obsolete `gross_weight` and `net_weight` columns | ✅ Applied |

**Important:** V001 was executed on the fresh database, not on the already-existing database. The existing database used the baseline record instead.

Flyway startup log confirmed:

- Migration validation succeeded.
- The existing database was at version 005 before the latest migration.
- Migration to version 006 succeeded.
- The schema is now at version 006.
- Spring Boot started successfully.

### Weight migration verification — 15 Dec

Database query:

```sql
SELECT
    COUNT(*) AS total_variants,
    COUNT(metal_weight) AS variants_with_metal_weight,
    COUNT(*) FILTER (
        WHERE metal_weight IS NULL
    ) AS missing_metal_weight
FROM product_variants;
```

Result:

| Check | Result |
|---|---:|
| Total variants | 54 |
| Variants with `metal_weight` | 54 |
| Missing `metal_weight` | 0 |

Column verification confirmed that `metal_weight` is present and the old `gross_weight` and `net_weight` columns are absent from `product_variants`.

### Current weight structure

| Field | Meaning | Unit |
|---|---|---|
| `metal_weight` | Gold or silver metal weight | Grams |
| `diamond_weight` | Total diamond weight | Carats |

The original product selling prices were preserved during migration.

## 8. Backend verification — 15 Dec

### Compilation

Command run from `backend/`:

```powershell
.\mvnw.cmd "-Duser.timezone=UTC" -DskipTests compile
```

Result:

- `BUILD SUCCESS`
- 30 source files compiled.
- Compilation completed successfully.

This was a compile-only check; it did not execute the automated test suite.

### Backend startup

Command:

```powershell
.\mvnw.cmd "-Duser.timezone=UTC" spring-boot:run
```

Result:

- PostgreSQL connection successful.
- Flyway validation and migration successful.
- Hibernate initialized.
- Spring Boot started successfully.

### Customer and admin API verification

Product used: ID `1`.

| API | Field | Verified value |
|---|---|---|
| Customer API | `metalWeight` | 8.430 g |
| Customer API | `diamondWeight` | 3.500 ct |
| Customer API | `price` | INR 162374.00 |
| Customer API | `currency` | INR |
| Admin API | `metalWeight` | 8.430 g |
| Admin API | `diamondWeight` | 3.500 ct |
| Admin API | `sellingPrice` | INR 162374.00 |

Both APIs returned the new `metalWeight` field after V006. The old `grossWeight` and `netWeight` fields are no longer part of the current response structure.

The existing `makingCharge` value was null for this product variant. It was not changed during testing.

## 9. Frontend test results

### Historical results — 10 Dec

| Check | Result |
|---|---|
| Frontend typecheck | ✅ |
| Frontend lint | ✅ |
| Frontend build | ✅ |
| Unit tests | ✅ 49 passed |

### Frontend checks — 14 Dec

| Check | Result |
|---|---|
| Application TypeScript check | ✅ 0 application-code errors |
| Test-file typecheck | 🟡 Test dependencies were missing from `node_modules` |
| ESLint on `src` | ✅ |
| `npm test` | Not run successfully; Vitest/testing-library dependencies were unavailable |
| `npm run build` | Not run |

The 14 Dec results must not be treated as a fresh successful production build.

### Manual browser checks — 14 Dec

The following website behaviour was checked on desktop and a 375 px phone screen:

- Prices displayed in USD.
- Gold category pages included the intended metal options.
- Search displayed real products.
- Collection pages displayed available products or their current curation state.
- Product pages showed real metal options.
- Products with zero reviews did not show fabricated star ratings.
- Product names appeared in browser tab titles.
- Ring cards displayed "Choose Size".
- Bag-to-checkout flow carried size and price.
- Old INR prices in the bag were refreshed to USD.
- No horizontal overflow was found across the 22 checked pages.

Result: ✅ Manual checks recorded on 14 Dec.

## 10. Exchange-rate testing

The exchange-rate interface was tested in demo mode on 14 Dec.

| Test | Result |
|---|---|
| Change demo rate from 96 to 100 | ✅ |
| Observe product 50 price change from $1,191 to $1,144 | ✅ |
| Restore demo rate to 96 | ✅ |

This was a browser demo-mode test, not proof of database persistence.

The complete admin-to-database exchange-rate workflow still needs verification. Do not mark it fully tested until the settings endpoints, database storage and customer-facing price conversion have been tested together.

## 10a. Admin sign-in tests — 16 Dec 2026

**Backend:** `backend/src/test/java/com/keianluxandor/backend/auth/AdminAuthenticationIntegrationTests.java`
(run with `.\mvnw.cmd test` in `backend/`). The tests set their own admin email, hash and JWT secret.

| # | Test | Expected |
|---|---|---|
| 1 | Correct email and password | Token returned |
| 2 | Wrong password | 401 |
| 3 | Admin endpoint without token | 401 |
| 4 | Admin endpoint with valid token | Allowed |
| 5 | Token for another email | 401 |
| 6 | Customer product endpoint without token | Public (200) |
| 7 | Malformed token | 401 |
| 8 | Expired token | 401 |
| 9 | `/api/auth/me` without token | 401 |
| 10 | `/api/auth/me` with valid token | Admin email and role |

**Frontend:** `frontend/src/test/admin/features/auth-and-permissions.test.ts` (wrong credentials show
"Email or password is incorrect.").

**Result:** the tests were written on 16 Dec 2026; their run result was not recorded in these docs. Run them and add the
result to §13.

**Not tested yet:** jewellery pricing endpoints and calculated variant prices (no automated tests); Flyway V007 on a fresh database.

## 10b. Website redesign checks — 17 Dec 2026

Home page ("Direction C") and `/rings` checked in the browser at 1440 px and 375 px: header see-through on the hero and
white on hover, mega menu, all home sections, product cards, footer; no sideways scrolling on the phone.
`tsc --noEmit` 0 errors; `eslint` clean on changed files. Not run: `npm test` (vitest not installed) and `npm run build`.

## 11. Manual checks before each release

### Customer website

- [ ] Home page on desktop and mobile.
- [ ] Menus and category pages.
- [ ] Product details, variants and images.
- [ ] Real video playback.
- [ ] USD prices match INR prices and the current exchange rate.
- [ ] Bag, checkout and product availability.
- [ ] Loading and error messages when the backend is unavailable.

### Exchange rate

- [ ] Admin exchange-rate screen reads the stored rate.
- [ ] Change the rate and verify database persistence.
- [ ] Customer-facing prices update correctly.
- [ ] Invalid rate such as `0` returns HTTP 400.
- [ ] Admin screen uses real backend data rather than demo mode.

### Admin panel

- [ ] Sign-in and role permissions.
- [ ] Product list loads from the backend.
- [ ] Add and edit products.
- [ ] Archive and restore products.
- [ ] Permanently delete a temporary product after confirmation.
- [ ] Add, change and delete individual media records.
- [ ] Verify other media records remain unchanged after one is deleted.
- [ ] Verify validation and error messages.

### Orders and payments

Once implemented:

- [ ] Create a test order.
- [ ] Verify payment-provider integration.
- [ ] Test cancellation and refund flows.

## 12. Remaining tests by priority

| Priority | Area | Required verification |
|---|---|---|
| High | Exchange rate | Full admin API, database persistence and customer price conversion |
| High | Frontend | Install required dependencies and rerun typecheck, lint, tests and production build |
| High | Security | Record a run of the admin sign-in tests (§10a); 403 and role-based access once roles exist |
| High | Pricing | Jewellery pricing endpoints and `CALCULATED` prices (gold 9K/14K/18K, silver 925, no diamonds, missing rates) |
| High | Admin integration | Connect admin Products screens to the backend |
| High | Shop integration | Real backend data, prices, media and error handling |
| High | Product validation | Wrong IDs, duplicate SKU, duplicate slug and failed-save behaviour |
| Medium | Variants | Add, edit and update multiple variants |
| Medium | Automated backend tests | JUnit, MockMvc and Testcontainers |
| Medium | Database | Rollback and migration testing |
| Medium | Media | Real file upload, playback and Azure Blob Storage |
| Medium | Product tags | Save, read and filter |
| Later | Customer accounts | Registration, login and permissions |
| Later | Orders and payments | Order lifecycle, payment and refunds |

## 13. Results log

| Date | Test | Result |
|---|---|---|
| 7 Dec 2026 | Shop API: list, category filter, unknown ID and product JSON | ✅ |
| 9 Dec 2026 | Admin API: create ID 54, read, update and archive | ✅ |
| 10 Dec 2026 | Legacy database update 001 rules | ✅ |
| 10 Dec 2026 | Frontend typecheck, lint, build and 49 unit tests | ✅ |
| 10 Dec 2026 | Media add, primary image, type, thumbnail, ordering and database checks | ✅ |
| 11 Dec 2026 | Legacy update 003 tested separately and applied to original database after backup | ✅ |
| 11 Dec 2026 | Product 1 placeholder media cleanup | ✅ |
| 11 Dec 2026 | Backend Maven test: 1 test, 0 failures and 0 errors | ✅ |
| 11 Dec 2026 | Backend startup and PostgreSQL connection | ✅ |
| 11 Dec 2026 | Admin API HTTP 200 verification | ✅ |
| 11 Dec 2026 | Product ID 56 archive, restore and permanent deletion | ✅ |
| 14 Dec 2026 | Frontend application typecheck and lint | ✅ |
| 14 Dec 2026 | Browser checks across 22 pages | ✅ |
| 14 Dec 2026 | Exchange-rate browser demo-mode test | ✅ Demo only |
| 15 Dec 2026 | Flyway V005 and V006 applied successfully | ✅ |
| 15 Dec 2026 | Database verified: 54 variants, all with `metal_weight` | ✅ |
| 15 Dec 2026 | Old `gross_weight` and `net_weight` columns verified absent | ✅ |
| 15 Dec 2026 | Backend compile: 30 source files, `BUILD SUCCESS` | ✅ |
| 15 Dec 2026 | Backend startup and PostgreSQL connection after V006 | ✅ |
| 15 Dec 2026 | Customer and admin product APIs verified with `metalWeight` | ✅ |
| 15 Dec 2026 | Individual media IDs 5 and 6 deleted; product 1 verified with zero media records | ✅ |
| 15 Dec 2026 | Product ID 55 permanent deletion and associated table checks | ✅ |
| 16 Dec 2026 | Testing documentation updated to identify Flyway as the only active schema migration method and clarify archived legacy SQL history | ✅ Documentation |
| 16 Dec 2026 | Admin sign-in integration tests (10 backend cases) and frontend auth test written | ⚪ Result not recorded |
| 17 Dec 2026 | Website redesign: browser checks desktop + phone, typecheck, lint | ✅ |
| 23 Dec 2026 | Frontend unit tests: 95 of 95; typecheck, lint and production build | ✅ |
| 23 Dec 2026 | Flyway V018 / V019 on a copy: 53 of 53 products with 9K, 14K and 18K, original versions unchanged, second start adds nothing | ✅ |
| 23 Dec 2026 | The same check on the local website after the restart: 53 products, 159 versions | ✅ |
| 23 Dec 2026 | 9K and 18K on a copy: filter, product page, bag and order show the right name and price | ✅ |
| 23 Dec 2026 | Admin → Pages on a copy: pictures, logos, chosen products, "Use original", wrong places and unsafe addresses refused | ✅ |
| 23 Dec 2026 | Banner video on a copy: computer, phone automatic, phone own photo / video, pause, less-movement setting | ✅ test videos in Chromium; ⬜ real iPhone |
| 28 Dec 2026 | Sage + soft sage white: typecheck, lint (2 small warnings), production build; frontend unit tests 119 of 119 | ✅ |
| 28 Dec 2026 | Text easy to read on its color (contrast 4.5 or more) on 21 shop pages and 4 admin pages | ✅ except the white menu over the bright home banner photo |
| 28 Dec 2026 | Button texts fit in 9 languages on phone and computer; no page wider than the screen | ✅ |
| 28 Dec 2026 | Admin tables: the older mint green replaced by sage | ✅ |
| 28 Dec 2026 | Every shop button clicked on computer and phone: each one does something; same color, letters and height; fits in 9 languages | ✅ |
| 28 Dec 2026 | Footer never touches a section of the same color: 35 page checks on computer and on phone | ✅ |
| 28 Dec 2026 | Test order on a copy: size, bag, wrong ZIP code, order placed, confirmation after reload; every link on the website opens | ✅ |
| 28 Dec 2026 | Home changes (second photo, three steps, arrows) and sage footer: computer, tablet and phone; three steps in 9 languages; phones do not load the second photo | ✅ |
| 28 Dec 2026 | Local website, looking only: 19 shop pages open; 22 of 27 admin screens work, the 5 without a backend (Offers, Coupons, Payments, Reviews, Admin Users) say so; all 75 product photos and videos open | ✅ |
| 28 Dec 2026 | Tags of the 5 rings: only the tags changed (each product compared before and after); 36 listing pages show the right rings, the rose and white gold pages in the right gold | ✅ |
| 28 Dec 2026 | Test order on the local website | ⬜ to be done by Keian |
| 28 Dec 2026 | Frontend unit tests 123 of 123 (new: `goldPages.test.ts`, second photo), typecheck, production build | ✅ |
| 29 Dec 2026 | The same SKU twice, on a copy: refused in the form and by the backend, also in small letters and while the first one is archived; free again after permanent deletion | ✅ |
| 29 Dec 2026 | Photo names, on a copy: 10 photos in 4 colors and one pasted link; every photo got the right color and order | ✅ |
| 29 Dec 2026 | Import from the CSV and from the Excel template, on a copy: 2 products each, uploaded photos and links; the product page shows only the photos of the chosen gold color. Excel file saved with LibreOffice | ✅ |
| 29 Dec 2026 | Excel template opened and saved in Microsoft Excel | ⬜ to be done by Keian |
| 29 Dec 2026 | Frontend unit tests 129 of 129, typecheck, lint (2 small warnings), production build | ✅ |

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Initial testing documentation created. |
| 9 Dec 2026 | Admin Product API test results added. |
| 10 Dec 2026 | Media and frontend test results added. |
| 11 Dec 2026 | Legacy database update 001 and cleanup results, backend test results, and product lifecycle tests recorded. |
| 14 Dec 2026 | Website manual checks and exchange-rate demo-mode results added. |
| 15 Dec 2026 | Flyway V005 and V006 migration results, weight verification, backend compilation and startup, API field checks and media deletion tests recorded. |
| 16 Dec 2026 | Clarified fresh and existing database Flyway test paths, documented archived legacy SQL scripts, and established Flyway as the only active schema migration method. |
| 17 Dec 2026 | Added admin sign-in tests (§10a), redesign checks (§10b), pricing tests to the to-do list. |
| 17 Dec 2026 | Marked the old manual SQL update files as deleted. |
| 23 Dec 2026 | Results of 23 Dec added. |
| 28 Dec 2026 | Results of the color change added. |
| 28 Dec 2026 | Results of the evening of 28 Dec added. |
| 29 Dec 2026 | Results of 29 Dec added. |
