# Frontend Architecture (Website + Admin Panel)

> **Last updated:** 29 Dec 2026  
> **Folder:** `frontend/`  
> **Page and file reference:** [`frontend/README.md`](../../frontend/README.md)  
> **Which file to open for a change:** [`frontend/WHERE-TO-CHANGE.md`](../../frontend/WHERE-TO-CHANGE.md)  
> **Folder rules:** [`frontend/STRUCTURE.md`](../../frontend/STRUCTURE.md)

## 1. Technology

- **Next.js 16** (App Router), **React 19**, **TypeScript**.
- Plain CSS files; no CSS framework.
- All colors are defined in `src/app/tokens.css` (sage + soft sage white since 28 Dec 2026):

  | Name | Color | Used for |
  |---|---|---|
  | `--brand-sage-light` | `#8f9e82` | Every solid button, the bar above the header and the footer, always with dark text (white text on it is too hard to read) |
  | `--brand-sage` | `#56634b` | Links, the line under links and chosen things, buttons when you point at them (white text) |
  | `--brand-sage-dark` | `#3f4a37` | Sign Up in the footer (white text), admin sidebar |
  | `--brand-sand` | `#eff0e9` | Page tops, Our Promise box, two home sections, admin table headers |
  | `--brand-text` | `#1b2823` | Text |
  | `--brand-gold` | `#b98f3e` | Thin lines and icons |
- Fonts are stored in `public/fonts`: **Jost** for everything on the website, **Ibarra Real Nova** only for the main menu and the group titles inside it (since 28 Dec 2026).
- Development server: `http://localhost:5173` using `npm run dev`.
- Production build test: `npm run build`, followed by `npm start` (configured production test port: 4173).

## 2. One app, two parts

| Part | Address | Layout |
|---|---|---|
| Shop | `/` and shop pages | `src/app/(shop)/layout.tsx` — header, footer and menus |
| Admin panel | `/admin/...` | `src/app/admin/layout.tsx` and `src/components/admin/AdminLayout.tsx` — sidebar and top bar |

Shop code and admin code should remain separate. Shared components and utilities belong in `components/ui`, `lib` and `config`.

**Sign-in:** admin and customer sign-in are checked by the backend; every `/api/admin/**` address needs a valid admin token. Staff roles are still to come. See [security](../05-security/security-documentation.md).

## 3. Frontend architecture

```mermaid
flowchart TD
    A["Browser"] --> B["Next.js App Router"]
    B --> C["Shop pages"]
    B --> D["Admin pages"]

    C --> E["Shop components"]
    D --> F["Admin components"]

    E --> G["Shop API client"]
    F --> H["Admin API client"]

    G --> I["Next.js API forwarding"]
    H --> I

    I --> J["Spring Boot backend"]
    J --> K[("PostgreSQL")]

    L["Config and shared libraries"] --> E
    L --> F
```

## 4. Folders

```text
frontend/
├── public/
│   ├── images/
│   ├── banners/
│   ├── icons/
│   ├── videos/
│   └── fonts/
└── src/
    ├── app/
    │   ├── (shop)/
    │   ├── (auth)/
    │   ├── admin/
    │   ├── globals.css
    │   ├── tokens.css
    │   └── fonts.css
    ├── components/
    │   ├── home/
    │   ├── catalog/
    │   ├── product/
    │   ├── search/
    │   ├── wishlist/
    │   ├── cart/
    │   ├── checkout/
    │   ├── orders/
    │   ├── account/
    │   ├── auth/
    │   ├── contact/
    │   ├── info/
    │   ├── common/
    │   ├── layout/
    │   ├── admin/
    │   └── ui/
    ├── config/
    ├── lib/
    │   ├── api/
    │   ├── types/
    │   ├── catalog/
    │   ├── shop/
    │   ├── validators/
    │   ├── mock/
    │   ├── admin/
    │   └── hooks/
    └── test/
        └── setup.ts
```

Folder names in brackets, such as `(shop)` and `(auth)`, are Next.js route groups. They organise files but do not appear in the browser address.

### Where to edit a page

Each route has an `app/.../page.tsx` file. The page usually imports its main screen component from `components/`.

For example:

- `components/catalog/RingsPage.tsx`
- `components/admin/OrdersPage.tsx`

Check the corresponding `app/.../page.tsx` file to identify the component rendered for a particular route.

## 5. Pages

| Group | Pages |
|---|---|
| Shop (16) | Home, Shop, Categories, Rings, Earrings, Necklaces, Bracelets, Pendants, four metal pages, Collections, Product details, Search, Wishlist |
| Checkout (3) | Cart, Checkout, Order confirmation |
| Account (6) | Login, Register, My account, My orders, Order details, Addresses |
| Information (12) | About, Contact, FAQ, Privacy, Terms, Return policy, Our values, Store locator, Guides, Shop with confidence, Accessibility, Sitemap |
| Admin | Login, Forgot password, Dashboard, Products, Add product, Edit product, Categories, Collections, Specifications, Inventory, Pricing, Orders, Order details, Inbox, Customers, Customer details, Payments, Pages (Header, Home Page, Footer), Menus, Offers, Coupons, Banners, Newsletter, Reviews, Reports, Admin users, Settings |

The counts above describe the documented page groups, not backend API completion.

## 6. Where content and settings live

| Content | File or source |
|---|---|
| Header menus and mega menus | Admin → Pages → Header → Menus; until saved there `src/config/navigation.ts` |
| Footer links | Admin → … → Menus → Footer; until saved there `src/config/footer.ts` |
| Home page text | `src/config/home.ts` (banner words: Admin → Banners) |
| Pictures of the header, home page and footer | Admin → Pages; the places and the website's own pictures are in `src/lib/shop/siteImages.ts` |
| Products of "Pieces We Love" | Admin → Pages → Home Page |
| Translations (8 languages) | `src/config/i18n/*.json`: add new shop texts to all 8 files |
| Grey behind product photos | `--brand-photo` (`#f5f5f3`) in `src/app/tokens.css` |
| FAQ, policies and guides | `src/config/infoPages.ts` |
| Store name, phone, email, social links and default exchange rate | `src/config/site.ts` |
| Metal and jewellery-type pages | `src/config/categories.ts` |
| Customer product catalogue | Backend `GET /api/products` |
| Public exchange rate | Backend `GET /api/settings/public` |
| Collection stand-in rules | `src/lib/catalog/collectionFallback.ts` |
| Admin demo data | `src/lib/mock/` |

The local site configuration and mock data are frontend defaults or demo data. They should not be mistaken for the authoritative database records.

## 7. Talking to the backend

| Feature | Frontend files | Current integration |
|---|---|---|
| Shop products and search | `src/lib/api/products.ts`, `src/lib/api/client.ts` | Reads backend products through the configured forwarding route |
| Exchange rate for shop | `src/lib/api/exchangeRate.ts`, `src/lib/pricing/exchangeRate.ts` | Reads `/api/settings/public`; has fallback behaviour |
| Exchange rate for admin | `src/lib/api/admin/exchangeRate.ts` | Uses the admin exchange-rate endpoint with demo fallback behaviour |
| Customer authentication | `src/lib/api/auth.ts` and related files | Backend (22 Dec 2026) |
| Customer orders | `src/lib/api/orders.ts` and related files | Backend (22 Dec 2026) |
| Customer payments | `src/lib/api/payments.ts` and related files | Not connected; no payment provider yet |
| Admin sign-in | `src/lib/api/admin/auth.ts`, `components/admin/users/AuthContext.tsx`, `LoginForm.tsx` | Real sign-in through the Next.js routes below |
| Admin features | `src/lib/api/admin/client.ts` (calls `/api/admin/...` on the Next.js server) | Always the backend (demo mode off since 16 Dec 2026). Areas without a backend endpoint cannot load yet. Map: `frontend/src/lib/api/README.md` |

### Admin sign-in routes (Next.js server)

| File | Address | Job |
|---|---|---|
| `src/app/api/admin/auth/login/route.ts` | `POST /api/admin/auth/login` | Sends email + password to backend `POST /api/auth/login`; saves the token in the httpOnly cookie `kl-admin-session` |
| `src/app/api/admin/auth/session/route.ts` | `GET /api/admin/auth/session` | Asks backend `GET /api/auth/me`; clears the cookie when the token is no longer valid |
| `src/app/api/admin/auth/logout/route.ts` | `POST /api/admin/auth/logout` | Clears the cookie |
| `src/app/api/admin/[...path]/route.ts` | `/api/admin/*` | Forwards admin requests to the backend with `Authorization: Bearer <token>` |

JavaScript in the browser never sees the token. The routes reject requests coming from another site.

### Backend forwarding

The frontend uses `next.config.ts` to forward configured backend requests using `BACKEND_URL`.

Check the local environment configuration before running the site against the backend.

### Product data shape

The frontend product type is defined in:

`src/lib/types/product.ts`

The backend customer API currently provides product variant weight fields:

- `metalWeight`
- `diamondWeight`

The old `grossWeight` and `netWeight` fields are no longer part of the current backend product model.

Keep frontend API types and conversion logic aligned with the current backend response.

### Exchange-rate flow

```mermaid
flowchart TD
    A["Admin pricing screen"] --> B["Admin exchange-rate API"]
    B --> C["StoreSettingsService"]
    C --> D[("store_settings")]
    D --> C
    C --> B

    E["Customer website"] --> F["Public settings API"]
    F --> C
    F --> G["Exchange-rate utility"]
    G --> H["Display product prices in USD"]
```

- Database product prices are stored in INR.
- The configured exchange rate represents INR per USD.
- The customer website converts INR prices to USD.
- The frontend has fallback behaviour when the backend setting is unavailable.
- The backend `store_settings` table was introduced by Flyway V002. It does not require a separate manual database update 004.

**Important:** Verify the full admin-to-database-to-customer exchange-rate workflow before treating it as fully tested.

## 8. Known integration gaps

1. **Admin product integration:** ✅ 21 Dec 2026. Add/Edit product use the backend's own format (`lib/types/adminProduct.ts`, `lib/api/admin/products.ts → adminProducts`, `components/admin/products/ProductEditor.tsx`). Dashboard, Inventory, Categories and Reports keep a one-line view through the `productService` adapter in the same file. Remaining backend gaps: no list endpoints for categories / metals / purities (choices come from existing products), no variant delete.
2. **Admin integration scope:** Offers, Coupons, Payments, Reviews and Admin Users have no backend yet and say "Not connected yet".
3. **Customer accounts:** ✅ 22–23 Dec 2026: sign-in, registration, addresses, orders, bag and wishlist use the backend.
4. **Payments:** orders are real but wait as "Awaiting Payment" until a payment provider is connected.
5. **Media:** ✅ The product page gallery reads the backend `media` list (photos and videos, admin order, main photo).
6. **Media uploads:** ✅ 23 Dec 2026: photos and videos are uploaded in the admin and stored by the backend. Azure Blob Storage is not implemented.
7. **Product photos:** real product photos still need to be added; products without one show a gold line drawing.
8. **Security:** Admin sign-in is real (backend JWT). There is one admin account and no roles; the admin panel's role-based menus are frontend-only until the backend has staff accounts.
9. **Jewellery pricing screen:** ✅ connected 21 Dec 2026 (Admin → Pricing: central rates, live switches per purity, calculator, every variant's price mode).
10. **Home page banner:** the home page reads `GET /api/banners?placement=home-hero` and Admin → Banners uses `/api/admin/banners`; ✅ connected. With no active banner `config/home.ts → HERO` is shown, with the photos or video from Admin → Pages → Home Page.

## 9. Prices and currency display

- Database selling prices remain in INR.
- The frontend converts INR to USD using the exchange rate.
- The conversion utility is `toSiteCurrency` in `src/lib/formatPrice.ts`.
- Displayed USD prices are rounded to whole dollars according to the current formatting logic.
- The backend public exchange-rate endpoint is `/api/settings/public`.
- The admin exchange-rate endpoint is `/api/admin/settings/exchange-rate`.

Do not change the database product prices merely to change the website's display currency.

## 10. Photos and videos

- Product photos are served from `public/` or through configured media URLs.
- The `Media` component is located at `src/components/ui/Media.tsx`.
- Where both large and smaller images are available, use the appropriate image size for the display.
- Use `.webp` for product photographs where practical.
- Jewellery pixels must not be brightened, recoloured or otherwise altered. Only backgrounds may be changed.
- Product images should accurately represent the actual jewellery.

- Behind every product photo is one grey (`--brand-photo`). See-through photos sit on it, a white photo background turns into it, and photos with their own scene (models) stay as they are (`components/ui/Photo.tsx`, `lib/photo/isOnWhite.ts`).
- The home banner can be a photo or a video (`components/home/HeroVideo.tsx`, `lib/shop/bannerMedia.ts`).

## 11. Status

| Item | Status |
|---|---|
| Documented shop and admin page structure | ✅ |
| Desktop and mobile page layouts | ✅ Existing implementation |
| Shop product pages connected to backend | ✅ Implemented; backend must be running |
| Product search from backend | ✅ Implemented |
| Product video gallery | ✅ 21 Dec 2026 |
| Backend media: upload, gallery, banner video | ✅ 23 Dec 2026 |
| Customer sign-in, addresses, orders, bag, wishlist from backend | ✅ 23 Dec 2026 |
| Payments and emails | ⬜ Pending |
| Admin sign-in from backend | ✅ JWT via httpOnly cookie |
| Full admin panel backend integration | 🟡 Offers, Coupons, Payments, Reviews and Admin Users still have no backend |
| Home page redesign ("Direction C", US luxury look) | ✅ 17 Dec 2026, see `frontend/CHANGELOG.md` |
| Admin product API converter and integration | ✅ 21 Dec 2026 |
| USD display using exchange-rate settings | 🟡 Implemented; complete workflow requires verification |
| Automated frontend tests | 🟡 95 unit tests (23 Dec 2026) |

The test count above is the previously documented result. Update it only after running the current test suite.

## 12. Frontend development checks

Run commands from the `frontend/` folder.

Install dependencies if required:

```powershell
npm install
```

Start development:

```powershell
npm run dev
```

Run the available checks:

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
```

Use the scripts actually defined in `frontend/package.json`. Do not assume an optional script exists without checking.

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version of frontend architecture documentation. |
| 10 Dec 2026 | Frontend moved into `frontend/` with the app, components, config, lib and test structure. |
| 11 Dec 2026 | Backend connection status, page counts, known gaps and file locations documented. |
| 14 Dec 2026 | Exchange-rate integration, backend search, collection stand-ins, home page row and product-page changes documented. |
| 15 Dec 2026 | Updated backend integration status, Flyway V002 exchange-rate reference, current weight fields, product media status, security limitations and remaining integration work. |
| 29 Dec 2026 | Product page: Product Details, Shipping & Returns and Warranty & Care open in a side panel (`product/DetailsPanel.tsx`), the same panel as Ring Size. The band with carat, diamonds, karat and days (`ProductNumbers.tsx`) is removed. |
| 29 Dec 2026 | Photo names: `KLJ001@Y-1.png` (Y yellow, R rose, W white, S silver). The rule is in `lib/admin/products/mediaFiles.ts`; `PhotoNameGuide.tsx` shows it on Add and Edit product; a pasted link with a color letter fills in "Shown for" (`colorInAddress`). |
| 29 Dec 2026 | Import products reads Excel files (`lib/admin/utils/readXlsx.ts`, no extra package) and CSV. Templates: `public/templates/product-import-template.xlsx` and a CSV made from `IMPORT_COLUMNS`; a test checks that both have the same columns. The Photos and videos column also takes links. |
| 29 Dec 2026 | `WHERE-TO-CHANGE.md` rewritten for new developers; a test checks every file it names, also the Java files. |

For detailed frontend changes, see `frontend/CHANGELOG.md`.
| 17 Dec 2026 | Admin sign-in routes and cookie; jewellery-pricing gap; home page redesign (navy buttons `--brand-navy`, announcement bar, new home sections, new product cards, light footer); admin panel colours navy. |
| 21 Dec 2026 | Pricing screen connected; banner API wiring; button styles (main = navy with gold sweep, outline = navy rises, `.k-arrow` links, `.btn-photo` on photos); wide hero with navy fade; compact Pieces We Love; tighter category photos; see-through header fixes. |
| 21 Dec 2026 | Admin product pages on the backend format; product page shows videos. |
| 22 Dec 2026 | Simple luxury buttons (square): `.btn` solid navy, a shade darker on hover with a small arrow sliding in; `.btn--outline` thin navy line that fills navy; `.k-arrow` / `.link-underline` capitals over a gold line that slides away on hover; `.btn-photo` ivory that turns into an outline. Gold sweep removed. Premium client style for account, bag and checkout (`components/ui/premium.css`). |
| 22 Dec 2026 | Whole website in the premium client style: `src/app/premium-site.css` (rounded photos and cards, soft navy shadow, pill chips, rounded inputs, sand → ivory page tops). |
| 23 Dec 2026 | 29 fixes from the website check: company facts in `config/company.ts`, policy pages in `config/infoPages.ts` + `components/common/InfoContent.tsx`, price per size (`optionFor`), new search (`lib/catalog/search.ts`), filters in the address, home banner loaded on the server, keyboard focus in pop-ups (`useDialogFocus`). Details in `frontend/CHANGELOG.md`. |
| 23 Dec 2026 | US version: language and region button, US texts. 9K / 14K / 18K on every product. Home page: centered banner with photo or video, "Pieces We Love" as one wide row with chosen products, promises above the footer. Shop: 3 products in a row, filters open like the Sort box. Admin → Pages (Header with Menus as submenu, Home Page, Footer). Signature menu removed; Necklaces and Pendants apart. Details in `frontend/CHANGELOG.md`. |
| 24 Dec 2026 | Fonts: only Ibarra Real Nova and Jost, no slanted (italic) letters. Lighter home banner, smaller metal line in "Pieces We Love". |
| 24 Dec 2026 | One set of 9 text sizes for the whole shop (`--fs-…` in `globals.css`). Use only these in new CSS. |
| 24 Dec 2026 | Font rule: names and titles in Ibarra Real Nova, all small text in Jost. |
| 24 Dec 2026 | The same space (6 px, `--photo-gap`) between photos next to each other on every page. |
| 24 Dec 2026 | Plain words and calmer pages: no labels above titles, no icon circles, no shadows around boxes. `CLAUDE.md` renamed to `STRUCTURE.md`. |
| 24 Dec 2026 | Add / Edit product: all metals in one table (`MetalTable.tsx`, `lib/admin/products/metalChoice.ts`); "Add 9K" removed. Product page: color, then karat. |
| 24 Dec 2026 | Admin → Products → Import CSV (`ImportProductsPage.tsx`, `lib/admin/products/importProducts.ts`, `lib/admin/utils/readCsv.ts`): products from a file, saved with the normal POST /api/admin/products. |
| 24 Dec 2026 | Photos per gold color: `lib/admin/products/mediaFiles.ts` reads color and order from file names; `mediaFor` in `lib/catalog/product.ts` picks the photos of the chosen color. |
| 24 Dec 2026 | Product page: metal selection with a photo of the piece in every color (gold circles when there are none) and 9K, 14K, 18K in the same row (`colorPhotos`, `ProductDetails.css`). |
| 24 Dec 2026 | Product photos in lists are square; "You May Also Like" fits the screen height (`ProductTile.tsx`, `ProductDetails.css`). |
| 24 Dec 2026 | Every piece is centered in its picture on upload (`lib/admin/products/centerPiece.ts`); main photo = front view (`mainPhotoIndex`). |
| 28 Dec 2026 | Ring size opens in a side panel (`RingSizePanel.tsx`, sizes and mm in `lib/catalog/ringSize.ts`), with a Size Guide tab (texts in `config/ringGuide.ts`). Metal photos on white. Product page buying section tidied: photos full width, gold purity as text next to the ring size, heart next to the name. Design rule: a thin navy line under the word (like the line in the logo) means "chosen", and second buttons are words on a line; only the main action is a solid button. Font rule: Jost everywhere, Ibarra Real Nova only in the menu. Product photos: two per row from the first row on. Our Promise box on the product page in the footer color. **Colors: sage + linen** replace navy and sand (`app/tokens.css`: `--brand-sage` #4c5a4c, `--brand-sand` #eff0e9, `--brand-text` #33372f); `--brand-navy` and `--brand-espresso` no longer exist. New product page: photos (2 × 2) and buying part, a band with the numbers (`ProductNumbers.tsx`), "Made for you" with a photo and the details, four related pieces; the quantity is changed in the bag. |
| 28 Dec 2026 | Every style in one place: `premium-site.css` removed, `ui/premium.css` → `ui/shared.css`, first line of each style file says what it is for. Guide `WHERE-TO-CHANGE.md` with a test. |
| 28 Dec 2026 | Colors: emerald sage `#25604a` + linen `#eef6f1` (website and admin), larger letters on buttons, darker small text. |
| 28 Dec 2026 | **Colors now: sage + soft sage white** (replaces emerald sage the same day). Normal buttons and the bar above the header are sage with dark text; new `.btn--main` in deep sage with white text for Add to Bag, Checkout and Place Order. "Where to Start", "Talk to Us", page tops, sign in, bag, checkout and account are on the soft sage white; products stay on white. |
| 28 Dec 2026 | The footer stands apart on every page: page top in soft sage white, the page itself white, then the footer. Changed on bag, checkout, order confirmation, sign in, account and "Need Help?" on policy pages. Admin table headers follow the sage colors. |
| 28 Dec 2026 | One button style: every solid button is sage with dark text, also Add to Bag, Checkout and Place Order (`.btn--main` removed). Banner button, arrow links and underlined links have the same letters and line color. Smaller metal photos on the product page. Next.js "N" hidden while developing (`devIndicators`). |
| 28 Dec 2026 | Home "Pieces We Love" as a grid (`home/LovedPieces.tsx`; `ProductRow` removed), less empty space around "Made to Order", closer bead strands photo. Small white title on shop, collection and search pages (`PageHero small`). One size of the jewelry in its box in every product list (`--photo-zoom` in `globals.css`: 0.88, phones 1). |
| 28 Dec 2026 | Home: "Why Keian" (six questions and answers) before "Questions? Talk to Us" (`home/WhyKeian.tsx`, texts in `config/home.ts` and `config/i18n/`). Menu columns share the whole width. |
| 28 Dec 2026 | Lists of pieces: the mouse on a photo shows another side of the piece (`product/HoverPhoto.tsx`, `otherPhoto` in `lib/catalog/product.ts`; phones never load it). Home "Made to Order" in three steps (`CRAFT.steps` in `config/home.ts`). "Shop by Category": arrows, and the photo comes closer under the mouse. |
| 28 Dec 2026 | Footer in the sage of the buttons with dark text; Sign Up is deep sage (`--brand-sage-dark`) with white words (`layout/Footer.css`). |
| 28 Dec 2026 | Gold color pages show each piece in that gold (`lib/catalog/productQuery.ts`). The gold pages of Engagement and Wedding follow the products tagged `engagement-rings` / `wedding-rings`. |
