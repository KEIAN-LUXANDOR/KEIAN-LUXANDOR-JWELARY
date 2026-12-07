# Backend architecture

> **Last updated:** 3 Dec 2026 · Folder: `backend/` · **Status: not started**

## Plan

| Item | Choice |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot 3 (Spring Web, Spring Data JPA, Spring Security, Validation) |
| Build tool | Maven |
| Database | PostgreSQL 17 (`database/`) |
| Database changes | Flyway migration files (`src/main/resources/db/migration`) — recommended so every PC and Azure get the same tables |
| Editor | Spring Tool Suite (STS) |
| Port | 8080 |

## Suggested folders (one folder per feature)

```
backend/
├── pom.xml
└── src/main/java/com/keianluxandor/backend/
    ├── product/      Product, ProductVariant, ProductImage, controller, service, repository
    ├── category/
    ├── metal/        metal types + purities
    ├── customer/     profile, addresses
    ├── auth/         sign-in, register, tokens
    ├── order/
    ├── payment/
    ├── admin/        /api/admin/... endpoints
    └── common/       errors, settings
```

Each feature has the same layers:

```
Controller  →  Service  →  Repository  →  Database
(web address)  (rules)     (SQL / JPA)
```

## Rules

- The website expects the JSON shapes listed in [../04-api/api-documentation.md](../04-api/api-documentation.md).
- Missing item → `404`; invalid input → `400` with a message; not signed in → `401`; no permission → `403`.
- Passwords and keys come from environment variables, never from the code.
- Every `/api/admin/...` request checks the admin's token and permission.

## Run on your PC (once built)

1. Start the database: in `database/` run `docker compose up -d`.
2. Open the backend in STS → **Run As › Spring Boot App**.
3. Check http://localhost:8080/api/health.

## Build order

| Step | Status |
|---|---|
| 1. Project setup + database connection | ⬜ |
| 2. Products API (read) | ⬜ |
| 3. Import `product-catalogue.csv` | ⬜ |
| 4. Customer register / sign-in | ⬜ |
| 5. Addresses, orders | ⬜ |
| 6. Payments | ⬜ |
| 7. Admin API | ⬜ |
| 8. Photo / video upload | ⬜ |
