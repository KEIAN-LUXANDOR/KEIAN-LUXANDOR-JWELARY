# Where to change what

Open the `frontend` folder in VS Code. All paths below start in that folder.
**Fast way to open a file:** press **Ctrl + P** and type its name, for example `Header.css`.

## 1. Find the right file from the website (works for everything)

1. Open the page in Chrome. Right-click the thing you want to change → **Inspect**.
2. Look at the blue line. It shows a name, for example `class="pdp__price"`.
3. The **first part of the name** tells you the file:

| Name starts with | What it is | Style file | Page file (text and buttons) |
|---|---|---|---|
| `announce` | Thin line at the very top | `src/components/layout/Header.css` | `src/components/layout/AnnouncementBar.tsx` |
| `header` | Logo, search, icons, main menu | `src/components/layout/Header.css` | `src/components/layout/Header.tsx` |
| `mega` | Panel under the main menu | `src/components/layout/MegaMenu.css` | `src/components/layout/MegaMenu.tsx` |
| `drawer` | Menu on phones | `src/components/layout/MobileMenu.css` | `src/components/layout/MobileMenu.tsx` |
| `region` | Language and currency | `src/components/layout/RegionPicker.css` | `src/components/layout/RegionPicker.tsx` |
| `footer` | Footer | `src/components/layout/Footer.css` | `src/components/layout/Footer.tsx` |
| `hero` | Home: big banner | `src/components/home/home.css` | `src/components/home/Hero.tsx` |
| `categories__` | Home: Shop by Category | `src/components/home/home.css` | `src/components/catalog/CategoryStrip.tsx` |
| `story` | Home: Where to Start | `src/components/home/home.css` | `src/components/home/HerStory.tsx` |
| `pieces` | Home: Pieces We Love | `src/components/home/LovedPieces.css` | `src/components/home/LovedPieces.tsx` |
| `craft` | Home: Made to Order, video and 3 steps (texts: `src/config/home.ts` → `CRAFT`) | `src/components/home/home.css` | `src/components/home/OurCraft.tsx` |
| `beads` | Home: Bead Strands | `src/components/home/home.css` | `src/components/home/BeadStrands.tsx` |
| `why` | Home: Why Keian (texts: `src/config/home.ts`) | `src/components/home/home.css` | `src/components/home/WhyKeian.tsx` |
| `specialist` | Home: Questions? Talk to Us | `src/components/home/home.css` | `src/components/home/Specialist.tsx` |
| `benefits` | Home: Free Shipping, Returns … | `src/components/home/home.css` | `src/components/home/Benefits.tsx` |
| `plp` | Shop page: Filters, Sort, Load More | `src/components/product/ProductListing.css` | `src/components/product/ProductListing.tsx` |
| `pcard` | One product in a list | `src/components/product/ProductTile.css` | `src/components/product/ProductTile.tsx` |
| `hphoto` | Lists: second photo under the mouse | `src/components/product/HoverPhoto.css` | `src/components/product/HoverPhoto.tsx` |
| `pdp` | Product page | `src/components/product/ProductDetails.css` | `src/components/product/ProductDetails.tsx` |
| `pdp__media`, `pdp__tile`, `pdp-viewer` | Product page: photos | `src/components/product/ImageGallery.css` | `src/components/product/ImageGallery.tsx` |
| `details` | Product page: Product Details, Shipping & Returns, Warranty & Care (side panel) | `src/components/product/DetailsPanel.css` | `src/components/product/DetailsPanel.tsx` |
| `rsize` | Ring size panel | `src/components/product/RingSizePanel.css` | `src/components/product/RingSizePanel.tsx` |
| `search-ov` | Search | `src/components/search/SearchOverlay.css` | `src/components/search/SearchOverlay.tsx` |
| `bag` | Shopping bag | `src/components/cart/cart.css` | `src/components/cart/CartView.tsx` |
| `checkout` | Checkout | `src/components/checkout/checkout.css` | `src/components/checkout/CheckoutForm.tsx` |
| `pay-method` | Checkout: payment choices | `src/components/checkout/checkout.css` | `src/components/payments/PaymentMethodSelector.tsx` |
| `order`, `confirm` | Orders, thank-you page | `src/components/orders/orders.css` | `src/components/orders/OrderDetails.tsx` |
| `auth` | Sign in, register | `src/components/auth/auth.css` | `src/components/auth/LoginForm.tsx` |
| `account`, `address` | My Account | `src/components/account/account.css` | `src/components/account/AccountOverview.tsx` |
| `info` | Policies, FAQ, guides | `src/components/common/content.css` | `src/components/common/InfoContent.tsx` |
| `contact` | Contact Us | `src/components/common/content.css` | `src/components/contact/ContactUsPage.tsx` |
| `split` | About Us | `src/components/common/content.css` | `src/components/info/AboutUsPage.tsx` |
| `appt` | Book an Appointment | `src/components/contact/AppointmentModal.css` | `src/components/contact/AppointmentModal.tsx` |
| `btn`, `k-link`, `k-arrow`, `input`, `field`, `breadcrumbs`, `page-hero`, `toast` | Used on every page | `src/app/globals.css` | – |
| `k-card`, `k-steps`, `icon-input` | White boxes, steps 1-2-3 | `src/components/ui/shared.css` | – |

Not in the list? Copy the name, press **Ctrl + Shift + F** in VS Code and paste it. You see every file that uses it.

The first line of every style file also says which page it is for.

## 2. I want to change …

### Without code: in the admin panel (try this first)

| Change | Where |
|---|---|
| Product: name, price, photos, sizes, text | Admin → Products |
| Main menu and footer links | Admin → Header → Menus |
| Home banner and home photos, "Pieces We Love" | Admin → Home Page |
| Pictures in the menu | Admin → Header |
| Shipping prices | Admin → Settings |
| Dollar rate, gold rates | Admin → Pricing |

### Colors, fonts, sizes

| Change | File | Search for |
|---|---|---|
| A color, everywhere | `src/app/tokens.css` | `--brand-sage-dark` (every button, footer), `--brand-sage` (links, buttons on hover), `--brand-cream` (line above the header, two home bands), `--brand-sage-light` (Sign Up in the footer), `--brand-sand` (page tops, boxes), `--brand-text`, `--brand-gold` |
| Text sizes, everywhere | `src/app/globals.css` | `--fs-h1`, `--fs-h2`, `--fs-base`, `--fs-sm` |
| Which font is used | `src/app/globals.css` | `--f-sans` (Jost), `--f-serif` (Ibarra Real Nova, menu) |
| How big the piece is in its photo box | `src/app/globals.css` | `--photo-zoom` |
| Space between photos, everywhere | `src/app/globals.css` | `--photo-gap` |
| Capital titles: home sections; shop, bag and checkout | `src/app/globals.css` | `--fs-section`; `--fs-page` |
| Buttons | `src/app/globals.css` | `.btn {` (every solid button), `.btn--outline` (words on a line) |
| Main menu: width | `src/components/layout/Header.css` | `--menu-width` |
| Main menu: letters | `src/components/layout/Header.css` | `.header__nav-link {` |
| Links inside the menu | `src/components/layout/MegaMenu.css` | `.mega__link` |
| Product page: size of the name | `src/components/product/ProductDetails.css` | `.pdp__title` |
| Product page: size of the price | `src/components/product/ProductDetails.css` | `.pdp__price {` |
| Shop: how many products in a row | `src/app/globals.css` | `.grid-products` |

### Texts and settings

| Change | File |
|---|---|
| Home page texts | `src/config/home.ts` |
| Policies, FAQ, guides | `src/config/infoPages.ts` |
| How to measure a ring | `src/config/ringGuide.ts` |
| Email, phone, social links | `src/config/site.ts` |
| Company address, making days, return days | `src/config/company.ts` |
| Menu used until one is saved in the admin | `src/config/navigation.ts` |
| Footer used until one is saved in the admin | `src/config/footer.ts` |
| Ring sizes to choose from | `src/lib/catalog/product.ts`, search for `RING_SIZES` |
| Millimeters of a ring size | `src/lib/catalog/ringSize.ts`, search for `insideWidth` |
| Other languages | `src/config/i18n/de.json`, `es.json`, `fr.json` … (left: English, right: translation) |

If you change an English text, change the same English text on the left side in the language files too. If not, that text stays English in the other languages.

## 3. I found a bug

| Problem | Look here first |
|---|---|
| Something looks wrong (size, color, space) | The style file from part 1 |
| Looks right on a computer, wrong on a phone | Same style file, the part with `@media (max-width: 767px)` |
| A button does nothing | The page file from part 1, search for `onClick` |
| Wrong price or "From" price | `src/lib/catalog/product.ts`, `src/lib/formatPrice.ts` |
| Wrong photo for a gold color | `src/lib/catalog/product.ts`, search for `mediaFor` |
| Wrong "Ships by" date | `src/lib/shop/shipDate.ts`, `src/config/company.ts` |
| Wrong shipping cost | Admin → Settings, then `src/lib/shop/shipping.ts` |
| Bag shows something wrong | `src/components/cart/CartContext.tsx`, `src/lib/shop/cart.ts` |
| A form says a field is wrong | `src/lib/validators/checkout.ts`, `src/lib/validators/account.ts` |
| Google title or description of a product | `src/lib/seo/productSeo.ts` |
| An admin screen | `src/components/admin/ProductsPage.tsx` and the other `…Page.tsx` files in that folder; style: `src/app/admin/admin.css` |
| "Could not load", nothing saves | Is the backend running? Then see part 4 |

**To see the exact error:** in Chrome press **F12 → Console**. The red text names the file and the line.

## 4. Backend (`backend` folder, Java)

Everything is in `backend/src/main/java/com/keianluxandor/backend/`. One folder for each subject:

| Problem with … | Folder | Main file |
|---|---|---|
| Products | `product`, `admin/product` | `ProductService.java`, `AdminProductService.java` |
| Orders | `order`, `admin/order` | `OrderService.java` |
| Customers, sign in, saved bag, wishlist | `customer` | `CustomerAccountService.java` |
| Admin sign in | `auth`, `security` | `AdminAuthService.java` |
| Photos and videos | `media`, `admin/media` | `MediaService.java` |
| Shipping, dollar rate, gold rates | `settings` | `StoreSettingsService.java` |
| Contact, appointments, newsletter | `inquiry` | `InquiryService.java` |
| Collections and menus | `collection`, `menu` | `CollectionService.java`, `MenuService.java` |
| Banners | `banner` | `BannerController.java` |

After a backend change, stop and start the backend again. The website changes by itself, the backend does not.

## 5. Change it safely

1. **Copy the file first** (Ctrl + C, Ctrl + V in VS Code), or remember that **Ctrl + Z** goes back.
2. Change **one thing**, save with **Ctrl + S**, look at the website.
3. Broken? Ctrl + Z and save again.
4. After bigger changes run `npm run build` in the terminal. No red text = everything is fine.

**Never change these by hand:**
- `backend/src/main/resources/db/migration` (database steps that already ran: the backend will not start any more)
- `node_modules`, `.next`, `package-lock.json`
- `.env` files, except for your own passwords and addresses

## 6. Why it is easy to find

- **One thing, one place.** A style is only in the style file next to its page. (Until 28 Dec 2026 `premium-site.css` changed the same things a second time. It is gone.)
- The style file has the name of the page part: `Header.tsx` ↔ `Header.css`.
- Colors only in `src/app/tokens.css`, texts only in `src/config`.

More: folder rules in `STRUCTURE.md`, every page address in `README.md`, list of changes in `CHANGELOG.md`.
