# Project overview — Keian Luxandor

> **Last updated:** 29 Dec 2026  
> Update this file whenever a project stage is completed or an important decision changes.

## What we are building

An online store for **Keian Luxandor**, a lab-grown diamond fine jewellery brand.

- **Customer website** — customers browse rings, earrings, necklaces, pendants, bracelets and bead strands, maintain a wishlist and purchase products.
- **Admin panel** (`/admin`) — staff manage products, prices, orders, customers, offers and reports.
- **Backend API** — stores product and business data in PostgreSQL and provides it to the website and admin panel.
- **Hosting** — Microsoft Azure (planned).

## Project folders

```text
KEIAN-LUXANDOR/
├── frontend/                  Website + admin panel (Next.js, TypeScript)
│   ├── src/                   Code. Map of every folder: frontend/src/README.md
│   │   └── lib/api/           Every call to the backend. Map: frontend/src/lib/api/README.md
│   └── public/                Photos, videos, fonts, icons
├── backend/                   Spring Boot API (Java)
│   └── src/main/
│       ├── java/…/backend/    product/ settings/ auth/ security/ admin/product/ admin/settings/ common/
│       └── resources/db/migration/   Database structure (Flyway V001–V019) — the only place schema changes go
├── database/                  Local database helpers (no schema files any more)
│   ├── docker-compose.yml     Starts PostgreSQL
│   ├── backups/               Database dumps from 10–15 Dec 2026
│   └── imports/               Gold catalogue CSV used for the first import
└── docs/                      Project documentation (start at docs/README.md)
```

## Technology

| Part | Technology |
|---|---|
| Website + admin panel | Next.js 16 (App Router), React 19, TypeScript, plain CSS |
| Backend | Java 21 target, Spring Boot 4.2.0, Spring Data JPA |
| Database | PostgreSQL 17 in Docker |
| Database migrations | Flyway |
| Photos and videos | Azure Blob Storage (planned) |
| Hosting | Microsoft Azure (planned) |
| Tools | VS Code, Spring Tool Suite (STS), Docker Desktop, Git, Postman |

## Project architecture

```mermaid
flowchart TD
    A["Customer website"] --> D["Spring Boot backend API"]
    B["Admin panel"] --> D
    D --> E["Spring Data JPA / Hibernate"]
    E --> F[("PostgreSQL database")]
    G["Flyway migrations"] --> F
    H["Azure Blob Storage"] -. "Planned media storage" .-> A
    I["Microsoft Azure hosting"] -. "Planned deployment" .-> A
    I -.-> D
    I -.-> F
```

## Progress

| # | Stage | Status | Notes |
|---|---|---|---|
| 1 | Website design and pages | ✅ | Shop, checkout, account and information pages have been developed for desktop and mobile. Home page redesigned 17 Dec 2026 (US luxury look, navy buttons, new sections and product cards); 21 Dec: new button styles, wide hero banner, compact sections. 28 Dec: new colors (sage + soft sage white), new product page, ring size panel, narrower main menu. |
| 2 | Admin panel screens | 🟡 | Connected to the backend: products, categories, collections, pricing, inventory, orders, customers, inbox, newsletter, menus, banners, pages (pictures and home page products), shipping. Without a backend: Offers, Coupons, Payments, Reviews, Admin Users; Reports shows demo data. |
| 3 | Product database | ✅ | Flyway migrations V001 to V019 (banners, customers, orders, collections, menus, bag, wishlist, inbox, newsletter). See [database tables](../03-database/database-tables.md). |
| 4 | Product catalogue | 🟡 | 28 Dec 2026: 5 lab-grown diamond rings, DDLR-001 to DDLR-005, each in yellow, rose and white gold and in 9K, 14K and 18K (45 versions), with 12 photos and 3 videos each and tagged for their menu pages. The 53 products of the first import were taken out on 24 Dec (backup in `database/backups/`). No silver products yet. More follow from DDLR-006. |
| 5 | Customer Products API | ✅ | `GET /api/products`, `GET /api/products/{id}` and category filtering using `?tag=`. Existing customer API tested after the V006 migration. |
| 6 | Admin Product API | ✅ | Create, read, update, archive, restore and permanent deletion implemented and tested. Permanent deletion removes associated product records. |
| 7 | Product images and videos (database + API) | ✅ | Multiple media records, gallery ordering, primary image rules and video thumbnails are supported. Individual media deletion tested. The 5 rings have 75 photos and videos. |
| 8 | Uploading real photo and video files | 🟡 | Upload in the admin works (23 Dec 2026); files are kept by the backend. Azure Blob Storage is still to come. |
| 9 | Customers, sign-in, orders and payments (backend) | 🟡 | Accounts, addresses, orders, password reset, saved bag and wishlist done (22–23 Dec 2026). Payment provider and email service come later. |
| 10 | Website ↔ backend connection | ✅ | Products, collections, menus, pictures, accounts, orders and forms use the backend. |
| 11 | Security (Spring Security, BCrypt, JWT, roles) | 🟡 | Admin sign-in with BCrypt + JWT done 16 Dec 2026; every `/api/admin/**` endpoint needs a token. Customer sign-in is done; after 5 wrong passwords an account waits 15 minutes. Still to do: roles and staff accounts in the database. See [security](../05-security/security-documentation.md). |
| 12 | Automated tests | 🟡 | 129 frontend unit tests pass (29 Dec 2026). Backend: few automated tests; checked by hand on a copy of the database. See [testing](../06-testing/testing-documentation.md). |
| 13 | Deploy to Azure | ⬜ | Azure deployment has not started. See [deployment guide](../07-deployment/deployment-guide.md). |
| 14 | Launch | ⬜ | Launch only after security, integrations, testing and deployment are complete. See `frontend/LAUNCH-CHECKLIST.md`. |
| 16 | Jewellery pricing (central rates + calculated variant prices) | 🟡 | Rates and price modes in Admin → Pricing. The 45 versions of the 5 rings have Manual prices. |
| 15 | Exchange rate settings | 🟡 | `store_settings` and exchange-rate API functionality are documented. The table is part of the Flyway-managed database (created by V002). Verify the complete admin-to-database workflow before marking this feature fully tested. |

## Database and product weight status

The product variant weight structure has been updated.

| Field | Meaning | Unit |
|---|---|---|
| `metal_weight` | Gold or silver metal weight | Grams |
| `diamond_weight` | Total diamond weight | Carats |

The previous `gross_weight` and `net_weight` columns have been removed from the current database.

### Weight migration history

```mermaid
flowchart TD
    A["Existing product variants"] --> B["V005: Add metal_weight"]
    B --> C["Copy existing gross_weight values"]
    C --> D["Verify all 54 variants"]
    D --> E["V006: Remove gross_weight and net_weight"]
    E --> F["Current database uses metal_weight"]
```

### Verification result (15 Dec 2026, first catalogue)

| Check | Result |
|---|---:|
| Total product variants | 54 |
| Variants with `metal_weight` | 54 |
| Variants missing `metal_weight` | 0 |
| Flyway version at that time | V006 (now V019) |

Existing product selling prices were preserved during this migration.

## Next steps (as of 28 Dec 2026)

**Keian provides or decides**
1. Workshop check of the carats of DDLR-002 (1.17 ct) and DDLR-003 (1.00 ct); diamond color and clarity of all rings.
2. Next pieces: ZIP files from DDLR-006, also earrings, necklaces, pendants and bracelets.
3. Final banner photo or video, and photos that match their titles in "Where to Start".
4. Photos on a hand, of the studio and for the menu picture boxes.
5. Who pays the shipping when a ring is exchanged for another size (for "Why Keian" and the FAQ).
6. Confirm making and delivery days, returns of made-to-order pieces, who pays return shipping and US import duty, certificates, opening hours, a US phone number.
7. A US lawyer checks the policy pages; native speakers check the translations.

**Then to build**
1. Payment (Razorpay) and US sales tax.
2. Email service: password reset, order confirmation, inbox alerts.
3. Coupons, Offers, Reviews, Admin Users with roles.
4. Azure: hosting, photo storage, security headers, launch checklist.

> **Security note:** The admin endpoints (`/api/admin/...`) need an admin sign-in (JWT) since 16 Dec 2026, and sign-in stops for 15 minutes after 5 wrong passwords, but there are no staff roles yet. Keep them off the public internet until the security checklist is done.

## Open decisions

| Question | Status |
|---|---|
| Shop currency | ✅ USD display. Database product prices remain in INR and are converted using an exchange rate. |
| Gold purity sold | ✅ 9K, 14K and 18K on every product (23 Dec 2026). Do not add 22K unless the product specification changes. |
| Silver catalogue | 🟡 No silver products yet. Decide whether Keian makes these pieces in 925 silver. |
| 9K, 14K and 18K weights | 🟡 From the design sheets; for 9K the sheet's 10K weight is used. Workshop to confirm. |
| Photo and video storage | 🟡 Upload works, files are kept by the backend. Azure Blob Storage is selected for the live website. |
| Several images and videos per product | ✅ Supported by the database and backend. |
| When to add security | ✅ Before any public launch. |
| When to connect the admin panel | ✅ Done, except Offers, Coupons, Payments, Reviews and Admin Users. |
| Menu collections (Engagement, Wedding, Gifts...) | 🟡 The 5 rings are on their menu pages (28 Dec 2026). Pages for shapes, styles and pieces Keian does not have yet stay empty and stay in the menu. |
| Return policy | ⬜ Confirm the advertised 15-day return policy before launch. |
| Automatic database updates | ✅ Flyway is now used for backend database migrations. |
| Azure region and monthly budget | ⬜ Decide before deployment. See [Azure architecture](../02-architecture/azure-architecture.md). |
| Product pricing calculation | 🟡 Formula built (metal + diamond + making charge per gram). Still to decide: the actual rates, whether prices should follow rate changes automatically, and rates for other diamond qualities. |

## Documents

See the [documentation index](../README.md).

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Documentation folder created. |
| 3 Dec 2026 | Gold catalogue imported (53 products); metal "Gold" renamed "Yellow Gold"; SKU format `KL-PND-YG18-001`; `product_seo` table added. |
| 7 Dec 2026 | `short_description` added and filled for all 53 products. |
| 7 Dec 2026 | Decided: sell 14K and 18K; photos and videos in Azure Blob Storage; currency USD. |
| 7 Dec 2026 | Backend created in `backend/` (Spring Boot 4.2.0, Java 21 target) and connected to PostgreSQL. Customer Products API serves 53 products. |
| 9 Dec 2026 | Admin Product API built and tested (create, read, update, archive). Test product 54 archived. |
| 10 Dec 2026 | Frontend moved to `frontend/` and reorganised. |
| 10 Dec 2026 | Legacy database updates 001 and 002 applied; media support added. |
| 11 Dec 2026 | Documentation checked against the code and reorganised. Legacy database update 003 applied; placeholder media records removed from product 1. |
| 14 Dec 2026 | Website fixes and design updates. Exchange-rate settings functionality documented. |
| 15 Dec 2026 | Admin product permanent deletion and restore tested. Associated product records were verified to be removed during permanent deletion. |
| 15 Dec 2026 | Flyway V005 added `metal_weight` and copied existing values. |
| 15 Dec 2026 | Flyway V006 removed obsolete `gross_weight` and `net_weight` columns after verification. All 54 variants have `metal_weight`. |
| 15 Dec 2026 | Database, API and project documentation updated to reflect the V006 schema and current product weight fields. |
| 17 Dec 2026 | Added admin sign-in (JWT), jewellery pricing and Flyway V007 progress; home page redesign. |
| 17 Dec 2026 | Project folders updated after clean-up: old SQL removed from `database/`; links to the frontend folder maps. |
| 21 Dec 2026 | Pricing screen, banner admin (waiting for backend), clean-up. |
| 22 Dec 2026 | Customer accounts, addresses, orders and password reset. |
| 23 Dec 2026 | Collections, menus, uploads, inbox, newsletter, saved bag and wishlist; US version with 9 languages; every product in 9K, 14K and 18K; new home page; Admin → Pages; banner video. |
| 24 Dec 2026 | Ring KL-RNG-YG14-042 archived: it was the same ring as 038 (same weight, diamond and prices). The website shows 52 products. |
| 28 Dec 2026 | Colors changed from navy to sage + soft sage white; new product page; ring size panel with Size Guide; guide for changing the website by hand: `frontend/WHERE-TO-CHANGE.md`. |
| 28 Dec 2026 | Home page: Why Keian, three steps in Made to Order, second photo under the mouse, arrows in Shop by Category; sage footer. The 5 rings are tagged for their menu pages; gold color pages show the right gold. Product numbers corrected to the 5 rings. |
| 29 Dec 2026 | Product page: details open in a side panel, numbers band removed. Admin: photo names by gold color (`KLJ001@Y-1.png`), Excel template and Excel import. Bigger developer guide (`frontend/WHERE-TO-CHANGE.md`). |
