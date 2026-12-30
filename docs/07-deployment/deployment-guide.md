# Deployment guide

> **Last updated:** 29 Dec 2026 · **Status:** Local development environment tested; Azure deployment not started.  
> **Related:** [Azure architecture](../02-architecture/azure-architecture.md) · [System architecture](../02-architecture/system-architecture.md) · [Security documentation](../05-security/security-documentation.md) · [Database architecture](../03-database/database-architecture.md)

## A. Run everything on your PC

### 1. Requirements

Install the following software:

- Node.js and npm.
- Docker Desktop.
- JDK compatible with the project's Java 21 target.
- Spring Tool Suite (STS).
- Visual Studio Code.
- Git.
- Postman.

The computer currently has JDK 25. The backend has been compiled and tested with the project's Java 21 target.

### 2. Local addresses

| Part | Address |
|---|---|
| Customer website | `http://localhost:5173` |
| Admin panel | `http://localhost:5173/admin` |
| Backend | `http://localhost:8080` |
| Customer product API | `http://localhost:8080/api/products` |
| Admin product API | `http://localhost:8080/api/admin/products` |
| Public settings API | `http://localhost:8080/api/settings/public` |
| Database | `localhost:5432` |
| Database name | `keian_jewellery` |
| Docker container | `keian-postgres` |

### 3. Daily startup procedure

Start the services in the following order.

#### Step 1: Start PostgreSQL

The database password is in `database/.env` (private, never share it or put it on GitHub). On a new computer, copy `database/.env.example` to `database/.env` and write the password there. Docker and the backend both read it.

Open Docker Desktop.

From the project root, open PowerShell and run:

```powershell
docker compose -f .\database\docker-compose.yml up -d
```

Verify the database container:

```powershell
docker compose -f .\database\docker-compose.yml ps
```

Wait until the PostgreSQL container is healthy before starting the backend.

#### Step 2: Start the backend

Open the project in Spring Tool Suite.

1. Locate `BackendApplication.java`.
2. Right-click the file.
3. Select **Run As → Spring Boot App**.
4. Wait until the console displays `Started BackendApplication`.

**Admin sign-in settings (needed since 16 Dec 2026).** The backend reads four environment variables. Without
`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and `JWT_SECRET` the admin panel cannot sign in.

| Variable | Value |
|---|---|
| `ADMIN_EMAIL` | The admin's email |
| `ADMIN_PASSWORD_HASH` | BCrypt hash of the admin password (not the password) |
| `JWT_SECRET` | A long random value in Base64 (at least 32 bytes; make it with the command below) |
| `JWT_EXPIRATION_MS` | Optional; default `2592000000` (30 days, changed from 1 hour on 21 Dec 2026). The admin stays signed in until Sign out or this time. A copied token stays valid that long (no revocation yet). |

In Spring Tool Suite: **Run → Run Configurations… → BackendApplication → Environment → Add**, one row per variable.
From PowerShell instead:

```powershell
$env:ADMIN_EMAIL = "you@example.com"
$env:ADMIN_PASSWORD_HASH = "<bcrypt hash>"
$env:JWT_SECRET = "<long random value>"
cd backend
.\mvnw.cmd spring-boot:run
```

Make a BCrypt hash (one way, needs Python): `pip install bcrypt` then
`python -c "import bcrypt; print(bcrypt.hashpw(b'YOUR-PASSWORD', bcrypt.gensalt()).decode())"`.
Make a random secret: `python -c "import base64, os; print(base64.b64encode(os.urandom(48)).decode())"`.
Never commit these values or put them in documentation.

The backend connects to PostgreSQL. Flyway validates the migration history and applies any pending migrations before Hibernate validates the database schema.

The current local database uses a Flyway baseline followed by migrations V002–V019. A separate fresh-database test successfully applied V001–V006 (V007 added 16 Dec 2026).

No manual SQL migration command is required during normal startup.

#### Step 3: Start the website

Open a VS Code terminal from the project root:

```powershell
npm run dev
```

If running from the frontend directory instead:

```powershell
cd frontend
npm run dev
```

Open:

`http://localhost:5173`

### 4. First-time setup on a new PC

Follow these steps when setting up the project on another computer.

1. Install the required software listed in Section A.1.
2. Clone the repository.
3. Start Docker Desktop.
4. Start PostgreSQL using the database setup instructions.
5. Configure the backend environment and database connection.
6. Follow the database architecture documentation to prepare the database.
7. Allow Flyway to initialise a fresh empty database automatically when the backend starts. For an existing database, follow the documented baseline and migration procedure instead.
8. Restore or import the required business data and product catalogue using the approved database setup and import process.
9. Install frontend dependencies:

```powershell
npm run install-frontend
```

Alternatively, from the `frontend` directory:

```powershell
npm install
```

10. Configure frontend environment variables if required. Use `frontend/.env.example` as the reference for available settings.
11. Start the backend and frontend using the daily startup procedure.

**Important database rules:**

- Flyway is the only active database schema and migration management method.
- Fresh empty databases are initialised by Flyway migrations V001–V019.
- The current local database was adopted into Flyway using a baseline record, followed by V002–V019. V001 was not executed against that existing database.
- Do not manually execute SQL files to create or update the active schema.
- Do not manually rerun migrations that have already been applied.
- Flyway applies pending migrations automatically when the backend starts.
- Always verify the migration history and take a backup before making changes to an existing database.

See [Database architecture](../03-database/database-architecture.md) for database setup, baseline details, migration history, and backup commands.

### 5. Existing database setup

For an existing database:

1. Confirm that PostgreSQL is running.
2. Confirm the database name and connection settings.
3. Take a database backup before making changes.
4. Inspect the current schema and Flyway migration history.
5. Confirm whether the database has already been adopted into Flyway.
6. If it is an existing pre-Flyway database, follow the documented baseline procedure. Do not run V001 against an existing schema.
7. Allow Flyway to apply pending migrations.
8. Start the backend and verify that Flyway validation and Hibernate schema validation complete successfully.

The current local database has a Flyway baseline record followed by successful migrations V002–V006.

For a fresh empty database, Flyway runs V001–V006.

The old manual `004-store-settings.sql` instruction is obsolete. The `store_settings` table is created by active Flyway migration V002. The former SQL file was deleted on 17 Dec 2026.

### 6. Check that everything works

| Check | How to verify |
|---|---|
| PostgreSQL | `docker compose -f .\database\docker-compose.yml ps` |
| Backend | Open `http://localhost:8080/api/products` |
| Customer product API | Product JSON should be returned |
| Admin product API | Open `http://localhost:8080/api/admin/products` |
| Public settings API | Open `http://localhost:8080/api/settings/public` |
| Website | Open `http://localhost:5173` |
| Product listing | Open `http://localhost:5173/rings` |
| Admin panel | Open `http://localhost:5173/admin` |

The admin API currently does not have completed sign-in and role-based access protection.

**Security warning:** Keep the current admin API restricted to local development. Do not expose it publicly.

### 7. Stop the application

- Website: press `Ctrl + C` in the frontend terminal.
- Backend: click the red **Stop** button in the STS Console.
- Database: from the project root, run:

```powershell
docker compose -f .\database\docker-compose.yml down
```

This stops the container but preserves the database volume.

**Never run `docker compose down -v` unless you intentionally want to remove the database volume and its data.**

### 8. Production-mode frontend test on your PC

To test the production build locally:

From the frontend directory:

```powershell
npm run build
npm start
```

The current production start configuration uses:

`http://localhost:4173`

Use this mode for production-build checks and performance testing. Development mode is intended for active coding and debugging.

---

## B. Deploy to Azure (planned)

<badge color="warning">Not started</badge>

No Azure infrastructure has been created yet.

The proposed production domain is:

**`keianluxandor.com`**

See [Azure architecture](../02-architecture/azure-architecture.md) for the proposed hosting design and service choices.

### 1. Planned deployment sequence

- [ ] Decide the Azure region and monthly budget.
- [ ] Create the Azure resource group.
- [ ] Provision Azure Database for PostgreSQL – Flexible Server.
- [ ] Configure secure database networking.
- [ ] Back up and migrate the existing database and catalogue data.
- [ ] Verify the Flyway migration history and schema.
- [ ] Create Azure Key Vault and configure production secrets.
- [ ] Create Azure Blob Storage for product images and videos.
- [ ] Implement and test actual media upload and deletion.
- [ ] Deploy the Spring Boot backend.
- [ ] Deploy the Next.js website.
- [ ] Configure the production frontend-to-backend connection.
- [ ] Configure `keianluxandor.com` and HTTPS.
- [ ] Configure monitoring and logging.
- [ ] Create a staging environment.
- [ ] Complete security and acceptance testing.
- [ ] Approve the production launch.

### 2. Database deployment

The current local database is PostgreSQL 17. Its Flyway history contains a baseline record followed by migrations V002–V006. A separate fresh-database test confirmed that V001–V006 execute successfully.

For production:

1. Take a verified backup of the local database.
2. Create the Azure PostgreSQL database.
3. Confirm version compatibility.
4. Decide whether the target is a fresh empty database or an existing database.
5. For a fresh database, allow Flyway to create the schema using V001–V006.
6. For an existing database, review schema compatibility and use a carefully verified Flyway baseline/adoption procedure where appropriate. Never blindly baseline an existing database.
7. Verify the applied migration history.
8. Verify product counts, variants, categories, metal types, purities, and store settings.
9. Test the customer and admin APIs against the production database.

Do not run a complete schema script over an existing production database; let Flyway apply pending migrations.

Use controlled Flyway migrations and retain a tested rollback and restore plan.

### 3. Backend deployment

Proposed hosting:

- Azure App Service with a compatible Java runtime, or
- Azure Container Apps if deploying the backend as a Docker container.

Production configuration must include the required database settings:

| Environment variable | Purpose |
|---|---|
| `DB_URL` | Azure PostgreSQL JDBC URL |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `ADMIN_EMAIL` | Admin sign-in email |
| `ADMIN_PASSWORD_HASH` | BCrypt hash of the admin password |
| `JWT_SECRET` | Token signing key |
| `JWT_EXPIRATION_MS` | Token lifetime (optional, default 30 days) |

Credentials should be supplied securely through Key Vault or an approved managed identity integration.

### 4. Frontend deployment

Proposed hosting: Azure App Service (Linux, Node.js).

The frontend deployment should:

1. Install the project dependencies.
2. Run the production build.
3. Start the production application.
4. Configure the backend API address.
5. Configure the production site URL.
6. Verify customer and admin page routing.

Potential configuration:

| Setting | Purpose |
|---|---|
| `BACKEND_URL` | Backend server address |
| `NEXT_PUBLIC_SITE_URL` | Public website address |
| `NEXT_PUBLIC_CUSTOMER_API` | Customer API integration setting |

The final environment variable names and values must be verified against the actual frontend implementation before deployment.

Never place passwords, token signing keys, or private storage credentials in frontend code or `NEXT_PUBLIC_` variables.

### 5. Production environment settings

| Location | Configuration | Planned value |
|---|---|---|
| Backend | `DB_URL` | Azure PostgreSQL JDBC URL |
| Backend | `DB_USER` | Secure database username |
| Backend | `DB_PASSWORD` | Secret from Key Vault |
| Backend | `JWT_SECRET` | Secret from Key Vault |
| Backend | `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` | Key Vault (until staff accounts move to the database) |
| Backend | Payment credentials | Secure provider configuration when payment integration is implemented |
| Website | `BACKEND_URL` | Deployed backend address |
| Website | `NEXT_PUBLIC_SITE_URL` | `https://keianluxandor.com` |
| Website | Customer API setting | Enabled only after production integration is verified |

### 6. Mandatory security before public launch

The following must be completed and tested:

- ✅ Spring Security configuration.
- ✅ Password hashing using BCrypt.
- ✅ JWT authentication (httpOnly cookie on the website).
- Owner, Manager, and Staff roles.
- ✅ Backend sign-in check for every `/api/admin/**` endpoint (role checks pending).
- Login rate limiting.
- Secure CORS configuration.
- HTTPS.
- Database access restrictions.
- Secure storage and media permissions.
- Secret management.
- Backup and restore verification.

An admin sign-in page by itself does not protect backend endpoints.

---

## C. Updating the live site after launch

Once production deployment is available, use the following release process.

1. Complete development and local testing.
2. Run frontend checks from `frontend/`:

```powershell
npm run typecheck
npm run lint
npm run build
npm test
```

3. Run backend tests from `backend/`:

```powershell
.\mvnw.cmd test
```

4. Review the changes and confirm that existing features are not broken.
5. Back up the production database before any database migration.
6. Review and approve the code changes.
7. Commit and push through the approved Git workflow.
8. Deploy the backend and frontend.
9. Allow Flyway to apply newly required, unapplied migrations during backend startup.
10. Verify Flyway migration history and database schema validation.
11. Run production smoke tests.
12. Review application logs and monitoring.

The initial deployment process will be manual. GitHub Actions automation can be introduced later.

### Post-deployment smoke tests

- [ ] Homepage loads.
- [ ] Product categories load.
- [ ] Product detail pages load.
- [ ] Product images and videos display correctly.
- [ ] Product search works.
- [ ] Currency and store settings work.
- [ ] Admin sign-in works.
- [ ] Admin permissions are enforced.
- [ ] Product create, update, archive, restore, and permanent delete work as authorised.
- [ ] Checkout and payment work, if enabled.
- [ ] No unexpected errors appear in application logs.

---

## D. Current readiness

| Area | Status |
|---|---|
| Local PostgreSQL database | <badge color="success">Tested</badge> |
| Local Spring Boot backend | <badge color="success">Built and tested</badge> |
| Local Next.js website | <badge color="success">Running locally</badge> |
| Flyway migrations V001–V006 on a fresh database | <badge color="success">Tested</badge> |
| Existing database Flyway baseline and V002–V006 | <badge color="success">Applied and verified</badge> |
| Flyway V007 (price snapshots) | <badge color="warning">Applied at backend start; confirm in `flyway_schema_history`</badge> |
| Customer product API | <badge color="success">Implemented and tested</badge> |
| Admin product API | <badge color="success">Implemented and tested</badge> |
| Product archive, restore, permanent delete | <badge color="success">Tested</badge> |
| Product media metadata | <badge color="success">Implemented</badge> |
| Real photo/video upload | <badge color="warning">Pending</badge> |
| Full admin frontend/backend integration | <badge color="warning">Pending</badge> |
| Admin authentication (JWT) | <badge color="success">Implemented and tested</badge> |
| Admin roles and permissions | <badge color="warning">Required</badge> |
| Orders and payment integration | <badge color="warning">Pending</badge> |
| Azure infrastructure | <badge color="secondary">Not started</badge> |
| Azure database and Blob Storage | <badge color="secondary">Not created</badge> |
| Domain and HTTPS | <badge color="secondary">Not configured</badge> |
| Staging environment | <badge color="secondary">Not created</badge> |
| Production launch | <badge color="warning">Not ready</badge> |

## E. Deployment workflow

```mermaid
flowchart TD
    A["Develop locally"]
    B["Run frontend and backend tests"]
    C["Verify database and Flyway migrations"]
    D["Review and approve changes"]
    E["Back up production database"]
    F["Deploy backend"]
    G["Deploy frontend"]
    H["Apply pending Flyway migrations"]
    I["Run production smoke tests"]
    J["Monitor production"]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I --> J
```

## F. Deployment log

| Date | Change | Result |
|---|---|---|
| 10 Dec 2026 | Local setup documented: PostgreSQL, Spring Boot, and website | Local only |
| 11 Dec 2026 | Corrected frontend and documentation paths; separated first-time and daily setup | Local only |
| 11 Dec 2026 | Updated database setup guidance | Local only |
| 14 Dec 2026 | Previous exchange-rate setup instruction documented | Superseded |
| 15 Dec 2026 | Updated Flyway V001–V006 information, removed outdated update 004 instruction, clarified current API and security status, and confirmed proposed domain `keianluxandor.com` | Local only |
| 16 Dec 2026 | Clarified fresh-database migration versus existing-database baseline procedures; documented Flyway-only startup, archived legacy SQL rules, and corrected Docker Compose and Maven commands | Local only |
| 17 Dec 2026 | Documented admin sign-in environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `JWT_EXPIRATION_MS`), how to set them and make a BCrypt hash; V007; readiness table | Local only |
| 17 Dec 2026 | Removed references to the deleted pre-Flyway SQL files | Local only |
