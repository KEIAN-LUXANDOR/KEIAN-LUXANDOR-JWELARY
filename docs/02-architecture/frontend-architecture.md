# Frontend architecture (website + admin panel)

> **Last updated:** 3 Dec 2026 · Folder: `frontend/customer-website` · Full details: that folder's `README.md`

## Technology

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- Plain CSS files (no CSS framework)
- Fonts served from `public/fonts` (Ibarra Real Nova for headings, Jost for text)
- Runs on http://localhost:5173 (`npm run dev`)

## One app, two parts

| Part | Address | Layout |
|---|---|---|
| Shop | `/` and all shop pages | `src/app/(site)/layout.tsx` (header, footer) |
| Admin panel | `/admin/...` | `src/app/(admin)/layout.tsx` (sidebar) |

They share code and the backend connection, but never share header, footer or styles.

## Folders

```
public/            images/, banners/, icons/, videos/, fonts/  (files served as-is)
src/
├── app/           one folder per web address (tiny files: address + tab title)
│   ├── (site)/    shop: (store) header pages, (info) footer pages, (checkout), (account)
│   └── (admin)/   every /admin/... page
├── views/         the shop pages themselves — open these to change a page
├── components/    building blocks, one folder per area (product, cart, checkout, admin …)
└── lib/           shared: menu and page content (data/), backend connection (services/apiClient.ts), helpers
tests/             automatic tests
```

Folder names in brackets like `(site)` are Next.js groups: they organise files but don't appear in the web address.

## Pages

| Group | Pages |
|---|---|
| Shop | Home, Shop, Categories, Rings, Earrings, Necklaces, Bracelets, Pendants, 4 metal pages, Collections, Product details, Search, Wishlist |
| Checkout | Cart, Checkout, Order confirmation |
| Account | Login, Register, My account, My orders, Order details, Addresses |
| Info | About, Contact, FAQ, Privacy, Terms, Returns, Our values, Store locator, Guides, Shop with confidence, Accessibility, Sitemap |
| Admin | Dashboard, Products, Categories, Specifications, Inventory, Pricing, Orders, Customers, Payments, Offers, Coupons, Banners, Reviews, Reports, Admin users, Settings |

## Where the content lives

| Content | File |
|---|---|
| Header menus | `src/lib/data/navigation.ts` |
| Footer links | `src/lib/data/footer.ts` |
| Home page text and photos | `src/lib/data/home.ts` |
| FAQ, policies, guides | `src/lib/data/infoPages.ts` |
| Store name, phone, email, social links, currency | `src/lib/site.ts` |
| Products | from the backend (`GET /api/products`) |

## Talking to the backend

- Shop: `src/lib/services/apiClient.ts` — every call goes to `/api/...`, which `next.config.ts` forwards to `BACKEND_URL`.
- Admin: `src/components/admin/services/apiClient.ts` — sends the admin's sign-in token.
- Product data shape the backend must return: `src/components/product/productTypes.ts` (`ApiProduct`).

## Photos

- Each photo has a large file and a small phone copy: `ring.webp` + `ring-400.webp`.
- The `Media` component (`src/components/ui/Media.tsx`) picks the right size automatically.
- **Rule:** jewelry pixels are never edited (no brightening or recoloring); only backgrounds may change.

## Status

| Item | Status |
|---|---|
| All pages, desktop + mobile | ✅ |
| Products from backend | ⬜ waiting for backend |
| Customer sign-in, orders, payments from backend | ⬜ demo data in browser for now |
| Admin panel from backend | ⬜ demo data in browser for now |
| Product video in the gallery | ⬜ to build |
