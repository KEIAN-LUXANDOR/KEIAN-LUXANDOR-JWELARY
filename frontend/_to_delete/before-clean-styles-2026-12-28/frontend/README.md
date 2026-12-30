# Keian Luxandor — Website + Admin Panel

One **Next.js 16** (App Router) + **TypeScript** app with two parts:

- **The shop** customers see: http://localhost:5173
- **The admin panel** for staff: http://localhost:5173/admin — sign in with the admin email and password set on the backend (`ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH`, see `docs/07-deployment/deployment-guide.md`)

They share the code, packages and backend connection, but have **separate layouts**, so the shop's header, footer and styles never appear in the admin panel (and the other way round).

## Run it on your computer

```powershell
cd frontend
npm install      # first time only (and after pulling new packages)
npm run dev      # editing mode: http://localhost:5173 (admin: http://localhost:5173/admin)
```

Product pages need the Spring Boot backend running. The website forwards every `/api/...` request to http://localhost:8080 (set in `next.config.ts`). To use a different backend address, create `.env.local`:

```env
BACKEND_URL=http://your-server:8080
```

Check the real (fast) version: `npm run build` (also checks all TypeScript types), then `npm run start` → http://localhost:4173.

`npm run lint` checks the code style. `npm test` runs the unit tests; `npm run test:e2e` runs the browser tests (first time: `npx playwright install chromium`).

## Where things are

```text
public/
├── images/        product & category photos (ring.webp + ring-400.webp small copy …)
├── banners/       home page banners
├── icons/         logos and favicon
├── videos/        "Our Craft" video + poster
└── fonts/         Ibarra Real Nova + Jost (served from here, not Google Fonts)

src/
├── app/                          routes (one folder per web address) + global CSS
│   ├── (shop)/                   THE SHOP — layout.tsx (shop frame), page.tsx (home), not-found.tsx
│   │   ├── (auth)/               login/, register/
│   │   ├── about/ contact/ faq/ terms/ privacy-policy/ return-policy/ our-values/ guides/ …
│   │   ├── shop/ categories/ rings/ earrings/ necklaces/ bracelets/ pendants/ diamond-gold/ …
│   │   ├── collections/[slug]/ product/[slug]/ search/ wishlist/
│   │   ├── cart/ checkout/ order-confirmation/
│   │   └── account/              orders/, addresses/
│   ├── admin/                    THE ADMIN PANEL — layout.tsx, admin.css, (auth)/, (dashboard)/ …
│   ├── globals.css               shop base styles
│   ├── tokens.css                THE ONLY PLACE for colours
│   └── fonts.css                 Ibarra Real Nova + Jost
├── components/                   one folder per area — screens (…Page.tsx) and their pieces
│   ├── home/ catalog/ product/ search/ wishlist/ cart/ checkout/ orders/ payments/
│   ├── account/ auth/ contact/ info/ common/ layout/ providers/
│   ├── admin/                    admin screens (DashboardPage, OrdersPage …), AdminLayout, and pieces
│   └── ui/                       shared by shop and admin (Icon, Logo, Media, Modal …)
├── config/                       site.ts, navigation.ts, footer.ts, home.ts, categories.ts, infoPages.ts, stores.ts
├── lib/
│   ├── api/                      backend calls: client.ts, products.ts, categories.ts, auth.ts, account.ts,
│   │                             checkout.ts, orders.ts, payments.ts, admin/ (one file per admin area)
│   ├── types/                    all TypeScript types (index.ts = shop types, admin.ts = admin types)
│   ├── catalog/ shop/            product, search and cart helpers
│   ├── validators/               form checks (account, auth, checkout, common)
│   ├── mock/                     demo products + admin demo database (admin/seed.ts, admin/db.ts)
│   ├── admin/                    admin helpers: hooks, utils, permissions, pricing, constants
│   ├── hooks/                    shared React hooks
│   └── formatPrice.ts storage.ts text.ts
└── test/                         setup.ts + all tests (admin/components, admin/features, admin/e2e)
```

One product system serves every metal and jewellery type. The metal pages and type pages only choose **which** products to ask for (`data/categories.ts`).

## Pages

Every page has **two files**: the address file `app/…/page.tsx` (tiny — address, browser-tab title, reading the URL) and the page itself in `components/<area>/…Page.tsx`. **To fix or change a page, open its …Page.tsx file** (`components/` for the shop, `components/admin/` for the admin panel). The page then uses smaller pieces from the same area. (There is no `src/pages/` folder: Next.js would treat it as a second, older set of routes.)

### Shop pages — `app/(shop)/` · screens in `components/home|catalog|product|search|wishlist/`

| Page | URL | Page file (`src/components/…`) | Purpose |
|---|---|---|---|
| Home | `/` | `store/HomePage.tsx` | Main website homepage |
| Shop | `/shop` | `store/ShopPage.tsx` | Display all jewellery |
| Categories | `/categories` | `store/CategoriesPage.tsx` | Browse jewellery categories and metals |
| Rings | `/rings` | `store/RingsPage.tsx` | Display rings |
| Earrings | `/earrings` | `store/EarringsPage.tsx` | Display earrings |
| Necklaces | `/necklaces` | `store/NecklacesPage.tsx` | Display necklaces |
| Bracelets | `/bracelets` | `store/BraceletsPage.tsx` | Display bracelets |
| Pendants | `/pendants` | `store/PendantsPage.tsx` | Display pendants |
| Yellow / Rose / White Gold, Silver 925 | `/diamond-gold`, `/diamond-rose`, `/diamond-white`, `/diamond-silver` | `store/DiamondGoldPage.tsx` … | Shop by metal (menu) |
| Collections | `/collections/[slug]` | `store/CollectionsPage.tsx` | Menu collections: engagement rings, gifts … |
| Product Details | `/product/[slug]` | `store/ProductDetailsPage.tsx` | Individual product information |
| Search | `/search` | `store/SearchPage.tsx` | Search jewellery |
| Wishlist | `/wishlist` | `store/WishlistPage.tsx` | Saved products |

### Checkout — `app/(shop)/cart|checkout|order-confirmation/` · `components/cart/`, `components/checkout/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Cart | `/cart` | `checkout/CartPage.tsx` | Shopping cart |
| Checkout | `/checkout` | `checkout/CheckoutPage.tsx` | Place an order |
| Order Confirmation | `/order-confirmation?order=…` | `checkout/OrderConfirmationPage.tsx` | Thank-you page after paying |

### Account — `app/(shop)/(auth)/` and `app/(shop)/account/` · `components/auth/`, `components/account/`, `components/orders/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Login | `/login` | `account/LoginPage.tsx` | Customer login |
| Register | `/register` | `account/RegisterPage.tsx` | Create account |
| My Account | `/account` | `account/MyAccountPage.tsx` | Customer profile |
| My Orders | `/account/orders` | `account/MyOrdersPage.tsx` | Order history |
| Order Details | `/account/orders/[id]` | `account/OrderDetailsPage.tsx` | Individual order details |
| Addresses | `/account/addresses` | `account/AddressesPage.tsx` | Saved delivery addresses |

### Footer pages (information) — `app/(shop)/…` · `components/info/` (contact: `components/contact/`)

| Page | URL | Page file | Purpose |
|---|---|---|---|
| About Us | `/about` | `info/AboutUsPage.tsx` | Company information |
| Contact Us | `/contact` | `info/ContactPage.tsx` | Contact information and form |
| FAQ | `/faq` | `info/FaqPage.tsx` | Frequently asked questions |
| Privacy Policy | `/privacy-policy` | `info/PrivacyPolicyPage.tsx` | Privacy information |
| Terms & Conditions | `/terms` | `info/TermsPage.tsx` | Website terms |
| Return Policy | `/return-policy` | `info/ReturnPolicyPage.tsx` | Return information |
| Our Promise | `/our-values` | `info/OurValuesPage.tsx` | Warranty, returns, shipping promises |
| Find a Store | `/store-locator` | `info/StoreLocatorPage.tsx` | Store list and map |
| Guides | `/guides/[topic]` | `info/GuidePage.tsx` | Ring and diamond guides |
| Shop with Confidence | `/shop-with-confidence` | `info/ShopWithConfidencePage.tsx` | Why buy from us |
| Accessibility | `/accessibility` | `info/AccessibilityPage.tsx` | Accessibility statement |
| Sitemap | `/sitemap` | `info/SitemapPage.tsx` | Every menu link on one page |

The text of FAQ, Terms & Conditions, Return Policy, Privacy Policy, guides, Shop with Confidence and Accessibility is in **`src/config/infoPages.ts`** (one entry per page). Header menu links: `src/config/navigation.ts`; footer links: `src/config/footer.ts`.

Old addresses forward to the new ones (`next.config.ts`): `/about-us` → `/about`, `/contact-us` → `/contact`, `/profile` → `/account`, `/orders` → `/account/orders`, `/addresses` → `/account/addresses`.

### Admin pages — `app/admin/…` (each shows a screen from `components/admin/…`)

| Page | URL | Component |
|---|---|---|
| Sign in / Forgot password | `/admin/login`, `/admin/forgot-password` | `components/admin/LoginPage.tsx`, `ForgotPasswordPage.tsx` |
| Dashboard | `/admin/dashboard` | `components/admin/DashboardPage.tsx` |
| Products / Add / Edit | `/admin/products`, `/admin/products/add`, `/admin/products/[id]` | `components/admin/ProductsPage.tsx`, `AddProductPage.tsx`, `EditProductPage.tsx` |
| Categories | `/admin/products/categories` | `components/admin/CategoriesPage.tsx` |
| Specifications | `/admin/specifications` | `components/admin/SpecificationsPage.tsx` |
| Inventory | `/admin/inventory` | `components/admin/InventoryPage.tsx` |
| Pricing | `/admin/pricing` | `components/admin/PricingPage.tsx` |
| Orders / Order | `/admin/orders`, `/admin/orders/[id]` | `components/admin/OrdersPage.tsx`, `OrderDetailPage.tsx` |
| Customers / Customer | `/admin/customers`, `/admin/customers/[id]` | `components/admin/CustomersPage.tsx`, `CustomerDetailPage.tsx` |
| Payments | `/admin/payments` | `components/admin/PaymentsPage.tsx` |
| Pages: Header, Home Page, Footer | `/admin/pages/header`, `/admin/pages/home`, `/admin/pages/footer` | `components/admin/pages/HeaderPage.tsx`, `HomePage.tsx`, `FooterPage.tsx` |
| Menus (under Header) | `/admin/menus` | `components/admin/MenusPage.tsx` |
| Collections | `/admin/collections`, `/admin/collections/[id]` | `components/admin/CollectionsPage.tsx`, `CollectionEditorPage.tsx` |
| Inbox / Newsletter | `/admin/inbox`, `/admin/newsletter` | `components/admin/InboxPage.tsx`, `NewsletterPage.tsx` |
| Offers / Coupons / Banners / Reviews | `/admin/offers`, `/admin/coupons`, `/admin/banners`, `/admin/reviews` | `components/admin/OffersPage.tsx`, `CouponsPage.tsx`, `BannersPage.tsx`, `ReviewsPage.tsx` |
| Reports | `/admin/reports` | `components/admin/ReportsPage.tsx` |
| Admin Users / Settings | `/admin/users`, `/admin/settings` | `components/admin/UsersPage.tsx`, `SettingsPage.tsx` |

## Backend endpoints

| Used by | Endpoint | Status |
|---|---|---|
| products | `GET /api/products`, `GET /api/products?tag=rings`, `GET /api/products/{id}` | ✅ built (newest first; `?tag=` matches the category or a tag) |
| exchange rate | `GET /api/settings/public` → `{ usdToInr, usdToInrUpdatedAt }` | ✅ built (`store_settings` table created by Flyway V002) |
| authentication | `POST /api/auth/login`, `/register`, `/logout` | to add |
| customer-profile | `PUT /api/customers/me`, `GET/PUT /api/customers/me/addresses` | to add |
| orders | `POST /api/orders`, `GET /api/orders/{id}`, `PUT /api/orders/{id}/payment`, `GET /api/customers/me/orders` | to add |
| payments | `POST /api/payments/session` (card details are never collected on this site) | to add |

Until those are added, sign-in, addresses and orders are saved in the browser so every page can be tested (**the demo sign-in does not check passwords**). When the backend has them, set `NEXT_PUBLIC_CUSTOMER_API=true` in `.env.local`.

Product photos moved to `public/images/`. The backend's sample data still uses `/ring.webp` etc.; `next.config.ts` keeps those addresses working, but new products should use `/images/ring.webp`.

## Admin panel (`/admin`)

Admin code: screens (`…Page.tsx`) and building blocks in **`src/components/admin/`**, backend calls in **`src/lib/api/admin/`**, helpers in **`src/lib/admin/`** (pages: `src/app/admin/`, tests: `src/test/admin/`).

**Sign-in is real:** `components/admin/users/LoginForm.tsx` → `lib/api/admin/auth.ts` → Next.js route `POST /api/admin/auth/login` → backend `POST /api/auth/login`. The token is kept in the httpOnly cookie `kl-admin-session`; `src/app/api/admin/[...path]/route.ts` forwards admin calls to the backend with `Authorization: Bearer <token>`.

The backend has **products**, **exchange rate** and **jewellery pricing** admin endpoints so far, all needing sign-in. **Admin demo mode is off** (`lib/api/admin/client.ts`: `useBackend = true`), so screens without a backend endpoint cannot load yet. Full map: `src/lib/api/README.md`. The panel expects these (✓ = exists on the backend):

| Area | Endpoints |
|---|---|
| Sign in ✓ | Next.js `POST /api/admin/auth/login`, `GET /api/admin/auth/session`, `POST /api/admin/auth/logout` (backend: `/api/auth/login`, `/api/auth/me`). Forgot password: not built |
| Standard lists | `GET`/`POST /api/admin/{products ✓, categories, specifications, orders, customers, payments, offers, coupons, banners, reviews, users}` and `GET`/`PUT`/`DELETE …/{id}` |
| Home banner (public) | `GET /api/banners?placement=home-hero` — read on the server (`src/lib/server/siteContent.ts`); banner fields in `docs/04-api` §8.4 |
| Jewellery pricing ✓ (no screen yet) | `GET`/`PUT /api/admin/settings/jewellery-pricing` |
| Home page products ✓ | `GET`/`PUT /api/admin/settings/home-page` |
| Website pictures ✓ | `GET`/`PUT /api/admin/settings/site-images` (places: `src/lib/shop/siteImages.ts`) |
| Refunds | `POST /api/admin/payments/{id}/refund` |
| Settings | `GET`/`PUT /api/admin/settings` |
| Exchange rate ✓ | `GET`/`PUT /api/admin/settings/exchange-rate` `{ usdToInr }` (used even in demo mode — see below) |

The backend must check the admin's permissions on every request — hiding pages in the panel is for convenience, not security. Data shapes: `lib/types/admin.ts`.

## Prices and exchange rate

Product prices are stored in the backend in **INR**; the shop shows **USD**.

Staff set today's rate in **Admin → Pricing → Exchange rate** (rupees per 1 US dollar).

- The shop loads the rate once per visit (`src/lib/api/exchangeRate.ts`) and divides every product price by it (`src/lib/api/products.ts` → `toSiteCurrency` in `src/lib/formatPrice.ts`), rounded to whole dollars.
- Where the rate comes from: the backend (`GET /api/settings/public`) → in demo mode, the rate saved by the admin panel in this browser → the default `SITE.exchangeRates.INR` in `src/config/site.ts` (96). Shared code: `src/lib/pricing/exchangeRate.ts`.
- The admin box talks to the backend endpoints directly, even while the rest of the admin panel is in demo mode. If the backend doesn't have them, it says **"Demo mode: saved in this browser only"**.
- Saved bag items refresh their prices from the backend once per visit (`src/components/cart/CartContext.tsx`).
- The payment amount sent at checkout is in USD.

## Menu collections without tagged products

Menu links open `/collections/<slug>`, which asks the backend for products tagged `<slug>`. Until products are tagged, `src/lib/catalog/collectionFallback.ts` picks a stand-in from the slug (e.g. `engagement-rose-gold` → rose-gold rings, `price-under-500` → under $500). Real tags always win. Bead Strands, Men's, Bestsellers, Gemstone, Birthstone and Gifts for Him are never guessed and show "This collection is being curated".

## Good to know

- Files that use clicks, state or the browser start with `'use client'`.
- Links use `import Link from 'next/link'` and `<Link href="/about">`.
- Imports start with `@/`, which means the `src` folder: `import Icon from '@/components/ui/Icon'`.

Full backend API: [`docs/04-api/api-documentation.md`](../docs/04-api/api-documentation.md).