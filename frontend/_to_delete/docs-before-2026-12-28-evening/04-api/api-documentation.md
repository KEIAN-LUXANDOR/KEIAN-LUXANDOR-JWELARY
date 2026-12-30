# API documentation

> **Last updated:** 23 Dec 2026  
> **Backend address:** `http://localhost:8080`  
> **Current database migration:** Flyway V019  
> Every API endpoint starts with `/api`.

Related: [Backend architecture](../02-architecture/backend-architecture.md) · [Tests](../06-testing/testing-documentation.md) · [Security](../05-security/security-documentation.md)

> **Security:** every `/api/admin/...` endpoint now needs a valid admin token (`Authorization: Bearer <token>`, see §3.2). There is one admin account (set by environment variables) and no roles yet; see [Security](../05-security/security-documentation.md) for what is still missing before launch.

## 1. API overview

| Area | Endpoints | Status |
|---|---|---|
| Shop products | `/api/products` | Built and tested |
| Admin sign-in | `/api/auth/login`, `/api/auth/me` | Built and tested (single admin account, JWT) |
| Admin products | `/api/admin/products` | Built and tested; requires admin token |
| Product lifecycle | Archive, restore and permanent deletion | Built and tested |
| Images and videos | Product media and individual media deletion | Built and tested; URL and metadata only, no file upload |
| Store settings | `/api/settings/public`, `/api/admin/settings/exchange-rate` | Implemented |
| Jewellery pricing rates | `/api/admin/settings/jewellery-pricing` | Implemented (backend only; no admin screen yet) |
| Customer sign-in and accounts, orders and payments | `/api/customers`, `/api/orders`, `/api/payments` | Planned |
| Other admin areas | `/api/admin/{area}` | Planned |

## 2. API architecture and request flow

The frontend communicates with the Spring Boot backend. The backend processes requests through controllers and services, accesses PostgreSQL through repositories and returns JSON responses.

```mermaid
flowchart TD
    A["Next.js frontend"] -->|"HTTP request / JSON"| B["Spring Boot backend"]
    B --> C["REST controller"]
    C --> D["Service layer"]
    D --> E["Repository / JPA"]
    E --> F[("PostgreSQL database")]
    F --> E
    E --> D
    D --> C
    C -->|"JSON response"| A
```

**Local addresses**

| Service | Address |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:8080` |
| PostgreSQL | `localhost:5432` |

## 3. General API rules

- Requests and responses use JSON unless otherwise specified.
- JSON field names use camelCase, for example `shortDescription`, `metalWeight` and `mediaType`.
- Product prices are returned in INR using a numeric amount and a three-letter currency code such as `"INR"`.
- The website can display converted USD prices using the public exchange-rate setting.
- Admin requests use `Authorization: Bearer <token>`. In the browser the token is never visible to JavaScript: the Next.js server keeps it in an httpOnly cookie and adds the header (see §3.2).
- Photos and videos are uploaded with `POST /api/admin/media` (§8c) and stored as addresses. External file storage is not implemented.

### 3.1 Error responses

| HTTP code | Meaning | Current behaviour |
|---|---|---|
| `200` | Successful request | JSON response, where applicable |
| `201` | Resource created | Created resource response |
| `204` | Successful deletion | No response body |
| `400` | Invalid or missing input | Spring Boot standard error body |
| `404` | Resource not found | Spring Boot standard error body |
| `409` | Database constraint conflict | Problem detail response |
| `500` | Unexpected server error | Standard server error response |
| `401` | Not authenticated | To be implemented with security |
| `403` | Not authorized | To be implemented with security |

**Current error-body details**

- `400` and `404` currently use Spring Boot's standard error body, normally containing fields such as `timestamp`, `status`, `error` and `path`. A clear explanation is not included by default.
- `409` uses a Problem Detail response with fields such as `type`, `title`, `status`, `detail` and `instance`.
- Duplicate SKU, duplicate slug, duplicate variant, purity belonging to another metal and conflicting primary-image rules can result in `409 Conflict`.

**Remaining improvement:** Standardize API errors so the frontend can consistently display useful messages. This can be handled in `common/ApiExceptionHandler.java`.

### 3.2 Admin authentication

| Method | Address | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Admin sign-in. Body `{ "email": "...", "password": "..." }` |
| GET | `/api/auth/me` | Token | Returns the signed-in admin: `{ "email": "...", "role": "ADMIN" }` |

Successful login response:

```json
{ "accessToken": "<JWT>", "tokenType": "Bearer", "expiresIn": 3600 }
```

- Wrong email or password returns `401`. Missing, malformed, expired or wrong-account tokens on `/api/admin/**` return `401`.
- Public without a token: `/api/products/**`, `/api/settings/public`, `/api/auth/login`.
- The admin email, BCrypt password hash, JWT secret and token lifetime come from environment variables
  (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `JWT_EXPIRATION_MS`, default 30 days). See the [deployment guide](../07-deployment/deployment-guide.md).

**How the admin panel calls the backend (Next.js server in the middle):**

| Next.js address (same site as the admin panel) | What it does |
|---|---|
| `POST /api/admin/auth/login` | Calls `POST /api/auth/login`, stores the token in the httpOnly cookie `kl-admin-session` |
| `GET /api/admin/auth/session` | Calls `GET /api/auth/me` with the cookie's token; clears the cookie if it is no longer valid |
| `POST /api/admin/auth/logout` | Clears the cookie |
| `/api/admin/{anything}` | Forwards the request to the backend `/api/admin/{anything}` with `Authorization: Bearer <token>` |

The Next.js routes reject requests from another site (Origin check). They use `BACKEND_URL` (default `http://localhost:8080`).

## 4. Shop products API

**Controller and service location:**

`backend/src/main/java/com/keianluxandor/backend/product/`

The main flow is:

`ProductController` → `ProductService` → `ProductRepository`

### 4.1 Endpoints

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/products` | Get all active products |
| GET | `/api/products?tag=rings` | Active products in that category **or** with that tag in `product_tags` (e.g. `signature`, `bestsellers`) |
| GET | `/api/products/slug/{slug}` | One active product by its web address, e.g. `/api/products/slug/18k-yellow-gold-diamond-ring-1-29-ct` (any letter case) |
| GET | `/api/products/{id}` | One active product by id (old links; the website redirects them to the web address) |

Shop API rules:

- Only products with `active` status are returned.
- Draft and archived products are not available through the customer product API.
- A missing, draft or archived product returns `404` when requested by ID.

**Tags (22 Dec 2026):** `?tag=` matches the category slug (`rings`, `earrings` …) or any tag set on the product in the admin (`product_tags`, e.g. `new-arrivals`, `gifts`, `bead-strands`).

**No stock in the shop API (22 Dec 2026):** pieces are made to order, so the website never shows stock and the response has no stock fields.

### 4.2 Customer product response example

Example endpoint:

`GET /api/products/1`

The following is an illustrative shortened response. Media URLs are examples, not confirmed live files.

```json
{
  "id": 1,
  "sku": "KL-PND-YG18-001",
  "name": "18K Yellow Gold Diamond Pendant - 3.50 ct",
  "type": "Pendant",
  "metal": "18K Yellow Gold",
  "price": 162374.00,
  "currency": "INR",
  "badge": null,
  "rating": null,
  "reviews": null,
  "shortDescription": "A pendant crafted in 18K yellow gold, set with 20 diamonds totalling 3.50 ct.",
  "description": "A pendant crafted in 18K yellow gold, set with 20 diamonds totalling 3.50 ct.",
  "tone": "gold",
  "images": [
    "https://example.com/test-pendant-image.jpg"
  ],
  "category": "pendants",
  "caratWeight": 3.500,
  "diamondPieces": 20,
  "variants": [
    {
      "id": 1,
      "metal": "18K Yellow Gold",
      "purity": "18K",
      "colour": "Yellow",
      "metalWeight": 8.430,
      "diamondPieces": 20,
      "diamondWeight": 3.500,
      "price": 162374.00,
      "currency": "INR"
    }
  ],
  "media": [
    {
      "id": 2,
      "mediaType": "VIDEO",
      "url": "https://example.com/test-pendant-video.mp4",
      "thumbnailUrl": "https://example.com/test-pendant-video-thumbnail.jpg",
      "altText": "Pendant product video",
      "displayOrder": 2,
      "primary": false,
      "variantId": null
    }
  ]
}
```

**Important:** The actual product 1 API was tested after Flyway V006. Its variant returned:

| Field | Verified value |
|---|---:|
| `metalWeight` | `8.430` |
| `diamondWeight` | `3.500` |
| `price` | `162374.00` |
| `currency` | `INR` |

The example's media URLs are illustrative. Product 1 currently has no media records after the media deletion test.

### 4.3 Customer response fields

| Field | Meaning |
|---|---|
| `id` | Product database ID |
| `sku` | Unique product SKU |
| `name` | Product name |
| `type` | Product type derived from its category |
| `metal` | Metal description from the first active variant |
| `price` | Price from the first active variant |
| `currency` | Currency code |
| `description` | Full description, or short description when full description is empty |
| `tone` | Frontend background tone |
| `images` | Image URLs only, retained for existing frontend compatibility |
| `media` | Image and video records with their metadata |
| `variants` | Product's available variants |
| `caratWeight` | Product-level diamond carat weight |
| `diamondPieces` | Product-level diamond piece count |
| `badge`, `rating`, `reviews` | Not currently populated |
| `slug` | Web address: the website shows the product at `/product/{slug}` (from `product_seo.url_slug`) |
| `seoTitle`, `metaDescription` | Search-engine title and description set in the admin; `null` = the website uses the name and description |
| `shortDescription` | Short text, also used for search engines when no meta description is set |
| `tags` | Tags set in the admin, sorted |

### 4.4 Customer variant fields

| Field | Meaning |
|---|---|
| `id` | Variant ID |
| `metal` | Metal description |
| `purity` | Metal purity |
| `colour` | Metal colour |
| `metalWeight` | Gold or silver weight in grams |
| `diamondPieces` | Number of diamonds |
| `diamondWeight` | Diamond weight in carats |
| `price` | Variant price |
| `currency` | Currency code |

**Weight field change:** The current API uses `metalWeight`. The old `grossWeight` and `netWeight` fields are no longer part of the current variant response.

### 4.5 Media fields

The `media` array can contain images and videos.

| Field | Meaning |
|---|---|
| `id` | Media record ID |
| `mediaType` | `IMAGE` or `VIDEO` |
| `url` | Media URL |
| `thumbnailUrl` | Optional video thumbnail URL |
| `altText` | Alternative text |
| `displayOrder` | Gallery display order |
| `primary` | Whether the image is the primary product image |
| `variantId` | Optional associated variant ID |

The existing `images` field contains image URLs only. It is retained for compatibility with the current frontend.

Frontend type:

`frontend/src/lib/types/product.ts`

## 5. Admin products API

**Code location:**

`backend/src/main/java/com/keianluxandor/backend/admin/product/`

### 5.1 Endpoints

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/admin/products` | Get all products, including draft and archived |
| GET | `/api/admin/products/{id}` | Get one product with variants, media, SEO and tags |
| POST | `/api/admin/products` | Create a product |
| PUT | `/api/admin/products/{id}` | Update a product and supplied variant/media details |
| DELETE | `/api/admin/products/{id}` | Archive a product |
| PUT | `/api/admin/products/{id}/restore` | Restore an archived product |
| DELETE | `/api/admin/products/{id}/permanent` | Permanently delete a product and associated database records |
| DELETE | `/api/admin/products/{productId}/media/{mediaId}` | Delete one product media record |

### 5.2 Admin product request example

The following is an illustrative request body for creating or updating a product.

```json
{
  "sku": "KL-TEST-PND-YG18-001",
  "name": "18K Yellow Gold Diamond Pendant",
  "shortDescription": "One line for product cards.",
  "description": "Full product description.",
  "categoryId": 5,
  "productType": "Pendant",
  "badge": "New",
  "status": "draft",
  "tags": [
    "new-arrivals"
  ],
  "variants": [
    {
      "id": null,
      "metalTypeId": 1,
      "purityId": 4,
      "metalColour": "Yellow",
      "size": null,
      "metalWeight": 2.500,
      "diamondPieces": 1,
      "diamondWeight": 0.500,
      "makingCharge": 1200,
      "sellingPrice": 27000,
      "compareAtPrice": null,
      "stock": 1,
      "lowStockThreshold": 2,
      "diamondShape": "Round",
      "diamondColour": "F",
      "diamondClarity": "VS1",
      "currency": "INR"
    }
  ],
  "images": [
    {
      "id": null,
      "variantId": null,
      "imageUrl": "https://example.com/front.webp",
      "altText": "Front view",
      "displayOrder": 1,
      "primary": true,
      "mediaType": "IMAGE",
      "thumbnailUrl": null
    }
  ],
  "seo": {
    "urlSlug": "18k-yellow-gold-diamond-pendant-001",
    "seoTitle": "18K Yellow Gold Diamond Pendant",
    "metaDescription": "Product meta description.",
    "metaKeywords": "gold pendant, diamond pendant",
    "canonicalUrl": null
  }
}
```

**Request rules**

- `id: null` in a variant or media item means a new item is being created.
- An existing item ID identifies the item to update.
- The request collection is named `images` for compatibility, but it supports both images and videos through `mediaType`.
- Required product fields include SKU, name, category ID and status.
- A product must have at least one valid variant.
- A variant requires a valid metal type and selling price.
- A media item requires a media URL.
- `seo.urlSlug` is required when an SEO object is supplied.
- Category, metal and purity IDs must refer to valid database records.
- Media creation and updating are handled through product POST and PUT. A separate media file-upload endpoint does not currently exist.

### 5.3 Current variant request fields

| Field | Meaning |
|---|---|
| `id` | Existing variant ID, or null for a new variant |
| `metalTypeId` | Selected metal type |
| `purityId` | Selected purity |
| `metalColour` | Metal colour |
| `size` | Optional size |
| `metalWeight` | Metal weight in grams |
| `diamondPieces` | Number of diamonds |
| `diamondWeight` | Diamond weight in carats |
| `makingCharge` | Making charge |
| `sellingPrice` | Selling price. Required for `MANUAL` pricing; ignored for `CALCULATED` (the backend calculates it) |
| `priceCalculationMode` | `CALCULATED` or `MANUAL`. Empty = `CALCULATED` for a new variant, unchanged for an existing one |
| `compareAtPrice` | Optional comparison price |
| `stock` | Available stock |
| `lowStockThreshold` | Low-stock threshold |
| `diamondShape` | Diamond shape |
| `diamondColour` | Diamond colour |
| `diamondClarity` | Diamond clarity |
| `currency` | Currency code |

**Removed fields:** `grossWeight` and `netWeight` are obsolete. Use `metalWeight` instead.

### 5.4 Admin response

The Admin Product API returns the product with its database ID, category information, variants, media, SEO and tags.

The response includes additional fields such as:

- `id`
- `categoryName`
- `categorySlug`
- `active`
- Variant `metalTypeName`
- Variant `purityName`
- Variant `active`
- SEO record ID

The current admin variant response uses `metalWeight`, `diamondWeight`, `makingCharge`, `sellingPrice` and `currency`.

## 6. Product lifecycle APIs

Archive, restore and permanent deletion are separate operations.

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> Archived: DELETE product
    Archived --> Active: PUT restore
    Active --> PermanentlyDeleted: DELETE permanent
    Archived --> PermanentlyDeleted: DELETE permanent
    PermanentlyDeleted --> [*]
```

### 6.1 Archive a product

```http
DELETE /api/admin/products/{id}
```

- Changes the product status to `archived`.
- Does not permanently delete the product.
- Keeps variants, media metadata, SEO and tags.
- Archived products are hidden from customer product APIs.
- Admin APIs can still retrieve archived products.

### 6.2 Restore an archived product

```http
PUT /api/admin/products/{id}/restore
```

- Changes the product status back to `active`.
- Only archived products can be restored.
- Preserves variants, weights, pricing, stock, media metadata, SEO and tags.
- Returns the restored product response.

### 6.3 Permanently delete a product

```http
DELETE /api/admin/products/{id}/permanent
```

- Permanently removes the product and its associated database records.
- Deletes product media records, SEO, tags and variants before deleting the product.
- Does not delete shared category, metal type or purity records.
- Cannot be reversed using the restore endpoint.
- Removes database metadata only. Actual external image and video files are not deleted.

The backend performs the deletion within a database transaction.

### 6.4 Permanent deletion order

```mermaid
flowchart TD
    A["Start permanent deletion"] --> B["Delete product_images"]
    B --> C["Delete product_seo"]
    C --> D["Delete product_tags"]
    D --> E["Delete product_variants"]
    E --> F["Delete products"]
    F --> G["Transaction completed"]
```

### 6.5 Individual media deletion

```http
DELETE /api/admin/products/{productId}/media/{mediaId}
```

- Deletes one selected product media record.
- Does not delete the product.
- Other media records remain.
- Deletes database metadata only, not the actual external file.

### 6.6 Product lifecycle testing

The archive, restore and permanent deletion workflow was tested using temporary products.

| Test | Result |
|---|---|
| Create temporary test product | Successful |
| Archive product | Successful; status changed to `archived` |
| Restore archived product | Successful; status changed to `active` |
| Preserve product data during restore | Verified |
| Permanently delete temporary product | Successful |
| Request permanently deleted product by ID | HTTP `404` confirmed |
| Check associated database records | Removed |

Temporary test products were permanently deleted after testing. Existing real catalogue products were not used for the permanent-deletion tests.

## 7. Store settings API

The store settings API provides the public exchange rate and an admin endpoint to update it.

The `store_settings` database table was introduced through Flyway V002.

### 7.1 Endpoints

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/settings/public` | Public exchange-rate information |
| GET | `/api/admin/settings/exchange-rate` | Read the current exchange rate |
| PUT | `/api/admin/settings/exchange-rate` | Update the exchange rate |

### 7.2 Public response example

```json
{
  "usdToInr": 96,
  "usdToInrUpdatedAt": "2026-12-14T05:00:00Z"
}
```

### 7.3 Update request example

```http
PUT /api/admin/settings/exchange-rate
```

Request body:

```json
{
  "usdToInr": 96.2
}
```

The endpoint returns the saved exchange rate and update timestamp.

### 7.5 Jewellery pricing rates (admin)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/admin/settings/jewellery-pricing` | Read the central rates |
| PUT | `/api/admin/settings/jewellery-pricing` | Save the central rates |

Request body (all values in INR, required, up to 4 decimals; rates must be above 0, making charges 0 or more):

```json
{
  "gold24kRatePerGram": 7200,
  "silver925RatePerGram": 95,
  "diamondRatePerCarat": 25000,
  "goldMakingChargePerGram": 900,
  "silverMakingChargePerGram": 150
}
```

The response has the same fields plus `updatedAt`. The values are saved as rows in `store_settings`
(`gold_24k_per_gram`, `silver_925_per_gram`, `diamond_per_carat`, `gold_making_per_gram`, `silver_making_per_gram`).
The numbers above are only an example.

**How a `CALCULATED` variant price is worked out** (when the variant is saved):

| Part | Formula |
|---|---|
| Metal cost | gold: 24K rate × (karat ÷ 24) × metal weight · silver 925: silver rate × metal weight |
| Diamond cost | diamond rate per carat × diamond weight (0 if no diamonds) |
| Making charge | making charge per gram (gold or silver) × metal weight |
| Selling price | metal cost + diamond cost + making charge, rounded to 2 decimals |

Every part is saved on the variant as a snapshot (Flyway V007). **Changing the central rates does not change
existing prices**; a variant is only recalculated when it is saved again. Variants that existed before V007 are `MANUAL`.
Calculated pricing needs a metal weight above 0, and supports gold (any karat) and 925 silver only.

### 7.4 Exchange-rate rules

- `usdToInr` is required.
- The accepted value must be between 1 and 10000.
- A maximum of four decimal places is allowed.
- Invalid input returns `400`.
- If the setting row is missing or broken, the GET endpoint uses the default rate of 96 and returns a null update timestamp.

The admin settings endpoints need an admin token.

Product prices remain stored in INR. The frontend uses the exchange-rate setting for USD display.

## 8. Customer accounts and orders (added 22 Dec 2026, Flyway V009)

Customers have their own sign-in, separate from the admin. A customer token carries `role: CUSTOMER` and the subject
`customer:{id}`; it is refused (403) on every `/api/admin/**` address and on `/api/auth/me`. The admin token is refused on
`/api/customers/me/**`. The website never shows the token to the browser: the Next.js routes in
`frontend/src/app/api/account/` keep it in the httpOnly cookie `kl-customer-session`.

### 8.1 Customer sign-up and sign-in (open)

| Method | Address | Body | Answer |
|---|---|---|---|
| POST | `/api/customers/auth/register` | `{ firstName, lastName, email, password }` (password 8–128 characters) | 201 `{ accessToken, tokenType: "Bearer", expiresIn, customer }`; 409 if the email exists |
| POST | `/api/customers/auth/login` | `{ email, password }` | `{ accessToken, tokenType, expiresIn, customer }`; 401 "Email or password is incorrect."; 403 if blocked |

Passwords are stored as BCrypt hashes. Emails are saved in lower case. Tokens last `JWT_EXPIRATION_MS` (30 days by default).

**Forgot / change password (Flyway V010):**

| Method | Address | Body | Answer |
|---|---|---|---|
| POST | `/api/customers/auth/forgot-password` | `{ email }` | 202 `{ message }` — always the same, whether or not the email has an account |
| POST | `/api/customers/auth/reset-password` | `{ token, password }` (8–128) | 204; 400 "This reset link has expired or was already used…" |
| PUT | `/api/customers/me/password` (customer token) | `{ currentPassword, newPassword }` | `{ accessToken, …, customer }` (a fresh sign-in); 400 if the current password is wrong |

- The reset link is `{FRONTEND_URL}/reset-password?token=…`, valid **30 minutes**, **one use**; only a SHA-256 hash of
  the token is stored. At most 3 links per account per hour.
- **Email isn't connected yet:** `LoggingCustomerMailer` writes the link to the backend console (look for
  `PASSWORD RESET LINK`). Replace it with a real email service before launch.
- Customer tokens carry `pwv` (the account's `password_version`). A reset or change raises the version, so every older
  sign-in stops working at once. The JWT filter also refuses tokens of blocked or deleted accounts.

### 8.2 The signed-in customer (customer token)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/customers/me` | `{ id, firstName, lastName, email, phone }` |
| PUT | `/api/customers/me` | Update `{ firstName, lastName, phone }` |
| GET | `/api/customers/me/addresses` | Address book |
| PUT | `/api/customers/me/addresses` | Replace the whole address book (max 20; one `isDefault`) |
| GET | `/api/customers/me/orders` | My orders, newest first |
| GET | `/api/customers/me/orders/{orderNumber}` | One of my orders (404 if it isn't mine) |

Address JSON: `{ id, firstName, lastName, line1, line2, city, state, zip, country, phone, isDefault }`.
A blocked or deleted account answers 401, and the website signs the customer out.

### 8.2a The signed-in customer's bag (customer token, added 23 Dec 2026, Flyway V014)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/customers/me/cart` | `[{ productId, metal, size, qty }]`, without products no longer on the website |
| PUT | `/api/customers/me/cart` | Replaces the bag with this list |
| POST | `/api/customers/me/cart/merge` | At sign-in: adds the bag filled before signing in; the same piece keeps the larger quantity |

At most 50 lines (400 above that); quantities are kept between 1 and 20. Prices are not stored. Placing an order while signed in empties the bag. Website address: `/api/account/me/cart`.

### 8.2b The signed-in customer's wishlist (customer token, added 23 Dec 2026, Flyway V015)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/customers/me/wishlist` | Product ids, e.g. `[12, 7]`, without products no longer on the website |
| PUT | `/api/customers/me/wishlist` | Replaces the wishlist (at most 200, 400 above that) |
| POST | `/api/customers/me/wishlist/merge` | At sign-in: adds the hearts given before signing in |

### 8.3 Place an order (open; a customer token links the order to the account)

`POST /api/orders`

```json
{
  "email": "ann@example.com",
  "paymentMethod": "card",
  "items": [{ "productId": 2, "metal": "18K Yellow Gold", "size": "6", "qty": 1 }],
  "shippingAddress": { "firstName": "Ann", "lastName": "Lee", "line1": "1 Main St", "line2": "", "city": "New York",
                       "state": "NY", "zip": "10001", "country": "United States", "phone": "" }
}
```

Rules:
- **The backend sets every price.** It picks the variant by product, the website's metal label (e.g. "18K Yellow Gold",
  "14K Two-Tone Gold") and size, then takes its `selling_price` in INR ÷ today's `usd_to_inr` rounded to whole dollars,
  exactly like the website. Shipping is 0 (complimentary).
- **Made to order (22 Dec 2026):** an order is never refused because of stock. Stock goes down by the quantity
  ordered, in one database step, and never below 0 — it is only for the team's own tracking.
- `paymentMethod`: `card`, `paypal` or `bank-transfer`. **Payment isn't connected yet:** every order starts as
  status `Awaiting Payment`, payment status `Pending`.
- Order numbers come from the `order_number_seq` sequence: `KL-10001`, `KL-10002` … (a failed order can skip a number).

Answer 201 (also used by the `me/orders` and admin addresses):

```json
{
  "id": "KL-10001", "dbId": 1, "createdAt": "2026-12-22T10:30:31Z", "status": "Awaiting Payment",
  "paymentStatus": "Pending", "paymentMethod": "card", "email": "ann@example.com", "customerId": "1",
  "customerName": "Ann Lee", "currency": "USD",
  "items": [{ "productId": "2", "variantId": "5", "sku": "KL-RNG-YG18-002", "name": "…", "metal": "18K Yellow Gold",
              "size": "6", "image": "/images/ring.webp", "qty": 1, "unitPrice": 1000.00, "lineTotal": 1000.00 }],
  "shippingAddress": { "firstName": "Ann", "…": "…" },
  "subtotal": 1000.00, "shipping": 0.00, "total": 1000.00, "trackingNumber": "", "notes": "",
  "timeline": [{ "status": "Awaiting Payment", "at": "…", "note": "Order placed" }]
}
```

### 8.4 Admin: orders and customers (admin token)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/admin/orders` | All orders, newest first |
| GET | `/api/admin/orders/{dbId}` | One order |
| PUT | `/api/admin/orders/{dbId}` | `{ status?, paymentStatus?, trackingNumber?, notes?, note? }` — a status change (or a note) is added to the timeline |
| GET | `/api/admin/customers` | All customers (no passwords), with city/state/country from the default address |
| GET | `/api/admin/customers/{id}` | One customer |
| PUT | `/api/admin/customers/{id}` | `{ status?: "active" \| "blocked", notes?, marketingOptIn? }` |

Order statuses: `Awaiting Payment`, `Processing`, `Shipped`, `Delivered`, `Cancelled`, `Refunded`.
Payment statuses: `Pending`, `Captured`, `Refunded`, `Failed`. The admin panel shows `Awaiting Payment` as "Pending".

### 8.5 Still planned

| Method | Address | Purpose |
|---|---|---|
| POST | `/api/payments/session` | Start payment with a provider (Stripe / PayPal); card details never touch our servers |
| — | Payment provider webhook | Mark orders paid (`Captured`) and move them to `Processing` |
| — | Forgot password, email verification, order emails | Not built yet |

### 8.6 Other admin areas (planned)

| Method | Address | Purpose |
|---|---|---|
| — | Staff accounts with roles (Owner / Manager / Staff) | Today there is one admin account from environment variables |
| POST | Admin forgot-password | Request password reset |
| GET / POST | `/api/admin/{area}` | List or create records |
| GET / PUT / DELETE | `/api/admin/{area}/{id}` | Read, update or archive records |
| POST | `/api/admin/payments/{id}/refund` | Process a refund |
| GET / PUT | `/api/admin/settings` | Manage general store settings |

Still planned: payments, offers, coupons, reviews, users and specification lists (diamond shape/colour/clarity are fixed in the frontend for now). Categories, product choices and banners exist: see §8a.

The admin panel's expected data structures are documented in:

`frontend/src/lib/types/admin.ts`

## 8a. Catalog admin endpoints (added 21 Dec 2026)

All need the admin token (`/api/admin/**`) except the public banner list. Errors come back as JSON
`{ "status": 404, "title": "Not Found", "detail": "Category not found. ID: 7" }` (`ApiExceptionHandler` now sends the
reason of every `ResponseStatusException` as `detail`).

### 8a.1 Categories (`AdminCategoryController`)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/admin/categories` | All categories, A–Z, with `productCount` |
| GET | `/api/admin/categories/{id}` | One category |
| POST | `/api/admin/categories` | Create. Body `{ "name", "slug", "description", "active" }`; `name` and `slug` required |
| PUT | `/api/admin/categories/{id}` | Update (whole body, same fields) |
| DELETE | `/api/admin/categories/{id}` | Delete. **409** if products use it: move them or set `active: false` |

The slug is cleaned to lowercase letters, numbers and dashes. A duplicate name or slug answers 409 with a clear message.
`active: false` hides the category from the product form's choices.

### 8a.2 Product form choices (`AdminReferenceController`)

`GET /api/admin/reference` → `{ "categories": [{ id, name, slug, active }], "metals": [{ metalTypeId, metalTypeName, purityId, purityName, active }] }`
— every category and every metal + purity pair from the database (e.g. Yellow Gold 9K/14K/18K, Silver 925).

### 8a.3 Delete one variant (`AdminVariantController`)

`DELETE /api/admin/products/{productId}/variants/{variantId}` → 204. 404 if the variant isn't on that product;
400 if it is the product's last variant (archive the product instead). Photos linked to the variant stay on the product.

### 8a.4 Home page banner (`BannerController`, `AdminBannerController`, table `banners`, Flyway V008)

| Method | Address | Access | Purpose |
|---|---|---|---|
| GET | `/api/banners?placement=home-hero` | Public | Active banners for that spot, by `position` (the first one shows) |
| GET | `/api/admin/banners` | Admin | All banners |
| GET | `/api/admin/banners/{id}` | Admin | One banner |
| POST | `/api/admin/banners` | Admin | Create |
| PUT | `/api/admin/banners/{id}` | Admin | Update (whole banner; the admin panel loads it and merges small changes) |
| DELETE | `/api/admin/banners/{id}` | Admin | Delete |

Banner JSON:

```json
{
  "id": "1",
  "title": "Diamonds for Every Day",
  "subtitle": "Lab-Grown Diamond Jewelry",
  "text": "Lab-grown diamonds in 9K, 14K and 18K gold.",
  "image": "/banners/hero-2027.webp",
  "mobileImage": "/banners/hero-2027-phone.webp",
  "layout": "wide",
  "ctaLabel": "Shop All Jewelry",
  "ctaLink": "/shop",
  "placement": "home-hero",
  "position": 1,
  "active": true
}
```

`title` and `image` are required; `layout` is `wide` (default) or `full`. Photos are addresses (URLs); file upload is a
separate task. With no active banner the website shows its built-in hero (`frontend/src/config/home.ts`).

## 8b. Collections and menus (added 23 Dec 2026, Flyway V012)

### 8b.1 Website (open, GET only)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/collections` | Active collections in the admin's order: `id, slug, name, description, imageUrl, seoTitle, metaDescription, active, position, productCount` |
| GET | `/api/collections/{slug}` | One active collection, or 404 |
| GET | `/api/menus/main` · `/api/menus/footer` | `{ key, items, updatedAt }` — the saved menu; **404 = nothing saved** (the website uses its built-in menu) |

A collection's products: `GET /api/products?tag={slug}` (products tagged with the collection's slug).

### 8b.2 Admin (admin token)

| Method | Address | Purpose |
|---|---|---|
| GET / POST | `/api/admin/collections` | List all (incl. hidden) / create. Body: `name` (required), `slug` (empty = from the name), `description`, `imageUrl`, `seoTitle`, `metaDescription`, `active`, `position` |
| GET / PUT / DELETE | `/api/admin/collections/{id}` | One / update / delete. Changing `slug` renames the tag on its products and the links in saved menus. Delete removes the tag from products |
| GET / PUT | `/api/admin/collections/{id}/products` | `{ "productIds": [12, 7] }` — read / set exactly which products are in it (max 500) |
| GET / PUT / DELETE | `/api/admin/menus/{main\|footer}` | Read (404 = not saved) / save `{ "items": [...] }` / back to the built-in menu |

Rules: 409 when the slug is taken or is a category's slug (`rings` …); 400 for a picture address that doesn't start with `/` or `https://`. Saved menus are checked: at most 12 top menus / 8 footer columns, known fields only (`id, label, to, title, text, intro, columns, links, wide, grid, strong, swatch, shape, thumb, explore, feature, cta, tone, image, href, action, icon`), texts ≤ 300 characters, `to`/`image` start with `/` or `https://`, `href` is `tel:`, `mailto:` or `https://`, `swatch` is `#hex` or `var(--…)`, total ≤ 64 KB.

## 8c. Photo and video uploads (added 23 Dec 2026)

| Method | Address | Purpose |
|---|---|---|
| POST | `/api/admin/media` | Admin token. `multipart/form-data` with one `file` and, for product photos, `name` (style number) → 201 `{ url: "/media/<name>", mediaType: "IMAGE"\|"VIDEO", contentType, size }`. Save `url` in the product, banner, collection or menu |
| GET | `/media/{name}` | Open. The file; videos support range requests (seeking). Kept by browsers for a year (names are never reused) |

Allowed: JPG, PNG, WebP (15 MB), MP4, WebM (100 MB), recognised by the file's first bytes, not its name. 415 = other type (SVG, HEIC, .mov …), 413 = too large, 400 = no file. Product files are named style number + number (`KL-RNG-101-1.webp`), other files get random names. They are stored in the folder `MEDIA_DIR` (default `uploads` in the folder the backend starts from). Removing a photo from a product does not delete the file.

## 8d. Website forms, inbox and newsletter (added 23 Dec 2026, Flyway V016)

| Method | Address | Purpose |
|---|---|---|
| POST | `/api/forms/contact` | Open. `{ name, email, phone, topic, message, website }` (phone optional) |
| POST | `/api/forms/appointment` | Open. `{ firstName, lastName, email, phone, meetingType: "Video call"\|"Phone call", preferredDate, preferredTime: "Morning"\|"Afternoon"\|"Evening", timeZone, comments, website }`; phone is required for a phone call |
| POST | `/api/forms/newsletter` | Open. `{ email, website }`; same answer whether or not the address is already on the list |
| GET | `/api/admin/inquiries` · `/new-count` | Admin. Newest 1000 · `{ "count": 3 }` |
| PUT / DELETE | `/api/admin/inquiries/{id}` | Admin. `{ status: "new"\|"replied"\|"closed", notes }` (left out = unchanged) / delete |
| GET / DELETE | `/api/admin/newsletter` · `/{id}` | Admin. List / remove an address |

The forms answer **202** with no content; 400 with the reason for a wrong field. `website` is a hidden field: when it is filled in (robots) the answer is still 202 but nothing is saved. Limits (429): 5 messages an hour from one email address, 200 messages and 500 newsletter sign-ups an hour in total. Nothing is emailed yet.

## 10. Change log

| Date | Change |
|---|---|
| 7 Dec 2026 | Documented Shop Products API. |
| 9 Dec 2026 | Documented Admin Product API and archive behaviour. |
| 10 Dec 2026 | Added status-only visibility and product media support for images and videos. |
| 11 Dec 2026 | Updated error response details, category filtering limitations, admin request example and required fields. |
| 11 Dec 2026 | Added restore, permanent deletion and individual media deletion endpoints. Documented lifecycle testing. |
| 14 Dec 2026 | Added public and admin exchange-rate settings endpoints. |
| 15 Dec 2026 | Updated customer and admin variant documentation to use `metalWeight`; removed obsolete `grossWeight` and `netWeight` from examples; documented Flyway V006 and added API flow and lifecycle Mermaid diagrams. |
| 17 Dec 2026 | Documented admin sign-in (Spring Security + JWT, `/api/auth/login`, `/api/auth/me`) and the Next.js cookie routes; all `/api/admin/**` endpoints now need a token. Added jewellery pricing rates endpoints, `priceCalculationMode`, the price formula and Flyway V007 price snapshots. Removed planned endpoints that now exist or changed address. |
| 21 Dec 2026 | Added the home page banner API the frontend now expects (§8.4); 30-day admin sign-in default. |
| 21 Dec 2026 | Added categories CRUD, `GET /api/admin/reference`, variant delete, banners (public + admin, Flyway V008) — §8a. Error responses now carry the reason in `detail`. |
| 22 Dec 2026 | Customer accounts (separate customer token), addresses, orders with server-side prices and stock, admin orders and customers (§8, Flyway V009). `/api/admin/**` now needs the ADMIN role, so a customer token can't open it. |
| 22 Dec 2026 | Forgot / reset / change password for customers (Flyway V010); customer tokens end after a password change. |
| 23 Dec 2026 | A banner's `image` / `mobileImage` and the pictures `hero` / `hero_phone` can hold a video with its cover: `/media/b.mp4#cover=/media/a.webp`. Products now have several variants (9K, 14K, 18K); `metal` in the order chooses one, and the order item gets that metal's name. |
| 23 Dec 2026 | Website pictures: `GET /api/settings/site-images` (public), `GET` / `PUT /api/admin/settings/site-images` `{ "beads": "/media/….webp", "craft": "" }` (only the places sent change; empty = the built-in picture; saved in `store_settings` as `image_…`). |
| 23 Dec 2026 | Home page products: `GET /api/settings/home-page` (public), `GET` / `PUT /api/admin/settings/home-page` `{ productIds: [48, 2] }` (order counts, at most 24, saved in `store_settings` as `home_product_ids`; `null` = never chosen). |
| 23 Dec 2026 | Shipping charges: `GET /api/settings/shipping` (public), `GET` / `PUT /api/admin/settings/shipping` `{ freeFromUsd, usUsd, internationalUsd }` (whole US dollars; defaults 500 / 25 / 60, saved in `store_settings`). `POST /api/orders` adds the charge from the country and subtotal; anything the browser sends about shipping is ignored. |
| 23 Dec 2026 | Addresses (`POST /api/orders`, `PUT /api/customers/me/addresses`): country must be in `countries.json`; state and postal code are checked for countries that have them; `zip` may be empty elsewhere (400 with the reason in `detail`). Already saved addresses are not checked again. `POST /api/auth/login`, `POST /api/customers/auth/login` and change password answer 429 for 15 minutes after 5 wrong passwords for one email. |
| 23 Dec 2026 | Website forms, inbox and newsletter (§8d). |
| 23 Dec 2026 | Customer's saved bag (§8.2a) and wishlist (§8.2b). |
| 23 Dec 2026 | Photo and video uploads (§8c). |
| 23 Dec 2026 | Collections and menus (§8b, Flyway V012). |
| 22 Dec 2026 | Readable product addresses: `GET /api/products/slug/{slug}`, `slug`/`seoTitle`/`metaDescription`/`shortDescription`/`tags` in the product response; Flyway V011 gives every product a web address; the admin makes one from the name when left empty. `?tag=` also matches `product_tags`. Orders are made to order: no longer refused at 0 stock. |
| 23 Dec 2026 | Shop products: newest first; `badge` and `type` (product type) are filled; new `compareAtPrice`, `diamondShape`, `diamondColor`, `diamondClarity`, and per variant also `size`. "Lab-Grown" is added in front of "Diamond" in the name, descriptions, SEO texts and order items (`common/LabGrown.java`); saved values do not change. `POST /api/orders` names the piece that is no longer available. |
