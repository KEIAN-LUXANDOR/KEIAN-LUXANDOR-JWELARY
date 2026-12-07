# Launch checklist — Keian Luxandor website

Go through this list before the site goes live. `npm run build` (and `npm start`) print a
**NOT READY TO LAUNCH** warning while any of the settings in step 1 still have their demo values.

## 1. Settings (in `.env.local` or your hosting provider's environment settings)

- [ ] `NEXT_PUBLIC_ADMIN_API=true` — **most important.** While it is `false`, the admin panel at `/admin`
      runs in demo mode: the sign-in is only checked in the browser, and the sign-in page shows the
      demo password (`keian-admin`) to anyone who opens it.
- [ ] `NEXT_PUBLIC_CUSTOMER_API=true` — otherwise customer sign-in, orders and payments use demo data
      saved in the shopper's browser.
- [ ] `BACKEND_URL` — the address of the live Spring Boot server (not `localhost`).
- [ ] `NEXT_PUBLIC_SITE_URL` — the live web address (for example `https://keianluxandor.com`), used for
      link previews on WhatsApp, Facebook, iMessage and similar.

## 2. Admin panel security (backend)

- [ ] Every `/api/admin/...` endpoint checks the admin's sign-in token on the server and refuses
      requests without a valid one. The website alone cannot protect the admin data.
- [ ] Create the real admin accounts with strong passwords. Remove or switch off the demo users
      (`admin@keianluxandor.com`, `riya@…`, `daniel@…`, `old.staff@…`).
- [ ] Open `/admin` on the live site in a private window and confirm the blue "Demo mode" box is gone
      and you cannot get past the sign-in page without a real account.
- [ ] Optional but recommended: the admin panel is part of the customer website, so its code is
      downloaded with the site. Consider moving it to its own address (for example `admin.keianluxandor.com`)
      or limiting `/admin` to your office network / VPN.

## 3. Admin features connected to the website

These admin pages are not read by the website yet; editing them changes nothing until the backend
connects them:

- [ ] Banners (the home page still uses `src/lib/data/home.ts`)
- [ ] Offers and Coupons (check that checkout applies them)
- [ ] Settings (store name, tax, shipping)

## 4. Content

- [x] Home page photos replaced (category tiles, Promise Ring and Tennis Bracelet rows).
- [ ] Social links in `src/lib/site.ts` (`SITE.social`) — all five are still `#`.
- [ ] Customer service phone (`+91 9898552297` in `src/lib/site.ts` and admin Settings) — confirm it is the
      number US customers should call.
- [ ] Bead Strands menu photo: it shows only the black diamond strands (`public/images/mala-black.webp`). Add a white
      diamond strands photo when you have one (set `image` on the Bead Strands `feature` in `src/lib/data/navigation.ts`).
- [ ] Bead strand products: tag them `bead-strands` plus `black-diamond-strands` or `white-diamond-strands`
      and their shape: `bead-strands-rondelle`, `bead-strands-round` or `bead-strands-faceted`
      (admin → Products → "Collections / tags").
- [ ] Shipping, returns (15 days) and warranty text on the home page match the real policies.

## 5. Final checks on the live site

- [ ] Home, a category page, a product page, cart and checkout work on a phone and a computer.
- [ ] Place one real test order and refund it.
- [ ] Share the home page link on WhatsApp and check the preview picture appears.
- [ ] No "N" badge in the corner (it only appears in development).
