# API documentation

> **Last updated:** 7 Dec 2026 · Base address: `http://localhost:8080` (local) · All endpoints start with `/api`
> **Status: the 3 product endpoints work (7 Dec 2026).** Everything else is the list the website already expects. Mark each one ✅ when it works.

## General rules

- Data is JSON.
- Errors: `400` wrong input, `401` not signed in, `403` no permission, `404` not found, `500` server error. Body: `{ "message": "…" }`.
- Signed-in requests send `Authorization: Bearer <token>`.

## Products (used by the shop)

| Status | Method | Address | Returns |
|---|---|---|---|
| ✅ | GET | `/api/products` | all active products (`is_active = true`), in ID order |
| 🟡 | GET | `/api/products?tag=rings` | ✅ category slugs (`rings`, `earrings`, `necklaces`, `bracelets`, `pendants`). ⬜ other tags (`yellow-gold`, `gifts`, `new-arrivals` …) — need a tags table |
| ✅ | GET | `/api/products/{id}` | one active product; `404` if it doesn't exist or is archived |

Code: `backend/src/main/java/com/keianluxandor/backend/product/` — `ProductController` → `ProductService` → `ProductRepository`.

Tested 7 Dec 2026: 53 products (IDs 1–53, total 5495423 INR); `?tag=pendants` → 4; `/api/products/999` → 404.

Product JSON (real output of `GET /api/products/1`). Field names match the website's `ApiProduct` type (`frontend/customer-website/src/components/product/productTypes.ts`); fields the website doesn't know yet are ignored by it.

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
  "images": [],
  "category": "pendants",
  "caratWeight": 3.500,
  "diamondPieces": 20,
  "variants": [
    { "id": 1, "metal": "18K Yellow Gold", "purity": "18K", "colour": "Yellow",
      "grossWeight": 8.430, "netWeight": 7.730, "diamondPieces": 20,
      "diamondWeight": 3.500, "price": 162374.00, "currency": "INR" }
  ]
}
```

| Field | Comes from |
|---|---|
| `type` | category: rings → Ring, earrings → Earrings, pendants → Pendant, bracelets → Bracelet, necklaces → Necklace |
| `metal` | purity + metal of the first variant; colour `Yellow-White` → "Two-Tone Gold" |
| `price`, `currency` | first variant's `selling_price` and `currency`. **Still INR** — the shop sells in USD; how USD prices are set is to decide |
| `description` | `products.description`, or the short description when that is empty |
| `tone` | Yellow / Yellow-White → gold, Rose → rose, White or Silver → silver |
| `images` | empty until photos are in Azure Blob Storage |
| `badge`, `rating`, `reviews`, `diamondShape`, `diamondColor`, `diamondClarity` | not in the database yet (`null` / missing) |

`tone` is one of `cream`, `gold`, `rose`, `silver`, `blush`.

## Customer sign-in

| Status | Method | Address | Purpose |
|---|---|---|---|
| ⬜ | POST | `/api/auth/register` | create account |
| ⬜ | POST | `/api/auth/login` | sign in, returns token |
| ⬜ | POST | `/api/auth/logout` | sign out |

## Customer account

| Status | Method | Address | Purpose |
|---|---|---|---|
| ⬜ | PUT | `/api/customers/me` | update profile |
| ⬜ | GET / PUT | `/api/customers/me/addresses` | saved addresses |
| ⬜ | GET | `/api/customers/me/orders` | order history |

## Orders and payments

| Status | Method | Address | Purpose |
|---|---|---|---|
| ⬜ | POST | `/api/orders` | place order |
| ⬜ | GET | `/api/orders/{id}` | one order |
| ⬜ | PUT | `/api/orders/{id}/payment` | record payment result |
| ⬜ | POST | `/api/payments/session` | start a payment with the payment provider (card details never touch our site) |

## Admin (all need an admin token)

| Status | Method | Address | Purpose |
|---|---|---|---|
| ⬜ | POST | `/api/admin/auth/login` | admin sign-in → `{ token, user }` |
| ⬜ | GET | `/api/admin/auth/me` | current admin |
| ⬜ | POST | `/api/admin/auth/forgot-password` | reset password email |
| ⬜ | GET / POST | `/api/admin/{area}` | list / create |
| ⬜ | GET / PUT / DELETE | `/api/admin/{area}/{id}` | read / change / delete |
| ⬜ | GET | `/api/admin/pricing/metal-rates` | metal rates |
| ⬜ | PUT | `/api/admin/pricing/metal-rates/{id}` | change a rate |
| ⬜ | POST | `/api/admin/payments/{id}/refund` | refund |
| ⬜ | GET / PUT | `/api/admin/settings` | store settings |

`{area}` = products, categories, specifications, orders, customers, payments, offers, coupons, banners, reviews, users.
Data shapes: `frontend/customer-website/src/components/admin/types/models.ts`.

## Switching the website to the real API

In `frontend/customer-website/.env.local`:

```
BACKEND_URL=http://localhost:8080
NEXT_PUBLIC_CUSTOMER_API=true    # when sign-in, addresses and orders are built
NEXT_PUBLIC_ADMIN_API=true       # when the admin endpoints are built
```

Products don't need a switch: the shop always reads them from the backend.
