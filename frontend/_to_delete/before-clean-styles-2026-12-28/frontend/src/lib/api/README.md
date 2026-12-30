# Backend calls (`lib/api/`)

Every request to the Spring Boot backend starts in this folder. The backend code is in
`backend/src/main/java/com/keianluxandor/backend/` (package names below).

## Live: the backend has these endpoints

| Frontend file | Backend address | Backend class (package) |
|---|---|---|
| `products.ts` (via `client.ts`) | `GET /api/products`, `GET /api/products/{id}`, `?tag=` | `ProductController` (`product/`) |
| `exchangeRate.ts` | `GET /api/settings/public` | `PublicSettingsController` (`settings/`) |
| `admin/auth.ts` → Next.js routes in `app/api/admin/auth/` | `POST /api/auth/login`, `GET /api/auth/me` | `AdminAuthController` (`auth/`) |
| `admin/client.ts` → `app/api/admin/[...path]/route.ts` | every `/api/admin/...` call, with the sign-in token added | `security/` checks the token |
| `admin/products.ts` → `adminProducts` | `/api/admin/products` (list, get, create, update, archive, restore, delete permanently, delete media), in the backend's own format (`lib/types/adminProduct.ts`) | `AdminProductController` (`admin/product/`) |
| `admin/products.ts` → `productService` | same, as a one-line view for Dashboard, Inventory, Categories, Reports | — |
| `admin/exchangeRate.ts` | `GET`/`PUT /api/admin/settings/exchange-rate` | `AdminSettingsController` (`admin/settings/`) |
| `admin/jewelleryPricing.ts` | `GET`/`PUT /api/admin/settings/jewellery-pricing`; reads `/api/admin/products` and saves variant price mode with `PUT /api/admin/products/{id}` | `AdminSettingsController` (`admin/settings/`), `AdminProductController` (`admin/product/`) |

**Admin demo mode is switched off** (`admin/client.ts`: `useBackend = true`, 16 Dec 2026). Every admin screen calls the backend.

## Not on the backend yet

Shop files below use demo data saved in the browser until `NEXT_PUBLIC_CUSTOMER_API=true`.
Admin files below call the backend, which has **no such endpoint yet**, so those admin screens cannot load until it is built.

| Frontend file | Expected backend address |
|---|---|
| `auth.ts`, `account.ts` | customer sign-in, `/api/customers/me`, `/api/customers/me/addresses` |
| `orders.ts`, `checkout.ts`, `payments.ts` | `/api/customers/me/orders`, `/api/orders`, `/api/payments/session` |
| `admin/categories.ts`, `specifications.ts`, `orders.ts`, `customers.ts`, `payments.ts`, `offers.ts`, `coupons.ts`, `banners.ts`, `reviews.ts`, `users.ts` | `/api/admin/{name}` (all built from `admin/createResource.ts`) |
| `admin/settings.ts` | `/api/admin/settings` (general store settings) |
| `admin/banners.ts` | `/api/admin/banners` (Admin → Banners). Fields: `docs/04-api` §8.4 |
| `admin/pricing.ts` | old demo metal rates (USD); still used by the product form's price suggestion. Replaced on the Pricing page by `admin/jewelleryPricing.ts` |

Shop demo switches: `NEXT_PUBLIC_CUSTOMER_API=true` in `.env.local` turns the customer calls on.

## Helpers

| File | Job |
|---|---|
| `client.ts` | Shop requests (`apiGet` …) to `/api/...` |
| `admin/client.ts` | Admin requests through the Next.js server (adds the sign-in token from the cookie) |
| `admin/createResource.ts` | Standard list / get / create / update / delete for one admin record type (the demo branch is unused while `useBackend = true`) |
| `categories.ts` | Which products each category page asks for |
