# Admin guide

> **Last updated:** 29 Dec 2026 · **Address:** `/admin` (on your PC: `http://localhost:5173/admin`)  
> **Status:** connected to the backend, except **Offers, Coupons, Payments, Reviews and Admin Users** (they say "Not connected yet") and **Reports** (demo data).

## 1. Signing in

Sign in with the **admin email and password set on the backend** (environment variables `ADMIN_EMAIL` and
`ADMIN_PASSWORD_HASH`; see the [deployment guide](../07-deployment/deployment-guide.md)). The old demo password
`keian-admin` no longer works.

- There is **one admin account** for now; all signed-in users can do everything (no Owner / Manager / Staff limits yet).
- You stay signed in until you press **Sign out**, for up to 30 days (backend setting `JWT_EXPIRATION_MS`).
- **Sign out** ends the session in this browser.
- "Forgot password" is not available yet. To change the password, make a new BCrypt hash and update `ADMIN_PASSWORD_HASH`, then restart the backend.
- If your sign-in has expired (after 30 days), the panel takes you to the sign-in page and back to where you were.
- If sign-in says the service is unavailable, the backend is not running or its admin settings are missing.

### Demo data (switched off)

The browser demo database (`frontend/src/lib/mock/admin/`) is not used while demo mode is off
(`frontend/src/lib/api/admin/client.ts`, `useBackend = true`). "Reset demo data" has no effect on the backend.

## 2. Admin pages

| Page | Purpose | Current backend status |
|---|---|---|
| Dashboard | View sales, orders, and sales by metal | Connected |
| Products | List, search, add, edit, archive products; variants (add/remove), photos and videos | Connected |
| Categories | Add, rename, switch off or delete categories (delete only when no product uses it) | Connected (21 Dec 2026) |
| Specifications | See the product form's choices: metals and purities (database), colours and sizes (from products), diamond lists | Read-only; metals from the backend |
| Inventory | Manage stock | Connected (first variant of each product). For the team only: the website doesn't show stock and customers can always order (made to order). |
| Pricing | Exchange rate, central jewellery rates, price calculator, every product price (Calculated / Manual) | Connected to the backend (21 Dec 2026) |
| Orders | View orders, change status, add tracking number and notes (history kept) | Connected (22 Dec 2026) |
| Customers | View customers and their orders, block / unblock, notes | Connected (22 Dec 2026) |
| Payments | View payments and refunds | Not connected yet: no backend |
| Offers / Coupons | Manage discounts and coupon codes | Not connected yet: no backend |
| Pages → Header, Home Page, Footer | Change the website's pictures directly (logos, menu pictures, banner, categories, stories, craft, bead strands) and choose the products of "Pieces We Love" | Connected (23 Dec 2026) |
| Pages → Header → Menus | The top menu and the footer links | Connected (23 Dec 2026) |
| Collections | Groups of products with their own page | Connected (23 Dec 2026) |
| Inbox / Newsletter | Messages, appointment requests and email sign-ups | Connected (23 Dec 2026) |
| Banners | The words, button, layout and photo or video of the home page banner | Connected (21 Dec 2026, Flyway V008) |
| Reviews | Approve or hide reviews | Not connected yet: no backend |
| Reports | View sales reports | Demo data |
| Admin users | Manage staff accounts and roles | Not connected yet: one admin account from environment variables |
| Settings | Shipping charges; store name, contact details and tax | Shipping connected (23 Dec 2026); the rest is not used by the website yet |

The presence of a page in the admin panel does not mean its backend functionality is complete.

## 3. Staff roles

The frontend admin roles are defined in:

`frontend/src/lib/admin/constants.ts`

| Role | Intended permissions |
|---|---|
| Owner | Everything, including Admin users and Settings |
| Manager | Catalogue, orders, customers, payments, marketing, and reports |
| Staff | Catalogue, orders, and customers |

These role rules currently exist in the admin panel. The backend does not yet enforce them.

**Security rule:** Do not expose the admin panel or admin APIs publicly until backend authentication and role-based authorisation are implemented and tested.

See [Security documentation](../05-security/security-documentation.md).

## 4. Product management

### Current status

**Rebuilt 21 Dec 2026 to match the backend exactly.** Products → Add product / open a product shows:

| Section | What you enter |
|---|---|
| Product details | Name, style # (SKU, unique), type, category, badge, short description, description |
| Metals, diamonds and prices | The diamonds once, then one table: 9K, 14K and 18K in Yellow, Rose and White Gold, then Silver 925 (see **Several metals** below) |
| Full form ("Prices per size, two-tone, stock…") | One card per buyable version: metal and purity, colour, size, metal weight, diamond pieces / weight / shape / colour / clarity, **price mode** (Calculated from Admin → Pricing rates, or Manual), compare-at price, stock, low-stock alert. **Add variant** for more |
| Photos and videos | **Add photo** / **Add video**: address of each file, main photo (one), order (arrows), cover picture for videos, description for screen readers. The trash button deletes a saved photo/video when you save |
| SEO | Web address (made from the name), page title, Google description |
| Status, tags | Draft / Active / Archived; tags such as `gifts`, `new-arrivals` |

Edit page buttons: **Archive** (hide, can restore) → then **Restore** or **Delete permanently**.

Things to know:
- **Prices in the form are rupees (₹)**, like the backend. The Products list shows US dollars.
- **Metal and category choices** come from the database (Yellow, Rose and White Gold in 9K, 14K and 18K; Silver 925).
- A metal shows on the **website** only when a product really has a variant in it. That is why Silver 925 is in the product form but not in the shop filter yet.
- **Several metals:** all metals are ticked when you add a product. Untick what you don't make. Type one weight and the others fill in: the same karat gets the same weight, other metals get an estimate. **Shown first in the shop** is the metal, price and name in the lists. On the product page the customer chooses the color, then 9K / 14K / 18K. Silver can be ticked after you set the silver rate and silver making charge in Admin → Pricing.
- **Variants can be removed** when you save, but not the last one.
- **Photos and videos are uploaded** from the computer (see "Uploading photos and videos"). The website names them itself: SKU, color letter and number (`KLJ001-Y-1`). Enter the Style # (SKU) first.
- **Every product needs its own SKU.** The same SKU can't be used twice, also not in small letters or while the other product is archived. After you press Save the page says "This style number is already used". All gold colors and karats of one design share one SKU; another design gets a new SKU.

### Many products at once: Import Excel or CSV (29 Dec 2026)

**Products → Import Excel or CSV.**

1. **Download Excel template (.xlsx)** or the CSV one, write one product in each row and save. An Excel file can be imported as it is. "What to write in each column" on the page explains every column. The rows with a SKU that starts with EXAMPLE are only examples and are never imported. **Photos and videos**: leave it empty (photos are found by the SKU in their name), or write file names, or paste links that start with https:// (29 Dec 2026).
2. **Choose Excel or CSV file**. Then **Choose folder**: the folder that holds the product folders (DDLR-001, DDLR-002 …). Each photo goes to its product by itself. For other photos press **Add photos** next to the product.
3. The page checks every row and shows the prices. Nothing is saved yet. Rows with a mistake say what to fix and are left out.
4. **Add … products.** Keep the page open until it is finished.

Needed for each product: SKU, name, category and at least one metal weight. Everything else is optional. Products are saved as **Draft** unless Status says Active. A SKU that already exists is never changed or added twice.

### Photos for each gold color (24 Dec 2026)

- Name the files **SKU + @ + color letter + - + number**, for example `KLJ001@Y-1.png`, `KLJ001@Y-2.png` (yellow gold), `KLJ001@R-1.png` (rose gold), `KLJ001@W-1.png` (white gold), `KLJ001@S-1.png` (silver). The number is the order. Videos the same way: `KLJ001@Y-3.mp4`. The Add product page shows this too (29 Dec 2026).
- The names of the design studio, for example `DDLR-001-01@R-#viwe3.png`, also work.
- **Add photo by address:** a pasted link with @Y, @R, @W or @S in its name fills in **Shown for** by itself.
- Customers who choose Rose Gold see only the rose photos and video. Photos "Shown for: Every color" are always shown. Silver without photos shows the white gold ones.
- In the product, **Shown for** next to each photo changes its color.
- Pictures without a background (PNG) are placed by the website: the piece in the middle, the same size for every product. Photos with a background stay as they are.
- The main photo of a product folder is the front view (picture 4). Change it with **Main photo**.
- 3D files (`.3dm`, `.stl`), drawings (`@6`) and the design sheet (`@7`) are never uploaded.
- Videos: best under 10 MB. The studio's 80 to 90 MB files must be made smaller first.
- The design sheet has no 9K weight: use its 10K weight.

The following backend operations are available:

| Operation | API endpoint | Behaviour |
|---|---|---|
| List products | `GET /api/admin/products` | Includes active, draft, and archived products |
| View product | `GET /api/admin/products/{id}` | Returns product details, variants, media, SEO, and tags |
| Create product | `POST /api/admin/products` | Creates a product |
| Update product | `PUT /api/admin/products/{id}` | Updates a product |
| Archive product | `DELETE /api/admin/products/{id}` | Changes status to archived |
| Restore product | `PUT /api/admin/products/{id}/restore` | Restores an archived product |
| Permanently delete | `DELETE /api/admin/products/{id}/permanent` | Permanently deletes the product and its dependent records |

The admin Products pages use all of these operations (21 Dec 2026).

### Product information

When adding a product, the intended product information includes:

1. **Basic information:** Product name, SKU, category, product type, badge, and descriptions.
2. **Metal information:** Metal type and purity, such as Yellow Gold, Rose Gold, White Gold, or Silver 925.
3. **Weight information:**
   - `metal_weight`: metal weight in grams.
   - `diamond_weight`: diamond weight in carats.
4. **Pricing:** Selling price and currency.
5. **Variants:** Product-specific options, stock, and pricing information.
6. **Media:** Product images and videos.
7. **Tags:** Collection and merchandising tags.
8. **SEO:** Search-engine title, description, and slug (the product's web address, `keianluxandor.com/product/<slug>`). Leave the slug empty and it is made from the name. Avoid changing it once the product is live: old links stop working.
9. **Status:** Active, Draft, or Archived.

The current intended gold purities include 9K, 14K, and 18K. Silver uses 925. Do not add 22K unless the product specification is changed.

### Product status

| Status | Meaning |
|---|---|
| Active | Eligible to appear in the customer shop |
| Draft | Not published |
| Archived | Removed from the active shop but retained in the database |

Archiving is not permanent deletion.

The backend also supports restoring archived products and a separate permanent-delete operation. Permanent deletion removes the product and its dependent database records. Use it carefully.

### Product management lifecycle

```mermaid
flowchart TD
    A["Create product"] --> B["Draft"]
    B --> C["Active"]
    C --> D["Archived"]
    D --> E["Restore"]
    E --> C
    D --> F["Permanent deletion"]
    F --> G["Product and dependent records removed"]
```

## 5. Product photos and videos

The backend supports image and video metadata through the product media records.

Current media capabilities:

- A product can have multiple media records.
- Images and videos can be stored as separate media types.
- Media records support display order.
- Exactly one image can be marked as the primary image.
- A video cannot be the primary image.
- A video can have a thumbnail URL.
- Media records can be deleted through the backend API.
- **In the admin:** Products → a product → **Photos and videos** (see §4). On the website, videos play in the product gallery (muted, looping, with controls) and their thumbnail shows a play mark.

### Media guidelines

- Prefer `.webp` images for product photography.
- Keep jewellery colours and actual product appearance accurate.
- Do not change the actual colour of the jewellery during image editing; only the background may be adjusted.
- Use clear, consistent product photographs.
- Keep image and video URLs valid.

**Current limitation:** Actual file upload to local or cloud storage has not been implemented. The current backend stores media metadata and URLs. Azure Blob Storage upload integration is planned.

## 6. Bead strand tags

Use the following tags when organising bead strand products.

| Purpose | Tag |
|---|---|
| Required general tag | `bead-strands` |
| Black diamond type | `black-diamond-strands` |
| White diamond type | `white-diamond-strands` |
| Rondelle shape | `bead-strands-rondelle` |
| Round shape | `bead-strands-round` |
| Faceted shape | `bead-strands-faceted` |

Use the appropriate general, diamond-type, and shape tags for each product.

**SEO fills itself (23 Dec 2026):** the web address comes from the name; the page title and Google description come from the name, category, metal and diamonds. Type in a box to write your own, or switch **Write the title and Google description automatically** back on.

**Pick lists (23 Dec 2026):** in the product form, Type, Badge, Metal colour, Size and the diamond details open a list when you click them. Pick a value or type your own. Choose the Category first: the Type and Size lists follow it.

**Tags now drive the website (22–23 Dec 2026):** a menu collection such as Bead Strands or Bestsellers shows the products with that tag. In the product form, **Collections and tags → Choose from website collections** lists every menu page by menu; click a name to add or remove its tag. Shape and style pages (Oval, Halo, Studs, Tennis, Solitaire Pendants, Bead Strands …) say "No pieces here yet." until at least one product has the tag. Pages that are just a category, metal or price (Engagement Rings, Women's Earrings, Under $500) show every matching piece until tagged products exist.

**Main pages: tag every right piece.** As soon as one ring has the Engagement Rings or Wedding Rings tag, that page shows only the rings with the tag.

**Gold color pages need no tag (28 Dec 2026).** Yellow, Rose and White Gold under Engagement and Wedding take the rings tagged Engagement Rings or Wedding Rings and show them in that gold: photo, price and link.

**Where the 5 rings are (28 Dec 2026)**

| Ring | Menu pages |
|---|---|
| DDLR-001 Pear Eternity Band | Wedding Rings, Women's Bands, Diamond, Eternity and Stackable Bands, Stackable Rings, Statement Pieces, Anniversary, Engagement & Wedding Gifts, Birthstone (Diamond) |
| DDLR-002 Oval Half Eternity Band | The same wedding pages, Stackable Rings, Everyday Rings, Everyday Essentials, Anniversary, Birthday, Gifts for Mom, Engagement & Wedding Gifts, Birthstone (Diamond) |
| DDLR-003 Toi et Moi | Engagement Rings, Round, Pear, Halo, Toi et Moi, Statement Pieces, Engagement & Wedding Gifts, Birthstone (Diamond) |
| DDLR-004 Square Cluster | Engagement Rings, Pavé, Everyday Rings, Promise Rings, Everyday Essentials, Birthday, Engagement & Wedding Gifts, Birthstone (Diamond) |
| DDLR-005 Three-Row Band | Engagement Rings, Round, Pavé, Engagement & Wedding Gifts, Birthstone (Diamond) |

**Which pages for the next pieces**

| Piece | Menu page | Also |
|---|---|---|
| Stud earrings | Studs | Everyday Essentials, Birthday |
| Hoops, huggies | Hoops & Huggies | Everyday Essentials, Birthday |
| Drop earrings | Drops | Statement Pieces, Anniversary |
| Chain necklace | Chain Necklaces | Everyday Essentials, Birthday |
| Layering necklace | Layering Necklaces | Everyday Essentials |
| Pendant with one diamond | Solitaire Pendants | Gifts for Mom, Graduation |
| Pendant with small diamonds around the center | Halo Pendants | Anniversary, Gifts for Mom |
| Medallion | Medallion Pendants | Statement Pieces |
| Tennis bracelet | Tennis Bracelets | Women's Tennis Bracelets, Anniversary |
| Bangle | Bangles | Women's Bangles, Gifts for Mom |
| Chain bracelet | Chain Bracelets | Everyday Essentials, Birthday |

Every piece with a diamond can also have Birthstone Jewelry and Diamond Birthstone Jewelry. Use Bestsellers only after real sales.

## 7. Exchange rate (Admin → Pricing)

The backend has an exchange-rate endpoint, but the complete admin workflow still requires verification and backend security.

### Intended behaviour

- Product prices are stored in Indian rupees (INR).
- The intended website display converts INR prices into US dollars (USD).
- The exchange rate represents how many Indian rupees equal one US dollar.
- The intended display rounds converted prices to whole dollars.

### Intended update procedure

1. Open **Pricing**.
2. Find the **Exchange rate** section.
3. Review the current rate and its last-updated information.
4. Enter the new rate, for example `95.40`.
5. Review the displayed price example.
6. Click **Save exchange rate**.
7. Confirm the change if the application asks for confirmation.
8. Verify the updated rate and customer-facing prices.

The example above describes the intended workflow. Confirm the actual result after the frontend and backend connection has been fully tested.

### Important security warning

The exchange-rate endpoint now needs an admin sign-in. Any signed-in admin can change it (no roles yet).

### Jewellery pricing (Admin → Pricing)

**Central jewellery rates (INR):** 24K gold per gram, 925 silver per gram, diamond per carat, and gold / silver making
charge per gram. Type the new rates and press **Save rates**. 18K, 14K and 9K are worked out from the 24K rate.
A change of more than 10% asks you to confirm.

**Live price calculation switches** (under the rates): one switch each for **9K, 14K, 18K gold and 925 silver**,
showing the live price per gram (metal + making charge) as you type the rates.

- **On:** every product in that purity is priced from the rates now, and is updated automatically every time you
  press **Save rates**.
- **Off:** those prices stay fixed at what they are now (Manual).
- "Partly live" means only some products of that purity follow the rates; switch it on to make them all live.

With a switch off, **saving rates does not change those prices.** You can still update them one by one in the
**Product prices** table:

| Price mode | Meaning | Buttons |
|---|---|---|
| Calculated | Metal + diamonds + making charge, from the central rates | **Update** (when today's rates give a different price), **Set manual price** |
| Manual | A price you typed; never changes with the rates | **Use calculated**, **Edit price** |

- The column "With today's rates" shows the price the rates would give now and the difference (▲ / ▼ %).
- **Update N calculated prices to today's rates** updates every calculated price shown (use the filters first if you
  only want some). Manual prices are never touched.
- All variants from before 16 Dec 2026 are Manual.
- **Price calculator:** try a metal, metal weight and diamond weight to see the price before saving anything.
- Formula: gold = 24K rate × karat ÷ 24 × metal weight; silver = 925 rate × metal weight; + diamond rate × carats
  + making charge per gram × metal weight.

Store settings were introduced in Flyway migration V002. Do not manually apply an obsolete standalone store-settings SQL update.

## 7b. Home page banner (Admin → Banners)

Change the big photo and text at the top of the home page without code:

1. Open **Banners** → **Add banner** (or edit the existing one).
2. Fill in **Heading** (e.g. "Diamonds for Every Day"), the small text
   above it, the line under it, the **button text and link**.
3. **Photo or video:** upload a wide photo (about 2200 × 1100) or a video. **Phone photo or video:** optional; empty = automatic, the one above is used.
4. **Layout:** "Photo fills the banner, text centred at the bottom" (standard) or "Text on the left" (dark fade, photo on the right).
5. Check the **preview**, then **Save banner**. The first active banner shows on the website; use the switch to
   hide one, and the arrows to change the order.

To change **only the photo or video**, use Admin → Pages → Home Page: it is quicker.

## 7c. Website pictures and home page products (Admin → Pages, 23 Dec 2026)

| Screen | What you change there |
|---|---|
| **Header** | The logo and the picture in each menu. Its submenu **Menus** has the menu names and links |
| **Home Page** | Banner (computer and phone), the 5 category photos, the 2 "Where to Start" photos, the products of "Pieces We Love", Our Craft, Bead Strands |
| **Footer** | The logo at the bottom. The links are in Header → Menus → Footer |

1. Click **Change picture** under the picture and choose a file. The best size is written there.
2. Click **Save** at the top. The website shows it within a minute.
3. **Use original** puts the website's own picture back (then Save).

- **Banner video:** MP4, 10 to 20 seconds, best under 10 MB (limit 100 MB), jewelry in the middle. It plays without sound, on repeat, with a pause button.
- **Banner on phones:** **Automatic** uses the computer banner (only its middle shows). **Choose manually** = another photo or video for phones.
- **Our Craft:** a new picture replaces the ring video.
- **Logo:** a dark logo as a see-through PNG; it turns white by itself over the home banner.
- **Pieces We Love:** tick products, order them with the arrows, save. At most 24; 5 or 8 look best (3 in a row, and a "Talk to Us" box fills the last place). Never chosen: the website shows up to 8 by itself. All removed: this part is hidden.

## 7d. Metals: 9K, 14K, 18K (23 Dec 2026)

Each ring has a 9K, a 14K and an 18K version in yellow, rose and white gold. The weights come from the design sheets (for 9K the sheet's 10K weight); the workshop must confirm them before selling. Their prices are **Manual**, so changing only a weight does not change the price.

To add another metal to a saved product: open it, tick the metal in the table, check the weight and price, save. A new color copies the weight and price of the same karat. (The separate "Add 9K" button was removed on 24 Dec 2026.)

## 8. Important development limitations

The following features are not yet ready for production:

- Roles and permissions (Owner / Manager / Staff) on the backend.
- Real staff account management (today: one admin account).
- Payment provider (orders wait as "Pending" / Awaiting Payment until then).
- Offers, Coupons, Payments, Reviews and Admin Users.
- Cloud storage for uploaded photos and videos (now kept by the backend).
- Complete verification of the exchange-rate workflow.
- Payments, emails and reports.

Do not treat demo data as real customer, order, payment, or inventory information.

## 9. What comes next

See "Next steps" in the [project overview](../01-project-overview/project-overview.md).

## Shipping charges (23 Dec 2026)

**Admin → Settings → Shipping:** the order amount from which shipping is free, the charge for the United States and the charge for other countries, in US dollars. Under the boxes you see the sentence customers will read. After **Save shipping**, the bag, checkout and all shipping texts follow within a minute. 0 in "Free shipping from" makes every order free. Orders already placed keep their charge.

## Inbox and newsletter (23 Dec 2026)

**Admin → Inbox** holds everything sent with Contact Us and Book an Appointment. The number in the menu is how many are still **New**. There are no email alerts yet, so check it every day.
1. Click a message and click **Write email reply**. Type your answer; below it you see the finished email with the logo. **Copy and open Gmail** copies it and opens a new Gmail message with the address and subject. Click the empty text area, press **Ctrl + V**, check it and press Send. **Copy and open mail app** does the same for Outlook or another program. Then go **Back** and **Save** to keep the status Replied. With a phone number you can also **Call** or, when it has a country code, use **WhatsApp**. For appointments you see the wished day and time and the customer's time zone.
2. Set the status to **Replied** or **Closed**, add a note for your team if you like, and save.

**Admin → Newsletter** lists sign-ups from the website footer. **Download for Excel** saves the list. When someone asks to unsubscribe, remove them with the bin.

## Automatic product descriptions (23 Dec 2026)

In the product form, **Write the descriptions automatically** is on for new products: choose the category and metal, enter the metal weight, diamond pieces and diamond weight, and the sentence writes and updates itself. Type in either box to use your own words (the switch goes off); switch it on again to go back to the automatic sentence.

## Uploading photos and videos (23 Dec 2026)

**Products:** in the product form, drop photos and videos on **Photos and videos**, or **Choose from computer** (several at once). Order them with ↑ ↓, choose the **main photo**, then save.
**Banners, collections, menu picture card, video covers:** **Upload from computer** next to the picture.

- Photos: JPG, PNG or WebP. Large photos are made smaller automatically (2400 px is enough for the zoom). iPhone HEIC photos: export as JPG first.
- Videos: MP4 or WebM, up to 100 MB. iPhone .mov videos: convert to MP4 first. A cover picture is made from the start of the video; you can replace it.
- Photos of about 1200 × 1500 with the jewelry in the middle and empty space around it look best: the shop shows them tall (4 : 5), the product page square.
- **Background:** a see-through PNG or a pure white background becomes the website's light grey by itself. A photo with a model or its own scene stays exactly as it is.

## Collections and menus (23 Dec 2026)

**Admin → Collections** — a collection is a group of products with its own page (`/collections/<web address>`).
1. **Add collection**: name (the web address is made from it), description (shown on the page), optional picture address, order, "Shown on the website", optional Google title and description.
2. Tick the products under **Products in this collection** (search by name, SKU, type or metal; "Add all shown"; "Only chosen" to review). **Save**.
   Or from the product: in **Add product** or **Edit product**, click **Choose from website collections** under **Collections and tags**, click the collection's name, then save the product.
3. The open-in-new-tab icon in the list shows the page. Changing the web address later also updates menu links to it. Deleting a collection takes its products out of it (the products stay).

**Admin → Pages → Header → Menus** — the website's top menu (also used on phones) and footer. The first time, it shows today's menu.
- **Main menu**: click a menu to open it. Change its name and where it opens, its columns (heading + links) and, under "More", the intro text, the "Explore all" link and the picture card. ↑ ↓ reorder, the bin removes. **Add top menu / Add column / Add link**.
- Each link's **Opens** list has your collections first, then category and metal pages, other collection pages and website pages; choose **Other address…** to type one (`/about#craft` or `https://…`).
- **Footer**: columns of links; a link can open a page, a phone/email/web address, live chat or "Book an appointment".
- **Save main menu / Save footer** publishes it (the website updates within a minute). **Use built-in menu** removes the saved one.

To put a collection in a menu: create it in Collections → open Menus → add a link (or a top menu) → choose the collection under **Opens** → Save.

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version. |
| 10 Dec 2026 | Added product media rules and backend status. |
| 11 Dec 2026 | Corrected roles and page backend status. |
| 14 Dec 2026 | Added exchange-rate section. |
| 15 Dec 2026 | Updated product weight fields, archive/restore/permanent-delete behaviour, media API status, Flyway store-settings reference, and current integration/security limitations. |
| 17 Dec 2026 | Real admin sign-in (backend JWT) replaces the demo password; jewellery pricing rates explained; admin colours changed to navy to match the website. |
| 21 Dec 2026 | Pricing screen now manages central jewellery rates, the price calculator and each variant's price mode. |
| 21 Dec 2026 | Home page banner managed in Admin → Banners (needs backend endpoints); Pricing screen connected. |
| 21 Dec 2026 | Product form rebuilt on the backend format: variants with price mode, photos and videos, SEO, archive/restore/delete. |
| 21 Dec 2026 | Categories, banners and variant delete connected to new backend endpoints; Specifications read-only from the database; screens without a backend say "Not connected yet". |
| 22 Dec 2026 | Orders and Customers connected. New orders show as Pending until payment is connected. |
| 28 Dec 2026 | Admin colors follow the website: dark sage sidebar, deep sage buttons. |
| 23 Dec 2026 | Product boxes on the website: see "What the product boxes do" below. |
| 28 Dec 2026 | Tags: which page each ring is on, which pages for the next pieces, gold color pages, second photo in lists; product numbers corrected. |
| 29 Dec 2026 | Photo names by gold color, SKU rules, Excel template and Excel import. |

## What the product boxes do (23 Dec 2026)

- **Type**: small gold words above the name. **Badge**: label on the picture. **Compare-at price**: crossed-out price; use only a price you really asked before.
- **Size**: leave it empty when one price fits every size. For a price per size, add one variant for each size; customers can then choose only those sizes.
- **Diamond shape, color, clarity**: in Product Details on the product page.
- "Lab-Grown" is added in front of "Diamond" on the website by itself (US rule).
- The newest products come first in every list.
- **Second photo of a color:** lists show it while the mouse is on the piece (28 Dec 2026). Upload at least 2 photos for each gold color.
- **A new collection is not in the menu by itself:** make it in Collections, then add a link once in Menus. After that, products follow the tag.
- Company address, hours, making and delivery days are in `frontend/src/config/company.ts`.
| 23 Dec 2026 | Admin → Pages (Header, Home Page, Footer), banner video, phone banner automatic / manual, Menus moved under Header, Add 9K, photo background rules; outdated notes about uploads, metals and variants corrected. |
