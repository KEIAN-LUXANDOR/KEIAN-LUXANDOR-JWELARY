# API documentation

> **Last updated:** 3 Dec 2026 · Base address: `http://localhost:8080` (local) · All endpoints start with `/api`
> **Status: no endpoint is built yet.** This is the list the website already expects. Mark each one ✅ when it works.

## General rules

- Data is JSON.
- Errors: `400` wrong input, `401` not signed in, `403` no permission, `404` not found, `500` server error. Body: `{ "message": "…" }`.
- Signed-in requests send `Authorization: Bearer <token>`.

## Products (used by the shop)

| Status | Method | Address | Returns |
|---|---|---|---|
| ⬜ | GET | `/api/products` | all active products |
| ⬜ | GET | `/api/products?tag=rings` | products in a category or with a tag (`rings`, `yellow-gold`, `gifts`, `new-arrivals` …) |
| ⬜ | GET | `/api/products/{id}` | one product, `404` if not found |

Product JSON the website reads (`frontend/customer-website/src/components/product/productTypes.ts`):

```json
{
  "id": 1,
  "sku": "KL-GOLD-002",
  "name": "Yellow Gold Ring 002",
  "type": "Ring",
  "metal": "14K Yellow Gold",
  "price": 1179,
  "badge": "New",
  "rating": 4.8,
  "reviews": 12,
  "description": "…",
  "tone": "gold",
  "images": ["/images/ring.webp"],
  "category": "rings",
  "diamondShape": "Round",
  "caratWeight": 0.5,
  "diamondColor": "F",
  "diamondClarity": "VS1"
}
```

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
