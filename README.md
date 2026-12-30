# Keian Luxandor — Jewellery E-commerce

Online store for Keian Luxandor fine jewellery: a customer website, a staff admin panel, a backend API and a database.

```text
KEIAN-LUXANDOR/
├── frontend/   Next.js + TypeScript: the shop customers see AND the staff admin panel (/admin)
├── backend/    Spring Boot (Java 21) REST API — products built; sign-in, orders, payments to come
├── database/   PostgreSQL 17 in Docker: schema.sql, updates/, seed-data.sql, imports/
└── docs/       Project documentation — start at docs/README.md
```

**Progress and open decisions:** [`docs/01-project-overview/project-overview.md`](docs/01-project-overview/project-overview.md)

## Run it on your PC

Open three terminals (or use STS for the backend).

**1. Database** — open Docker Desktop first:

```powershell
cd database
docker compose up -d
```

First time on a new PC: create the tables and starting data — see [new, empty database](docs/03-database/database-architecture.md#new-empty-database-first-time-on-a-new-pc).

**2. Backend** — in STS: right-click `backend/src/main/java/com/keianluxandor/backend/BackendApplication.java` → **Run As › Spring Boot App**. Check: http://localhost:8080/api/products

**3. Website + admin panel:**

```powershell
npm run install-frontend   # first time only (and after new packages are added)
npm run dev                # shop: http://localhost:5173   admin: http://localhost:5173/admin
```

Shortcuts from this top folder: `npm run dev`, `npm run build`, `npm run preview`, `npm test`, `npm run install-frontend`.
Admin demo sign-in: `admin@keianluxandor.com` / `keian-admin` (demo only, on your PC).

Full steps: [`docs/07-deployment/deployment-guide.md`](docs/07-deployment/deployment-guide.md).

## How the parts connect

- The **website** forwards every `/api/...` request to the backend (`BACKEND_URL`, default `http://localhost:8080`). Shop product pages already use it.
- The **backend** (port 8080) reads and writes PostgreSQL. Endpoints: [`docs/04-api/api-documentation.md`](docs/04-api/api-documentation.md).
- The **admin panel** is in the same app at `/admin`. It still uses demo data in the browser; `NEXT_PUBLIC_ADMIN_API=true` switches it to the backend once its endpoints and security exist.

> The admin API (`/api/admin/...`) has no sign-in check yet. Never put it online before security is built.

## Saving your work to GitHub

```powershell
git add .
git commit -m "describe your change"
git push
```

Then open a pull request into `main`. Update the matching document in `docs/` in the same commit.
