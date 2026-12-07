# Keian Luxandor — Jewellery E-commerce

```
KEIAN-LUXANDOR/
├── frontend/
│   └── customer-website/   Next.js + TypeScript app: the shop customers see AND the staff admin panel (/admin)
│
├── backend/                Spring Boot REST API (not started)
├── database/               PostgreSQL in Docker: schema.sql, seed-data.sql, imports/
└── docs/                   project documents — update them as each stage is built
```

Start with `docs/01-project-overview/project-overview.md` (progress and open decisions).

## Run the website and admin panel

```
cd frontend/customer-website
npm install      # first time only (and after pulling new packages)
npm run dev      # shop: http://localhost:5173    admin: http://localhost:5173/admin
```

Admin demo sign-in: `admin@keianluxandor.com` / `keian-admin` (for testing only).
Shortcuts from this top folder: `npm run dev`, `npm run build`, `npm run preview`, `npm test`.
Details, folders and the backend endpoints are in `frontend/customer-website/README.md`.

## Run the database

```
cd database
docker compose up -d
```

First time: create the tables and starting data — see `docs/03-database/database-architecture.md`.

## How the parts connect

- The **backend** runs on port 8080 and answers `/api/...` requests (to build: products, accounts, orders, payments).
- The **customer website** forwards every `/api/...` call to the backend (`BACKEND_URL`, default `http://localhost:8080`).
  The endpoints it expects are listed in `frontend/customer-website/README.md`.
- The **admin panel** lives in the same app at `/admin` (its code is in the `admin` folders inside
  `frontend/customer-website/src`). Until the backend has admin endpoints it uses demo data saved in the
  browser; set `NEXT_PUBLIC_ADMIN_API=true` to switch it to the backend's `/api/admin/...` endpoints
  (protected by staff roles).

## Saving your work to GitHub

```
git add .
git commit -m "describe your change"
git push
```
