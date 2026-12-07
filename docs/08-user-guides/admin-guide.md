# Admin guide

> **Last updated:** 3 Dec 2026 · Address: `/admin` (local: http://localhost:5173/admin)
> **Now:** demo mode — changes are saved only in your browser. Settings › **Reset demo data** restores the sample data.

## Signing in

- Demo: `admin@keianluxandor.com` / `keian-admin`.
- Forgot password: link on the sign-in page *(works once the backend is connected)*.

## What each page does

| Page | Use it to |
|---|---|
| Dashboard | See sales, orders, sales by metal (last 30 days) |
| Products | List, search, add, edit, hide products |
| Categories | Add or rename categories |
| Specifications | Product details lists (shapes, clarity, colour …) |
| Inventory | Stock per product/size |
| Pricing | Metal rates and price changes |
| Orders | See orders, change status (Pending → Processing → Shipped → Delivered), cancel |
| Customers | Customer details and their orders |
| Payments | Payments and refunds |
| Offers / Coupons | Discounts and coupon codes |
| Banners | Home page banners *(the website doesn't read them yet)* |
| Reviews | Approve or hide customer reviews |
| Reports | Sales reports |
| Admin users | Add staff and choose their role |
| Settings | Store name, contact, tax, shipping |

## Roles

| Role | Can use |
|---|---|
| Owner | Everything |
| Manager | Everything except Admin users and Settings |
| Staff | Products, inventory, pricing, orders, customers |

## Adding a product

1. Products › **Add product**.
2. Fill in name, SKU, category, metal, price, description.
3. Add photos (first photo = main photo). Photos should be `.webp`; jewelry must not be retouched in color.
4. Add tags for menus, for example `bead-strands`, `black-diamond-strands`, `gifts`, `new-arrivals`.
5. Status **Active** to show it on the website, **Draft** to keep it hidden.

## Bead strands tags

`bead-strands` + one of `black-diamond-strands` / `white-diamond-strands` + shape: `bead-strands-rondelle`, `bead-strands-round` or `bead-strands-faceted`.
