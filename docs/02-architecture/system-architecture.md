# System Architecture

> **Last updated:** 23 Dec 2026  
> **Status:** Local development environment is running on the PC. Azure staging and production environments have not been created.

Related: [Frontend architecture](frontend-architecture.md) · [Backend architecture](backend-architecture.md) · [Database architecture](../03-database/database-architecture.md) · [Azure plan](azure-architecture.md)

## 1. The big picture

The Keian Luxandor system uses a separate frontend, backend and database.

- **Frontend:** Next.js 16 and React 19. Contains the customer website and admin panel.
- **Backend:** Spring Boot 4.2.0. Provides customer and admin APIs.
- **Database:** PostgreSQL 17 running in Docker.
- **Database migrations:** Flyway V001–V006.
- **Cloud services:** Azure hosting, managed database and Blob Storage are planned, not yet implemented.

```mermaid
flowchart TD
    U["Customer / Staff browser"] --> FE["Next.js 16 / React 19"]
    FE --> SHOP["Customer website"]
    FE --> ADMIN["Admin panel"]

    SHOP -->|"Customer API requests"| API["Spring Boot 4.2.0"]
    ADMIN -.->|"Product API integration"| API

    API --> SERVICE["Services and business logic"]
    SERVICE --> REPO["JPA / Hibernate repositories"]
    REPO --> DB[("PostgreSQL 17<br/>keian_jewellery")]

    MIG["Flyway V001–V006"] --> DB

    FE -.-> DEMO["Browser demo data<br/>for unfinished admin features"]

    API -.->|"Future file storage"| BLOB["Azure Blob Storage"]
    FE -.->|"Future deployment"| HOST["Azure hosting"]
    API -.->|"Future deployment"| HOST
    DB -.->|"Future migration"| CLOUDDB["Managed cloud database"]
```

### Local application addresses

| Component | Technology | Local address |
|---|---|---|
| Customer website | Next.js 16 / React 19 | `http://localhost:5173` |
| Admin panel | Next.js admin routes | `http://localhost:5173/admin` |
| Backend API | Spring Boot 4.2.0 | `http://localhost:8080` |
| PostgreSQL | PostgreSQL 17 in Docker | `localhost:5432` |

The customer website and admin panel are part of the same Next.js application.

The backend is a separate Spring Boot application. PostgreSQL runs in Docker.

## 2. What is connected today

| Connection | Current status |
|---|---|
| Shop product pages → `GET /api/products` | ✅ Implemented and tested |
| Shop search → backend products | ✅ Implemented |
| Shop category pages → product API | ✅ Category slug filtering implemented |
| Shop prices → `GET /api/settings/public` | 🟡 Exchange-rate integration implemented; full workflow needs verification |
| Admin pricing → `/api/admin/settings/exchange-rate` | 🟡 Endpoint and frontend integration implemented; full persistence workflow needs verification |
| Admin sign-in → `/api/auth/login` (through Next.js, httpOnly cookie) | ✅ Implemented and tested (one admin account, JWT) |
| Jewellery pricing rates → `/api/admin/settings/jewellery-pricing` | ✅ Admin → Pricing |
| Customer sign-in, addresses, orders, bag and wishlist | ✅ Connected (22–23 Dec 2026) |
| Customer payments | ⚪ Not connected; orders wait as "Awaiting Payment" (Razorpay planned) |
| Emails to customers and staff | ⚪ No email service yet |
| Admin product management | ✅ Connected |
| Collections, menus, banners, website pictures, home page products, inbox, newsletter | ✅ Connected |
| Offers, coupons, payments, reviews, admin users | ⚪ No backend endpoints yet; these screens say "Not connected yet" |
| Backend → PostgreSQL | ✅ Connected and tested |
| Flyway database migrations | ✅ V001–V019 |
| Product images and videos | ✅ Upload in the admin, stored by the backend, served at `/media`; most product photos still have to be added |
| Azure Blob Storage | ⚪ Not implemented |
| Azure hosting | ⚪ Not started |

**Important distinctions:**

- A backend endpoint existing does not mean the frontend is fully connected to it.
- Frontend demo data is not saved in PostgreSQL.
- Admin requests go browser → Next.js server (adds the token from the httpOnly cookie) → backend, which checks the JWT on every `/api/admin/**` call.

## 3. How a customer request travels

Example: customer opens the Rings page.

1. The customer opens `/rings`.
2. The Next.js application renders the Rings page.
3. The website requests `GET /api/products?tag=rings`.
4. The frontend API client communicates with the backend using `BACKEND_URL`.
5. Spring Boot checks the request and calls the product service.
6. The repository retrieves active products from PostgreSQL.
7. The backend returns product JSON.
8. The frontend displays the returned products.

```mermaid
sequenceDiagram
    participant U as Customer browser
    participant N as Next.js
    participant S as Spring Boot
    participant R as JPA Repository
    participant D as PostgreSQL

    U->>N: Open /rings
    N->>S: GET /api/products?tag=rings
    S->>R: Find active products
    R->>D: SQL query
    D-->>R: Product records
    R-->>S: Product entities
    S-->>N: Product JSON
    N-->>U: Render product listing
```

The `tag` parameter matches a category, such as `rings`, or a product tag, such as `gifts` (since 22 Dec 2026).

## 4. Main application responsibilities

### Frontend

Folder: `frontend/`

- Customer shop pages and navigation.
- Admin interface and management screens.
- Responsive layouts and shared design system.
- Product display and search.
- Price formatting and currency conversion.
- API clients and demo-data fallback features.

### Backend

Folder: `backend/`

- Customer product endpoints.
- Admin product management.
- Product variants and specifications.
- Product image and video metadata.
- Product archive, restore and permanent deletion.
- Store settings and exchange-rate endpoints.
- API validation and error handling.

### Database

Folder: `database/`

- PostgreSQL Docker configuration.
- Current schema reference.
- Database documentation and backups.
- Database relationships and setup instructions.

Flyway migrations are stored inside:

`backend/src/main/resources/db/migration/`

## 5. Database architecture and current state

| Item | Current configuration |
|---|---|
| Database | `keian_jewellery` |
| Engine | PostgreSQL 17 |
| Docker container | `keian-postgres` |
| Local port | 5432 |
| Docker volume | `keian-db` |
| Flyway version | V006 |
| Hibernate schema mode | `validate` |

### Database migration history

| Migration | Purpose |
|---|---|
| V001 | Core database schema |
| V002 | Store settings |
| V003 | Reference data |
| V004 | 9K gold purities |
| V005 | Add `metal_weight` and copy old weight values |
| V006 | Remove obsolete `gross_weight` and `net_weight` columns |
| V007 | Variant pricing mode and price snapshots |
| V008 | Home page banner table |
| V009 | Customer accounts, addresses and orders |
| V010 | Password reset for customers |
| V011 | Web address for every product |
| V012 | Collections and menus |
| V013 | Gold weight in the automatic descriptions |
| V014 | Saved bag |
| V015 | Saved wishlist |
| V016 | Inbox and newsletter |
| V017 | US spelling in saved texts |
| V018 | A 9K version for every 14K / 18K product |
| V019 | The missing 14K or 18K version for every product |

```mermaid
flowchart TD
    A["Backend startup"] --> B["Flyway validation"]
    B --> C["Apply pending migrations"]
    C --> D["PostgreSQL current schema"]
    D --> E["Hibernate schema validation"]
    E --> F["Backend ready"]
```

### Current product weight fields

| Field | Meaning | Unit |
|---|---|---|
| `metal_weight` | Gold or silver metal weight | Grams |
| `diamond_weight` | Total diamond weight | Carats |

The previous `gross_weight` and `net_weight` database columns have been removed.

### Verified database state

- 54 product variants.
- All 54 variants have `metal_weight`.
- No missing metal-weight values.
- Product selling prices were preserved during the weight migration.
- Product 1 currently has no media records following the media deletion tests.

See [Database tables](../03-database/database-tables.md) and [Database relationships](../03-database/database-relationships.md).

## 6. Product media flow

The backend supports multiple media records for each product.

```mermaid
flowchart LR
    A["Admin Product API"] --> B["Product media metadata"]
    B --> C[("product_images")]
    C --> D["Customer Product API"]
    D --> E["Website gallery"]
    F["Actual image/video files"] -. "Future upload integration" .-> G["Azure Blob Storage"]
```

Current rules:

- A product can have multiple images and videos.
- Media types are `IMAGE` and `VIDEO`.
- Media records support URL, thumbnail URL, alt text, display order and optional variant association.
- Only an image can be marked primary.
- A product can have only one primary image.
- Customer JSON preserves `images` for image links and also provides `media` for full media details.

**Current limitation:** Media URLs and metadata are stored, but the backend does not upload files to cloud storage. The frontend does not yet consume the complete `media` field for its gallery.

Azure Blob Storage integration remains future work.

## 7. Website configuration

Configuration file:

`frontend/.env.local`

Copy the example file when setting up a local environment:

```powershell
Copy-Item ".\frontend\.env.example" ".\frontend\.env.local"
```

Run this command from the project root.

| Variable | Default | Purpose |
|---|---|---|
| `BACKEND_URL` | `http://localhost:8080` | Backend address |
| `NEXT_PUBLIC_CUSTOMER_API` | `false` | Controls customer API integration features |
| `NEXT_PUBLIC_ADMIN_API` | — | No longer used (admin always uses the backend since 16 Dec 2026) |
| `NEXT_PUBLIC_SITE_URL` | `https://keianluxandor.com` | Site URL for metadata and link previews |

The `NEXT_PUBLIC_*` variables are exposed to browser-side code. Never put passwords, database credentials or private API keys in them.

The build may report **NOT READY TO LAUNCH** when demo settings are enabled. This is an intentional readiness warning, not proof that the application is broken.

Check `frontend/README.md` and the actual environment configuration before changing these values.

## 8. Currency conversion

The database stores product prices in INR.

The public settings endpoint supplies the exchange rate in INR per USD:

`GET /api/settings/public`

The admin endpoint reads and updates the configured rate:

`GET /api/admin/settings/exchange-rate`

`PUT /api/admin/settings/exchange-rate`

The frontend uses the exchange rate to display product prices in USD.

```mermaid
flowchart TD
    A["Admin updates exchange rate"] --> B["Admin settings API"]
    B --> C["StoreSettingsService"]
    C --> D[("store_settings")]
    D --> E["Public settings API"]
    E --> F["Customer website"]
    F --> G["Convert INR prices to USD"]
```

The settings table was introduced by Flyway V002. No separate manual database update 004 is required.

The integration has been implemented, but verify that admin changes persist and that the customer website receives the updated value before marking the complete workflow fully tested.

## 9. Environments

| Environment | Purpose | Status |
|---|---|---|
| Local | Development and testing on the PC | ✅ In use |
| Staging | Online test environment | ⚪ Not created |
| Production | Live customer store | ⚪ Not created |

### Local startup order

1. Start PostgreSQL using Docker.
2. Start Spring Boot backend.
3. Start the Next.js frontend.
4. Verify customer and admin routes locally.

Backend:

```powershell
cd ".\backend"
.\mvnw.cmd "-Duser.timezone=UTC" spring-boot:run
```

Frontend, in a separate terminal:

```powershell
cd ".\frontend"
npm run dev
```

The development website should be available at `http://localhost:5173`.

## 10. Security and deployment readiness

The system is not ready for public production deployment.

Remaining security and operational work includes:

- ✅ Backend admin sign-in with BCrypt + JWT (done 16 Dec 2026, one account).
- Staff accounts in the database and role-based authorization (Owner / Manager / Staff).
- Login rate limiting and token revocation.
- Customer authentication and session management.
- Production secrets management.
- Cloud database configuration and access controls.
- Azure Blob Storage access policies.
- HTTPS and production domain configuration.
- Monitoring, backups and recovery procedures.
- End-to-end testing of customer and admin workflows.

Do not expose the admin API publicly until roles, rate limiting, HTTPS and production secrets are done.

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Initial system architecture documentation. |
| 10 Dec 2026 | Product media flow and implementation status added. |
| 11 Dec 2026 | Corrected customer product integration and environment settings. |
| 14 Dec 2026 | Backend search and exchange-rate integration documented. |
| 15 Dec 2026 | Updated Flyway V001–V006, current weight fields, product lifecycle, media status, frontend/backend integration, exchange-rate workflow and deployment readiness. |
| 17 Dec 2026 | Admin sign-in (JWT) and jewellery pricing added to "What is connected today"; Flyway V007; security list updated. |
| 23 Dec 2026 | Connection table and migration list brought up to date (V019). |
