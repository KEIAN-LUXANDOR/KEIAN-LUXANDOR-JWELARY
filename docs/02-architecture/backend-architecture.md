# Backend architecture

> **Last updated:** 7 Dec 2026 · Folder: `backend/` · **Status: in progress** (products read API working; admin API and sign-in still to build)

## Setup

| Item | Choice |
|---|---|
| Language | Java 21 (the project targets 21; the PC has JDK 25, which builds it) |
| Framework | Spring Boot 4.2.0 |
| Starters | Spring Web MVC, Spring Data JPA, Validation, PostgreSQL Driver (Spring Security added later for sign-in) |
| Build tool | Maven (`mvnw` included, no separate install needed) |
| Database | PostgreSQL 17 (`database/`), database `keian_jewellery` |
| Database changes | Tables are created by `database/schema.sql`. Spring only **checks** them (`ddl-auto=validate`) and never changes them. Flyway may replace `schema.sql` later. |
| Editor | Spring Tools for Eclipse (STS) 5.4 |
| Port | 8080 |
| Created with | STS › New › Spring Starter Project (group `com.keianluxandor`, artifact `backend`, package `com.keianluxandor.backend`) |

## Settings (`src/main/resources/application.properties`)

| Setting | Value on your PC | On Azure |
|---|---|---|
| `server.port` | 8080 | |
| `spring.datasource.url` | `${DB_URL:jdbc:postgresql://localhost:5432/keian_jewellery}` | set `DB_URL` |
| `spring.datasource.username` | `${DB_USER:keian}` | set `DB_USER` |
| `spring.datasource.password` | `${DB_PASSWORD:keian-dev-password}` | set `DB_PASSWORD` (from Key Vault) |
| `spring.jpa.hibernate.ddl-auto` | `validate` — Spring checks the tables but never changes them | same |
| `spring.jpa.open-in-view` | `false` | same |

`${DB_URL:...}` means: use the `DB_URL` setting if it exists, otherwise the value after `:`.

**Time zone:** `BackendApplication.java` sets the backend to **UTC** before Spring starts. Windows reports the old zone name `Asia/Calcutta`, which PostgreSQL 17 in Docker rejects (`invalid value for parameter "TimeZone"`). Log times therefore end in `Z` (UTC): 05:03Z = 10:33 IST.

## Folders (one folder per feature)

```
backend/
├── pom.xml
├── mvnw, mvnw.cmd                    Maven wrapper
└── src/main/
    ├── resources/application.properties
    └── java/com/keianluxandor/backend/
        ├── BackendApplication.java   ✅ starts the backend (UTC time zone)
        ├── category/   Category                                 ✅
        ├── metal/      MetalType, Purity                        ✅
        ├── product/    Product, ProductVariant,                 ✅
        │               ProductRepository, ProductService,
        │               ProductResponse, ProductController
        ├── customer/   profile, addresses                       ⬜
        ├── auth/       sign-in, register, tokens                ⬜
        ├── order/                                               ⬜
        ├── payment/                                             ⬜
        ├── admin/      /api/admin/... endpoints                 ⬜
        └── common/     errors, settings                         ⬜
```

Each feature has the same layers:

```
Controller  →  Service  →  Repository  →  Database
(web address)  (rules)     (SQL / JPA)
```

**Entities** (`@Entity`) are Java classes that map one table each: one field = one column. Because of `ddl-auto=validate`, every field must match its column type exactly, or the backend refuses to start and names the column.

## Rules

- The website expects the JSON shapes listed in [../04-api/api-documentation.md](../04-api/api-documentation.md).
- Prices are sent together with their currency (`"price": 162374, "currency": "INR"`). The shop sells in **USD**; how USD prices are set is still to decide.
- Missing item → `404`; invalid input → `400` with a message; not signed in → `401`; no permission → `403`.
- Passwords and keys come from environment variables, never from the code.
- Every `/api/admin/...` request checks the admin's token and permission.
- **Delete** in the admin panel should archive (`is_active = false`) rather than remove rows, so orders never lose their product.

## Run on your PC

1. Check the database is running: `docker ps --filter "name=keian-postgres"` → `Up … (healthy)`. If not: in `database/` run `docker compose up -d`.
2. In STS: right-click `BackendApplication.java` → **Run As › Spring Boot App**.
3. The Console should end with `Tomcat started on port 8080` and `Started BackendApplication`.
4. Open http://localhost:8080/api/products — the 53 products as JSON. (http://localhost:8080 itself shows a "Whitelabel Error Page" 404; that's normal.)
5. Stop: red ⏹ button in the STS Console.

## Build order

| Step | Status |
|---|---|
| 1. Project setup + database connection | ✅ 7 Dec 2026 |
| 2. Products API (read): `GET /api/products`, `GET /api/products/{id}` | ✅ 7 Dec 2026 (see `04-api`) |
| 3. Product catalogue in the database | ✅ 53 gold products imported with SQL (see `03-database`) |
| 4. Customer register / sign-in | ⬜ |
| 5. Addresses, orders | ⬜ |
| 6. Payments | ⬜ |
| 7. Admin API (add, edit, archive products …) | ⬜ |
| 8. Photo / video upload (Azure Blob Storage) | ⬜ |

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Plan written |
| 7 Dec 2026 | Project created (Spring Boot 4.2.0, Java 21), connected to PostgreSQL, UTC time-zone fix |
| 7 Dec 2026 | Entities Category, MetalType, Purity, Product, ProductVariant; products read API working |
