# System architecture

> **Last updated:** 3 Dec 2026

## The big picture

```
 Customer / Staff browser
          │
          ▼
 ┌──────────────────────────────┐
 │  Website + Admin panel       │   Next.js (frontend/customer-website)
 │  shop: /     admin: /admin   │   port 5173 on your PC
 └──────────────┬───────────────┘
                │  every /api/... request is forwarded
                ▼
 ┌──────────────────────────────┐
 │  Backend API                 │   Spring Boot (backend/)  — in progress
 │  /api/products, /api/orders… │   port 8080
 └──────────────┬───────────────┘
                │
                ▼
 ┌──────────────────────────────┐        ┌───────────────────────────┐
 │  PostgreSQL database         │        │  Photo & video storage     │
 │  (database/)  port 5432      │        │  (to decide — see Azure)   │
 └──────────────────────────────┘        └───────────────────────────┘
```

## How a request travels (example: open the Rings page)

1. The customer opens `/rings`.
2. The website asks `GET /api/products?tag=rings`.
3. Next.js forwards it to the backend (`BACKEND_URL`, default `http://localhost:8080`), so the browser only ever talks to one address.
4. The backend reads the products from PostgreSQL and returns JSON.
5. The website shows the products; photos load from storage.

## Parts

| Part | Folder | Details |
|---|---|---|
| Website + admin | `frontend/customer-website` | [frontend-architecture.md](frontend-architecture.md) |
| Backend | `backend` | [backend-architecture.md](backend-architecture.md) |
| Database | `database` | [../03-database/database-architecture.md](../03-database/database-architecture.md) |
| Hosting | — | [azure-architecture.md](azure-architecture.md) |

## Important settings (frontend `.env.local`)

| Setting | Meaning |
|---|---|
| `BACKEND_URL` | Where the backend runs |
| `NEXT_PUBLIC_CUSTOMER_API` | `false` = customer sign-in, cart orders and addresses use demo data in the browser |
| `NEXT_PUBLIC_ADMIN_API` | `false` = admin panel uses demo data in the browser |
| `NEXT_PUBLIC_SITE_URL` | The live web address (for link previews) |

## Status

- ✅ Website and admin panel
- 🟡 Database tables designed
- 🟡 Backend (set up and connected to the database; products API in progress)
- ⬜ Photo/video storage
- ⬜ Azure hosting
