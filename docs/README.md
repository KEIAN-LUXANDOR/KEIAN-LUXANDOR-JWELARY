# Keian Luxandor — Documentation

> **Last updated:** 29 Dec 2026  
> Start with the [Project overview](01-project-overview/project-overview.md). It contains the project progress, open decisions and next steps.

## Documentation structure

The following diagram shows how the project documentation is organized.

```mermaid
flowchart TD
    A["Keian Luxandor Documentation"] --> B["01 Project overview"]
    A --> C["02 Architecture"]
    A --> D["03 Database"]
    A --> E["04 API"]
    A --> F["05 Security"]
    A --> G["06 Testing"]
    A --> H["07 Deployment"]
    A --> I["08 User guides"]

    C --> C1["System architecture"]
    C --> C2["Frontend architecture"]
    C --> C3["Backend architecture"]
    C --> C4["Azure architecture"]

    D --> D1["Database architecture"]
    D --> D2["Database tables"]
    D --> D3["Database relationships"]

    E --> E1["API documentation"]

    I --> I1["Admin guide"]
    I --> I2["Customer guide"]
```

## Documents

| # | Document | Read it to... |
|---|---|---|
| 01 | [Project overview](01-project-overview/project-overview.md) | See what we are building, progress, open decisions and next steps. |
| 02 | [System architecture](02-architecture/system-architecture.md) | Understand how the website, backend and database work together. |
| 02 | [Frontend architecture](02-architecture/frontend-architecture.md) | Find your way around `frontend/` (Next.js website and admin panel). |
| 02 | [Backend architecture](02-architecture/backend-architecture.md) | Find your way around `backend/` (Spring Boot API). |
| 02 | [Azure architecture](02-architecture/azure-architecture.md) | Understand the planned hosting on Microsoft Azure. |
| 03 | [Database architecture](03-database/database-architecture.md) | Set up, update and back up the PostgreSQL database. |
| 03 | [Database tables](03-database/database-tables.md) | Look up database tables, columns and rules. |
| 03 | [Database relationships](03-database/database-relationships.md) | Understand how database tables are connected. |
| 04 | [API documentation](04-api/api-documentation.md) | Find backend endpoints, JSON examples and error responses. |
| 05 | [Security](05-security/security-documentation.md) | Understand what must be protected before launch. |
| 06 | [Testing](06-testing/testing-documentation.md) | Run tests and review recorded test results. |
| 07 | [Deployment guide](07-deployment/deployment-guide.md) | Run the project locally and understand the Azure deployment plan. |
| 08 | [Admin guide](08-user-guides/admin-guide.md) | Learn how to use the admin panel. |
| 08 | [Customer guide](08-user-guides/customer-guide.md) | Understand the customer website and its features. |

## Other useful files

| File | Purpose |
|---|---|
| [**Where to change what**](../frontend/WHERE-TO-CHANGE.md) | **Start here to change something or fix an error:** how to start the project, which file to open, how features work, error list, how to add something new. |
| [Excel template for products](../frontend/public/templates/product-import-template.xlsx) | Fill it and import many products at once (Admin → Products → Import Excel or CSV). |
| [Frontend README](../frontend/README.md) | Frontend pages, files and instructions. |
| [Frontend structure](../frontend/STRUCTURE.md) | Frontend folder rules. |
| [Frontend launch checklist](../frontend/LAUNCH-CHECKLIST.md) | Launch preparation. |
| [Frontend changelog](../frontend/CHANGELOG.md) | Frontend changes, newest first. |

## Status symbols

| Symbol | Meaning |
|---|---|
| ✅ | Done and tested |
| 🟡 | Partly done or not fully tested |
| ⬜ | Not started or planned |

## How to maintain these documents

1. **One place for each fact.** Progress and decisions belong in the project overview; test results belong in the testing document; database table details belong in the database tables document. Other documents should link to them instead of duplicating information.
2. **Update documentation with the related implementation.** New table or column → `03-database`. New endpoint → `04-api`. New test result → `06-testing`.
3. **Update the date.** Change the `Last updated` date and add an entry to the relevant document's change log.
4. **Document the actual current state.** Mark unfinished features as planned. Do not describe planned functionality as implemented.
5. **Protect credentials.** Never include passwords, API keys, tokens or other secrets in documentation.
6. **Include diagrams where useful.** Use Mermaid diagrams to explain architecture, database relationships, workflows and processes. Keep the fenced Mermaid source code in Markdown so diagrams remain editable.
7. **Preserve project history.** Do not modify applied Flyway migration files. Database changes must use new versioned migrations.

## Current technical baseline

| Component | Current setup |
|---|---|
| Frontend | Next.js 16, TypeScript and React 19 |
| Backend | Spring Boot 4.2.0 |
| Java | Java 21 target |
| Database | PostgreSQL 17 |
| Database migrations | Flyway V019 |
| Admin sign-in | Spring Security + JWT (one admin account; roles pending) |
| Local frontend port | 5173 |
| Local backend port | 8080 |
| Local database port | 5432 |
| Cloud deployment | Azure planned; not started |

See the [Project overview](01-project-overview/project-overview.md) for the latest implementation progress and remaining decisions.