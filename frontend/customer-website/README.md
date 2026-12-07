# Keian Luxandor — Website + Admin Panel

One **Next.js 16** (App Router) + **TypeScript** app with two parts:

- **The shop** customers see: http://localhost:5173
- **The admin panel** for staff: http://localhost:5173/admin — sign in with `admin@keianluxandor.com` / `keian-admin` (demo only)

They share the code, packages and backend connection, but have **separate layouts**, so the shop's header,
footer and styles never appear in the admin panel (and the other way round).

## Run it on your computer

```
cd frontend/customer-website
npm install      # first time only (and after pulling new packages)
npm run dev      # editing mode: http://localhost:5173   (admin: http://localhost:5173/admin)
```

Product pages need the Spring Boot backend running. The website forwards every `/api/...` request to
http://localhost:8080 (set in `next.config.ts`). To use a different backend address, create `.env.local`:

```
BACKEND_URL=http://your-server:8080
```

Check the real (fast) version: `npm run build` (also checks all TypeScript types), then `npm run start` → http://localhost:4173.
`npm run lint` checks the code style. `npm test` runs the unit tests; `npm run test:e2e` runs the browser tests
(first time: `npx playwright install chromium`).

## Where things are

```
public/
├── images/        product & category photos (ring.webp + ring-400.webp small copy …)
├── banners/       home page banners
├── icons/         logos and favicon
├── videos/        "Our Craft" video + poster
└── fonts/         Ibarra Real Nova + Jost (served from here, not Google Fonts)

src/
├── app/                         one folder per web address (route only: address + browser-tab title)
│   ├── (site)/                  THE SHOP — layout.tsx (header, footer), globals.css, not-found.tsx, and:
│   │   ├── (store)/             header pages: home, shop, categories, rings … pendants, the 4 metal pages,
│   │   │                        collections/[slug], product/[slug], search, wishlist
│   │   ├── (info)/              footer pages: about, contact, faq, privacy-policy, terms, return-policy,
│   │   │                        our-values, store-locator, guides/[topic], shop-with-confidence, accessibility, sitemap
│   │   ├── (checkout)/          cart, checkout, order-confirmation
│   │   └── (account)/           login, register, account (+ account/orders, account/orders/[id], account/addresses)
│   └── (admin)/                 THE ADMIN PANEL — layout.tsx, admin.css, and admin/… (every /admin/… page)
├── views/                       the pages themselves — one file per page (full list: "Pages" below)
│   ├── store/                   header pages
│   ├── info/                    footer pages
│   ├── checkout/                bag, checkout, order confirmation
│   └── account/                 sign in, register, my account, my orders, order details, addresses
├── components/                  ALL the building blocks — one folder per area, every file of that area inside it
│   ├── admin/                   THE WHOLE ADMIN PANEL in one place:
│   │   ├── banners/ categories/ coupons/ customers/ dashboard/ inventory/ offers/ orders/ payments/
│   │   │   pricing/ products/ reports/ reviews/ settings/ specifications/ users/
│   │   │                        ← one folder per admin page: its screen + service + helpers together
│   │   ├── buttons/ charts/ common/ forms/ header/ modals/ sidebar/ tables/   shared admin parts
│   │   ├── hooks/ services/ (apiClient, createResource) types/ (models.ts) utils/
│   │   ├── mock/                demo data (seed.ts) + browser database (db.ts)
│   │   ├── providers/           toast messages + admin sign-in state
│   │   └── constants.ts         metals, statuses, roles & permissions
│   ├── account/                 My Account, addresses (AccountShell, ProfileForm, AddressBook, useAddresses …)
│   ├── auth/                    sign in / register (LoginForm, RegisterForm, AuthContext, useAuth, authService …)
│   ├── cart/                    shopping bag (CartView, CartContext, useCart, cartHelpers)
│   ├── catalog/                 listing pages: categories, metals, filters (CollectionPage, categoryConfig …)
│   ├── checkout/                CheckoutForm, CheckoutSummary, checkoutService, checkoutValidation
│   ├── orders/                  OrderList, OrderDetails, OrderConfirmation, orderService, useOrders
│   ├── payments/                PaymentMethodSelector, paymentService
│   ├── product/                 ProductCard, ProductTile, ProductDetails, ProductGallery, ProductFilters,
│   │                            ProductListing, productService, productHelpers, mockCatalog …
│   ├── search/                  SearchOverlay, SearchResults, useSearch
│   ├── wishlist/                WishlistView, WishlistContext, useWishlist
│   ├── layout/                  Header, Footer, MegaMenu, MobileMenu, SiteShell (frame around every page)
│   ├── home/                    home page sections (Hero, CampaignBanner, ZigZagStory, OurCraft, Benefits)
│   ├── common/                  PageHero (title + breadcrumbs), InfoContent (guide/policy pages)
│   ├── contact/                 ChatWidget, AppointmentModal
│   └── ui/                      small building blocks: Icon, Logo, Media, Modal, Reveal, FormField
└── lib/                         shared code used everywhere
    ├── data/                    menu, footer, home page and info-page content
    ├── providers/               shop-wide state (cart, wishlist, sign-in, menus)
    ├── services/apiClient.ts    the single connection to the backend (/api/...)
    ├── hooks/                   useFetch, useEscapeKey, useLockBodyScroll, usePersistentState
    ├── types/                   shared data definitions
    ├── utils/                   formatPrice, storage, validation, text helpers
    └── site.ts                  site name, contact details
```

One product system serves every metal and jewellery type. The metal pages and type pages only choose
*which* products to ask for (`components/catalog/categoryConfig.ts`).

## Pages

Every page has **two files**: the address file `app/…/page.tsx` (tiny — address, browser-tab title, reading the URL)
and the page itself in `views/`. **To fix or change a page, open its file in `views/`.** The page then uses
components from `components/`. (The folder is not called `pages/` because Next.js would treat a
`src/pages` folder as a second, older set of routes.)

### Header pages (shop) — `app/(site)/(store)/` · `views/store/`

| Page | URL | Page file (`src/views/…`) | Purpose |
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

### Checkout — `app/(site)/(checkout)/` · `views/checkout/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Cart | `/cart` | `checkout/CartPage.tsx` | Shopping cart |
| Checkout | `/checkout` | `checkout/CheckoutPage.tsx` | Place an order |
| Order Confirmation | `/order-confirmation?order=…` | `checkout/OrderConfirmationPage.tsx` | Thank-you page after paying |

### Account — `app/(site)/(account)/` · `views/account/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| Login | `/login` | `account/LoginPage.tsx` | Customer login |
| Register | `/register` | `account/RegisterPage.tsx` | Create account |
| My Account | `/account` | `account/MyAccountPage.tsx` | Customer profile |
| My Orders | `/account/orders` | `account/MyOrdersPage.tsx` | Order history |
| Order Details | `/account/orders/[id]` | `account/OrderDetailsPage.tsx` | Individual order details |
| Addresses | `/account/addresses` | `account/AddressesPage.tsx` | Saved delivery addresses |

### Footer pages (information) — `app/(site)/(info)/` · `views/info/`

| Page | URL | Page file | Purpose |
|---|---|---|---|
| About Us | `/about` | `info/AboutUsPage.tsx` | Company information |
| Contact Us | `/contact` | `info/ContactUsPage.tsx` | Contact information and form |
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

The text of FAQ, Terms & Conditions, Return Policy, Privacy Policy, guides, Shop with Confidence and Accessibility
is in **`src/lib/data/infoPages.ts`** (one entry per page). Header menu links: `src/lib/data/navigation.ts`;
footer links: `src/lib/data/footer.ts`.

Old addresses forward to the new ones (`next.config.ts`): `/about-us` → `/about`, `/contact-us` → `/contact`,
`/profile` → `/account`, `/orders` → `/account/orders`, `/addresses` → `/account/addresses`.

### Admin pages — `app/(admin)/admin/…` (each shows a component from `components/admin/…`)

| Page | URL | Component |
|---|---|---|
| Sign in / Forgot password | `/admin/login`, `/admin/forgot-password` | `components/admin/users/LoginForm.tsx`, `ForgotPasswordForm.tsx` |
| Dashboard | `/admin/dashboard` | `components/admin/dashboard/Dashboard.tsx` |
| Products / Add / Edit | `/admin/products`, `/admin/products/add`, `/admin/products/[id]` | `components/admin/products/ProductList.tsx`, `AddProduct.tsx`, `EditProduct.tsx` |
| Categories | `/admin/products/categories` | `components/admin/categories/CategoryManager.tsx` |
| Specifications | `/admin/specifications` | `components/admin/specifications/SpecificationManager.tsx` |
| Inventory | `/admin/inventory` | `components/admin/inventory/InventoryManager.tsx` |
| Pricing | `/admin/pricing` | `components/admin/pricing/PricingManager.tsx` |
| Orders / Order | `/admin/orders`, `/admin/orders/[id]` | `components/admin/orders/OrderList.tsx`, `OrderDetail.tsx` |
| Customers / Customer | `/admin/customers`, `/admin/customers/[id]` | `components/admin/customers/CustomerList.tsx`, `CustomerDetail.tsx` |
| Payments | `/admin/payments` | `components/admin/payments/PaymentList.tsx` |
| Offers / Coupons / Banners / Reviews | `/admin/offers`, `/admin/coupons`, `/admin/banners`, `/admin/reviews` | `components/admin/<area>/…Manager.tsx` |
| Reports | `/admin/reports` | `components/admin/reports/Reports.tsx` |
| Admin Users / Settings | `/admin/users`, `/admin/settings` | `components/admin/users/UserManager.tsx`, `components/admin/settings/SettingsForm.tsx` |

## Backend endpoints

| Used by | Endpoint | Status |
|---|---|---|
| products | `GET /api/products`, `GET /api/products?tag=rings`, `GET /api/products/{id}` | to add |
| authentication | `POST /api/auth/login`, `/register`, `/logout` | to add |
| customer-profile | `PUT /api/customers/me`, `GET/PUT /api/customers/me/addresses` | to add |
| orders | `POST /api/orders`, `GET /api/orders/{id}`, `PUT /api/orders/{id}/payment`, `GET /api/customers/me/orders` | to add |
| payments | `POST /api/payments/session` (card details are never collected on this site) | to add |

Until those are added, sign-in, addresses and orders are saved in the browser so every page can be tested
(**the demo sign-in does not check passwords**). When the backend has them, set `NEXT_PUBLIC_CUSTOMER_API=true` in `.env.local`.

Product photos moved to `public/images/`. The backend's sample data still uses `/ring.webp` etc.;
`next.config.ts` keeps those addresses working, but new products should use `/images/ring.webp`.

## Admin panel (`/admin`)

All admin code is in **`src/components/admin/`** (pages: `src/app/(admin)/`, tests: `tests/admin/`).

Until the backend has admin endpoints it runs on **demo data** saved in the browser
(`components/admin/mock/seed.ts`; Settings → Reset demo data puts it back). To use the real backend set
`NEXT_PUBLIC_ADMIN_API=true` in `.env.local`. It then calls (all with `Authorization: Bearer <token>`):

| Area | Endpoints |
|---|---|
| Sign in | `POST /api/admin/auth/login` → `{ token, user }`, `GET /api/admin/auth/me`, `POST /api/admin/auth/forgot-password` |
| Standard lists | `GET`/`POST /api/admin/{products, categories, specifications, orders, customers, payments, offers, coupons, banners, reviews, users}` and `GET`/`PUT`/`DELETE …/{id}` |
| Metal rates | `GET /api/admin/pricing/metal-rates`, `PUT …/{id}` |
| Refunds | `POST /api/admin/payments/{id}/refund` |
| Settings | `GET`/`PUT /api/admin/settings` |

The backend must check the admin's permissions on every request — hiding pages in the panel is for
convenience, not security. Data shapes: `components/admin/types/models.ts`.

## Good to know

- Files that use clicks, state or the browser start with `'use client'`.
- Links use `import Link from 'next/link'` and `<Link href="/about-us">`.
- Imports start with `@/`, which means the `src` folder: `import Icon from '@/components/ui/Icon'`.
