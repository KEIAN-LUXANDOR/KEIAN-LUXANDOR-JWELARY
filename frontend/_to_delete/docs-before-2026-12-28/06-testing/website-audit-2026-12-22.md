# Website audit — 22 Dec 2026

End-to-end check of the shop, checkout, accounts, admin, backend and SEO, on a computer and a phone.
Work through the list from top to bottom: **Part A** must be done before launch, **Part B** makes the shop work properly for US customers, **Part C** is polish.

## What already works

- Production build, type check, lint (one old warning), 53 tests: all pass.
- 120 pages crawled from the home page: **no broken links**, real 404 page for unknown addresses.
- Phone layout: nothing spills off the screen.
- Backend V008–V010 is running: sign-up, sign-in, sign-out, profile, addresses, my orders, forgot password all answer correctly.
- Product page → size check → add to bag → bag → checkout all work. Empty collections show a friendly "being curated" message.
- Admin API refuses requests without a sign-in (401).
- Promises are consistent everywhere (15-day returns, lifetime warranty, complimentary insured shipping).

## Part A — must fix before launch

| # | Problem | Where | Fix |
|---|---|---|---|
| A1 | **Payment not connected.** Checkout offers Card, PayPal and Bank transfer and says "you'll enter card details securely / be redirected to PayPal", but Place Order just saves the order as "Awaiting Payment" — nobody is charged and nothing redirects. | Checkout | Connect a payment provider (e.g. Stripe or PayPal). Until then, hide the options that don't work. |
| A2 | **No emails are sent.** Order confirmations don't exist; the password-reset link is only written to the backend console (`LoggingCustomerMailer`), so a real customer never gets it. | Backend | Connect an email service (e.g. SendGrid, Amazon SES, Postmark); send order confirmation, reset link, status updates. |
| A3 | ✅ Done 23 Dec — **Forms that go nowhere.** Contact Us, Book an Appointment, newsletter sign-up and the chat bubble all tell the customer "received" but nothing is saved or sent (`TODO` in the code; chat gives a canned reply). Messages are lost. | `ContactUsPage`, `AppointmentModal`, `Footer`, `ChatWidget` | Backend endpoints that save + email the team, or connect a service (live-chat, newsletter tool). Hide chat until it is real. |
| A4 | ✅ Done 23 Dec (removed) — **Fake store list.** "Find a Store" shows 8 made-up partner stores (New York, Miami, Chicago …) with phone numbers `(000) 000 000x` and demo map pins. | `config/stores.ts`, Store locator, header, product page | Replace with real stores/showroom, or remove "Find a Store" and use "Book an Appointment". |
| A5 | Upload from the computer built 23 Dec; the photos themselves still have to be added. **No product photos.** All 53 products show the drawn placeholder. | Admin → Products | Upload photos/videos (and build real file upload — today photos are added by address). |
| A6 | ✅ **Decided 22 Dec: made to order** — no stock shown (like Hearts On Fire), orders never refused for stock. ~~Stock not visible to the shop.~~ The product data sent to the website has no stock, and new variants start at stock 0. A customer can add to bag and only learns "out of stock" when pressing Place Order. | Backend `ProductResponse`, Admin → Inventory | Set stock in Admin → Inventory; send "in stock / made to order / sold out" with each variant and show it on the product page and bag. |
| A7 | **Hero photo from another brand** (`TEMP-test-hero-bracelets*.webp`). | Home | Replace with your own photo (Admin → Banners). |
| A8 | **Social links go nowhere** (`#`) for Facebook, Instagram, Pinterest, YouTube, LinkedIn. | Footer, `config/site.ts` | Real links, or remove the icons you don't use. |
| A9 ✅ | **Database password written in the code** as a default in `application.properties` (and in `database/docker-compose.yml`). | Backend | On the live server, set it only through `DB_PASSWORD`; remove the default before the code goes online. |
| A10 ✅ | **No limit on sign-in attempts** (customer and admin): someone can keep guessing passwords. | Backend | Limit attempts (e.g. 5 per 15 min per email + IP), then slow down/lock. |

## Part B — shop works properly for US customers

| # | Problem | Fix |
|---|---|---|
| B1 | Decided 23 Dec: menus stay complete; the team fills them from the admin (Collections + Menus screens, tag picker). **Menu leads to empty pages.** Products today: rings 31, bracelets 10, earrings 8, pendants 4, **necklaces 0**, **silver 0**. Nothing is tagged yet, so these are empty: Necklaces (also a home tile), all Signature pages, all Bead Strands pages (also the home "Diamond Bead Strands" section), Men's bands, Bestsellers, Gemstone, Birthstone, Gifts for Him, Silver pages. | Add products / tag them in Admin, or hide menu links until they have products. |
| B2 | ✅ Done 23 Dec — **Shape collections show every ring.** Emerald, Oval, Pear, Princess, Cushion, Radiant, Marquise, Halo, Three-stone … each shows all 31 rings because the stand-in rule only knows "rings". Misleading. | Tag rings by shape/style in Admin (tags win over the stand-in), or don't use the stand-in for shape/style pages. |
| B3 | ✅ Done 22 Dec — **Search engines can't read product pages.** Every product page has the general site title and description; the product name, price and photos are not in the page Google receives (loaded later in the browser). No product data for Google Shopping (price, availability). | Load product on the server, add per-product title, description, share image and Product structured data. |
| B4 | ✅ Done 22 Dec — **Collection pages** also load products only in the browser. | Load on the server. |
| B5 | ✅ Done 22 Dec — **No `robots.txt`, no `sitemap.xml`, no canonical tags.** | Add Next.js `robots.ts` and `sitemap.ts` (all products + collections), canonical URLs. |
| B6 | ✅ Done 22 Dec — **Product addresses are numbers** (`/product/2`). | Readable addresses, e.g. `/product/18k-yellow-gold-diamond-ring-1-29-ct`, with old numbers redirecting. |
| B7 ✅ | **Checkout address is free text.** State and Country are typed by hand, ZIP not checked. | US-only: state dropdown, ZIP check (5 or 9 digits), country fixed to United States. |
| B8 | **Sales tax** says "Calculated by your payment provider" — US sales tax must be worked out per state. | Use the payment provider's tax service (e.g. Stripe Tax) with A1. |
| B9 | **Contact number is Indian (+91)** for a US store. | Business decision: a US / toll-free number, or show hours in US time. |
| B10 | ✅ Done 23 Dec — **Page titles copy the menu label**: Signature → Rings opens a page titled "Rings" (same for Women's/Wedding sub-menus). | Give those collections their own title, e.g. "Signature Rings". |

## Part C — polish

| # | Problem | Fix |
|---|---|---|
| C1 | Admin screens with no backend yet: Coupons, Offers, Payments, Reviews, Staff users, Metal rates (they show "Not connected yet"); dashboard review numbers. | Build those backend parts, or hide the screens for launch. |
| C2 | ✅ Done 23 Dec. Bag and wishlist are saved only in that browser, not in the customer's account (lost on another device). | Save them to the account when signed in. |
| C3 | Brand-new customers see "Welcome back". | "Welcome" on the first visit. |
| C4 | ✅ Done 23 Dec (chat hidden). The "Chat with an Expert" bubble covers the corner of cards (account overview). | Move/shrink it, or hide it until chat is real (A3). |
| C5 | Old demo leftovers (`lib/mock/admin`, demo data in browser storage `kl-admin.mockdb.*`, `kl.session`). | Remove before launch (already in LAUNCH-CHECKLIST). |
| C6 | One lint warning: `_email` unused in `lib/api/admin/auth.ts`. | Remove the parameter. |

## Not tested

- **Placing a real order** — not done, so stock and orders in your database were not changed. Test after setting stock (A6).
- **Admin screens while signed in** — needs your admin password.
- A test customer was created during the audit: `audit-test-1797942456458@example.test` (local database only; can be blocked or deleted in Admin → Customers).
