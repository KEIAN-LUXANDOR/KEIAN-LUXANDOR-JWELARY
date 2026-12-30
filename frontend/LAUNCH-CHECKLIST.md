# Launch checklist — Keian Luxandor website

Go through this list before the site goes live. `npm run build` (and `npm start`) print a
**NOT READY TO LAUNCH** warning while any of the settings in step 1 still have their demo values.

## 1. Settings (in `.env.local` or your hosting provider's environment settings)

- [ ] Admin panel: always uses the backend (demo mode switched off 16 Dec 2026). Before launch, every admin
      screen you use needs its backend endpoint (see `src/lib/api/README.md`).
- [ ] `NEXT_PUBLIC_CUSTOMER_API=true` on the live server (set in `.env.local` for development since 22 Dec 2026) — otherwise customer sign-in and orders use the browser-only demo
- [ ] Connect a payment provider (Stripe / PayPal): today every order stays "Awaiting Payment"
- [ ] Connect an email service and replace `LoggingCustomerMailer` (backend `customer/`): today password-reset links are only written to the backend console
- [ ] Set `FRONTEND_URL` on the backend to the live address (used in reset links)
- [ ] Email verification and order confirmation emails
- [ ] Remove the browser-only demo code in `lib/api/auth.ts`, `account.ts`, `orders.ts` (passwords aren't checked there)
      saved in the shopper's browser.
- [ ] `BACKEND_URL` — the address of the live Spring Boot server (not `localhost`).
- [ ] `NEXT_PUBLIC_SITE_URL` — the live web address (for example `https://keianluxandor.com`), used for
      link previews on WhatsApp, Facebook, iMessage and similar.

## 1a. Test images

- [ ] After going live: add the site to Google Search Console and submit `https://<your domain>/sitemap.xml` (canonical addresses, robots.txt and the sitemap all use `NEXT_PUBLIC_SITE_URL`).
- [ ] **Replace the hero test photos** all `public/banners/TEMP-test-hero-*.webp` files
      (not Keian photos — test only) with Keian's own photos in `src/config/home.ts → HERO.image` / `HERO.mobileImage`,
      then delete the TEMP files. Or upload the final photo or video in Admin → Pages → Home Page (computer and phone).
- [ ] Look at the home page on a real iPhone and Android phone (banner video).

## 1b. Prices and exchange rate

- [ ] Database: confirm that Flyway migration `V002` has successfully created the `store_settings` table.
      Flyway applies this migration automatically when the backend starts if it is pending.
- [ ] Admin → Pricing → **Exchange rate**: set today's rupees-per-dollar rate. Product prices are stored in INR and the
      website divides by this rate to show USD. The box must NOT say "Demo mode" (that means the backend wasn't updated).
- [ ] Payments: the amount sent at checkout is in USD — make sure the payment provider is set up for USD.

- [ ] **Weights of 9K, 14K and 18K:** the added versions have estimated weights. Get the real ones from the workshop and correct weights and prices before selling.

## 2. Admin panel security (backend)

- [x] Every `/api/admin/...` endpoint checks the admin's sign-in token (JWT) on the server and refuses
      requests without a valid one (done 16 Dec 2026).
- [ ] Set strong live values for `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` (BCrypt) and `JWT_SECRET` in Key Vault —
      never reuse the development ones.
- [ ] Roles: today any signed-in admin can do everything. Add Owner / Manager / Staff checks on the backend.
- [ ] Limit repeated failed sign-ins (rate limiting).
- [ ] Remove or switch off the demo users in the admin demo data (`riya@…`, `daniel@…`, `old.staff@…`).
- [ ] Open `/admin` on the live site in a private window and confirm the blue "Demo mode" box is gone
      and you cannot get past the sign-in page without a real account.
- [ ] Optional but recommended: the admin panel is part of the customer website, so its code is
      downloaded with the site. Consider moving it to its own address (for example `admin.keianluxandor.com`)
      or limiting `/admin` to your office network / VPN.

## 3. Admin features connected to the website

These admin pages are not read by the website yet; editing them changes nothing until the backend
connects them:

- [x] Banners, menus, website pictures and home page products (23 Dec 2026)
- [ ] Offers and Coupons (check that checkout applies them)
- [ ] Settings: store name and tax (shipping is connected)

## 4. Content

- [x] Home page photos replaced (category tiles, Promise Ring and Tennis Bracelet rows).
- [x] Social links in `src/config/site.ts` (Facebook, Instagram, Pinterest, YouTube). LinkedIn: fill in its address to show it.
- [ ] A US lawyer checks the policy pages (`src/config/infoPages.ts`), and Keian confirms the facts in `src/config/company.ts`
      (making and delivery days, hours, certificate with every diamond piece, who pays import duty and return shipping).
- [ ] Customer service phone (`+91 9898552297` in `src/config/site.ts` and admin Settings) — confirm it is the
      number US customers should call.
- [ ] Bead Strands menu photo: it shows only the black diamond strands (`public/images/mala-black.webp`). Add a white
      diamond strands photo when you have one (set `image` on the Bead Strands `feature` in `src/config/navigation.ts`).
- [ ] Bead strand products: tag them `bead-strands` plus `black-diamond-strands` or `white-diamond-strands`
      and their shape: `bead-strands-rondelle`, `bead-strands-round` or `bead-strands-faceted`
      (admin → Products → "Collections / tags").
- [ ] Shipping, returns (15 days) and warranty text on the home page match the real policies.

## 5. Final checks on the live site

- [ ] Home, a category page, a product page, cart and checkout work on a phone and a computer.
- [ ] Place one real test order and refund it.
- [ ] Share the home page link on WhatsApp and check the preview picture appears.
- [ ] No "N" badge in the corner (it only appears in development).
- [ ] Uploaded photos and videos: set `MEDIA_DIR` on the backend server to a permanent folder that is backed up together with the database (or add a cloud version of `MediaStorage`, e.g. Azure Blob Storage). The default folder `backend/uploads` is lost if the server is replaced. Copy the files from this PC when moving.
- [ ] Live chat (optional): connect a real service in `ChatWidget.tsx`, then set `CHAT_ENABLED` to `true` in `src/config/site.ts`.
- [ ] Store or showroom (optional): when there is a real address, add a store page and remove the `/store-locator` redirect in `next.config.ts`.
- [ ] With the email service: alert staff about new inbox messages (`InquiryService.save`), and an unsubscribe link in every newsletter.
