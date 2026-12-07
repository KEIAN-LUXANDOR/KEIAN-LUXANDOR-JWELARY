# Deployment guide

> **Last updated:** 7 Dec 2026

## A. Run everything on your PC

Needed once: Node.js, Docker Desktop, Spring Tool Suite (Java 21).

| Step | Where | Command |
|---|---|---|
| 1. Start database | `database/` | `docker compose up -d` |
| 2. Create tables (first time) | `database/` | `Get-Content schema.sql \| docker compose exec -T db psql -U keian -d keian_jewellery` |
| 3. Starting data (first time) | `database/` | `Get-Content seed-data.sql \| docker compose exec -T db psql -U keian -d keian_jewellery` |
| 4. Start backend | STS | Right-click `BackendApplication.java` › Run As › Spring Boot App → http://localhost:8080 |
| 5. Install website packages (first time) | `frontend/customer-website/` | `npm install` |
| 6. Start website | `frontend/customer-website/` | `npm run dev` → http://localhost:5173 |

Stop: `Ctrl + C` in the website terminal; red ⏹ in the STS Console for the backend; `docker compose down` in `database/`.

## B. Deploy to Azure (planned)

See [../02-architecture/azure-architecture.md](../02-architecture/azure-architecture.md).

1. [ ] Create a resource group, for example `keian-luxandor-prod`.
2. [ ] Create **Azure Database for PostgreSQL – Flexible Server**; create the tables.
3. [ ] Create **Key Vault**; add the database password and other secrets.
4. [ ] Create **Blob Storage** for photos and videos; upload them.
5. [ ] Deploy the **backend** (App Service – Java 21, or Container Apps).
6. [ ] Deploy the **website** (App Service – Node). Settings:
   - `BACKEND_URL` = backend address
   - `NEXT_PUBLIC_CUSTOMER_API=true`, `NEXT_PUBLIC_ADMIN_API=true`
   - `NEXT_PUBLIC_SITE_URL=https://keianluxandor.com`
7. [ ] Connect the domain `keianluxandor.com` and turn on HTTPS.
8. [ ] Work through `frontend/customer-website/LAUNCH-CHECKLIST.md`.

## C. Updating the live site

1. Test on your PC (`npm run build`, backend tests).
2. Commit to Git.
3. Deploy (manual at first; later automatic with GitHub Actions).
4. Open the live site and check the home, product and checkout pages.

## Deployment log

| Date | What | Who | Result |
|---|---|---|---|
| | | | |
