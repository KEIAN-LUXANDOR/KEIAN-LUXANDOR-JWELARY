# Customer guide

> **Last updated:** 29 Dec 2026 · This guide explains the customer-facing features of the Keian Luxandor website. Features marked **Demo** are for browser testing and are not connected to complete backend services.

## 1. Finding jewellery

Customers can explore jewellery using the website navigation and shopping features.

### Main navigation

The main menu includes:

- Jewelry
- Bead Strands
- Engagement Rings
- Wedding Rings
- Women's
- Gifts
- About Us

On a computer, hover over a menu item to open its submenu. On a phone, tap the menu item.

### Mobile navigation

Tap the menu icon (☰) to open the navigation menu.

### Shopping by metal

Customers can explore jewellery by metal:

- Yellow Gold
- Rose Gold
- White Gold
- Silver 925

### Search

Use the magnifying-glass icon in the website header.

Search uses the backend product data and supports finding products by relevant product information such as name, metal, and type.

Products are available only while the backend service is running and reachable.

### Collection filters and sorting

Collection pages provide shopping controls such as:

- Category, where applicable.
- Metal.
- Price.
- Featured products.
- Price sorting.
- Carat-weight sorting.
- Name sorting.

Available filters depend on the collection page.

**Filters** is a box on the left that opens like the **Sort** box on the right. The choices lie over the products, which always use the full width: 3 in a row, 2 on phones. On phones the filters fill the screen. **Clear all** removes them.

### Home page

From top to bottom (28 Dec 2026):

1. A thin sage green bar: Contact Us, Book an Appointment and the shipping message.
2. The banner: a full-width photo or video with "Diamonds for Every Day" at the center bottom and **Shop All Jewelry**. The menu sits over it and turns white when you point at it or scroll.
3. **Shop by Category**: Rings, Earrings, Necklaces, Bracelets, Pendants. Each name has a small arrow.
4. **Where to Start**: Engagement Rings and Gifts for Her.
5. **Pieces We Love**: products chosen by staff, 3 in a row (2 on phones). A "Something else in mind?" box with a link to Contact Us can fill the last place. With a mouse on a photo, another side of the piece shows (in every product list; not on phones).
6. **Made to Order** (ring video and three steps: You choose, We make it, We send it).
7. **Diamond Bead Strands**, with links to black and white diamond strands.
8. **Why Keian**: six short questions and answers; **More Questions** opens the FAQ.
9. **Questions? Talk to Us**: book an appointment or send a message.
10. Promises, directly above the footer: free US shipping from $500, 15-day returns, lifetime warranty, lab-grown diamonds in 9K, 14K and 18K gold.

### Collection availability

Some menu collections may not yet have their own tagged products.

- Engagement Rings and Wedding Rings show their own rings (28 Dec 2026).
- Yellow, Rose and White Gold pages show each piece in that gold; a click opens it in the same gold.
- Bead Strands, earrings, necklaces, pendants, bracelets, Silver 925 and shapes or styles without a piece show "No pieces here yet." with a link to the shop, until products are added.

Collection content will improve as the product catalogue grows.

## 2. Product pages

A product page provides information to help customers understand a jewellery piece before purchasing.

### Product information

Depending on the product, the page may display:

- Product name.
- Short description.
- Product price.
- Metal type and purity.
- Diamond details.
- Metal weight in grams.
- Diamond weight in carats.
- Metal options: first the color (Yellow, Rose or White Gold, Silver), then 9K, 14K or 18K. The price, weight and text follow the choice.
- Ring size: a panel lists every US size with its inside width in mm. The Size Guide tab in the same panel shows how to measure.
- Product photographs.

Product weight information uses these measurements:

| Field | Meaning | Unit |
|---|---|---|
| Metal weight | Weight of the gold or other metal | Grams (g) |
| Diamond weight | Total diamond weight | Carats (ct) |

Product prices are stored in INR in the backend. The website is intended to display converted prices in USD using the configured exchange rate. The complete pricing workflow should be verified before launch.

### Product photographs and videos

- Customers can browse available product photographs in the image gallery.
- Product videos play in the gallery.
- Products without a photo show a gold line drawing.

### Product Details, Shipping & Returns, Warranty & Care

Three lines beside the photo under "Made for you". A click opens each one in a panel from the right, from below on phones (29 Dec 2026).

### Metal selection

First choose the color: each color shows a small photo of the piece. Then choose **9K, 14K or 18K**. A thin line under the word shows what is chosen. The page opens in the original metal. The price, name, weight and description follow the chosen metal, also in the bag and the order.

### Ring sizes

- Ring products require a size selection before adding the item to the bag.
- **Select your size** opens a panel at the side with every US size. **Size Guide** opens the same panel on the tab that shows how to measure.

### Wishlist and shopping bag

- **Add to Bag:** Adds a selected product or variant to the shopping bag. The quantity is changed in the bag.
- **Wishlist (♡):** Provides a way to save products for later browsing.

These customer-facing shopping features should not be confused with completed order processing.

## 3. Buying and checkout

<badge color="warning">Payment not connected</badge>

Checkout creates real orders in the backend (22 Dec 2026). Payment is not connected yet, so every order waits as
**Awaiting Payment** and staff follow up.

1. Open the shopping bag using the bag icon.
2. Review selected products and quantities.
3. Click **Checkout**. Guests can check out; signed-in customers get their details filled in.
4. Enter the delivery address and choose a payment method. United States is chosen at the start; click **Country / Region** and type to pick another country.
5. Place the order. The server checks the price. Every piece is made to order, so an order is never refused because of stock.
6. See the order confirmation with the order number (e.g. KL-10001).
7. Later: pay on the payment provider's secure page, and receive confirmation emails.

```mermaid id="c8n5lw"
flowchart TD
    A["Browse jewellery"]
    B["Open product page"]
    C["Select metal or ring size"]
    D["Add to Bag"]
    E["Review shopping bag"]
    F["Checkout"]
    G["Enter delivery address"]
    H["Secure payment"]
    I["Order confirmation"]

    A --> B --> C --> D --> E --> F --> G --> H --> I
```

**Current limitation:** payment and confirmation emails are not connected yet. Don't take real orders until they are.

## 4. Customer account

Connected to the backend (22 Dec 2026):

- **Create account / Sign in** with email and password (at least 8 characters). Passwords are stored securely
  (BCrypt) and the sign-in is kept in a secure cookie for 30 days, until **Sign out**.
- **My Account:** name and phone.
- **My Orders:** every order placed while signed in, with its status.
- **Addresses:** saved delivery addresses; the default one fills in at checkout.
- **Wishlist:** saved in the account, on every device.

- **Forgot your password?** on the sign-in page sends a link to choose a new password (valid 30 minutes, one use).
  Until an email service is connected, the link appears in the backend console instead of an email.
- **Change password** in My Account → Overview. Other devices are signed out.

Not built yet: email verification and order emails.

## 5. Help and customer support

The website includes customer-support and information sections.

### Contact and assistance

- **Contact Us** page.
- **Live Chat** button.
- **Book an Appointment** in the bar above the header, on the home page and in the footer (Book a Call).

These pages and controls should be checked for working contact details and real service integration before launch.

### Footer information

The footer is sage with dark text; Sign Up is deep sage with white words (28 Dec 2026).

The footer has a **Stay in Touch** email sign-up (saved in Admin → Newsletter), social links and links to:

- FAQ.
- Return Policy.
- Warranty & Care.
- Shop with Confidence.
- Accessibility.
- Ring Guides.
- Privacy Policy.
- Terms & Conditions.
- Sitemap.

### Return policy

The website currently displays a return period of **15 days**.

This policy must be reviewed and formally confirmed by Keian before the website goes live. Do not treat the displayed period as a final approved policy until confirmation.

## 6. Current feature availability

| Feature | Current status |
|---|---|
| Homepage and navigation | Website implemented |
| Product browsing | Connected to backend product data |
| Product search | Uses backend product data |
| Collection filters and sorting | Website functionality implemented |
| Product photographs | Image gallery supported |
| Product videos | Shown in the product gallery |
| Metal selection | Website functionality implemented where variants are available |
| Ring-size selection | Website functionality implemented |
| Shopping bag | Saved in the browser, and in the account when signed in |
| Checkout | Creates real orders; payment not connected |
| Payment | Not connected to a real payment provider |
| Customer registration and sign-in | Connected to the backend |
| Customer orders | Connected to the backend |
| Saved addresses | Connected to the backend |
| Wishlist | Connected to the backend for signed-in customers |
| Contact form and appointments | Saved in Admin → Inbox; no email alert yet |
| Live chat, store locator | Not offered |

## 7. Before the website launches

The following items must be completed or verified before accepting real customers:

- [ ] Confirm all product names, descriptions, photographs, weights, and prices.
- [ ] Verify the INR-to-USD exchange-rate workflow.
- [ ] Integrate a trusted payment provider.
- [ ] Connect an email service: password reset, confirmations and order notifications.
- [ ] Confirm shipping charges and delivery rules.
- [ ] Approve the return period and return policy.
- [ ] Verify warranty, privacy, and terms-and-conditions content.
- [ ] Confirm the 9K, 14K and 18K weights with the workshop.
- [ ] Complete security and production deployment checks.

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First version. |
| 10 Dec 2026 | Added media and feature-status notes. |
| 11 Dec 2026 | Updated navigation and footer lists; clarified demo features and return-policy confirmation. |
| 14 Dec 2026 | Added search, filters, sorting, USD display, metal selection, ring-size selection, and Ring Size Guide. |
| 15 Dec 2026 | Updated product weight terminology, clarified backend and demo feature boundaries, and added customer journey and launch requirements. |
| 17 Dec 2026 | New home page layout and footer described. |
| 21 Dec 2026 | Hero banner description updated. |
| 22 Dec 2026 | Customer accounts, addresses and orders connected to the backend; payment still to come. |
| 22 Dec 2026 | Premium account pages; forgot / change password. |
| 23 Dec 2026 | New home page order and banner, 9K / 14K / 18K buttons, filter box, Signature menu removed. |
| 23 Dec 2026 | Policy pages, FAQ and guides filled; Shipping & Delivery and Warranty & Care pages added; US ring sizes 3 to 13 (dropdown), ships-by date; saved addresses can be edited and chosen at checkout. |
| 28 Dec 2026 | New colors, new product page (metal photos, ring size panel, quantity in the bag); wishlist and stock notes corrected. |
| 28 Dec 2026 | Home page changes, sage footer, gold color pages and filled engagement and wedding pages. |
| 29 Dec 2026 | Product Details, Shipping & Returns and Warranty & Care open in a side panel. |

## Your bag and wishlist on every device (23 Dec 2026)

The wishlist (hearts) works the same way as the bag described here. Sign in and your bag is saved in your account: open the website on another phone or computer, sign in, and the same pieces are there. Pieces you added before signing in are kept. When you sign out, the bag disappears from that device and comes back the next time you sign in.

## Language and shopping region (23 Dec 2026)

The button "EN · USD" in the header (in the menu on phones) changes the language (9) and the shopping region (39 countries). Prices stay in US dollars. The region sets the shipping charge and the first country at checkout. Policies, FAQ and guides are in English only.
