# Project overview — Keian Luxandor

> **Last updated:** 7 Dec 2026 · Update this file whenever a stage is finished or a decision changes.

## What we are building

An online jewelry store for **Keian Luxandor** (lab-grown diamond fine jewelry):

- **Customer website**: customers browse rings, earrings, necklaces, pendants, bracelets and bead strands, save a wishlist, and buy.
- **Admin panel** (`/admin`): staff manage products, prices, orders, customers, offers and reports.
- **Backend API**: stores everything in a database and serves it to the website and admin panel.
- **Hosting**: Microsoft Azure (planned).

## Project folders

```
KEIAN-LUXANDOR/
├── frontend/customer-website/   Website + admin panel (Next.js)
├── backend/                     Spring Boot API (in progress)
├── database/                    PostgreSQL in Docker: schema.sql, seed-data.sql, imports/
└── docs/                        These documents
```

## Technology

| Part | Technology |
|---|---|
| Website + admin panel | Next.js 16, React 19, TypeScript |
| Backend | Java 21, Spring Boot 4.2.0 (in progress) |
| Database | PostgreSQL 17 (runs in Docker on your PC) |
| Hosting | Microsoft Azure (planned) |
| Tools | VS Code, Spring Tool Suite (STS), Docker Desktop, Git |

## Progress

| Stage | Status | Notes |
|---|---|---|
| 1. Website design and pages | ✅ Done | All shop, checkout, account and info pages built |
| 2. Admin panel screens | ✅ Done (demo data) | Uses demo data saved in the browser until the backend exists |
| 3. Database design | 🟡 In progress | 7 product tables in `database/schema.sql` (incl. `product_seo`); customer and order tables still to do |
| 4. Product catalogue import | 🟡 Gold done | 53 gold products with names, short descriptions and SEO; silver still to do |
| 5. Backend: products API | ✅ Read API done | `GET /api/products`, `?tag=<category>`, `/api/products/{id}` (7 Dec 2026). Website connection next |
| 6. Backend: customers, sign-in, orders, payments | ⬜ To do | |
| 7. Backend: admin API | ⬜ To do | |
| 8. Product photos and videos storage | ⬜ To do | 10+ photos and 1 video per product |
| 9. Security review | ⬜ To do | See `05-security` |
| 10. Testing | 🟡 Partly | Admin unit and browser tests exist |
| 11. Deploy to Azure | ⬜ To do | See `07-deployment` |
| 12. Launch | ⬜ To do | `frontend/customer-website/LAUNCH-CHECKLIST.md` |

## Open decisions

| Question | Options | Decided |
|---|---|---|
| Shop currency | Website shows **USD**; the catalogue CSV prices are in **INR** | ✅ USD (7 Dec 2026). How the USD prices are set: still to decide |
| Gold purity sold | Website uses **14K**; the database and CSV also have **18K** | ✅ Both 14K and 18K (7 Dec 2026) |
| Storage for photos and videos | Azure Blob Storage + CDN, or Cloudinary | ✅ Azure Blob Storage (7 Dec 2026) |

## Documents

| Folder | What's inside |
|---|---|
| `02-architecture` | How the parts fit together (system, frontend, backend, Azure) |
| `03-database` | Tables, columns, relationships |
| `04-api` | Every backend endpoint |
| `05-security` | Sign-in, passwords, secrets, admin protection |
| `06-testing` | How to test and what is tested |
| `07-deployment` | Running locally and on Azure |
| `08-user-guides` | How customers and staff use the site |

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | Docs folder created |
| 3 Dec 2026 | Gold catalogue imported (53 products); metal Gold renamed Yellow Gold; SKU format `KL-PND-YG18-001`; `product_seo` table added |
| 7 Dec 2026 | `short_description` added and filled for all 53 products |
| 7 Dec 2026 | Decided: sell both 14K and 18K; store photos and videos in Azure Blob Storage. Currency: USD |
| 7 Dec 2026 | Backend project created in `backend/` (Spring Boot 4.2.0, Java 21) and connected to PostgreSQL |
| 7 Dec 2026 | Products read API working: 53 products served as JSON |
