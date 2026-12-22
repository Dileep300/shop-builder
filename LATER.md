# LATER: changes needed for the real version

Each item: why, what must change, how hard.

## 1. Login for sellers
- **Why:** Right now data lives in one browser. A real seller needs to open their shop from any device.
- **Must change:** Add accounts (email login), and send saved data to a server instead of only the browser.
- **Difficulty:** Medium.

## 2. Database
- **Why:** Browser storage is about 5 MB and can be wiped by the user.
- **Must change:** Replace the code in the one storage file with calls to a database. The rest of the app should not need to change (this is why storage lives in one place).
- **Difficulty:** Medium.

## 3. A public link per seller (most important for real sellers)
- **Why:** Buyers need a link like `site.com/their-shop`. Today the shop only exists inside the seller's browser.
- **Must change:** Store shops on a server, and add a page that loads a shop by its name or id.
- **Difficulty:** Medium to hard (needs a server or a backend service).

## 4. Photo storage
- **Why:** Photos are shrunk and kept inside browser storage in the demo.
- **Must change:** Upload photos to a file storage service and save only the link.
- **Difficulty:** Medium.

## 5. Payments
- **Why:** Buyers message the seller today. Online payment would remove the back-and-forth.
- **Must change:** Add a payment provider, orders, and tax/refund rules.
- **Difficulty:** Hard.

## 6. Other currencies and languages
- **Why:** The demo is dollars and English only.
- **Must change:** Currency setting per shop; translate screen text.
- **Difficulty:** Easy (currency), medium (languages).

## 7. Instagram pre-filled message and desktop
- **Why:** The official `ig.me/m/<username>` link opens a chat but cannot pre-fill text, and is not supported on Instagram Web. It is documented for business accounts, so it may not work for every personal account.
- **Must change:** The demo uses a Copy message button. Real fix: test with real sellers; consider also showing an `instagram.com/<username>` profile link as a fallback, or the Instagram messaging API (needs a business account and app review).
- **Update (M37):** Done for the fallback: every Instagram button now has a plain `instagram.com/<username>` profile link under it ("Chat not opening? Open @name on Instagram"), and the footer and Share text use the profile link. Still to do: test `ig.me` with real sellers' personal accounts; the messaging API stays a later option.
- **Difficulty:** Easy (fallback link) to hard (API).

## 8. Photo and logo size limits
- **Why:** Photos are shrunk to about 1000 px and stored as text in the browser (about 5 MB total).
- **Must change:** Move to file storage (see item 4); then the limit goes away.
- **Difficulty:** Medium.

## 9. Private data and spam
- **Why:** Once shops are public, sellers' contact details are visible to anyone, and bots may spam them.
- **Must change:** Rate limits and a report button; consider letting sellers hide the phone number behind the Message button.
- **Difficulty:** Medium.

## 10. Message tracking
- **Why:** Sellers cannot see which products buyers ask about; the buttons just open WhatsApp or Instagram.
- **Update (M36):** Done for free, without a server. A seller can link their own Google Form; the downloaded shop sends one row per tap (action, product code, app, random cart number, no buyer details) and the form's Google Sheet feeds SQL and a free Data Studio dashboard ([analysis/order-taps](analysis/order-taps/)).
- **Limits left:** Posting to a Google Form's `formResponse` address is widely used but not an official Google API, so Google could change or block it. Ad blockers may stop some rows, and a tap is interest, not a sale (the buyer may not press Send). Anyone who finds the form could add fake rows, so the numbers are a guide, not accounting.
- **Must change (later):** With a real server (items 1 to 3), count taps there, link them to real orders (item 16), and drop the form.
- **Difficulty:** Done (form); medium (server).

## 11. Stronger security headers
- **Why:** GitHub Pages cannot set custom HTTP headers. The demo uses a content rule in the page itself, which cannot stop other sites embedding the page (clickjacking).
- **Must change:** Host somewhere that allows headers (a real server, or a static host with header settings) and set a full Content-Security-Policy and `frame-ancestors`.
- **Difficulty:** Easy once on a real host.

## 12. Backups for non-technical sellers
- **Why:** A seller must remember to export a backup, and clearing browser data deletes the shop.
- **Must change:** Login plus a database (items 1 and 2) makes backups automatic. Until then, remind sellers to export, for example after every few changes.
- **Difficulty:** Easy (reminder), medium (automatic).

## 13. A shop page buyers can open
- **Why:** In the demo, the shop page only exists inside the seller's browser (the Preview). A buyer cannot open it from an Instagram bio link. This is the biggest gap between the demo and a real product.
- **Must change:** Needs items 1, 2 and 3: login, a database, and a page that loads a shop by its name.
- **Update (M28):** Partly solved without a server: sellers can download their shop and host it free (Netlify Drop), and keep prices in a Google Sheet. A hosted link per seller still needs items 1 to 3.
- **Difficulty:** Medium to hard.

## 14. Seller guidance
- **Why:** First-time sellers may not know what a country code is, or how to photograph a product.
- **Must change:** Short tips next to fields, a sample-message editor, and a checklist before sharing the shop.
- **Update (M37):** Done: Tip buttons next to confusing fields (country codes with examples, photo, price and About tips), a live WhatsApp check with a Test link and a missing-country-code warning, and a Ready to share? checklist above Download my shop. Still open: a sample-message editor (let sellers change the words of the WhatsApp message), and testing the tips with real first-time sellers.
- **Difficulty:** Easy.

## 15. Accessibility and testing
- **Why:** The demo was checked by hand and with scripts only. Screen-reader use and slow phones were not tested.
- **Must change:** Test with a screen reader, add alt text for photos, and test on older phones.
- **Difficulty:** Medium.

## 16. Real cart, orders and saved items across devices
- **Why:** The cart and the saved items (heart) live in the buyer's browser only, and "checkout" is a WhatsApp message (or a copied message for Instagram). The seller does not get an order list, and nothing reserves an item.
- **Must change:** With a server (see 1 to 3): save orders, mark items as reserved when a buyer sends one, and let buyers keep saved items across devices. Payments are item 5; a public shop page is item 13.
- **Difficulty:** Medium (orders), hard (with payments).

## 17. Delivery and payment info on the shop
- **Why:** Buyers often ask "do you ship to me?" and "how do I pay?" before they message.
- **Must change:** Three optional seller fields (ships to, payment methods, returns) shown as small badges on the shop and in the cart.
- **Update (M37):** Done: Delivery, Payment and Returns lines in Contact, with one-tap ideas. Filled lines show as badges under the banner, in Contact and in the cart; empty lines are hidden. Payment is still agreed in the chat (no online payment, see item 5).
- **Difficulty:** Easy.

## 18. Google Sheet prices: known limits
- **Why:** M28 lets the downloaded shop read products and prices from a Google Sheet shared as "Anyone with the link can view" (Google's gviz CSV address).
- **Limits:** Google guesses one type per column; a column that mixes numbers and words (Size: 8, 9, M) can come back with the minority values blank. The sheet must stay viewable by anyone with the link. New products from the sheet can only use a photo link, not an uploaded photo. Changes can take a few minutes to show.
- **Must change (later):** Test with real sellers; if mixed columns bite, recommend File > Share > Publish to web (CSV), which `sheet.js` already accepts, or move to a real database with a seller login (items 1 and 2).
- **Difficulty:** Easy (docs) to medium (database).

## 19. Self-host the fonts
- **Started in M42:** the builder's own font (Public Sans) is self-hosted. The shop fonts are still to do.
- **Why:** The pages load fonts from Google Fonts, so Google sees each visitor's IP address. Some buyers (and EU privacy rules) prefer no third-party requests.
- **Must change:** Download only the fonts in use (as `.woff2`, all are open licence), put them in `fonts/`, and point the CSS and the Content Security Policy at `'self'`. Also lets the downloaded shop work fully offline.
- **Difficulty:** Easy to medium (many font choices).

## 20. Quantity in the order counts and in stock
- **Why:** Since M40, buyers can order more than one of an item in bakes, beauty, handmade and Others shops. The WhatsApp message has the number, but the Google Form rows (item 10) still count each item once, and sellers cannot say how many they have left.
- **Must change:** Add an optional "quantity" question to the form and to the SQL in `analysis/order-taps`; add an optional stock number per product.
- **Difficulty:** Easy to medium.
