# Backend calls (`lib/api/`)

Every request to the Spring Boot backend starts in this folder. The backend code is in
`backend/src/main/java/com/keianluxandor/backend/` (package names below).

## Website (shop)

| File | Backend address | Backend class (package) |
|---|---|---|
| `products.ts` | `/api/products` | `ProductController` (`product/`) |
| `exchangeRate.ts` | `/api/settings/public` | `PublicSettingsController` (`settings/`) |
| `forms.ts` | `/api/forms/contact`, `/appointment`, `/newsletter` | `InquiryController` (`inquiry/`) |
| `auth.ts` | `/api/customers/auth` | `CustomerAuthController` (`customer/`) |
| `account.ts`, `cart.ts`, `wishlist.ts` | `/api/customers/me` | `CustomerAccountController` (`customer/`) |
| `checkout.ts`, `orders.ts` | `/api/orders`, `/api/customers/me/orders` | `OrderController` (`order/`), `CustomerAccountController` |
| `payments.ts` | `/api/payments/session` | **not built yet** (Razorpay comes later) |

Menus, collections, banners, shipping and pictures are read on the server: `lib/server/siteContent.ts`.
Customer calls go through `app/api/account/` and need `NEXT_PUBLIC_CUSTOMER_API=true` in `.env.local`.

## Admin panel

All calls go through `app/api/admin/[...path]/route.ts`, which adds the sign-in token.

| File in `admin/` | Backend address | Backend class (package) |
|---|---|---|
| `auth.ts` | `/api/auth` | `AdminAuthController` (`auth/`) |
| `products.ts` | `/api/admin/products`, `/api/admin/reference` | `AdminProductController` (`admin/product/`), `AdminReferenceController` |
| `categories.ts` | `/api/admin/categories` | `AdminCategoryController` (`admin/category/`) |
| `collections.ts` | `/api/admin/collections` | `AdminCollectionController` (`admin/collection/`) |
| `menus.ts` | `/api/admin/menus` | `AdminMenuController` (`admin/menu/`) |
| `media.ts` | `/api/admin/media` | `AdminMediaController` (`admin/media/`) |
| `banners.ts` | `/api/admin/banners` | `AdminBannerController` (`admin/banner/`) |
| `orders.ts` | `/api/admin/orders` | `AdminOrderController` (`admin/order/`) |
| `customers.ts` | `/api/admin/customers` | `AdminCustomerController` (`admin/customer/`) |
| `inquiries.ts` | `/api/admin/inquiries`, `/api/admin/newsletter` | `AdminInquiryController` (`admin/inquiry/`) |
| `exchangeRate.ts`, `jewelleryPricing.ts`, `shipping.ts`, `siteImages.ts`, `homePage.ts` | `/api/admin/settings/…` | `AdminSettingsController` (`admin/settings/`) |
| `offers.ts`, `coupons.ts`, `payments.ts`, `reviews.ts`, `users.ts` | – | **not built yet** |

## Helpers

| File | Job |
|---|---|
| `client.ts` | Shop requests (`apiGet` …) to `/api/...` |
| `admin/client.ts` | Admin requests through the Next.js server (adds the sign-in token from the cookie) |
| `admin/createResource.ts` | Standard list / get / create / update / delete for one admin record type (the demo branch is unused while `useBackend = true`) |
| `categories.ts` | Which products each category page asks for |
