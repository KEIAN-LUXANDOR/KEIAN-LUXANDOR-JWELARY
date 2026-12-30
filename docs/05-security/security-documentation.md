# Security documentation

> **Last updated:** 28 Dec 2026 · **Status:** Admin sign-in (Spring Security + JWT) is built and tested for **one admin account**. Customer sign-in and the wait after wrong passwords are built too. Roles and production secret storage are still pending before public deployment.  
> **Related:** [API documentation](../04-api/api-documentation.md) · [Deployment guide](../07-deployment/deployment-guide.md) · [Azure architecture](../02-architecture/azure-architecture.md) · `frontend/LAUNCH-CHECKLIST.md`

## 1. Current security status

The application currently runs in a local development environment. Admin authentication is in place; the rest of the security work is not complete.

| Area | Current status | Risk and required action |
|---|---|---|
| Admin API (`/api/admin/**`: products, exchange rate, jewellery pricing) | Needs a valid JWT; returns 401 without one | Done for one admin. No roles yet: anyone with the admin password can do everything. |
| Customer Products API | Public read access | Expected for public product browsing. |
| Admin panel sign-in | Real sign-in against the backend (`POST /api/auth/login`); token kept by the Next.js server in an httpOnly cookie (`kl-admin-session`, `SameSite=Lax`, `Secure` in production) | One account only, set by `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`. No forgot-password. After 5 wrong passwords, sign-in waits 15 minutes (`LoginLimiter.java`, kept in memory). |
| Customer sign-in | Real sign-in in the backend (BCrypt, own customer token, httpOnly cookie), forgot / change password | Reset emails are not sent yet: the email service comes later. Same wait after 5 wrong passwords. |
| Backend authorisation | Signed-in = full access; `/api/auth/me` returns role `ADMIN` | Add Owner / Manager / Staff role checks (403) when staff accounts are stored in the database. |
| Database password | Local development configuration | Use separate production credentials stored securely. |
| Database backups | Local backup procedures exist | Protect backups and verify restore procedures before production. |
| Environment secrets | `.env` and `.env.*` ignored except `.env.example` | Verify Git status and ensure no real secrets are committed. |
| Error responses | Centralised API exception handling exists | Continue preventing stack traces and internal database details from reaching clients. |
| HTTPS | Local HTTP development | HTTPS required before public deployment. |
| Product media | Upload in the admin works; files are kept by the backend | Move to Azure Blob Storage before deployment. |
| Azure security | Azure not started | Configure networking, managed identity, Key Vault, and storage permissions before launch. |

**How admin sign-in works today (17 Dec 2026)**

| Part | Detail |
|---|---|
| Backend | Spring Security, stateless (no server session), CSRF off (token in header, not cookie, on the backend) |
| Password | Only a BCrypt hash is configured (`ADMIN_PASSWORD_HASH`); email compared in constant time |
| Token | JWT signed with `JWT_SECRET`, lifetime `JWT_EXPIRATION_MS` (default 30 days since 21 Dec 2026, so the admin stays signed in until Sign out); the token's email must match `ADMIN_EMAIL` |
| Public endpoints | `/api/products/**`, `/api/settings/public`, `/api/auth/login` |
| Browser | Never sees the token. Next.js routes `/api/admin/auth/*` and `/api/admin/*` read the cookie and add `Authorization: Bearer`; they reject other-site requests (Origin check) |
| Tests | `AdminAuthenticationIntegrationTests` (backend, 10 cases) and `auth-and-permissions.test.ts` (frontend) |

**Before going public:** keep the admin API off the public internet until roles, HTTPS and Key Vault secrets are done (checklist §9).

The frontend build includes a `NOT READY TO LAUNCH` indication while demo settings remain enabled. A frontend warning is not a substitute for backend security.

## 2. Backend security requirements

The backend must enforce every security rule. Hiding a page, menu item, or button in the frontend does not provide security.

### 2.1 Authentication (sign-in)

Planned requirements:

- [x] Implement Spring Security.
- [x] Store passwords only as BCrypt hashes (admin password hash from `ADMIN_PASSWORD_HASH`).
- [x] Never store passwords as plain text.
- [x] Implement staff sign-in (`POST /api/auth/login`; the admin panel calls it through `POST /api/admin/auth/login` on the Next.js server).
- [ ] Store staff accounts in the database (today: one account from environment variables).
- [ ] Implement customer registration and sign-in.
- [x] Token strategy: JWT in an httpOnly cookie on the Next.js side, `Authorization: Bearer` to the backend.
- [x] Validate authentication on every protected request (`/api/admin/**`, `/api/auth/me`).
- [~] Token expiry and sign-out: expiry done (30 days default since 21 Dec 2026); sign-out clears the cookie but a copied token stays valid until it expires (no revocation list).
- [ ] Limit repeated failed login attempts.
- [x] Return HTTP 401 for missing, invalid, or expired authentication.
- [x] Avoid revealing whether a particular account exists during failed sign-in (one message for wrong email or password).

### 2.2 Authorisation (permissions)

- [x] Every `/api/admin/**` request must be protected by backend authentication.
- [ ] The backend must check the user's role before allowing an operation.
- [ ] Customers must access only their own profiles, addresses, and orders.
- [ ] Customers must never access admin endpoints.
- [ ] Sensitive settings must have restricted permissions.
- [x] Test HTTP 401 for unauthenticated requests.
- [ ] Test HTTP 403 for authenticated users without the required role.

### 2.3 Input validation and error handling

- [ ] Validate required fields and field lengths.
- [ ] Validate email addresses and other user-provided values.
- [ ] Validate product prices, metal weights, diamond weights, and stock quantities.
- [ ] Validate product status and category references.
- [ ] Validate media type and URL fields.
- [ ] Confirm that product variants and media records belong to the correct product.
- [ ] Use parameterised database operations and JPA.
- [ ] Never build SQL statements directly from untrusted user input.
- [ ] Return consistent error responses without stack traces or internal configuration details.
- [ ] Keep database constraint errors understandable without exposing sensitive database information.

### 2.4 Other backend protections

- [ ] Use HTTPS in production.
- [ ] Configure CORS for approved website origins only.
- [ ] Configure CSRF protection according to the final authentication and cookie strategy.
- [ ] Never log passwords, tokens, or payment card information.
- [ ] Keep Spring Boot, Java dependencies, Next.js, and npm packages updated.
- [ ] Apply rate limits to sensitive public and authentication endpoints.

## 3. Staff roles and permissions

The frontend admin roles are defined in:

`frontend/src/lib/admin/constants.ts`

The backend must enforce the same permission rules independently.

| Role | Permissions |
|---|---|
| Owner | Full access, including admin users and system settings |
| Manager | Catalogue, orders, customers, payments, marketing, and reports |
| Staff | Catalogue, orders, and customers |

Important rules:

- The Owner has full administrative control.
- The Manager must not be able to manage Owner-level access or other restricted system settings unless explicitly authorised.
- Staff must not be able to change sensitive system settings.
- Role checks must happen on the backend, not only in the admin interface.

### Sensitive operations

The following operations require additional permission checks:

- Changing the exchange rate.
- Managing staff accounts and roles.
- Changing payment configuration.
- Accessing sensitive customer information.
- Performing permanent product deletion.
- Changing security or system settings.

## 4. Authentication flow

Built so far: sign-in, BCrypt check, token, token check on every admin request (401). Still planned: the role check (403).

The staff authentication flow:

```mermaid
flowchart TD
    A["Admin sign-in page"]
    B["POST /api/auth/login (via Next.js /api/admin/auth/login)"]
    C["Backend validates credentials"]
    D["Verify BCrypt password hash"]
    E["Generate authentication token"]
    F["Return token and staff details"]
    G["Admin makes protected API request"]
    H["Validate token"]
    I["Check role and permission"]
    J["Allow request"]
    K["Return 401 Unauthorized"]
    L["Return 403 Forbidden"]

    A --> B --> C --> D
    D -->|Invalid| K
    D -->|Valid| E --> F --> G --> H
    H -->|Invalid or expired| K
    H -->|Valid| I
    I -->|Permission granted| J
    I -->|Permission denied| L
```

Proposed request header:

```http
Authorization: Bearer <token>
```

Storage: httpOnly cookie on the Next.js server. Expiry: `JWT_EXPIRATION_MS`. Not done yet: refresh tokens and revocation.

Never expose authentication tokens in URLs or application logs.

## 5. Secrets management

Never commit real passwords, tokens, or private keys to Git.

| Secret | Local development | Proposed Azure production |
|---|---|---|
| PostgreSQL password | Local development configuration | Azure Key Vault |
| JWT signing key | `JWT_SECRET` environment variable (no default: the backend will not sign tokens without it) | Azure Key Vault |
| Admin email and password hash | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` environment variables (no defaults) | Azure Key Vault |
| Payment provider credentials | Local environment configuration | Azure Key Vault |
| Storage access | Local development configuration | Managed identity where supported |
| Other application secrets | Local environment variables | Azure Key Vault |

Rules:

- Keep only safe example values in `.env.example`.
- Do not commit real `.env` files.
- Keep `.env` and `.env.*` ignored, except the approved example file.
- Never place private secrets in `NEXT_PUBLIC_` variables.
- Use separate credentials for development, staging, and production.
- Rotate any credential that may have been exposed.
- Check `git status` before committing changes.
- Do not include passwords or tokens in screenshots, documentation examples, or error logs.

## 6. Database security

The current local database uses PostgreSQL 17 and Flyway V019.

Production requirements:

- [ ] Use a strong production database password.
- [ ] Restrict database network access.
- [ ] Do not expose PostgreSQL directly to public customers.
- [ ] Give the application database account only the permissions it requires.
- [ ] Enable encrypted database connections.
- [ ] Configure automatic database backups.
- [ ] Protect backup files from unauthorised access.
- [ ] Test database restoration.
- [ ] Keep production credentials outside source code.

### Existing database safeguards

The database already enforces important data integrity rules, including:

- Product variant metal and purity consistency.
- Prevention of duplicate variants.
- One primary image per product.
- Valid product status values.
- Valid media types.
- Product relationships and foreign-key constraints.

The current product weight fields are:

- `metal_weight`: grams.
- `diamond_weight`: carats.

See [Database tables](../03-database/database-tables.md#rules-enforced-by-the-database) for the implemented database rules.

## 7. Payment security

Payment integration must follow the selected provider's security requirements.

- [ ] Select a trusted payment provider.
- [ ] Use a hosted payment page or approved secure payment integration.
- [ ] Never store full card numbers or CVV.
- [ ] Verify payment results on the backend.
- [ ] Validate payment provider webhooks.
- [ ] Verify webhook signatures.
- [ ] Prevent duplicate payment processing.
- [ ] Validate refunds through the backend.
- [ ] Store only payment information needed for orders and accounting.
- [ ] Keep provider credentials in secure server-side configuration.

Do not trust a frontend success message as proof that a payment has completed.

## 8. Photo and video upload security

Photos and videos are uploaded by the signed-in admin only (`POST /api/admin/media`). The backend checks the real file contents (JPG, PNG, WebP, MP4, WebM) and size (15 MB photos, 100 MB videos) and gives every file a new random name. Picture addresses saved in Admin → Pages must start with `/` or `https://`.

Before upload functionality is released:

- [ ] Allow only approved file types, such as `.webp`, `.jpg`, `.png`, and `.mp4`, according to the final requirements.
- [ ] Validate file content, not only file extensions.
- [ ] Set maximum file sizes.
- [ ] Generate safe file names.
- [ ] Reject executable and unsupported files.
- [ ] Require staff authentication.
- [ ] Enforce role permissions for upload, replacement, and deletion.
- [ ] Store files in the approved storage service.
- [ ] Keep storage credentials out of frontend code.
- [ ] Use managed identity where supported.
- [ ] Restrict customer access to approved media.
- [ ] Validate media ownership and product association.
- [ ] Define thumbnail and video preview handling.
- [ ] Consider malware scanning before publishing uploaded files.

### Proposed upload flow

```mermaid
flowchart TD
    A["Authorised staff"]
    B["Admin panel"]
    C["Backend authentication"]
    D["Role and permission check"]
    E["File validation"]
    F["Approved cloud storage"]
    G["Save media metadata in PostgreSQL"]
    H["Customer API returns approved media"]
    I["Customer website displays media"]
    X["Reject upload"]

    A --> B --> C --> D
    D -->|Denied| X
    D -->|Allowed| E
    E -->|Invalid| X
    E -->|Valid| F --> G --> H --> I
```

See [Azure architecture](../02-architecture/azure-architecture.md) for the proposed Blob Storage integration.

## 9. Production security checklist

Complete all items before the application is publicly accessible.

### Authentication and authorisation

- [x] Replace demo staff sign-in with backend authentication.
- [ ] Remove demo users and passwords from production.
- [x] Implement customer authentication.
- [x] Implement BCrypt password hashing.
- [x] Implement and verify token expiry and validation.
- [ ] Implement Owner, Manager, and Staff permissions.
- [x] Protect every `/api/admin/**` endpoint.
- [ ] Restrict exchange-rate changes to authorised roles.
- [ ] Test unauthenticated and incorrect-role requests.

### Application and infrastructure

- [ ] Configure HTTPS.
- [ ] Configure approved CORS origins.
- [ ] Review CSRF protection.
- [ ] Remove production secrets from source code.
- [ ] Configure Key Vault or approved secure secret storage.
- [ ] Restrict database access.
- [ ] Configure database backups and verify restoration.
- [ ] Secure Blob Storage and media access.
- [ ] Enable monitoring and error reporting.
- [ ] Review application and server logs for sensitive information.

### Testing and launch

- [ ] Test HTTP 401 and 403 responses.
- [ ] Test customer and staff permission boundaries.
- [ ] Test authentication expiry and sign-out.
- [ ] Test file upload validation.
- [ ] Test payment verification if payment is enabled.
- [ ] Run frontend type checking, linting, build, and tests.
- [ ] Run backend tests.
- [ ] Complete `frontend/LAUNCH-CHECKLIST.md`.
- [ ] Complete a final security review in staging.
- [ ] Approve production deployment.

## 10. Agreed implementation order

The security work should be completed after the current backend product work and website integration stages, but before public deployment.

1. Verify PostgreSQL, backend startup, and existing product APIs.
2. Verify product media metadata and existing media operations.
3. ✅ Configure Spring Security.
4. ✅ Implement staff authentication and BCrypt password storage (one account so far).
5. ✅ Implement token generation and validation.
6. Implement Owner, Manager, and Staff permissions.
7. ✅ Protect all admin product endpoints.
8. ✅ Protect the exchange-rate and other admin settings endpoints.
9. ✅ Implement customer authentication and customer-specific access.
10. Test sign-in, allowed operations, HTTP 401, and HTTP 403.
11. Review CORS, CSRF, secrets, logging, and production configuration.
12. Complete the security checklist before Azure production deployment.

Do not weaken or remove existing product API functionality while adding security.

## 11. Security testing matrix

| Test | Expected result |
|---|---|
| Customer requests public products | HTTP 200 |
| Unauthenticated user requests admin products | HTTP 401 |
| Invalid or expired token requests admin products | HTTP 401 |
| Staff performs an authorised catalogue operation | Allowed |
| Staff changes restricted system settings | HTTP 403 |
| Manager performs an authorised operation | Allowed |
| Manager performs an Owner-only operation | HTTP 403 |
| Customer requests an admin endpoint | HTTP 401 or 403, according to authentication state |
| Customer accesses another customer's private data | HTTP 403 or 404, according to the final access policy |
| Invalid media file is uploaded | Rejected |
| Unauthorised user attempts media deletion | HTTP 401 or 403 |
| Unauthorised user changes exchange rate | HTTP 401 or 403 |

All protected endpoints must be tested individually, including product lifecycle and media operations.

## 12. Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Initial security documentation. |
| 9 Dec 2026 | Added admin API status, authentication and permission requirements, roles, secrets, database, payment, and media rules. |
| 10 Dec 2026 | Confirmed security implementation would follow the agreed development order; updated media requirements. |
| 11 Dec 2026 | Checked role definitions against frontend constants and documented backup and error-handling risks. |
| 14 Dec 2026 | Added the exchange-rate endpoint to the unprotected admin API status. |
| 15 Dec 2026 | Updated current implementation status, database and media details, authentication flow, security testing matrix, Azure secret-management plan, and production checklist. |
| 17 Dec 2026 | Admin sign-in implemented: Spring Security, BCrypt hash, JWT, httpOnly cookie via Next.js routes, 401 on every `/api/admin/**` without a valid token; updated status table, checklists, flow and secrets (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `JWT_EXPIRATION_MS`). Roles, rate limiting and revocation still pending. |
| 28 Dec 2026 | Checked against the code: customer sign-in, the wait after wrong passwords and file upload are built; status table and checklist corrected. |
