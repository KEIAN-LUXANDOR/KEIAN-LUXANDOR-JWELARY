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

**You want to change something? Open [`WHERE-TO-CHANGE.md`](WHERE-TO-CHANGE.md).** It says which file to open for every part of the website.

| Folder | What is in it |
|---|---|
| `src/app` | Web addresses (one folder per page) and the shared styles: `src/app/tokens.css` (colors), `src/app/globals.css` (text sizes, buttons, fields), `src/app/fonts.css` |
| `src/components` | The pages and their parts, one folder per area: `home`, `product`, `cart`, `checkout`, `layout` (header, menu, footer) … Each part has its style file next to it |
| `src/components/admin` | The admin panel |
| `src/config` | Texts and settings you can edit by hand |
| `src/lib` | Calculations and backend calls (`src/lib/api`) |
| `src/test` | Automatic tests |
| `public` | Photos, logos, fonts, videos |

## Pages

Every page has **two files**: the address file `app/…/page.tsx` (tiny — address, browser-tab title, reading the URL) and the page itself in `components/<area>/…Page.tsx`. **To fix or change a page, open its …Page.tsx file** (`components/` for the shop, `components/admin/` for the admin panel). The page then uses smaller pieces from the same area. (There is no `src/pages/` folder: Next.js would treat it as a second, older set of routes.)

### Shop pages — `app/(shop)/` · screens in `src/components/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Home | `/` | `src/components/home/HomePage.tsx` | Main website homepage |
| Shop | `/shop` | `src/components/catalog/ShopPage.tsx` | Display all jewellery |
| Categories | `/categories` | `src/components/catalog/CategoriesPage.tsx` | Browse jewellery categories and metals |
| Rings | `/rings` | `src/components/catalog/RingsPage.tsx` | Display rings |
| Earrings | `/earrings` | `src/components/catalog/EarringsPage.tsx` | Display earrings |
| Necklaces | `/necklaces` | `src/components/catalog/NecklacesPage.tsx` | Display necklaces |
| Bracelets | `/bracelets` | `src/components/catalog/BraceletsPage.tsx` | Display bracelets |
| Pendants | `/pendants` | `src/components/catalog/PendantsPage.tsx` | Display pendants |
| Yellow / Rose / White Gold, Silver 925 | `/diamond-gold`, `/diamond-rose`, `/diamond-white`, `/diamond-silver` | `src/components/catalog/DiamondGoldPage.tsx` … | Shop by metal (menu) |
| Collections | `/collections/[slug]` | `src/components/catalog/CollectionsPage.tsx` | Menu collections: engagement rings, gifts … |
| Product Details | `/product/[slug]` | `src/components/product/ProductDetailsPage.tsx` | Individual product information |
| Search | `/search` | `src/components/search/SearchPage.tsx` | Search jewellery |
| Wishlist | `/wishlist` | `src/components/wishlist/WishlistPage.tsx` | Saved products |

### Checkout — `app/(shop)/cart|checkout|order-confirmation/` · `components/cart/`, `components/checkout/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Cart | `/cart` | `src/components/cart/CartPage.tsx` | Shopping cart |
| Checkout | `/checkout` | `src/components/checkout/CheckoutPage.tsx` | Place an order |
| Order Confirmation | `/order-confirmation?order=…` | `src/components/checkout/OrderConfirmationPage.tsx` | Thank-you page after paying |

### Account — `app/(shop)/(auth)/` and `app/(shop)/account/` · `components/auth/`, `components/account/`, `components/orders/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Login | `/login` | `src/components/auth/LoginPage.tsx` | Customer login |
| Register | `/register` | `src/components/auth/RegisterPage.tsx` | Create account |
| My Account | `/account` | `src/components/account/MyAccountPage.tsx` | Customer profile |
| My Orders | `/account/orders` | `src/components/orders/MyOrdersPage.tsx` | Order history |
| Order Details | `/account/orders/[id]` | `src/components/orders/OrderDetailsPage.tsx` | Individual order details |
| Addresses | `/account/addresses` | `src/components/account/AddressesPage.tsx` | Saved delivery addresses |

### Footer pages (information) — `app/(shop)/…` · `components/info/` (contact: `components/contact/`)

| Page | URL | Page file | Purpose |
|---|---|---|---|
| About Us | `/about` | `src/components/info/AboutUsPage.tsx` | Company information |
| Contact Us | `/contact` | `src/components/contact/ContactUsPage.tsx` | Contact information and form |
| FAQ | `/faq` | `src/components/info/FaqPage.tsx` | Frequently asked questions |
| Privacy Policy | `/privacy-policy` | `src/components/info/PrivacyPolicyPage.tsx` | Privacy information |
| Terms & Conditions | `/terms` | `src/components/info/TermsPage.tsx` | Website terms |
| Return Policy | `/return-policy` | `src/components/info/ReturnPolicyPage.tsx` | Return information |
| Our Promise | `/our-values` | `src/components/info/OurValuesPage.tsx` | Warranty, returns, shipping promises |
| Guides | `/guides/[topic]` | `src/components/info/GuidePage.tsx` | Ring and diamond guides |
| Shop with Confidence | `/shop-with-confidence` | `src/components/info/ShopWithConfidencePage.tsx` | Why buy from us |
| Accessibility | `/accessibility` | `src/components/info/AccessibilityPage.tsx` | Accessibility statement |
| Sitemap | `/sitemap` | `src/components/info/SitemapPage.tsx` | Every menu link on one page |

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
| Offers / Coupons / Banners / Reviews | `/admin/offers`, `/admin/coupons`, `/admin/banners`, `/admin/reviews` | `components/admin/OffersPage.tsx`, `CouponsPage.tsx`, `BannersPage.tsx`, `ReviewsPage.tsx` |
| Pages: Header, Home Page, Footer | `/admin/pages/header`, `/admin/pages/home`, `/admin/pages/footer` | `components/admin/pages/HeaderPage.tsx`, `HomePage.tsx`, `FooterPage.tsx` |
| Menus (under Header) | `/admin/menus` | `components/admin/MenusPage.tsx` |
| Collections | `/admin/collections`, `/admin/collections/[id]` | `components/admin/CollectionsPage.tsx`, `CollectionEditorPage.tsx` |
| Inbox / Newsletter | `/admin/inbox`, `/admin/newsletter` | `components/admin/InboxPage.tsx`, `NewsletterPage.tsx` |
| Reports | `/admin/reports` | `components/admin/ReportsPage.tsx` |
| Admin Users / Settings | `/admin/users`, `/admin/settings` | `components/admin/UsersPage.tsx`, `SettingsPage.tsx` |

## Admin panel (`/admin`)

Admin code: screens (`…Page.tsx`) and building blocks in **`src/components/admin/`**, backend calls in **`src/lib/api/admin/`**, helpers in **`src/lib/admin/`** (pages: `src/app/admin/`, tests: `src/test/admin/`).

**Sign-in is real:** `src/components/admin/users/LoginForm.tsx` → `lib/api/admin/auth.ts` → Next.js route `POST /api/admin/auth/login` → backend `POST /api/auth/login`. The token is kept in the httpOnly cookie `kl-admin-session`; `src/app/api/admin/[...path]/route.ts` forwards admin calls to the backend with `Authorization: Bearer <token>`.

Which file calls which backend address: `src/lib/api/README.md`. The screens Offers, Coupons, Payments, Reviews and Admin Users have no backend yet.

## Prices and exchange rate

Product prices are stored in the backend in **INR**; the shop shows **USD**.

Staff set today's rate in **Admin → Pricing → Exchange rate** (rupees per 1 US dollar).

- The shop loads the rate once per visit (`src/lib/api/exchangeRate.ts`) and divides every product price by it (`src/lib/api/products.ts` → `toSiteCurrency` in `src/lib/formatPrice.ts`), rounded to whole dollars.
- Where the rate comes from: the backend (`GET /api/settings/public`) → in demo mode, the rate saved by the admin panel in this browser → the default `SITE.exchangeRates.INR` in `src/config/site.ts` (96). Shared code: `src/lib/pricing/exchangeRate.ts`.
- The admin box talks to the backend endpoints directly, even while the rest of the admin panel is in demo mode. If the backend doesn't have them, it says **"Demo mode: saved in this browser only"**.
- Saved bag items refresh their prices from the backend once per visit (`src/components/cart/CartContext.tsx`).
- The payment amount sent at checkout is in USD.

## Menu collections without tagged products

Menu links open `/collections/<slug>`, which asks the backend for products tagged `<slug>`. Until products are tagged, `src/lib/catalog/collectionFallback.ts` picks a stand-in from the slug (e.g. `engagement-rose-gold` → rose-gold rings, `price-under-500` → under $500). Real tags always win. Signature, Bead Strands, Men's, Bestsellers, Gemstone, Birthstone and Gifts for Him are never guessed and show "This collection is being curated".

## Good to know

- Files that use clicks, state or the browser start with `'use client'`.
- Links use `import Link from 'next/link'` and `<Link href="/about">`.
- Imports start with `@/`, which means the `src` folder: `import Icon from '@/components/ui/Icon'`.

Full backend API: [`docs/04-api/api-documentation.md`](../docs/04-api/api-documentation.md).