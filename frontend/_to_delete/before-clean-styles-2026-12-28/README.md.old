# Where is what (frontend `src/`)

The website (shop) and the staff admin panel are one Next.js app. Shop code and admin code are kept apart.

| Folder | What is in it | Shop or admin |
|---|---|---|
| `app/` | **Web addresses only.** One folder per address, each with a tiny `page.tsx` that shows one screen from `components/`. `app/(shop)/…` = shop, `app/admin/…` = admin, `app/api/admin/…` = Next.js server routes for admin sign-in (see `lib/api/README.md`) | both |
| `app/globals.css` · `tokens.css` · `fonts.css` | Shop styles · **all colours** (shop and admin) · fonts (Ibarra Real Nova, Jost) | both |
| `components/<area>/` | Screens (`…Page.tsx`) and their parts, one folder per area: `home`, `catalog`, `product`, `search`, `cart`, `checkout`, `orders`, `payments`, `account`, `auth`, `wishlist`, `contact`, `info`, `layout` (header, footer, menus), `common`, `providers`, `ui` (shared building blocks) | shop |
| `components/admin/` | All admin screens and parts | admin |
| `config/` | **Text and settings you edit by hand:** home page content (`home.ts`), menus (`navigation.ts`), footer (`footer.ts`), categories, info pages, stores, site name/phone/currency (`site.ts`) | shop |
| `lib/api/` | **Every call to the Spring Boot backend.** Map of file ↔ backend address: [`lib/api/README.md`](lib/api/README.md) | both (`lib/api/admin/` = admin) |
| `lib/types/` | Data shapes (`product.ts` = backend product JSON and the shop's product, `admin.ts` = admin) | both |
| `lib/mock/` | Demo data: shop catalogue fallback and customer demo data; `mock/admin/` = admin demo database (not used while admin demo mode is off) | both |
| `lib/catalog/`, `lib/shop/`, `lib/pricing/`, `lib/validators/`, `lib/hooks/` | Shop logic: filters and sorting, cart maths, USD conversion, form checks, small React helpers | shop |
| `lib/admin/` | Admin logic (permissions, reports, CSV, formatting) | admin |
| `test/` | Automated tests | — |

## I want to change …

| Change | Edit |
|---|---|
| Home page **banner** (top photo and text) | Admin → Banners (once the backend has banners); until then `config/home.ts → HERO` |
| Other home page text, photos, links | `config/home.ts` |
| Home page layout / look | `components/home/*.tsx` and `components/home/home.css` |
| Menu items | `config/navigation.ts` |
| Footer links | `config/footer.ts` |
| A colour | `app/tokens.css` (nowhere else) |
| Button look | `app/globals.css` → `.btn` |
| Product card | `components/product/ProductCard.tsx`, `ProductTile.tsx`, `ProductTile.css` |
| Product page | `components/product/ProductDetails.tsx` |
| Header / footer | `components/layout/` |
| Talk to a new backend endpoint | add a function in `lib/api/` (shop) or `lib/api/admin/` (admin), and a row in `lib/api/README.md` |
| An admin screen | `components/admin/<Name>Page.tsx` |

Folder rules: see `../STRUCTURE.md`. Change history: `../CHANGELOG.md`.
