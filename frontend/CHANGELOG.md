# Change log

## 2026-12-29 — Excel template and Excel import

- Import products: **Download Excel template (.xlsx)** with choice lists, colors for what is needed and a "How to fill" sheet (`public/templates/product-import-template.xlsx`). The CSV template stays.
- The import reads .xlsx files directly, without an extra package (`lib/admin/utils/readXlsx.ts`).

## 2026-12-29 — New CSV template

- Import products: the first column is now **SKU** (files with the old "Style number" still work), and there are three example rows, which are never imported.
- "Photos and videos" takes file names (`KLJ001@Y-1.png`) or links (`https://…/KLJ001@Y-1.png`); a link gets its gold color from the name (`linkedMedia` in `lib/admin/products/importProducts.ts`).

## 2026-12-29 — Photo names in the admin

- Add and edit product: a box above the upload shows how to name photos and videos, for example `KLJ001@Y-1.png` (Y yellow, R rose, W white, S silver) (`admin/products/PhotoNameGuide.tsx`).
- A pasted photo or video link with the color letter in its name fills in "Shown for" by itself (`colorInAddress` in `lib/admin/products/mediaFiles.ts`).

## 2026-12-29 — Bigger guide for developers

- `WHERE-TO-CHANGE.md`: how to start the project, how photos, prices, products and orders work from start to end, error numbers and start-up errors, admin screens, backend, database, how to add something new, checks before going live, and what is not built yet. A test checks that every file it names exists, also the Java files.

## 2026-12-29 — Numbers band removed

- Product page: the band with carat, diamonds, karat and days is gone (`ProductNumbers.tsx`). The same facts are in the text under the name, in Product Details and in Shipping & Returns.

## 2026-12-29 — Product Details in a side panel

- Product page, "Made for you": Product Details, Shipping & Returns and Warranty & Care are three lines; a click opens each in a panel from the right, from below on phones (`product/DetailsPanel.tsx`). It replaces the parts that opened on the page.

## 2026-12-28 — Gold color pages

- Yellow, Rose and White Gold pages (Jewelry, Engagement, Wedding, Women's) show each piece in that gold: photo, price and link (`lib/catalog/productQuery.ts`).
- The gold pages of Engagement and Wedding follow the pieces on Engagement Rings and Wedding Rings, so they need no tags of their own.

## 2026-12-28 — Sage footer

- Footer in the sage of the buttons (`--brand-sage-light`) with dark text on every page. Sign Up is deep sage with white words, so it stands out (`layout/Footer.css`).

## 2026-12-28 — Second photo, 3 steps, category arrows

- Lists of pieces (home, shop, collections, search, wishlist, You May Also Like): the mouse on a photo shows another side of the piece (`product/HoverPhoto.tsx`, `otherPhoto` in `lib/catalog/product.ts`). Phones never load it.
- Home "Made to Order": three steps instead of a paragraph (`CRAFT.steps` in `config/home.ts`), in all languages.
- Home "Shop by Category": a small arrow after each name; the photo comes a little closer under the mouse.

## 2026-12-28 — Why Keian

- New home section before "Questions? Talk to Us": six short questions and answers (`home/WhyKeian.tsx`, texts in `config/home.ts` → `WHY`), in all languages.

## 2026-12-28 — Bigger rings on home and shop

- Home "Pieces We Love": 3 pieces in a row (2 on phones), all fully visible, instead of the sideways row (`home/LovedPieces.tsx`; `ProductRow` removed). A "Something else in mind?" box fills the last place.
- Smaller jewelry in the same boxes in every product list: home, shop, collections, search, wishlist and You May Also Like (`--photo-zoom` in `globals.css`).
- Home: less empty space around "Made to Order"; the bead strands photo is closer on the beads.
- Menus: the columns share the whole width evenly; the picture box stays (`MegaMenu.css`).
- Shop, collection and search pages: small white title (`PageHero small`).

## 2026-12-28 — One button style

- Every solid button is sage with dark text, also Add to Bag, Checkout and Place Order (`.btn--main` removed).
- The home banner button, arrow links and underlined links use the same letter size, spacing and line color as the other buttons (`globals.css`).
- The round "N" of Next.js at the bottom left is off while developing (`devIndicators` in `next.config.ts`). Customers never saw it.

## 2026-12-28 — Footer stands apart on every page

- Bag, checkout, order confirmation, sign in, account: soft sage page top, white page, soft sage footer (`.k-premium`, `.k-page-head` in `ui/shared.css`). "Need Help?" on policy pages is white with a thin line.
- Policy and FAQ pages: space between the page top and the text. Account: "Latest order" is a white box like the others.
- Admin: table headers and page background follow the sage colors (`--admin-sand`, `--admin-bg`).
- Product page: smaller metal photos (`.pdp__colors--photos` in `ProductDetails.css`: height 50px, width 116px).
- Footer: Sign Up is light sage like the other normal buttons (was deep sage).
- Footer: the email address fits in its column. Page not found: own title, footer at the bottom of the screen.

## 2026-12-28 — Sage and soft sage white

- Colors in `app/tokens.css`: `--brand-sage` `#25604a` → `#56634b`, `--brand-sage-dark` `#194838` → `#3f4a37`, `--brand-sand` `#eef6f1` → `#eff0e9`, `--brand-line` `#d6e5dc` → `#dcded3`; new `--brand-sage-light` `#8f9e82`. The admin panel follows.
- Normal buttons and the bar above the header are sage with dark text. New `.btn--main` (deep sage, white text): Add to Bag, Checkout, Place Order, Sign Up.
- "Where to Start", "Talk to Us", page tops, sign in, bag, checkout and account pages are on the soft sage white; products stay on white.

## 2026-12-28 — Emerald sage

- Colors: emerald sage `#25604a` (buttons, lines) with linen `#eef6f1`, darker small text and a brighter gold; also in the admin panel (`app/tokens.css`).
- Clearer text: larger letters on every button, slightly larger text in Our Promise and the numbers band.

## 2026-12-28 — Easy to find, easy to fix

- New guide `WHERE-TO-CHANGE.md`: every part of the website → the file to open (style, text, bugs, backend). A test checks that all named files exist.
- Every style is in one place only: `premium-site.css` is gone, its rules are in the file of their part; styles written twice in one file are merged; `ui/premium.css` is now `ui/shared.css`. The first line of every style file says what it is for. The look did not change (55,439 elements compared before and after).
- README and STRUCTURE corrected; `src/README.md` is replaced by the guide.

## 2026-12-28 — Shorter main menu

- The main menu takes about 65% of the screen (before 71%; the number `--menu-width` in `components/layout/Header.css`): smaller capitals, less letter spacing, a space between the names that follows the screen width.

## 2026-12-28 — Links inside the menu in Jost

- The menu panel and the phone menu: the links are in Jost; the main menu and the group titles stay in Ibarra Real Nova.

## 2026-12-28 — New product page: photos, numbers and a story

- Smaller name and photos, so Add to Bag is on the screen without scrolling on most laptops. Under the name: the description. Two rows of two photos (the video is one of them, on the same grey).
- A band in the footer color with carats, diamonds, metal and making days (`ProductNumbers.tsx`; changes with the chosen metal). Then "Made for you" with a photo (`storyPhoto` in `lib/catalog/product.ts`), details, shipping and warranty.
- No quantity box here any more: the bag has one. "You May Also Like" shows four pieces.

## 2026-12-28 — New colors: sage + linen

- The navy blue is replaced by sage green `#4c5a4c` (buttons, line under chosen things, badges, admin sidebar), sand by linen `#eff0e9`, the text is a dark green-grey `#33372f`, gold a little softer. All in `app/tokens.css`; `--brand-navy` is now `--brand-sage` and `--brand-espresso` is `--brand-text`.

## 2026-12-28 — Our Promise box

- Product page: shipping, returns, warranty and secure checkout are in a soft box in the footer color, with small gold icons and a link to Our Promise. (`ProductDetails.tsx`, `ProductDetails.css`)

## 2026-12-28 — Two photos per row from the top

- Product page on a computer: the first row also shows two photos next to each other, no longer one big photo. One left over at the end (the video) fills the row; with one photo only, it is large. Phones swipe as before. (`ImageGallery.tsx`, `ImageGallery.css`)

## 2026-12-28 — Jost everywhere, Ibarra Real Nova in the menu

- Shop: titles, product names, prices, ring sizes and the footer are in Jost. Ibarra Real Nova is only in the menu (top menu, its panels, the phone menu). The class `serif` is now `title-text`. The admin panel is not changed.

## 2026-12-28 — The line of our logo

- One sign for "chosen" on the whole website: a thin navy line under the word, no box and no fill. Metal colors, gold purity, sizes, ring size panel and chart, photo thumbnails and the photo position on phones, metal pages, account menu.
- Second buttons (`.btn--outline`: Load More, Send Us a Message, Contact Us…) are words on a thin line. The main action (Add to Bag, Checkout, Book an Appointment) stays a solid navy button; fields to fill in stay boxes.
- Filters, Sort, language/region, popular searches and "View all" photos lost their boxes too.

## 2026-12-28 — Tidy buying section

- Product page, right column: the heart is next to the name; the photos of the piece in every color use the full width; the gold purity (9K 14K 18K, text with a thin line) and the ring size are side by side (under each other when there is no room); one label style and one link style; "Ships by" without icons. (`ProductDetails.tsx`, `ProductDetails.css`)

## 2026-12-28 — Ring size panel

- Product page: the ring size opens in a panel from the right (from below on phones) with every US size and its inside width in mm, and the shipping date; a second tab, Size Guide, explains how to measure, with the chart and tips (`config/ringGuide.ts`, in all 9 languages, also used by the guide page). One click chooses the size and closes the panel. "Add to Bag" without a size opens it too. (`RingSizePanel.tsx`, `lib/catalog/ringSize.ts`)

## 2026-12-28 — Metal photos on white

- Product page: the small photos of the piece in every color have a white background (`ProductDetails.css`).

## 2026-12-24 — Shorter metal selection

- Small photos of the piece in every color with a thin navy frame around the chosen one, and 9K | 14K | 18K next to them in the same row (below them on phones). About 125 px high on a computer. (`ProductDetails.tsx`, `ProductDetails.css`)

## 2026-12-24 — Every piece in the same place in its picture

- Uploading a product picture without a background (PNG / WebP): the piece is put in the middle of the square, at most 70% wide and 64% high, and a cut-off shadow fades out (`lib/admin/products/centerPiece.ts`). Photos with a background are not changed.
- The main photo of a studio folder is the front view (the last picture of the first color), so lists show the diamonds from the front. The bag shows the same view in the chosen color.

## 2026-12-24 — Product lists fit on the screen

- Product photos in lists (shop, collections, wishlist, "You May Also Like") are square like the photos themselves, no longer 4 : 5. "You May Also Like" is as wide as the screen height allows, so title, photos, names and prices are visible together. (`ProductTile.tsx`, `ProductDetails.css`)

## 2026-12-24 — Metal selection with ring photos

- Product page: the customer sees the piece itself in Yellow, Rose and White Gold (a navy line under the chosen one), then one joined bar 9K | 14K | 18K. The photo is the last one of each color, the studio's front view (`colorPhotos` in `lib/catalog/product.ts`). Silver uses the white gold photo. Products without a photo for every color show gold circles.

## 2026-12-24 — Photos of the chosen color, whole product folders

- Product page: choosing Yellow, Rose or White Gold shows only the photos and video of that color, then those for every color (`mediaFor` in `lib/catalog/product.ts`). Silver without own photos shows the white gold ones. The bag and the order keep the picture of the chosen color.
- Admin: choose or drop a whole product folder. Color and order come from the studio's file names (`DDLR-001-01@R-#viwe3.png` = rose gold, picture 3); 3D files, drawings and the design sheet are left out (`lib/admin/products/mediaFiles.ts`). Stored as `DDLR-001-R-3.webp`. "Shown for" next to each photo changes its color. A note warns about videos above 15 MB.
- Import CSV: "Choose folder" for many product folders at once. A column "10K weight" is read as the 9K weight.
- Backend: a photo is linked to a version of its color (`metalTypeId` in the product request → the existing `product_images.variant_id`). No table change. Needs a backend restart.

## 2026-12-24 — Product photos and videos name themselves

- Files uploaded for a product are stored as style number + number: `KL-RNG-101-1.webp`, `KL-RNG-101-2.webp`, `KL-RNG-101-3.mp4` (backend `MediaService`, optional field `name` of POST /api/admin/media). A number is never used twice. Files chosen together are sorted by their name. Older files keep their names. Needs a backend restart.
- Import CSV: "Add photos" next to each product, so photos don't have to be renamed first.

## 2026-12-24 — Import products from a CSV file

- Admin → Products → **Import CSV** (`/admin/products/import`): template to download, a guide for every column, a check of every row before anything is saved, then all good rows are added one by one with their photos. Same rules as Add product: empty weights are estimated, prices come from the rates, texts and web address are written by themselves. New products are drafts unless the Status column says Active.
- Files: `components/admin/ImportProductsPage.tsx`, `lib/admin/products/importProducts.ts` (columns and rules), `lib/admin/utils/readCsv.ts`. No backend or database change.

## 2026-12-24 — All metals in one table when adding a product

- Admin → Add Product: diamonds once, then a table with 9K / 14K / 18K in Yellow, Rose and White Gold, and Silver 925. All are ticked at the start (silver only when its rate and making charge are set in Pricing). One typed weight fills the others: the same karat gets the same weight, other metals an estimate (`components/admin/products/MetalTable.tsx`, `lib/admin/products/metalChoice.ts`).
- Edit Product uses the same table. Products with prices per size or two-tone gold open in the full form.
- The separate "Add 9K" button and its files are removed.
- Product page: the customer chooses the color, then 9K / 14K / 18K. Name of the metal, weight, text and price follow. No database change.

## 2026-12-24 — Changes in the admin show on the website at once

- The page of an archived or deleted product stayed open at its own address. Fixed: a product page always asks the backend (`lib/server/catalog.ts`).
- Every change saved in the admin clears what the website keeps for 60 seconds (`lib/server/cacheTag.ts`, `app/api/admin/[...path]/route.ts`), so prices, products, pictures, menus and banners show immediately.

## 2026-12-24 — Add to Bag on one line, menu readable on every banner

- The Add to Bag button never breaks into two lines. The white menu over the banner has a soft shadow behind the letters, so it can be read on bright parts of a photo without darkening the photo.

## 2026-12-24 — Plain words, calmer pages

- **Words:** short, factual texts instead of slogans on the home page, Our Story, Our Promise, sign-in, bag, account, empty pages and in Google descriptions, in all 9 languages (`src/config/i18n`). Banner title: "Diamonds for Every Day". "Made for Her Story" is now "Where to Start".
- **Our Story:** the studio in Surat, lab-grown diamonds, how an order is made. "Finished by hand" was removed because it is not confirmed.
- **Product texts:** "Ring in 14K white gold, 6.19 g, with 105 lab-grown diamonds, 2.99 ct in total." The first 53 products keep their old sentence in the database; the website rewrites it when it shows it (`lib/catalog/plainDescription.ts`). The admin form writes the new style.
- **Design:** no small gold labels above titles, no diamond divider, no dot labels, no icon circles, no shadows around boxes. The product page has no boxes. Our Promise is a simple list. Shadows only on things that open over the page.
- Removed `KDivider` and `BenefitsBand`. `CLAUDE.md` is now `STRUCTURE.md`.

## 2026-12-24 — The same space between photos on every page

- 6 px between photos next to each other (`--photo-gap` in `globals.css`), as in Shop by Category: Pieces We Love, shop and collection pages, wishlist, search, You May Also Like, Made for Her Story, the categories page, product photos and the menu pictures. Product photos in lists have no shadow any more, like the category photos.

## 2026-12-24 — Names in Ibarra Real Nova

- Rule: names and titles in Ibarra Real Nova, all small text in Jost. Changed to it: category names and promises on the home page, product names in the order summary and in quick search.

## 2026-12-24 — One set of text sizes for the whole shop

- 9 text sizes instead of 45 on a computer (`--fs-hero`, `--fs-h1` … `--fs-2xs` in `globals.css`). Every page title and home section title has the same size; the same for box titles, product names, text, small text and capital labels.
- Capital labels, menu and buttons have one letter spacing (`--tracking`) and one weight. Form labels look the same on every form. Paragraphs have one line height.
- Rule for new work: use only these sizes, never write another size in a CSS file. The admin panel is unchanged.

## 2026-12-24 — No slanted (italic) letters

- "Redefined", "Her Story", "Love", "Bead Strands", the craft title and the customer name in the account are now in normal Ibarra Real Nova. The italic font is removed. Headings: Ibarra Real Nova; all other text: Jost.

## 2026-12-24 — Lighter home banner

- No dark blue over the sides and bottom of the banner photo or video. Only a soft shade stays behind the menu and the words, so the white text can be read (`home.css`). The layout "Text on the left" is unchanged.

## 2026-12-24 — Smaller metal line in "Pieces We Love"

- The line "14K White Gold  2.99 ct. tw." under the name is a little smaller (14 px, was 16 px; phones 13.6 px).

## 2026-12-23 — "Made for Her Story" photos 3 : 2

- The two photos have the usual camera shape 3 : 2 (was 6 : 5), so a photo of the open box is no longer cut at the sides.

## 2026-12-23 — Video in the home banner

- The banner can be a photo or a video (MP4 / WebM), in Admin → Pages → Home Page and in Banners. The video plays without sound, on repeat, only on screen, with a pause button; until then, and for visitors who want less movement, its first picture shows (`components/home/HeroVideo.tsx`). One address holds both (`lib/shop/bannerMedia.ts`), so no backend change.
- Phones: "Automatic" uses the computer banner, "Choose manually" its own photo or video (`components/admin/pages/PhoneBanner.tsx`).

## 2026-12-23 — Admin: Menus under Header

- The sidebar can have submenus (`children` in `lib/admin/sidebar/navItems.ts`). Menus moved from Marketing to Pages → Header → Menus; its address `/admin/menus` stays.

## 2026-12-23 — Filters open like the Sort box

- On shop pages "Filters" is a box with an arrow; the choices open underneath, over the products, and close with a click outside or Escape. Products always use the full width. Phones: full screen as before.

## 2026-12-23 — Admin → Pages: Header, Home Page, Footer

- Change the website's pictures directly: logo and menu pictures (Header); banner, categories, Her Story, Our Craft and Bead Strands plus the products of "Pieces We Love" (Home Page, was `/admin/home-page`); logo (Footer). Screens: `components/admin/pages/`. "Use original" puts the built-in picture back.
- The places are listed in `lib/shop/siteImages.ts` and in the backend's `SiteImagesService`. `GET /api/settings/site-images` (public), `GET` / `PUT /api/admin/settings/site-images`. Saved in `store_settings` (`image_…`); no table change.
- A banner from Admin → Banners or a menu saved in Admin → Menus keeps its own pictures; these screens then change those.
- Uploaded pictures no longer ask for a small copy that does not exist (`Media.tsx`).

## 2026-12-23 — No metal tabs in "Pieces We Love"

- The home page row shows only the products; customers choose a metal on the shop pages.

## 2026-12-23 — Taller photos in "Pieces We Love"

- Photos are 4 : 5 like in the shop (were square), and the titles stay on one line.

## 2026-12-23 — Admin → Home Page

- New admin screen (`components/admin/HomePageSettingsPage.tsx`): choose the products of "Pieces We Love" and their order, at most 24. Only these show on the home page. Nothing ever chosen: the website picks 10. All removed and saved: the row is hidden.
- Backend: `GET /api/settings/home-page` (public), `GET` / `PUT /api/admin/settings/home-page` `{ productIds }`. Saved in `store_settings` (`home_product_ids`); no table change.

## 2026-12-23 — Promises at the end of the home page

- Free US Shipping, 15-Day Returns, Lifetime Warranty and Lab-Grown Diamonds now stand directly above the footer.

## 2026-12-23 — Shorter home banner

- Text at the center bottom of the photo, button "Shop All Jewelry" (layout `full`; `wide` with the text on the left can still be chosen in Admin → Banners).
- Small line, title and one button. The sentence and the "Book an Appointment" link are gone from the banner (`config/home.ts` → HERO). A banner from Admin → Banners can still have a text.

## 2026-12-23 — No line under the main menu

- The thin line below the menu bar is gone on every page (`components/layout/Header.css`).

## 2026-12-23 — Necklaces and Pendants apart in the Jewelry menu

- Own column for each. New pendant pages: `pendants-solitaire`, `pendants-halo`, `pendants-medallion` (tag products with these in the product form).

## 2026-12-23 — Signature menu removed

- The main menu no longer has "Signature" (`config/navigation.ts`), and the product form no longer offers its tags. No product used them.

## 2026-12-23 — Every product in 9K, 14K and 18K

- Backend: Flyway V019 adds the missing 14K or 18K version to every gold product: estimated weight, price by the rates of the product catalogue. The page still opens in the original metal.

## 2026-12-23 — Three products in a row

- Shop, category pages, search, wishlist and "You May Also Like" show 3 larger products in a row (phones 2).

## 2026-12-23 — Home: "Pieces We Love" as one wide row

- Large pieces past both edges of the screen (`components/product/ProductRow.tsx`): title, metal and carats, price. Swipe or thin arrows; it never moves by itself. Ten pieces, metal tabs as before. 
- Background behind every product photo: `--brand-photo` #f2f2f2 (`app/tokens.css`). See-through PNGs sit on it, and a white photo background blends into it (`Media.css`); a model photo, or any photo with its own scene, is shown exactly as it is. The website sees the difference at the edge of the photo (`lib/photo/isOnWhite.ts`).

## 2026-12-23 — 9K gold on the website

- 9K pieces show on the Yellow, Rose and White Gold pages (`config/categories.ts` listed only 14K and 18K) and first in the metal filter. Texts and all languages say 9K, 14K and 18K.
- A piece made in several karats shows them as named buttons (the color dots would look the same), in the order 9K, 14K, 18K, and its name follows the chosen metal, also in the bag and the order.
- Admin → Products → **Add 9K**: adds a 9K version next to every 14K / 18K one, after you check the list. Weights are estimates (`lib/admin/products/addNineKarat.ts`); the price comes from the Pricing rates. No table change: 9K is in `purities` since V004.
- Backend: Flyway V018 adds a 9K version to every existing 14K / 18K product: estimated weight, price by the rates of the product catalogue (9K gold + making ₹7,022 per gram of gold).
- The product description and its gold weight follow the chosen metal; a list filtered by 9K shows the 9K name and price and opens the piece in 9K.

## 2026-12-23 — Language and shopping region in the header

- Button "EN · USD" (`components/layout/RegionPicker.tsx`), like keianluxandor.in: 9 languages, 39 countries, prices always in USD. On phones it is in the menu. Lists: `lib/i18n/languages.ts`.
- Texts: `config/i18n/<code>.json`, English text → translation; `{0}` stands for a word that changes. A text that is missing there stays English, so **add new shop texts to all 8 files**. `lib/i18n/translatePage.ts` puts them on the page.
- Policies, FAQ and guides are in English only and say so. Names and texts typed in the admin stay as typed, unless they are in the files.
- The region sets the shipping charge in the bag and on product pages, and the first country at checkout. Both choices are remembered in the browser (`kl.language`, `kl.region`).
- Arabic is shown right to left.

## 2026-12-23 — Made for US customers

- Ring sizes 3 to 13 in half sizes (US standard), quarter sizes on request; size guide in inches and millimeters with the common US sizes.
- Like US jewelers: ring size dropdown, "Order now, ships by …" (`lib/shop/shipDate.ts`), "Your order includes", "ct. tw.", "Free shipping". Home starts with engagement rings; bead strands moved down.
- The +91 phone is no longer shown; fill in a US number in `config/site.ts` (`phone`) and it appears everywhere. Full company name and address: Terms, Privacy, Warranty.
- Policies, FAQ, contact and About read for US customers: US import duty explained, calls in the customer's US time zone, US words. The website still says openly that pieces are made in and ship from India.

## 2026-12-23 — 29 fixes from the full website check

**Prices and orders**
- A price per size: the product page, bag, Google data and the order use the same rule (`optionFor` / `priceFor` in `lib/catalog/product.ts` = `OrderService.chooseVariant`). Only entered sizes are offered; one variant without a size offers every ring size, now 4 to 13.
- Type, Badge, Compare-at price, Size, diamond shape, color and clarity from the product form reach the website (backend `ProductResponse`).
- Bag and checkout mark a piece that has left the website; checkout jumps to the first mistake, messages stand next to the button, red errors go away when corrected.
- Order page: "Order Received", no promise of an email; a separate "Order Not Found".
- The home banner is loaded on the server (`getHeroBanner` in `lib/server/siteContent.ts`), so another photo never shows first.
- Search never shows demo products; `lib/mock/catalog.ts` and `lib/api/banners.ts` are gone.

**Texts**
- `config/company.ts`: legal name, address, hours, making and delivery days. `config/infoPages.ts`: every policy, FAQ and guide, new layout in `components/common/InfoContent.tsx`. New pages `/shipping-policy` and `/warranty`. Facts come from the old keianluxandor.com pages.
- US rule: "Lab-Grown" stands in front of "Diamond" in names and Google texts. The backend adds it (`common/LabGrown.java`); saved names don't change.
- "Made by Hand" → "Made for You". Real social links; LinkedIn is hidden until it has an address.

**Shop**
- Newest pieces first. Filters, sorting and loaded rows are in the address, so Back keeps them.
- Search (`lib/catalog/search.ts`): whole words, other words (wedding band), typing mistakes, photos, all results; popular searches only when they find something.
- Metal filters and pages include every metal of a piece. Saved addresses can be edited and chosen at checkout.

**Phone, keyboard, Google**
- Nothing slides sideways from 320 px; filters fill the screen with "Show … pieces"; a price and Add to Bag bar on product pages; larger text and tap areas; the admin product form fits.
- A small arrow after each menu name opens the menu with the keyboard. Pop-ups keep the focus (`lib/hooks/useDialogFocus.ts`).
- Every collection has a Google description; empty ones are not offered to Google; invented addresses answer 404.
- Tests for the shop: `src/test/shop/features/catalog.test.ts`.

## 2026-12-23 — Admin numbers checked against the database

- Dashboard and Reports: "Revenue" is now **Order value**, with the part that is not paid yet shown under it (payment is not connected). New orders are "waiting for payment", not "to ship".
- Sales by metal counts every purity (9K, 14K, 18K); two-tone gold is "Other". Stock value adds up all variants.
- Out-of-stock pieces are no longer described as unbuyable: pieces are made to order.
- Guest orders no longer link to an empty customer page; empty locations show "—"; failed saves in Orders, Customers and Inventory show the reason.
- If the backend can't be reached, Dashboard and Reports say so instead of showing zeros.
- Offers, Coupons, Payments, Reviews and Admin Users stay in the menu and say they are not ready yet.

## 2026-12-23 — SEO fills itself in the product form

- Page title and Google description are written from the name, category, metal and diamonds (`lib/admin/products/autoSeo.ts`) until staff type their own; a switch turns it back on. Products without SEO texts get them the next time they are saved.

## 2026-12-23 — Shipping charges

- Free from $500; below that $25 in the US and $60 to other countries. Staff change this in **Admin → Settings → Shipping** (`components/admin/ShippingSettings.tsx`).
- `lib/shop/shipping.ts` holds the rule and every shipping sentence; `components/providers/ShippingContext.tsx` gives them to the shop (`<ShippingText kind="headline | short | detail" />`). In `config/infoPages.ts`, `{shipping}` becomes the full sentence. Never type a shipping promise by hand.
- Bag shows the US charge, how much is missing for free shipping and the charge abroad; checkout follows the chosen country. The backend works out the charge again when the order is placed.
- Admin → Settings no longer shows the boxes that were never connected to the backend.

## 2026-12-23 — Pick lists in the product form

- Type, Badge, Metal colour, Size and the diamond shape, colour and clarity have a list to pick from, or type your own (`components/admin/forms/PickField.tsx`). The lists are in `lib/admin/products/choices.ts`; Type and Size follow the category.

## 2026-12-23 — Checkout addresses for many countries, sign-in limit, database password out of the code

- **Country / Region** in checkout and the address book is a searchable list (`components/ui/SearchSelect.tsx`), United States first. States (US, Canada, Australia, India) and the postal code name and format follow the country. Data: `src/config/countries.json`, same file as `backend/src/main/resources/countries.json` — change both together. Helpers: `lib/countries.ts`, `tidyAddress` in `lib/validators/account.ts`.
- Left out of the list: Cuba, Iran, North Korea, Syria, Russia, Belarus.
- **Sign-in limit:** after 5 wrong passwords for one email, 15 minutes wait (customers, admin, change password). Backend `security/LoginLimiter`; the admin sign-in page shows the waiting time.
- **Database password** is only in `database/.env` (private; example in `database/.env.example`), used by Docker and the backend.

## 2026-12-23 — Forms that really send, Admin → Inbox and Newsletter, no fake chat or stores, US spelling

- **Contact Us, Book an Appointment and the newsletter** are saved in the backend (`lib/api/forms.ts`); errors are shown instead of a false "received". Appointments are by video or phone, with a preferred date and time; the customer's time zone is saved too. A hidden field stops simple robots (`HiddenCheck.tsx`).
- **Admin → Inbox** (`InboxPage`): messages and appointments, search and filters, New / Replied / Closed, team notes, email and phone links, delete. The menu shows how many are new. **Admin → Newsletter** (`NewsletterPage`): list, remove, download for Excel.
- Inbox messages have **Write email reply**: staff type the answer, see it in the branded email (`components/admin/InboxReply.tsx`, design in `lib/admin/inbox/emailTemplate.ts`, white band with the black logo `public/icons/email-header.png`), and one button copies it and opens Gmail or the mail app to paste and send. Gmail links can only carry plain text, so the paste is needed until the email service exists; the same template can be used then. Also Copy email address, and Call / WhatsApp when there is a phone number (`lib/admin/inbox/reply.ts`); Contact Us has an optional phone field.
- **Chat hidden** until a real service is connected: `CHAT_ENABLED` in `config/site.ts`. Its buttons lead to Contact Us.
- **Find a Store removed** (made-up stores). `/store-locator` goes to `/contact` (`next.config.ts`).
- **US spelling:** "totaling", "jewelry", "color" in website and saved product texts.
- CSV downloads open correctly in Excel (UTF-8), and customer text can't run as a formula.
- Backend: Flyway V016 (`inquiries`, `newsletter_subscribers`), V017 (spelling), `/api/forms/*`, `/api/admin/inquiries`, `/api/admin/newsletter`.

## 2026-12-23 — The wishlist is saved in the customer's account

- Same as the bag: hearts given before signing in join the saved wishlist, every device shows the same list, signing out empties it in that browser only. Buying a piece leaves it in the wishlist.
- The saving logic is shared: `components/providers/useAccountList.ts` with `lib/api/cart.ts` and `lib/api/wishlist.ts`. Saved pieces show today's price and photo (guests too).
- Backend: Flyway V015 `customer_wishlist_items`, `/api/customers/me/wishlist` (+ `/merge`), at most 200 pieces.

## 2026-12-23 — The bag is saved in the customer's account

- Signed-in customers have the same bag on every device (`components/providers/useAccountList.ts`, `lib/api/cart.ts`). Pieces added before signing in join the saved bag (same piece in both: the larger quantity). Signing out empties the bag in that browser only. An order empties the saved bag. Guests: still saved in their browser.
- Only product, metal, size and quantity are saved; name, photo and price are always today's. At most 20 of one piece and 50 different pieces, like an order.
- Without a connection the bag keeps working in the browser and is saved at the next chance.
- Backend: Flyway V014 `customer_cart_items`, `/api/customers/me/cart` (+ `/merge`).

## 2026-12-23 — No animation while scrolling

- Sections no longer fade / slide in (`Reveal` component removed), and pictures no longer zoom under the mouse (product tiles, product page, categories, Her Story, menu card). Product tile shadow no longer changes on hover. Kept: button hover, menu and pop-up opening, click-to-zoom in the full-screen photo viewer, the craft video.

## 2026-12-23 — Product descriptions write themselves, with gold weight

- Product form: "Write the descriptions automatically" (`lib/admin/products/autoDescription.ts`) fills Short description and Description from category, metal, gold weight and diamonds, e.g. "A pair of earrings crafted in 14K white gold totalling 3.20 g, set with 10 diamonds totalling 0.72 ct." Typing your own text switches it off. With several metals it names them all and leaves out the weight.
- Backend: Flyway V013 adds the gold weight to existing sentences of this form; hand-written texts are not touched.

## 2026-12-23 — Product details: total diamonds and gold weight

- "Total Diamonds" above "Total Diamond Weight" (was "Carat Weight") (the diamond pieces saved in the admin). "Total Gold Weight" in grams under "Metal Purity" ("Total Silver Weight" for silver). All follow the chosen metal; an empty or 0 carat is no longer shown.

## 2026-12-23 — Light grey behind product pictures

- New colour `--c-photo` (`--brand-photo` `#f9f9f9` in `tokens.css`) behind every product picture: tiles, product page, full-screen viewer, bag, category tiles. Was sand. The soft light effect on tiles without a photo is removed, so the colour is flat.

## 2026-12-23 — Product tiles: no button over the photo

- Removed the hover "Add to Bag" / "Choose Size" bar (`.pcard__quick`). Clicking the photo or name opens the product page; the wishlist heart stays.

## 2026-12-23 — White website background

- The page background is pure white (`--c-bg` in `globals.css`; was ivory), including the tops of inner pages (sand fade removed). Product tiles, small boxes and the footer keep their soft sand. Card shadow slightly lighter.

## 2026-12-23 — Card shadow even on all four sides

- `--k-shadow` / `--k-shadow-hover` moved to `tokens.css` and changed from a downward shadow to an even glow. Every card uses them (home, listings, product, bag, checkout, account).

## 2026-12-23 — Upload photos and videos from the computer

- **Admin → Products → Photos and videos:** drop files or "Choose from computer", any number at once (`MediaDropzone`), with progress. The first photo becomes the main photo; a video gets a cover picture automatically. Files with a problem are listed, the rest still upload. "Add photo / video by address" stays.
- **One-picture upload** (`forms/PhotoField`) for banners (wide and phone photo), collection pictures, the menu picture card and video covers. Save waits while something is uploading.
- Photos are prepared in the browser (`lib/api/admin/media.ts`): at most 2400 px, WebP, upright, camera data (such as location) removed.
- `next.config.ts`: `/media/…` is served by the backend.
- Backend (same day): `POST /api/admin/media`, `GET /media/{name}`, `MediaStorage` / `LocalMediaStorage` (folder `MEDIA_DIR`, default `backend/uploads`).

## 2026-12-23 — Admin → Collections and Admin → Menus

- **Admin → Collections** (`/admin/collections`, `CollectionsPage`, `CollectionEditorPage`): create a collection (name, web address, description, picture, order, shown/hidden, Google title and description) and tick its products (search, "Add all shown", "Only chosen"). Its page is `/collections/<web address>`, with its own title and description. Changing the address also moves its products and menu links. Products join a collection through the same tag the website reads, so the product form's tag picker lists admin collections too.
- **Admin → Menus** (`/admin/menus`, `components/admin/menus/`): edit the main menu (top menus → columns → links, intro text, "Explore all" link, picture card; reorder with ↑ ↓) and the footer (columns → links: page, phone/email/web, live chat, appointment). Each link picks a collection, category or metal page, website page, or another address. Starts from today's menu; **Save** publishes (the website updates within a minute); **Use built-in menu** goes back.
- **Website:** header, phone menu, footer and the sitemap page read the saved menus (`lib/server/siteContent.ts`, `SiteMenusContext`), built-in ones until saved. `sitemap.xml` adds admin collections.
- Backend (same day): Flyway V012 (`collections`, `site_menus`), `/api/collections`, `/api/menus/{main|footer}`, `/api/admin/collections` (+ `/{id}/products`), `/api/admin/menus/{key}`. Menus are checked when saved: known fields only, links must start with `/` or `https://` (`tel:`/`mailto:` in the footer).

## 2026-12-23 — Collections: honest lists, full page titles, tag picker in the admin

- **Menus unchanged:** every menu link, home tile and section stays as designed; collections are filled by tagging products in the admin.
- **Shape and style pages show only tagged products** (`lib/catalog/collectionFallback.ts`): Oval, Cocktail, Studs, Tennis, Signature, Bead Strands … no longer borrow every ring/bracelet. A stand-in list is used only when the collection is just a category, metal and/or price (Engagement Rings → rings, Rose Gold Engagement Rings → rose gold rings, Women's Earrings → earrings, Under $500). Until tagged, those pages show "This collection is being curated".
- **Full page titles from the menu** (`NavLinkItem.title` in `config/navigation.ts`): Signature → Rings opens "Signature Rings", Engagement → Oval "Oval Engagement Rings", Wedding → Yellow Gold "Yellow Gold Wedding Rings", Women's → Earrings "Women's Earrings", birthstones "Garnet Birthstone Jewelry" …
- **Admin → Products → Collections and tags:** "Choose from website collections" lists every menu collection by menu (click to add/remove the tag). Typed tags are stored in the website's form ("New Arrivals" → `new-arrivals`).
- `sitemap.xml` leaves out collection pages with no products yet (`lib/catalog/catalogLinks.ts`, `lib/server/collections.ts`); they join automatically once tagged.

## 2026-12-22 — Readable product addresses, pages Google can read, made to order

- **Product addresses:** `/product/18k-yellow-gold-diamond-ring-1-29-ct` instead of `/product/2`. Old number links move there permanently (308). `productHref` uses `product.slug`.
- **Loaded on the server** (`lib/server/catalog.ts`, answers kept 60 s): product pages and every listing page (`CollectionPage` → server part + `CollectionPageClient`) arrive with names, prices and links already in the page. Filters and sorting still run in the browser. If the backend can't be reached, the browser loads the products as before.
- **Product page for search engines:** own title (admin SEO title, else the name), description (admin meta description → short text → made from the details, ≤ 160 characters), canonical address, share picture, and schema.org Product data (`lib/seo/productSeo.ts`, price in USD, always "in stock" since pieces are made to order).
- **`/robots.txt` and `/sitemap.xml`** (`app/robots.ts`, `app/sitemap.ts`): every public page, menu collection and product. Bag, checkout, account, sign-in, search and wishlist are marked "don't index". Canonical addresses on every public page.
- **No stock on the website** (like Hearts On Fire): nothing says "in stock" or "sold out", and orders are never refused for stock.
- Shared code: `lib/catalog/normalizeProduct.ts` (backend → website product), `lib/catalog/productQuery.ts` (collection stand-in rules); `useFetch` / `useProducts` / `useProductDetails` accept data loaded on the server.
- Backend (same day): `GET /api/products/slug/{slug}`, Flyway V011, `?tag=` also matches admin tags, stock no longer blocks orders.

## 2026-12-22 — Product photos shown large (like luxury jewellery sites)

- `ImageGallery` rebuilt: no thumbnail strip. On a computer every photo and video is shown large — the first full width, the rest two per row (an odd last one also goes full width). Any number of items; photos fill their square, see-through PNGs sit on sand; videos play muted in place.
- Click any photo: full-screen viewer (ivory) with thin arrows, counter, small pictures, click-to-zoom, ← → and Esc; page scrolling is locked while open.
- Phone / tablet: swipe through the photos, with small dots underneath.
- Product page: the buying column stays in view (sticky) while customers scroll the photos.
- Old `.pdp__main` / `.pdp__thumbs` rules removed from `premium-site.css`.
- Any number of photos/videos: 1 → one large photo; up to 7 → all shown; more than 7 → the first 7 show and a "View all 12 photos" button opens the rest ("Show fewer" closes them). Videos past the first 7 don't load until shown.
- Phone: up to 8 photos show dots; more show a "3 / 12" count instead. The full-screen viewer always has every photo.

## 2026-12-21 — admin products rebuilt on the backend's format; videos on product pages

- **Add / Edit product** (`components/admin/products/ProductEditor.tsx`, replaces `ProductForm.tsx`): product
  details, variants (metal + purity, colour, size, weights, diamond details, Calculated / Manual price with the live
  price from Admin → Pricing rates, compare-at, stock), **photos and videos** (add by address, main photo, order,
  video cover, alt text, delete), SEO (web address made from the name), status and tags. Sends exactly the backend's
  `AdminProductRequest`; removed saved media are deleted with `DELETE /api/admin/products/{id}/media/{mediaId}`.
- Edit page: **Archive**, **Restore**, **Delete permanently**. Products list: "Delete" is now "Archive"; categories
  come from the products (the backend has no categories endpoint).
- `lib/api/admin/products.ts`: `adminProducts` (backend format) + `productService` adapter (one-line view, prices in
  USD) so Dashboard, Inventory, Categories and Reports keep working. Inventory stock changes go to the first variant
  and leave photos untouched.
- **Website product page:** gallery uses the backend `media` list: photos and videos in the admin's order, videos
  play muted with controls, play mark on video thumbnails; product cards use the photo marked "main".
- No backend changes.
- Gallery refined (premium, US style): no scrollbar on the thumbnail strip — a small chevron with a soft fade appears at the bottom / top (sides on phones) when there are more photos; main-photo arrows are thin chevrons only (no boxes), shown on hover; counter is plain small text; "Hover to zoom" label removed (zoom cursor stays); non-chosen thumbnails slightly faded.
- Product gallery for real photos (`ImageGallery.tsx` / `.css`): photos FILL the whole square (`object-fit: cover`, like luxury jewellery sites); see-through PNGs sit on the soft sand background; any number of photos and videos — the thumbnail strip is as tall as the main photo and scrolls (sideways on phones), keeping the chosen one in view without moving the page; thumbnails stay 116px square; zoom ×2.2 under the mouse ("Hover to zoom"); square ← → arrows (also keyboard) and a "2 / 12" counter.
- Product page in the same style as bag / checkout / account: "Keian Luxandor • Rings" kicker above the title; price (large serif) with a gold-dot label, metal, ring size, quantity, Add to Bag and help links in one white card; promises (shipping, returns, warranty, secure checkout) in a sand box inside it; details in a second white card (`ProductDetails.tsx` / `.css`).
- Keian promises band (`BenefitsBand`, `.k-benefits` in `components/ui/premium.css`): now a white card with a gold top line, gold-ringed icons, serif titles and thin dividers, with ivory space around it, so it no longer blends into the sand footer.
- **22 Dec 2026 — everything square again** (Keian's decision): all rounded corners from the premium style removed (`--k-radius: 0` in `app/premium-site.css`, and in premium/account/cart/checkout/orders CSS). Kept: white cards, soft navy shadow, sand → ivory page tops, gold focus ring. Only true circles stay round (wishlist heart, icon rings, step numbers, colour dots).
- **22 Dec 2026 — premium client style on the whole website** (`src/app/premium-site.css`, loaded after globals.css
  in `app/(shop)/layout.tsx`, together with `components/ui/premium.css`): sand → ivory page tops with spaced
  breadcrumbs and larger serif titles; rounded photos (18px) with a soft navy shadow on product cards, categories,
  stories, gallery and thumbnails; pill size buttons, tabs, chips, metal links and quantity; rounded inputs with a gold
  focus ring; white rounded cards for collection filters, product promises, Our Values, Contact, FAQ / policies /
  guides, sitemap, store locator, empty states and pop-ups. Buttons stay square. One file to change the whole look.
- **22 Dec 2026 — simple luxury buttons (square corners)** in `app/globals.css` → Buttons:
  `.btn` solid navy; hover = navy-dark + a 14px arrow slides in (CSS mask, no markup; skipped when the button already
  has an icon). `.btn--outline` thin navy line, fills navy slowly. `.k-arrow` and `.link-underline` = capitals over a
  gold line that slides away on hover while the arrow moves. `.btn-photo` ivory → ivory outline. Old gold sweep and
  rising fill removed (also on the product cards' "Add to Bag" bar, `ProductTile.css`); rounded buttons on premium pages removed (all square). Letter spacing 0.24em, height 52px.
- **22 Dec 2026 — premium client style (inspired by keianluxandor.in, in our colours)** for account pages, bag,
  checkout and order confirmation. Shared pieces in `components/ui/premium.css`: `.k-card` (rounded 20px, soft navy
  shadow), `.k-pill` (gold dot label), `.k-kicker`, `.k-trust`, `.k-steps` (Bag → Details → Confirmation), rounded inputs
  and buttons inside `.k-premium`. New `IconField`, `BenefitsBand`, `PageHeadPremium`; icons `lock`, `eye`, `eyeOff`, `check`.
  - Sign in / create account / password help: one centred card under "Private Client Portal", icons in the inputs,
    "Forgot password?" beside the Password label, trust lines, Keian promises band.
  - Bag: `components/cart/cart.css` (old `.cart` rules removed from content.css). Checkout: numbered step cards,
    lock on "Place Order", trust line. Confirmation: check mark card.
- **22 Dec 2026 — premium customer account + password help**
  - Sign in, Create account, Forgot password and Reset password use one split layout (`components/auth/AuthLayout.tsx`):
    form on ivory, "The Keian Circle" member panel on navy with a thin gold frame. Password fields have Show / Hide.
  - New pages `/forgot-password` and `/reset-password?token=…`; `/login?reset=1` shows "Your password has been changed".
  - Account pages: sand welcome band ("Welcome back, Anne"), side menu with icons and Sign Out, Overview with latest
    order (navy tile), order count, default address, personal details and Change password.
  - My Orders: order cards with photos, status pill (`OrderStatusBadge`) and progress tracker (`OrderTracker`:
    Placed → In preparation → Shipped → Delivered); order page shows tracking number and history.
  - Routes `src/app/api/account/auth/forgot-password|reset-password|change-password`; change-password replaces the cookie.
- **22 Dec 2026 — real customer accounts and orders** (backend Flyway V009, docs/04-api §8):
  - Sign-up / sign-in / sign-out go through new Next.js routes `src/app/api/account/auth/*`, which keep the customer
    token in the httpOnly cookie `kl-customer-session` (separate from the admin cookie). `AuthContext` asks
    `/api/account/auth/session` on load instead of trusting localStorage.
  - `src/app/api/account/[...path]` forwards `/api/account/me/**` → backend `/api/customers/me/**` and
    `POST /api/account/orders` → backend `POST /api/orders`. `next.config.ts` now skips `/api/account/…` too.
  - `lib/api/orders.ts` sends only product, metal, size and quantity; the backend sets prices and lowers stock.
    The order just placed is kept in sessionStorage so guests see their confirmation.
  - Payment isn't connected: in backend mode checkout skips `processPayment` and orders stay "Awaiting Payment".
  - Admin Orders and Customers use the backend (`lib/api/admin/orders.ts`, `customers.ts`); "Awaiting Payment" shows as "Pending".
  - Error messages from the server ("Only 1 left", "Email or password is incorrect.") are shown to the customer.
  - `.env.local` created with `NEXT_PUBLIC_CUSTOMER_API=true`.
- **New backend endpoints wired in** (backend changed with the owner's go-ahead, 21 Dec 2026 — see docs/04-api §8a):
  Categories screen is editable again on `/api/admin/categories` (add, rename, switch off, delete when unused);
  product form choices come from `GET /api/admin/reference` (all categories and metal + purity pairs, inactive ones hidden);
  saved variants can be removed (`DELETE /api/admin/products/{id}/variants/{variantId}`, after saving);
  Banners use `/api/admin/banners` (Flyway V008) and the home page reads `GET /api/banners?placement=home-hero`.
  Specifications stays read-only: metals from the database, colours/sizes from products, diamond lists from
  `lib/admin/products/choices.ts`. `createResource(..., fullUpdate)` loads a record before PUT for backends that need the whole body.
- Screens whose backend address doesn't exist yet now say "Not connected yet: your backend has no … endpoint"
  instead of showing Spring's raw 404 text (`lib/api/admin/client.ts`).
- **Fix: every admin request returned 401.** The `/api/*` → backend rewrite in `next.config.ts` caught `/api/admin/…`
  before the Next.js route that adds the sign-in token (rewrites run before dynamic routes), so the backend got no
  token. The rewrite now skips `/api/admin/…`. This was also behind the earlier "Couldn't load" on Pricing and the
  empty Dashboard numbers.

## 2026-12-21 — home banner from Admin → Banners, clean-up

- **Hero banner can be changed in Admin → Banners** ("Home — main banner"): heading (words after the last comma in
  italics), small text, line, computer photo, optional phone photo, layout (text left / text bottom), button, live
  preview. The home page reads `GET /api/banners?placement=home-hero` (`lib/api/banners.ts`); with no endpoint or no
  active banner it shows `config/home.ts → HERO`. **Backend still needed** (`docs/04-api` §8.4, planned `banners` table).
- Product page: thumbnails on the left 84 px → 116 px, a little more space; the selected one has a gold border
  (`ImageGallery.css`; phones unchanged).
- Banner placements "campaign" and "story" removed (those sections are no longer on the website).
- Clean-up: deleted the pre-clean-up backup archive and unused admin demo-login styles. Product photos that are not
  used on the site right now (`ring-geometry*.webp`) are kept: they are real Keian product photos.

## 2026-12-21 — main button hover (style 4)

- **See-through header fix:** it stayed white after clicking the logo or a link (mouse focus kept it solid) and after
  scrolling only 8 px. Now only keyboard focus (`:focus-visible`) keeps it white, and it turns solid after 80 px of scroll.
- **Hero test layout "wide"** (`config/home.ts → HERO.layout`): one wide photo fills the whole hero, behind the menu
  too; navy fades in on the left behind the text (an emerald-cloth version was tried and dropped). The test photo was widened to 2000 × 1000 by extending its own dark
  background (`TEMP-test-hero-bracelets-wide.webp`); phones use the tall original (`HERO.mobileImage`). Photo is a TEST image (`public/banners/TEMP-test-hero-bracelets.webp`, not Keian's) — listed in
  LAUNCH-CHECKLIST to replace. Set `layout: 'full'` + `image: '/banners/hero-banner.webp'` to go back.
- Home → **Shop by Category**: gap between the photos 16 px → 6 px (phones: 6 px across, 16 px between rows).
- Home → **Pieces We Love** made compact: row max 1160 px, square photos instead of tall 4:5, smaller heading and
  less space (`home.css`, home page only; product cards on listing pages unchanged).
- Home → Shop by Category → **Rings** photo is now the 18K solitaire (`public/images/ring-solitaire.webp` + `-400`),
  taken from the "From file to finished" post with all its text removed and cropped square.

- Every main `.btn` on the website (Shop All Jewelry, Add to Bag, Shop Bead Strands, Book an Appointment, Sign Up,
  checkout …): navy; on hover gold sweeps in from the left and the text turns navy (`app/globals.css`).
  The product card's quick-add bar does the same (`ProductTile.css`). Outline buttons (`.btn--outline`) unchanged.
  Respects "reduce motion".
- **Second buttons (style 5):** every `.btn--outline` (Chat With an Expert, Load more, Contact Us, order pages …):
  navy outline; on hover navy rises from the bottom and the text turns ivory.
- **Links under photos (style 7):** new `.k-arrow` (capitals + arrow; short gold line grows to full width, arrow
  moves on hover). Used for Shop Engagement Rings / Shop Gifts for Her and Discover Our Story.
- **Button on photos (style 9):** new `.btn-photo` (ivory, turns gold on hover). Used for "Shop the Signature
  Collection" on the hero; "Book an Appointment" next to it stays a white underlined link.

## 2026-12-21 — Admin → Pricing now manages the backend's central jewellery pricing

- **Central jewellery rates (INR):** 24K gold, 925 silver, diamond per carat, gold and silver making charge per gram.
  Read and saved through `GET`/`PUT /api/admin/settings/jewellery-pricing`. Shows 18K/14K/9K per-gram values,
  asks before saving a change of more than 10%.
- **Price calculator:** try metal + weight + diamonds; same formula as the backend's `JewelleryPriceCalculator`
  (`lib/admin/pricing/calculate.ts`).
- **Product prices table:** every variant from `/api/admin/products` with its price mode (Calculated / Manual),
  current price (₹ and $), the price with today's rates and the difference. Actions: Update, Use calculated,
  Set manual price; "Update N calculated prices to today's rates" for all shown. Saves with
  `PUT /api/admin/products/{id}` sending only the changed variants (photos, SEO, tags untouched).
- Removed from the Pricing page: the old demo cards (metal rates in USD, making charge %, bulk % change); the backend has no endpoints for them.
- New files: `lib/api/admin/jewelleryPricing.ts`, `lib/admin/pricing/calculate.ts`, `lib/types/adminPricing.ts`.
- Checked: `tsc --noEmit` 0 errors, `eslint` clean. Not checked in the browser (needs an admin sign-in).
- **Live price calculation switches** (same day): one on/off switch each for 9K, 14K, 18K gold and 925 silver, with
  the live per-gram price (metal + making). On = every variant of that purity becomes Calculated and is updated
  automatically when new rates are saved. Off = Manual at the current price. Confirms before changing prices.
- The price calculator now follows the rates as you type them, before saving.
- **Expired sign-in:** when an admin request gets 401, the panel asks `/api/admin/auth/session`; only if you are
  really signed out does it go to the sign-in page (and back afterwards). First version redirected on every 401 and
  looped between Dashboard and Sign in, because screens without backend endpoints (Orders …) also get 401. Fixed.

## 2026-12-17 — clean-up and "where is what" maps

Backup of everything before the clean-up: `_backup-before-cleanup-2026-12-17.tar.gz` (delete it once you are happy).
Checked: `tsc --noEmit` 0 errors, `eslint` clean, home page loads with all sections.

- **Deleted (unused):** `components/home/CampaignBanner.tsx`, `ZigZagStory.tsx`, `CAMPAIGN` and `STORIES` in
  `config/home.ts`, `public/banners/her-style.webp`, `lib/types/index.ts` (nothing imported it), old text-logo and
  utility-link styles in `Header.css`, unused `.btn--light`, `.btn--ghost-light`, `.section--tight`,
  build cache `tsconfig.tsbuildinfo`, the two older backup archives.
- **Removed setting:** `NEXT_PUBLIC_ADMIN_API` (no code reads it since the admin panel always uses the backend);
  removed from `.env.example` and from the launch warning in `next.config.ts`.
- **New maps:** `src/README.md` (every folder, and "I want to change … → edit …") and `src/lib/api/README.md`
  (each frontend file ↔ backend address ↔ backend class, live or not yet on the backend).
- `.gitignore`: `_backup-*.tar.gz`.
- Outside `frontend/`: deleted `database/backups/legacy-sql-before-flyway-cleanup/` (pre-Flyway SQL); docs updated.

## 2026-12-17 — new home page design ("Direction C", US luxury look)

Backup of `src/` from before: `frontend/_backup-before-direction-c-2026-12-17.tar.gz`. Backend and database not touched.
Checked: `tsc --noEmit` 0 errors, `eslint` clean on changed files, home and /rings looked at on desktop (1440px) and phone (375px).

- **Colours:** new tokens `--brand-navy` (#1e2b4a, buttons and badges, from the Keian ring-box tartan),
  `--brand-gold-text` (#85662f, small gold labels) and `--brand-text-soft` (#4f453c). All `.btn`, the chat button,
  toasts, ring-size selection and order badges are navy instead of espresso. Body text Jost 400 (was 300).
- **Shared styles** in `globals.css`: `.k-eyebrow`, `.k-divider` (gold lines + diamond, component `ui/KDivider.tsx`), `.k-link`.
- **Header:** new announcement bar above it (`layout/AnnouncementBar.tsx`, text in `config/navigation.ts → ANNOUNCEMENT`);
  search field on the left; the see-through header on the home page turns white while the cursor is over it. Menu unchanged.
- **Home page order:** Hero → Shop by Category → Pieces We Love → Diamond Bead Strands → Made for Her Story →
  Promises → Made by Hand → Speak With a Keian Jewelry Specialist. Content in `config/home.ts`
  (`HERO`, `CATEGORY_INTRO`, `BEAD_STRANDS`, `HER_STORY`, `BENEFITS`, `SPECIALIST`). New components: `BeadStrands`,
  `HerStory`, `Specialist`. `CampaignBanner` and `ZigZagStory` are no longer on the page (files kept).
- **Product cards (every listing):** navy badge, navy quick-add bar, gold label (type · carat), name in Ibarra Real Nova,
  price and one dot per metal colour.
- **Docs:** README and LAUNCH-CHECKLIST updated for the real admin sign-in (16 Dec 2026 work); project `docs/` updated.
- **Footer:** light sand footer with "Stay in Touch" sign-up, link columns and a dark logo.
- **Admin panel (colours only, `app/admin/admin.css`):** primary buttons, avatar, toggles, checkboxes, success toasts and
  the chart line are navy; the sidebar is dark navy (`--brand-navy-dark`). To go back to brown, set `--c-btn` and `--c-btn-dark`
  at the top of admin.css to `var(--brand-espresso)`.

## 2026-12-14 — frontend fixes, Stitch updates, admin exchange rate

A full backup of `frontend/` from before these changes is in `frontend/_backup-before-claude-2026-12-14.tar.gz`.
Checked after the changes: `tsc --noEmit` (app code: 0 errors), `eslint src` (clean), every change tested in the browser on
desktop and on a phone-sized screen. **Not run:** `npm test` (vitest is not installed in node_modules) and `npm run build`.

### Prices and exchange rate
- Backend prices are INR; the site showed them with a `$` sign. They are now converted to USD.
- The rate is set in **Admin → Pricing → Exchange rate**, saved in the backend, read by the shop once per visit.
  Fallbacks: rate saved by the demo admin in this browser → `SITE.exchangeRates.INR` (96) in `src/config/site.ts`.
- A change of more than 10% asks for confirmation (catches typos such as 9.6 instead of 96).
- Saved bag items refresh their price from the backend once per visit, so checkout never uses an old price.
- Files: `src/lib/pricing/exchangeRate.ts` (new), `src/lib/api/exchangeRate.ts` (new), `src/lib/api/admin/exchangeRate.ts` (new),
  `src/lib/formatPrice.ts`, `src/lib/api/products.ts`, `src/config/site.ts`, `src/components/admin/PricingPage.tsx`,
  `src/lib/api/admin/settings.ts`, `src/lib/types/admin.ts` (`usdToInr`), `src/lib/mock/admin/seed.ts`, `src/components/cart/CartContext.tsx`.

### Backend (`backend/`) and database (`database/`)
- New table `store_settings` (key/value) with `usd_to_inr = 96`: `database/updates/004-store-settings.sql` (run once on an
  existing database) and in `database/schema.sql` for fresh installs. **The backend won't start until this table exists**
  (`spring.jpa.hibernate.ddl-auto=validate`).
- New package `com.keianluxandor.backend.settings`:
  - `GET /api/settings/public` → `{ "usdToInr": 96, "usdToInrUpdatedAt": "…" }` (shop)
  - `GET`/`PUT /api/admin/settings/exchange-rate` with `{ "usdToInr": 96.2 }` (admin; 400 if not between 1 and 10000)
  - Files: `StoreSetting`, `StoreSettingRepository`, `StoreSettingsService`, `PublicSettingsController`,
    `AdminSettingsController`, `ExchangeRateRequest`, `ExchangeRateResponse`.
- ⚠️ Like `/api/admin/products`, the admin endpoint has **no sign-in check**. See LAUNCH-CHECKLIST.md.

### Bugs fixed
- Yellow / Rose / White Gold pages showed only 14K pieces; they now include 18K (`src/config/categories.ts`).
- Search used made-up demo products; it now searches the real catalogue (`src/lib/api/products.ts`,
  `src/components/search/useSearch.ts`, `SearchOverlay.tsx`, `SearchResults.tsx`). Duplicate collection chips removed
  (`src/lib/catalog/search.ts`).
- ~80 menu collections were empty because no product is tagged yet; they now use a stand-in from the slug
  (`src/lib/catalog/collectionFallback.ts`, new). Real tags win.
- Product page: only metals the piece is really made in are offered, each with its own price (was: any of 4 metals);
  no 5-star rating on products with 0 reviews; browser tab shows the product name; "please select a size" no longer
  stays after a successful add; layout no longer wider than a phone screen (`src/components/product/ProductDetails.tsx`, `.css`).
- Product cards: quick "Add to Bag" added rings without a size; rings now show "Choose Size" (`ProductCard.tsx`, `ProductTile.css`).
- Shoppers saw "Check that the Spring Boot backend is running on port 8080"; replaced with a friendly message and
  Try Again (`ProductListing.tsx`, `ProductDetails.tsx`). Empty collections and filters-with-no-results have their own messages.
- Bag said tax is "Calculated at checkout" but checkout says payment provider; now "Calculated at payment".

### Stitch design updates
- Home: "Curated for You" row with real products and metal tabs (`src/components/home/CuratedProducts.tsx`, new; `home.css`).
- Listings: Category filter (when a list has several categories) and "Carat Weight: High to Low" sort.
- Product page: price on the Add to Bag button; "Size Guide" link next to ring sizes.
- New Ring Size Guide page `/guides/ring-size-guide` (`src/config/infoPages.ts`), linked from the Ring Guides menus.

### Known gaps (not done)
- No product photos in the backend (all products have empty `images`/`media`).
- Signature, Bead Strands, Men's, Bestsellers, Gifts for Him need tagged products; the home hero's "Shop Signature" opens an empty collection.
- Metal rates (per gram) in Admin → Pricing still save only in the browser (no backend endpoint) and don't change shop prices.
- Wishlist prices are not refreshed like the bag.
- Interactive ring builder from the Stitch designs not built (needs setting/stone data).
