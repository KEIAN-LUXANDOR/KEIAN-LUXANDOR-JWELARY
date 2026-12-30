# Where to change what

The guide for everyone who changes this website: the owner, and a developer who sees the project for the first time.
Paths that start with `src/` are in the `frontend` folder. **Fast way to open a file:** in VS Code press **Ctrl + P** and type its name, for example `Header.css`.

| I want to … | Go to |
|---|---|
| Start the project on my computer | Part 1 |
| Find the file of something I see on the website | Part 2 |
| Change a color, text, size or setting | Part 3 |
| Understand how a feature works from start to end | Part 4 |
| Fix an error | Part 5 |
| Change an admin screen | Part 6 |
| Change the backend | Part 7 |
| Change the database | Part 8 |
| Add something new (page, field, language …) | Part 9 |
| Check my work before it goes live | Part 10 |
| See what is not built yet | Part 11 |

## 1. Start the project

| Part | Folder | What it is | Address |
|---|---|---|---|
| Website and admin panel | `frontend` | Next.js 16, React 19, TypeScript, plain CSS | http://localhost:5173 and `/admin` |
| Backend | `backend` | Java 21, Spring Boot | http://localhost:8080 |
| Database | `database` | PostgreSQL 17 in Docker, container `keian-postgres` | port 5432 |

Start them **in this order**, each from the project folder:

```powershell
docker compose -f .\database\docker-compose.yml up -d

cd backend
.\mvnw.cmd "-Duser.timezone=UTC" spring-boot:run

cd frontend
npm install      # only the first time
npm run dev
```

Private settings are never in the code:

| Setting | Where |
|---|---|
| `DB_PASSWORD` | `database/.env` (example: `database/.env.example`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET` | Environment variables of the backend (in Spring Tool Suite: Run Configurations → Environment) |
| `BACKEND_URL`, `NEXT_PUBLIC_CUSTOMER_API` | `frontend/.env.local` (example: `frontend/.env.example`) |

Full setup of a new computer: `docs/07-deployment/deployment-guide.md`.

**How the parts talk to each other**

```
Browser → Next.js (frontend) → Spring Boot (backend) → PostgreSQL (data)
                                                     → backend/uploads (photos, videos)
```

The browser never calls the backend itself. Next.js sends the calls on: public ones with `next.config.ts`, admin ones with `src/app/api/admin/[...path]/route.ts`, customer accounts with `src/app/api/account/[...path]/route.ts`. The last two add the sign-in from a cookie that the browser can't read.

## 2. Find the right file from the website (works for everything)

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

## 3. I want to change …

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
| A color, everywhere | `src/app/tokens.css` | `--brand-sage` (links, buttons on hover), `--brand-sage-light` (every button, bar above the header, footer), `--brand-sand` (page tops, boxes), `--brand-text`, `--brand-gold` |
| Text sizes, everywhere | `src/app/globals.css` | `--fs-h1`, `--fs-h2`, `--fs-base`, `--fs-sm` |
| Which font is used | `src/app/globals.css` | `--f-sans` (Jost), `--f-serif` (Ibarra Real Nova, menu) |
| How big the piece is in its photo box | `src/app/globals.css` | `--photo-zoom` |
| Space between photos, everywhere | `src/app/globals.css` | `--photo-gap` |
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

## 4. How a feature works, from start to end

When something is wrong, follow the steps and find the **first** step that is wrong. That file has the bug.

### Photos of each gold color (`KLJ001@Y-1.png`)

| Step | File | What it does |
|---|---|---|
| 1 | `src/lib/admin/products/mediaFiles.ts` | The rule: `@Y` yellow, `@R` rose, `@W` white, `@S` silver. Also leaves out private files, sorts, and picks the main photo |
| 2 | `src/components/admin/products/MediaDropzone.tsx` | The upload box: sends each file with its new name (`KLJ001-Y`). The help text above it: `src/components/admin/products/PhotoNameGuide.tsx` |
| 3 | `MediaService.java`, `LocalMediaStorage.java` | Checks the type and size, adds the number, saves the file in `backend/uploads` |
| 4 | `src/components/admin/products/ProductEditor.tsx` | "Shown for" box: the color can be changed by hand. A pasted link with `@Y`, `@R`, `@W` or `@S` in its name fills it in (`colorInAddress` in `mediaFiles.ts`) |
| 5 | `AdminProductService.java` | Save: connects the photo to a version of the product in that color |
| 6 | Table `product_images`, column `variant_id` | Remembers it. Empty = shown for every color |
| 7 | `src/lib/catalog/product.ts`, `mediaFor` | Product page: gives the photos of the chosen color |

After saving, only the database counts. Changing the rule in step 1 does not change saved photos.

### Price

| Step | File | What it does |
|---|---|---|
| 1 | Admin → Pricing: `src/components/admin/PricingPage.tsx` | Gold, silver, diamond and making rates in rupees, and the dollar rate |
| 2 | `src/lib/admin/pricing/calculate.ts` | Price in the product form: metal + diamonds + making |
| 3 | `JewelleryPriceCalculator.java` | The same calculation in the backend. **Change both files together** |
| 4 | Table `product_variants`, column `selling_price` | The price of each version, in rupees |
| 5 | `src/lib/pricing/exchangeRate.ts`, `src/lib/formatPrice.ts` | Rupees to dollars, and how the price is written |

### Product on the website

| Step | File | What it does |
|---|---|---|
| 1 | `src/lib/server/catalog.ts` | Asks the backend for products and keeps the answer 60 seconds. Saving in the admin clears it at once |
| 2 | `src/lib/catalog/normalizeProduct.ts` | Turns the backend's answer into the product of the website |
| 3 | `src/lib/catalog/productQuery.ts`, `src/lib/catalog/collectionFallback.ts` | Which products belong on a page: by tag, category or gold color |
| 4 | `src/components/product/ProductListing.tsx`, `src/components/product/ProductDetails.tsx` | The list and the product page |

A product is missing on a page? Check in the admin: Status is **Active**, the category is right, and it has the **tag** of that page.

### Bag, checkout and order

| Step | File | What it does |
|---|---|---|
| 1 | `src/components/cart/CartContext.tsx`, `src/lib/shop/cart.ts` | The bag: in the browser, and in the account of a signed-in customer |
| 2 | `src/lib/shop/shipping.ts` | Shipping cost by country, from Admin → Settings |
| 3 | `src/components/checkout/CheckoutForm.tsx`, `src/lib/validators/checkout.ts` | The form and its checks |
| 4 | `src/lib/api/checkout.ts` | Sends the order |
| 5 | `OrderService.java` | Saves the order. It takes prices from the database, never from the browser |
| 6 | `src/components/admin/OrdersPage.tsx`, `OrderStatuses.java` | The order in the admin, and the allowed statuses |

### Sign in

| Who | Website | Backend |
|---|---|---|
| Admin | `src/components/admin/users/AuthContext.tsx`, `src/app/api/admin/auth/login/route.ts` | `AdminAuthService.java`, `JwtService.java` |
| Customer | `src/components/auth/AuthContext.tsx`, `src/lib/server/customerSession.ts` | `CustomerAccountService.java`, `PasswordResetService.java` |

Both: which address needs which sign-in is in `SecurityConfig.java`. After 5 wrong passwords the account waits 15 minutes (`LoginLimiter.java`).

## 5. Fix an error

### First: find out which part is broken

1. In Chrome press **F12 → Console**. Red text names the file and the line.
2. **F12 → Network**, then do the action again. Click the red line and read **Response**:

| Number | Meaning | Look here |
|---|---|---|
| 400 | The backend refused what was sent, and says why | The message in Response; search its words in the `backend` folder |
| 401 | Not signed in, or the sign-in ended | Sign in again; then `SecurityConfig.java` |
| 403 | Not allowed | `SecurityConfig.java`; the role of the user |
| 404 | The address or the record does not exist | Web address, `next.config.ts`, the `…Controller.java` file |
| 409 | A database rule stopped it, e.g. two versions with the same metal and size | `ApiExceptionHandler.java` |
| 413 | The file is too large (photo 15 MB, video 100 MB) | `MediaService.java`, `application.properties` |
| 500 | Error in the backend, or the backend is not running | Is it running? Then the backend window: the last line that starts with `Caused by` |
| 503 | The admin can't reach the backend | Is it running? Is `BACKEND_URL` right? |

3. No red text and no red line, but it looks wrong? Then it is the style file (part 2).

### The project does not start

| What you see | Reason and fix |
|---|---|
| `Connection refused` … `5432` in the backend | The database is not running: open Docker Desktop, start it as in part 1 |
| `password authentication failed` | `DB_PASSWORD` in `database/.env` is not the password the database was made with |
| `JWT_SECRET environment variable is not configured` | The environment variables are missing (part 1) |
| `JWT_SECRET must be a valid Base64-encoded secret` | Make a new one, see `docs/07-deployment/deployment-guide.md` |
| `Validate failed` or `checksum mismatch` (Flyway) | An old file in `db/migration` was changed. Put the original text back. Never change the file or the history table to hide it |
| `Schema-validation: missing column` | A Java class has a field that the database does not have: add a migration (part 8) |
| `Port 8080` or `5173` is already in use | It is already running in another window. Close that one |
| `Cannot find module` in the website | Run `npm install` in `frontend` |

### Something works wrong

| Problem | Look here first |
|---|---|
| Something looks wrong (size, color, space) | The style file from part 2 |
| Looks right on a computer, wrong on a phone | Same style file, the part with `@media (max-width: 767px)` |
| A button does nothing | The page file from part 2, search for `onClick` |
| "Could not load", nothing saves | Is the backend running? Then F12 → Network as above |
| Changed in the admin, the website shows the old thing | Reload with Ctrl + F5. Still old after a minute: `src/app/api/admin/[...path]/route.ts`, `revalidateTag` |
| Wrong price or "From" price | `src/lib/catalog/product.ts`, `src/lib/formatPrice.ts` |
| Wrong photo for a gold color | First "Shown for" in the product, then part 4 |
| A photo does not show | Is the file in `backend/uploads`? Is its address in the product right? |
| "This style number is already used" | Another product has the SKU, also an archived one. `src/components/admin/products/ProductEditor.tsx`, `AdminProductService.java` |
| Product or collection page is empty | Status, category and tags of the products; then `src/lib/catalog/productQuery.ts` |
| Menu link is missing or wrong | Admin → Header → Menus; then `src/lib/catalog/siteMenus.ts` |
| Wrong "Ships by" date | `src/lib/shop/shipDate.ts`, `src/config/company.ts` |
| Wrong shipping cost | Admin → Settings, then `src/lib/shop/shipping.ts` |
| Bag shows something wrong | `src/components/cart/CartContext.tsx`, `src/lib/shop/cart.ts` |
| A form says a field is wrong | `src/lib/validators/checkout.ts`, `src/lib/validators/account.ts` |
| Customer or order data disappears on another device | `NEXT_PUBLIC_CUSTOMER_API` must be `true` in `.env.local`; restart the website |
| Password reset email does not arrive | No email service yet: the link is written in the backend window (`LoggingCustomerMailer.java`) |
| Text is not translated | The English text in the page and on the left side of `src/config/i18n/de.json` must be exactly the same |
| Google title or description of a product | `src/lib/seo/productSeo.ts` |

## 6. Admin screens

The screens are in `src/components/admin/`, their style is in `src/app/admin/admin.css`, and the menu on the left is `src/lib/admin/sidebar/navItems.ts`.

| Screen | File | Backend call |
|---|---|---|
| Products (list) | `src/components/admin/ProductsPage.tsx` | `src/lib/api/admin/products.ts` |
| Add and edit a product | `src/components/admin/products/ProductEditor.tsx` | `src/lib/api/admin/products.ts` |
| Table of metals, weights and prices | `src/components/admin/products/MetalTable.tsx` | – |
| Import Excel or CSV | `src/components/admin/ImportProductsPage.tsx`, columns and rules in `src/lib/admin/products/importProducts.ts`, Excel files are read in `src/lib/admin/utils/readXlsx.ts`. New column: also add it to `public/templates/product-import-template.xlsx` (a test compares them) | `src/lib/api/admin/products.ts` |
| Automatic description and Google text | `src/lib/admin/products/autoDescription.ts`, `src/lib/admin/products/autoSeo.ts` | – |
| Categories | `src/components/admin/CategoriesPage.tsx` | `src/lib/api/admin/categories.ts` |
| Collections | `src/components/admin/CollectionEditorPage.tsx` | `src/lib/api/admin/collections.ts` |
| Pricing | `src/components/admin/PricingPage.tsx` | `src/lib/api/admin/jewelleryPricing.ts` |
| Orders | `src/components/admin/OrdersPage.tsx`, `src/components/admin/OrderDetailPage.tsx` | `src/lib/api/admin/orders.ts` |
| Customers | `src/components/admin/CustomersPage.tsx` | `src/lib/api/admin/customers.ts` |
| Inbox and replies | `src/components/admin/InboxPage.tsx`, `src/components/admin/InboxReply.tsx` | `src/lib/api/admin/inquiries.ts` |
| Header, Home Page, Footer | `src/components/admin/pages/HeaderPage.tsx`, `src/components/admin/pages/HomePage.tsx`, `src/components/admin/pages/FooterPage.tsx` | `src/lib/api/admin/siteImages.ts`, `src/lib/api/admin/homePage.ts` |
| Menus | `src/components/admin/MenusPage.tsx` | `src/lib/api/admin/menus.ts` |
| Shipping | `src/components/admin/ShippingSettings.tsx` | `src/lib/api/admin/shipping.ts` |

Which call goes to which Java class: `frontend/src/lib/api/README.md`.

## 7. Backend

Everything is in `backend/src/main/java/com/keianluxandor/backend/`, one folder for each subject. A call goes **Controller** (address) → **Service** (the rules, most bugs are here) → **Repository** (database).

| Problem with … | Folder | Main file |
|---|---|---|
| Products on the website | `product` | `ProductService.java` |
| Products in the admin: save, archive, delete | `admin/product` | `AdminProductService.java` |
| Categories | `category`, `admin/category` | `AdminCategoryService.java` |
| Orders | `order`, `admin/order` | `OrderService.java` |
| Customers, addresses | `customer` | `CustomerAccountService.java` |
| Saved bag, wishlist | `customer` | `CustomerCartService.java`, `CustomerWishlistService.java` |
| Admin sign in | `auth`, `security` | `AdminAuthService.java`, `SecurityConfig.java` |
| Photos and videos | `media`, `admin/media` | `MediaService.java` |
| Shipping | `settings` | `ShippingSettingsService.java` |
| Dollar rate, gold rates | `settings` | `StoreSettingsService.java`, `JewelleryPricingService.java` |
| Contact, appointments, newsletter | `inquiry` | `InquiryService.java` |
| Collections and menus | `collection`, `menu` | `CollectionService.java`, `MenuService.java` |
| Banners | `banner` | `BannerController.java` |
| Text of database errors | `common` | `ApiExceptionHandler.java` |
| Settings and limits | `backend/src/main/resources` | `application.properties` |

After a backend change, stop and start the backend again. The website changes by itself, the backend does not.

## 8. Database

The tables are made by the files in `backend/src/main/resources/db/migration`. They run by themselves, in order, when the backend starts.

- **Never change or delete a file that already ran.** The backend will not start any more.
- A change = a **new** file with the next number, for example `V020__short_name.sql`. Look in the folder for the last number first.
- The owner decides about table changes: ask before you make one.
- Make a backup first: `docs/03-database/database-architecture.md` → Create a backup.
- **Never run `docker compose down -v`.** It deletes all data.

| Data | Table |
|---|---|
| Product: name, SKU, text, status | `products` |
| Versions: metal, karat, weight, price | `product_variants` |
| Photo and video links, and their gold color | `product_images` |
| Google texts and web address | `product_seo` |

All tables and columns: `docs/03-database/database-tables.md`.

Look at data without changing it:

```powershell
docker exec -it keian-postgres psql -U keian -d keian_jewellery
```

## 9. Add something new

| New … | Steps |
|---|---|
| **Page** | 1. The page `NamePage.tsx` in the right folder of `src/components`. 2. A folder in `src/app/(shop)/<address>/` with a small `page.tsx`; copy the one of About Us. 3. A link in Admin → Header → Menus. |
| **Color letter for photos** | `COLORS`, `readFileName` and `colorInAddress` in `src/lib/admin/products/mediaFiles.ts`, the table in `src/components/admin/products/PhotoNameGuide.tsx`, and a test |
| **Field of a product** | 1. New migration (part 8). 2. `Product.java`. 3. `AdminProductRequest.java`, `AdminProductResponse.java`, `AdminProductService.java`. 4. For the website also `ProductResponse.java`. 5. `src/lib/types/adminProduct.ts` and `src/components/admin/products/ProductEditor.tsx`. 6. `src/lib/catalog/normalizeProduct.ts` and the page that shows it. |
| **Backend call** | Controller and Service in the folder of the subject; who may use it in `SecurityConfig.java`; then a function in `src/lib/api/` |
| **Language** | A new file in `src/config/i18n/`, and the language in `src/lib/i18n/languages.ts` |
| **Email service** | A new class for `CustomerMailer.java`, in place of `LoggingCustomerMailer.java` |
| **Azure Blob for photos** | A new class for `MediaStorage.java`, in place of `LocalMediaStorage.java`. The addresses stay `/media/…`, the database does not change |

## 10. Change it safely

1. **Copy the file first** (Ctrl + C, Ctrl + V in VS Code), or remember that **Ctrl + Z** goes back.
2. Change **one thing**, save with **Ctrl + S**, look at the website on a computer and on a phone size (F12 → phone icon).
3. Broken? Ctrl + Z and save again.
4. Before it goes live, run in `frontend`:

| Command | Checks | Good result |
|---|---|---|
| `npm run typecheck` | Types | No text |
| `npm run lint` | Code style | 0 errors |
| `npm test` | Calculations, and that this guide names real files | All passed |
| `npm run build` | The real version | No red text |

   For the backend, run `.\mvnw.cmd test` in `backend`.

5. Write what you changed in `CHANGELOG.md`. New or moved file: also in this guide.

**Never change these by hand:** old files in `db/migration`, `node_modules`, `.next`, `package-lock.json`, `backend/target`, and files in `backend/uploads` (the products use their names).

**Never put in the code or on GitHub:** `.env` files, passwords, `JWT_SECRET`, payment or Azure keys.

**Rules that keep it easy**
- One thing, one place. Colors only in `src/app/tokens.css`, texts and settings in `src/config`, each style in the file next to its page (`Header.tsx` and `Header.css`).
- Shop code and admin code do not use each other's files.

## 11. Not built yet

This is not an error, it comes later:

- Online payment (Razorpay): `src/lib/api/payments.ts`
- Email service: password reset links are only written in the backend window
- Admin screens Offers, Coupons, Payments, Reviews, Admin Users: the screen is there, the backend is not
- Azure Blob: photos are in `backend/uploads`. Deleting a product leaves its files there

More: folder rules in `STRUCTURE.md`, every page address in `README.md`, before launch `LAUNCH-CHECKLIST.md`, list of changes in `CHANGELOG.md`, everything else in the `docs` folder.
