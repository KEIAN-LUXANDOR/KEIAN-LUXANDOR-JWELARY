
# Azure architecture

> **Last updated:** 29 Dec 2026 · **Status:** Proposal only — no Azure resources have been created.  
> **Related:** [System architecture](system-architecture.md) · [Backend architecture](backend-architecture.md) · [Deployment guide](../07-deployment/deployment-guide.md) · [Security documentation](../05-security/security-documentation.md)

## 1. Purpose

This document describes the proposed Microsoft Azure hosting architecture for the Keian Luxandor jewellery ecommerce application.

The application currently runs on a local development environment:

- Frontend: Next.js 16 and React 19.
- Backend: Spring Boot 4.2.0.
- Java target: Java 21.
- Database: PostgreSQL 17.
- Database migrations: Flyway V001–V006.
- Product images and videos: uploaded in the admin and kept by the backend on its own disk; cloud storage is not implemented.

**Important:** This is a future deployment proposal. No Azure service, network, domain, storage account, or production environment has been created or configured yet.

## 2. Proposed Azure architecture

The following architecture is the proposed production arrangement. Exact services, network design, region, deployment method, and costs must be reviewed before provisioning.

```mermaid
flowchart TB
    U["Customers and authorised staff"]
    FD["Azure Front Door (optional)"]
    WEB["Azure App Service<br/>Next.js website and admin"]
    API["Azure App Service or<br/>Azure Container Apps<br/>Spring Boot API"]
    DB["Azure Database for PostgreSQL<br/>Flexible Server"]
    BLOB["Azure Blob Storage<br/>Product images and videos"]
    KV["Azure Key Vault<br/>Application secrets"]
    AI["Application Insights<br/>Monitoring"]

    U --> FD
    FD --> WEB
    WEB --> API
    API --> DB
    API --> BLOB
    API -. "Secret retrieval" .-> KV
    WEB -. "Monitoring" .-> AI
    API -. "Monitoring" .-> AI
```

### Proposed request flow

1. A customer opens the website.
2. The Next.js application serves the customer-facing pages.
3. The website calls the Spring Boot API for product and other backend data.
4. The backend reads and updates data in PostgreSQL.
5. The backend accesses Blob Storage for authorised media operations.
6. Application Insights collects application diagnostics and performance information.

The database should not be exposed directly to public customers.

## 3. Proposed Azure services

| Requirement | Proposed service | Purpose and status |
|---|---|---|
| Customer website and admin panel | Azure App Service (Linux, Node.js) | Host the Next.js application. Not created. |
| Backend API | Azure App Service (Linux, Java) or Azure Container Apps | Host Spring Boot. Deployment method not decided. |
| Database | Azure Database for PostgreSQL – Flexible Server | Managed PostgreSQL database. Not created. |
| Product images and videos | Azure Blob Storage | Store original media files. Not created. |
| Secrets | Azure Key Vault | Store database credentials and application secrets. Not created. |
| Monitoring | Application Insights | Collect errors, logs, and performance information. Not configured. |
| Domain and HTTPS | App Service custom domain or Azure Front Door | Proposed website domain: `keianluxandor.com`. Not configured in Azure. |
| Global delivery | Azure Front Door | Optional service for routing, caching, and global delivery. |

Before selecting services, verify current Azure availability, supported runtime versions, regional availability, service limits, and pricing.

## 4. Application hosting

### 4.1 Frontend

The frontend is a Next.js 16 application using React 19 and TypeScript.

Proposed hosting:

- Azure App Service on Linux with a supported Node.js runtime.
- Production build using the project's build command.
- Run the production server using the project's configured start command.
- Configure production environment variables in the hosting environment.
- Connect the website to the deployed backend API.

The admin panel is part of the frontend application. Hosting it does not automatically secure its routes or backend endpoints.

### 4.2 Backend

The backend is a Spring Boot 4.2.0 application targeting Java 21.

Possible hosting choices:

- Azure App Service with a compatible Java runtime.
- Azure Container Apps if the project is packaged and deployed as a Docker container.

The deployment method is not yet selected.

Production configuration must use environment variables or a managed secrets integration rather than local development credentials.

### 4.3 Database

The current local database is:

| Setting | Current local value |
|---|---|
| Database engine | PostgreSQL |
| Version | 17 |
| Database name | `keian_jewellery` |
| Docker container | `keian-postgres` |
| Local port | `5432` |
| Docker volume | `keian-db` |
| Migration tool | Flyway |
| Current migration version | V006 |

The proposed Azure database is Azure Database for PostgreSQL – Flexible Server.

Before migration:

1. Confirm the Azure PostgreSQL version and compatibility.
2. Decide the database region and networking arrangement.
3. Plan a tested backup and restore process.
4. Migrate existing product and reference data safely.
5. Configure the backend connection using environment variables.
6. Verify Flyway migrations and Hibernate schema validation.
7. Test customer and admin API operations against the deployed database.

Flyway is the only active mechanism for creating and updating the database schema. The backend applies pending versioned migrations from `backend/src/main/resources/db/migration/` during startup.

Do not manually recreate the schema or bypass Flyway migration history during deployment.

## 5. Database migration and deployment

The current database schema is managed by Flyway.

Applied migrations:

| Migration | Purpose |
|---|---|
| V001 | Core jewellery catalogue schema |
| V002 | Store settings |
| V003 | Reference data |
| V004 | Additional 9K gold purity support |
| V005 | Add `metal_weight` and copy existing gross weight values |
| V006 | Remove obsolete `gross_weight` and `net_weight` columns |
| V007 | Variant pricing mode and price snapshots |
| V008–V019 | Banners, customers, orders, collections, menus, bag, wishlist, inbox and product versions: full list in the [backend architecture](backend-architecture.md) |

The current product weight fields are:

- `metal_weight`: metal weight in grams.
- `diamond_weight`: diamond weight in carats.

The Azure deployment must preserve the existing migration history and product data. Never modify migrations that have already been applied to the local database.

### Flyway migration rules

1. Use `backend/src/main/resources/db/migration/` as the active migration directory.
2. Create a new versioned Flyway migration for every future database structure or reference-data change.
3. Let Flyway apply pending migrations during backend startup.
4. Keep Hibernate `ddl-auto=validate`.
5. Never change the schema outside Flyway.
6. Do not edit migrations that have already been applied.
7. Preserve the existing Flyway history when migrating the database to Azure.
8. Back up the database before significant migration or deployment operations.

The former manual SQL files were deleted on 17 Dec 2026; Flyway is the only way the schema is created and changed.

A fresh database must also be initialized through the backend's Flyway migrations. Do not use the archived `schema.sql` or `seed-data.sql` files to initialize a new database.

```mermaid
flowchart TD
    A["Prepare and verify local application"]
    B["Create Azure infrastructure"]
    C["Provision PostgreSQL"]
    D["Back up and migrate database"]
    E["Configure production secrets"]
    F["Deploy backend"]
    G["Deploy frontend"]
    H["Test API and website"]
    I["Run staging and security checks"]
    J["Approve production launch"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I --> J
```

## 6. Product photo and video storage

### 6.1 Current implementation

The backend supports media metadata in the `product_images` table.

Supported metadata includes:

- Media type: `IMAGE` or `VIDEO`.
- Media URL.
- Thumbnail URL.
- Display order.
- Primary image designation for images.

The backend supports multiple media records per product.

Uploads from the admin panel are saved in the folder `backend/uploads` (`LocalMediaStorage.java`, setting `MEDIA_DIR`) and shown at `/media/<name>`. Nothing is sent to Azure Blob Storage yet.

**Checked on 29 Dec 2026: the database is ready for Blob Storage, no table change is needed.** `product_images` holds one row for each photo or video: the link, the type, the order, the main photo, and in `variant_id` the gold color it is shown for. Blob Storage only keeps the files; the database knows which color a file belongs to.

What is still to be done:

- A class for Blob Storage behind `MediaStorage.java`, in place of `LocalMediaStorage.java`. The addresses stay `/media/<name>`.
- Copy the files of `backend/uploads` to Blob Storage.
- Clean-up: deleting a product removes its rows, but its files stay in the storage.

File names: `KLJ001@Y-1.png` on the computer becomes `KLJ001-Y-1.webp` in the storage (SKU, color letter, number).

### 6.2 Proposed upload architecture

```mermaid
flowchart TD
    A["Authorised admin"]
    B["Admin panel"]
    C["Spring Boot backend"]
    D["Validate file and permissions"]
    E["Azure Blob Storage"]
    F["PostgreSQL product_images"]
    G["Customer Product API"]
    H["Customer website"]

    A --> B --> C --> D
    D --> E
    E --> C
    C --> F
    G --> F
    G --> H
    E --> H
```

Proposed upload process:

1. An authorised admin selects product images or videos.
2. The admin panel sends the upload request to the backend.
3. The backend checks authentication, permissions, file type, and file size.
4. The backend uploads the file to Blob Storage.
5. The backend saves the resulting media URL and metadata in PostgreSQL.
6. The customer API returns the approved media information.
7. The website displays images and plays supported videos.

### 6.3 Storage rules

Proposed rules:

- Store original files in Blob Storage.
- Organise files using a predictable product-based structure, such as product SKU.
- Store media metadata in PostgreSQL.
- Allow public or controlled customer read access only according to the final media access design.
- Restrict upload and delete operations to authorised backend operations.
- Do not store database credentials or storage account keys in frontend code.
- Upload through the admin panel, not directly in Azure: a file that is not in the database does not show on the website.
- Generate thumbnails and video previews through a defined processing workflow.

Actual container names, file naming rules, access policies, file limits, and thumbnail generation remain to be decided.

## 7. Secrets and application configuration

Azure Key Vault is the proposed location for production secrets.

Potential secrets include:

- PostgreSQL connection credentials.
- Database password.
- JWT signing key (`JWT_SECRET`) and the admin sign-in values (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`).
- Payment provider credentials, when payment integration is implemented.
- Storage credentials or other required service secrets.

The application should retrieve secrets through a managed identity or another approved secure mechanism.

Do not:

- Commit production secrets to Git.
- Put private credentials in frontend source files.
- Expose secrets through `NEXT_PUBLIC_` environment variables.
- Reuse local development passwords in production.

Production configuration must be separate from local configuration.

## 8. Networking and security

The production architecture must include:

- HTTPS for all public application traffic.
- Protected database connectivity.
- Restricted database network access.
- Authentication for admin users.
- Role-based authorisation for administrative operations.
- Secure secret management.
- Validated file uploads.
- Logging and monitoring.
- Backup and recovery procedures.

**Current security gap:** Admin sign-in (Spring Security + JWT) protects every admin endpoint since 16 Dec 2026, but there is one admin account and no role enforcement yet; login rate limiting is also outstanding.

Do not expose the admin API publicly as a production-ready service until these protections have been implemented and tested.

Refer to [Security documentation](../05-security/security-documentation.md) for the security requirements and upload rules.

## 9. Domain and HTTPS

The proposed website domain is:

**`keianluxandor.com`**

The production domain and DNS configuration have not been completed in Azure.

Before launch:

1. Confirm domain ownership and DNS access.
2. Select the hosting and routing arrangement.
3. Configure the required DNS records.
4. Configure HTTPS certificates.
5. Verify customer and admin routes.
6. Configure the frontend's production API URL.
7. Test redirects and secure connections.

## 10. Decisions still required

- [ ] Select the Azure region based on customers, latency, compliance, and cost.
- [ ] Compare App Service and Container Apps for backend hosting.
- [ ] Decide whether the frontend and backend use separate hosting services.
- [ ] Confirm PostgreSQL Flexible Server version and configuration.
- [ ] Decide database networking and private access requirements.
- [ ] Confirm monthly Azure budget and expected usage.
- [ ] Decide Blob Storage containers and access policies.
- [ ] Finalise the media upload method.
- [ ] Decide how image thumbnails and video previews are generated.
- [ ] Finalise backup retention and restore testing.
- [ ] Configure `keianluxandor.com` and HTTPS.
- [ ] Define staging and production environments.
- [ ] Complete admin authentication and authorisation before production.

## 11. Current deployment status

| Area | Status |
|---|---|
| Local frontend | Running locally |
| Local backend | Built and tested locally |
| Local PostgreSQL | PostgreSQL 17 in Docker |
| Flyway | V001–V006 applied locally |
| Customer product API | Implemented and tested locally |
| Admin product API | Implemented and tested locally; authentication pending |
| Product media metadata | Implemented |
| Azure Blob file uploads | Not implemented |
| Azure database | Not created |
| Azure frontend hosting | Not created |
| Azure backend hosting | Not created |
| Azure Key Vault | Not configured |
| Application Insights | Not configured |
| Staging environment | Not created |
| Production environment | Not created |
| `keianluxandor.com` DNS and HTTPS in Azure | Not configured |

## 12. Production readiness checklist

Before launching the website:

- [ ] Frontend and backend production integration completed.
- [ ] Customer product browsing and search tested in staging.
- [ ] Admin sign-in and role-based permissions implemented.
- [ ] Every `/api/admin/**` endpoint protected.
- [ ] Database migrated and verified through Flyway.
- [ ] Database backup and restore tested.
- [ ] Production secrets stored securely.
- [ ] Real image and video uploads implemented and tested.
- [ ] Media access permissions verified.
- [ ] Payment integration tested, if enabled for launch.
- [ ] HTTPS and domain configuration verified.
- [ ] Monitoring and error reporting enabled.
- [ ] Performance and security checks completed.
- [ ] Staging acceptance completed.
- [ ] Production launch approved.

## 13. Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Initial Azure architecture proposal. |
| 10 Dec 2026 | Added photo and video storage proposal and current implementation status. |
| 11 Dec 2026 | Confirmed Blob Storage as the proposed media storage service. |
| 15 Dec 2026 | Updated architecture, application stack, Flyway V001–V006 history, current media limitations, security gaps, deployment readiness, and proposed domain. |
| 16 Dec 2026 | Updated database deployment guidance to use Flyway exclusively, documented the archived legacy SQL files, and clarified fresh database initialization through Flyway. |
| 17 Dec 2026 | Key Vault list now names the admin sign-in secrets; security gap updated after JWT sign-in. |
| 17 Dec 2026 | Removed references to the deleted pre-Flyway SQL files; added V007. |
| 29 Dec 2026 | §6.1: where photos and videos are kept today, database checked for Blob Storage, what is still to be done. |
