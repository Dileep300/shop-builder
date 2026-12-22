# Shop Builder

**▶ Open the live site: [dileep300.github.io/shop-builder](https://dileep300.github.io/shop-builder/)** (works on any phone or computer, nothing to install)

A free website builder for small sellers on Instagram and TikTok who have no website.
A seller picks a template for their product type (watches, clothing, shoes, tattoos, jewelry,
beauty, handmade, home bakes or others), customizes it, and gets a shop page. Buyers message the seller to buy.

| | |
| --- | --- |
| **Problem** | Many small sellers on Instagram and TikTok have no website, so buyers have no single page with prices, details and a way to ask to buy. |
| **Who it's for** | Small sellers with no coding skills, selling things like watches, clothes, shoes, tattoos, jewelry, beauty products, handmade goods or home bakes from their phone. |
| **What I built** | A free, phone-friendly shop builder: pick a product type, add products, and buyers tap one button to message the seller on WhatsApp or Instagram. |
| **Where it stands** | Version 1 demo is live. Next: test with real sellers and add a public shop link (see [LATER.md](LATER.md)). |

**1-minute demo** ([watch the full-quality MP4](docs/demo/shop-builder-demo.mp4), [how it was made](docs/demo/make/)):

<p>
  <img src="docs/demo/shop-builder-demo.gif" alt="A 1-minute demo made from real screen recordings: a seller picks Watches, types the shop name and city while the phone preview updates, adds a watch with photos and gets the code WAT-001, tries starter looks and the laptop view; a buyer on a phone swipes photos, saves a favourite, adds to the cart and sends the order on WhatsApp, where the message names the product by its code; then five other shop types, the seller dashboard and Download my shop" width="720">
</p>

<p>
  <img src="docs/screenshots/start-desktop.png" alt="The Shop Builder start screen: a small form on the left where you change a shop name, product and price, and the real shop page on the right that updates as you type" width="560">
</p>
<p>
  <img src="docs/screenshots/editor-desktop.png" alt="The Shop Builder editor on a computer, with the form on the left and a live phone preview of the demo watch shop on the right" width="560">
  <img src="docs/screenshots/shop-phone.png" alt="The demo watch shop as a buyer sees it on a phone, with product cards and Message seller buttons" width="220">
</p>

**Status:** Version 1 demo, finished. No login, no payments. Data is saved in the browser only.
**Live site:** [dileep300.github.io/shop-builder](https://dileep300.github.io/shop-builder/). Every shop type has a **See a demo shop** link under its tile that opens a finished, made-up shop.

## What it does

1. Pick a product type: watches, clothing, shoes, tattoos, jewelry, beauty, handmade, home bakes or **others**. Each type asks for different product details and has its own demo shop. **Others** is for anything not in the list: the seller says what they sell and names up to 3 details of their own (for example Scent, Size, Burn time).
2. Customize the shop: name, city, logo, colors, font, banner text, about text, FAQ and contact details. Two ways to edit, same shop: **Form and preview** (form on the left, live preview on the right) or **Edit on the page** (tap the words on the shop itself and type).
3. Turn page sections on or off and move them up or down with buttons.
4. Add, edit and delete products, each with up to 5 photos (buyers swipe through them on the card), name, price, a unique product code, details and Available/Sold.
5. Choose the layout: banner style, what the floating top bar shows, an announcement line, logo placement, product layout, and a ⋯ corner menu for About, FAQ and How to buy.
6. Use the seller dashboard: real numbers you can tap, a products table to search, sort, mark sold and change prices, clicks counted in this browser, and clearly labelled sample charts.
7. Watch a live preview on a phone or laptop frame.
8. Buyers tap **Message seller**: WhatsApp opens with the message already typed; Instagram opens the chat and offers a **Copy message** button.
9. Optional, free: see which products buyers order. The online shop sends each order or "ask" tap (product code and app only, no buyer details) to the seller's own Google Form; SQL and a free Data Studio dashboard turn the sheet into answers ([analysis/order-taps](analysis/order-taps/)).
10. Everything saves in the browser. Export and Import backup files keep it safe.

All shops, brands, products, names and pictures in the demo are made up. The watch pictures are drawn by the code itself, so there are no photos to license.

## How to run

**Just want to use it?** Open the live site: [dileep300.github.io/shop-builder](https://dileep300.github.io/shop-builder/). No setup needed.

**Running it on your own computer (for editing the code):** open a Terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then type `localhost:8000` into your browser's address bar. This address only works on your own computer, and only while that Terminal command is running. Press Ctrl+C in the Terminal to stop.

## Tech

Plain HTML, CSS and JavaScript. No framework, no build tools. Hosted free on GitHub Pages.

## Milestones

- [x] M0 Setup and hello page
- [x] M1 Core structure (config + storage)
- [x] M2 Shop setup form + live preview
- [x] M3 Page sections
- [x] M4 Products
- [x] M5 Message buttons
- [x] M6 Backup and storage safety
- [x] M7 Demo and launch
- [x] M8 UI/UX refresh: new start screen, numbered form cards with quick links, calmer colours and fonts
- [x] M9 Shop page refresh: a banner with "See products" and "Message seller" buttons, a 3-step "How to buy" guide, cleaner product cards, and new About, FAQ and Contact styles that follow each seller's colours and font
- [x] M10 Interactive polish: start screen with clear buttons, quick facts and a "How it works" section; product cards that lift on hover with an "Available" label; press feedback on every button; quick links that show where you are in the form; and a 30-second demo video (made with HyperFrames)
- [x] M11 Tattoo shop type and more movement: a Tattoos type that asks for style, size, body area, ink, detail level and hours, with a suggested price that explains itself (size sets the starting price; body area, ink and detail multiply it); a made-up tattoo artist demo shop with drawn flash designs; and a livelier start screen (a headline word that changes, a moving strip of shop types, sections that slide in, cards that tilt toward the pointer). Plain CSS and JavaScript, no paid tools, and all movement turns off for reduced motion
- [x] M12 Editor redesign: the screen after picking a shop type now has a heading with the shop's name, a progress card ("2 of 4 main steps done" with a Next button), a steps column that ticks off Basics, Products, Look and Contact, a friendly empty state, product cards with Available/Sold labels, a photo tile instead of the browser's file button, a two-column product editor, a green price-guide card for tattoos, one-tap colour sets and font cards, a starting look per shop type, and a floating Edit/Preview switch on phones. Plain CSS and JavaScript; all movement turns off for reduced motion
- [x] M13 Buyer shop page upgrade: each shop type gets its own look (a quiet "boutique" for watches, a "flash sheet" studio for tattoos with numbered designs and fanned flash cards, a soft "modern" look for the rest), a sticky top bar, a fact-only trust strip, and smaller product cards. New buyer features: **Add to cart** with a cart panel, a total and an optional note, sent to the seller as one WhatsApp message (or copied for Instagram), since there is no backend or online payment; a **product pop-up** with a big photo and all details; **search, filter buttons, Available only and sort**; a **heart (saved items)**; a **Share** button; and an **Open full page** button in the editor so the shop can be seen as a full website on a computer. Cart and saved items stay in the buyer's browser only. Screenshots in `docs/screenshots/shop/`
- [x] M14 Phone / Laptop preview: a switch above the live preview lets the seller choose the device. Laptop draws the shop at a real laptop width (1280 px) inside a laptop frame, shrunk to fit, so the wide layout buyers get on a computer is visible while editing. The choice is remembered in the browser; Open full page still shows it at real size. Screenshots in `docs/screenshots/preview/`
- [x] M15 Multiple photos per product: up to 5 photos each, reorder or remove them in the editor, and buyers swipe through them right on the shop card (plain CSS scroll-snap), with dots, mouse arrows and thumbnails in the product pop-up
- [x] M16 More shop types and a demo for every type: Jewelry, Beauty, Handmade and Home bakes, and a **See a demo shop** link under every type tile (9 made-up demo shops, pictures drawn by the code)
- [x] M17 Banner and layout options: banner style (solid, gradient, photo, light), text position and height, floating bar style and contents, an announcement line, logo placement and shape, product photo shape, products per row on phones, button shape and page style
- [x] M18 Basic seller dashboard: real shop numbers and a listing checklist, clicks counted in this browser only, and sample charts clearly marked as sample data until shops are online
- [x] M19 Corner menu: About, FAQ and How to buy move into a ⋯ button in a corner the seller picks (or Off to keep them on the page)
- [x] M20 Suggested design: a new shop starts with colours, font, banner, bar, layout and corner menu picked for its type (marked with a dot, one tap to go back). Shop name, banner line, About and FAQ answers start empty, with examples as hints. [Screenshots](docs/screenshots/defaults/)
- [x] M21 Starter looks: 3 complete looks per shop type (colours, heading font + text font, banner and layout), one tap each. New heading font picker with 5 extra free Google Fonts. [Screenshots](docs/screenshots/starter-looks/)
- [x] M22 Plain and honest design: "Open" product cards (no box, name and price on one line), quieter Modern look (normal-case section labels with a small mark per shop type, plain facts strip, no hover lift), a footer signed with the shop name and contact links, and a plain-words tip that flags tired words like "curated" or "premium" in the seller's own text. [Screenshots](docs/screenshots/plain-design/)
- [x] M23 Polish pass over all 9 demo shops and the editor (phone and laptop): the ⋯ button no longer covers the cart bar or the Edit/Preview switch on phones, long shop names wrap instead of being cut off, tattoo flash cards stay centred on phones and inside the page on tablets, and a starter look with one font shows its name once. No new features. [Before and after](docs/screenshots/polish/)
- [x] M24 New 30-second demo video showing the current product: 9 shop types with demo shops, suggested design and starter looks, the editor with live preview, Phone / Laptop preview, photo swipe, cart with WhatsApp checkout, the ⋯ corner menu and the seller dashboard. Made with the free HyperFrames command-line tool from real screenshots of the demo shops
- [x] M25 Fixes and analyst upgrades: a link preview picture and title when the site is shared (LinkedIn, WhatsApp, X), a green tab icon that matches the brand, an **All shop types** button to leave a demo without deleting anything, a label for the logo upload (screen readers), readable text on Sold items and the footer, **Download your data** on the dashboard (products and daily activity as CSV), and an [SQL + Python analysis on sample data](analysis/) (funnel, traffic sources, product ranking, price bands)
- [x] M26 Small moments and an Others type: a **liquid heart** when a buyer saves an item, **press and hold** to Start over (no scary pop-up, and a quick tap never deletes), cart send buttons that **fill like a progress bar and show a tick**, a ⋯ menu that **grows out of the button** that opened it, and an **Others** shop type where sellers name their own product details. All movement is skipped when the device asks for reduced motion. Ideas from a "10 high-craft transitions" reel, built in plain CSS and JavaScript
- [x] M27 Product list fix: the **Available / Sold** label no longer slides under the Mark sold / Edit / Delete buttons. When the list is narrow, or the seller uses bigger text, the buttons move to their own line under the photo, name and price, and long names show in full (up to two lines)
- [x] M28 Download my shop: once the four main steps are done, the seller downloads a **zip of their finished shop** (buyer page only, no editor) and puts it online free with **Netlify Drop**; the editor shows the steps after the download. Products and prices sit in their own file (`shop-data.js`), photos are shrunk into real image files, and the only mention of this site is a small "Made with Shop Builder" line. Optional: link a **Google Sheet** so price changes and sold items show on the live shop **without uploading again**
- [x] M29 Security and safety check: tested every seller and Google Sheet field with attack text (nothing got through), links that open a new tab now use `noopener noreferrer`, the downloaded shop gets a `_headers` file so Netlify blocks clickjacking and sniffing, and sellers get safety tips (check prices in order messages, share the sheet as Viewer only, never share login codes). Details in [SECURITY.md](SECURITY.md)
- [x] M30 Save this step: a **Save this step** button at the end of every editing step (Basics, Products, Look, Contact, Banner and layout, Page sections, FAQ). Each save keeps a copy of the whole shop for **7 days** (the last 10 saves). The seller keeps making changes and can **go back** to any save under Backup → Saved steps, then edit from there; going back first saves what they had as "Before going back", so it can be undone. After Start over, the start screen offers **Pick up where you left off**. Saves are kept in this browser only (IndexedDB, so photos don't fill the 5 MB shop storage). [Screenshots](docs/screenshots/save-steps/)
- [x] M31 Extra items: every shop type can sell **related extras** beside its main products (straps and a cleaning kit for watches, aftercare balm for tattoos, candles for bakes...). The editor has an **Extra items** box under the products, with one-tap name ideas for each type. Extras only ask for a name, price, photos and a short note. Buyers see them in their own row under the products and in a **Goes well with** list in each product's pop-up, and they go in the same cart and order message. Works with the Google Sheet (an `extra item` column) and the products CSV (`item_kind`). Every demo shop has 2 or 3 extras. [Screenshots](docs/screenshots/extras/)
- [x] M32 Interactive seller dashboard: four tabs (**Overview**, **Products**, **Activity**, **Sample**). Tap a number (Listed, Available, Sold) or a bar (like "Good") to see just those products. The new **Products** table can be searched, filtered and sorted, and the seller can mark items sold or available, change prices and open a product in the editor without leaving the dashboard. The listing checklist has **Fix** / **Show them** buttons. Activity and Sample charts switch between 7, 14 and 30 days, and numbers count up when the dashboard opens (skipped when reduced motion is on). On phones the table turns into one card per product. Clicks are now counted by the seller's own date, not the UTC date. [Screenshots](docs/screenshots/dashboard/)
- [x] M33 UI polish pass: checked all 9 demo shops on phone, tablet and laptop sizes, plus the cart, product pop-up and ⋯ menu, and fixed what looked off. The logo in a centred banner is centred again on wide screens; the top bar lines up with the page content; on phones the two banner buttons are the same width (side by side, or one full row each); banner words over a photo get a soft shade so they stay readable; in open product cards the price sits on the name's first line and the add buttons line up; the product details table has no empty box; "Back to top" lines up with the footer on phones; pale demo pictures (healing film, cotton pads) got a visible edge. No new features. Accessibility scan (axe, WCAG A/AA) clean on all 9 shops. [Before and after](docs/screenshots/ui-polish/)
- [x] M34 Product codes, city and a livelier shop page. **Codes:** every product (extra items too) gets its own code like `WAT-001`, shown on the card and in the pop-up and searchable. The seller can type their own code or tap **New code**; a code that is already used is flagged straight away and cannot be saved. The WhatsApp order and the "Ask about this" message now name products by code instead of name (`1. WAT-001 ($240)`), so the seller knows exactly which piece the buyer means. Codes also go into the Google Sheet (`code` column), the products CSV (`product_code`) and the downloaded shop; repeated or missing codes are fixed automatically when a shop, backup or sheet is loaded. **City:** a City box in Basics (pick from a list or type your own) shows with a pin under the shop name and in the footer. **Livelier page (`js/shop-life.js`):** the shop name rises in word by word, the hero art leans toward the mouse, photo banners drift slowly, a progress line fills under the top bar, products and sections slide in as you scroll, cards glide into place when you search, filter or sort, the photo flies into the bag when you add to cart, **Pick one for me** spins over the cards and opens one, and tapping a photo in the pop-up zooms in where you tapped. All movement is skipped when the device asks for reduced motion. [Screenshots](docs/screenshots/codes-city-lively/)
- [x] M35 New 1-minute demo video made from **real screen recordings** instead of still screenshots: one seller builds "Lantern Hour Vintage" step by step (type, name and city, a product with photos and its code, starter looks, phone and laptop view), then a buyer orders from a phone and the WhatsApp message arrives with the product code, followed by five other shop types, the dashboard and Download my shop. Large captions, zooms on the part that changes, a visible cursor and finger. Free tools only: Playwright, ffmpeg and HyperFrames. [How it was made](docs/demo/make/)
- [x] M36 See which products buyers order, for free. In **Put your shop online**, the seller can paste a Google Form's pre-filled link (four short-answer questions: action, code, channel, cart; the editor explains each step and has **Send a test row**). The downloaded shop then sends one row per product when a buyer taps a WhatsApp or Instagram button: `message` for "Ask about this", `order` for a sent cart (rows of one order share a random cart number). **Privacy:** only the product code, the app and the cart number go out, never the buyer's name, number, message or location; a note in the shop footer says so; browsers with Do Not Track or Global Privacy Control are not counted; the editor preview never sends. [analysis/order-taps](analysis/order-taps/) cleans the raw sheet in SQL and answers 8 questions (most wanted products, asked-but-not-ordered, WhatsApp vs Instagram, order size and extras, bought together, weekly trend, time of day) on sample data, plus a step-by-step free Data Studio (Looker Studio) dashboard. [Screenshots](docs/screenshots/order-taps/)
- [x] M37 Seller help, delivery and payment badges, Instagram fallback. **Tips:** a small **i** button next to the fields first-time sellers get stuck on, which opens the help in a pop-up over a dimmed page (Esc, × or a tap outside closes it) (shop name, city, banner, About, logo, product photos, price, details, Instagram and WhatsApp). The WhatsApp tip lists country codes with examples, and a live line under the number shows the number buyers will reach with a **Test my WhatsApp link** button, or warns when a 10-digit number looks like it is missing its country code. The Instagram box gets an "open instagram.com/yourname" check. **Ready to share?:** a checklist above Download my shop: name and About, products, photos, no $0 prices, contact, country code, plus optional city, delivery/payment and FAQ, each with a **Fix** link, and three things only the seller can check (tested the Message link, looked at the Phone preview, prices and Sold labels are right). It never blocks the download. **Badges:** three optional lines in Contact (Delivery, Payment, Returns) with one-tap ideas (Zelle, Venmo, UPI, Local pickup...). Each filled line shows as a small badge under the banner, in the Contact section and in the cart; empty lines are hidden. Buyers still pay after the chat, there is no online payment. **Instagram fallback:** under every Instagram button there is now a plain `instagram.com/<username>` profile link ("Chat not opening? Open @name on Instagram"), because `ig.me` chat links do not open on Instagram Web and may not work for every personal account. The footer and the Share text use the profile link too. **Bug fix:** in a downloaded shop with a photo banner (Clothing, Handmade and Home bakes demos), the banner photo did not load, because a relative photo path inside a CSS variable is read against `css/shop.css` (so the browser asked for `css/photos/...`). The path is now turned into a full address first. [Screenshots](docs/screenshots/seller-help/)
- [x] M38 Edit on the page: a second way to edit, next to the form. The seller taps the words on the shop itself and types; photos, sold labels and the look can be changed there too
- [x] M39 Six usability fixes from a full review. **Nothing typed is lost:** an unsaved product is kept through a refresh, and × or Cancel asks first. **Nothing is covered:** on phones and tablets the ⋯ menu sits in a solid bottom bar with the cart. The phone's **Back** button closes a pop-up instead of leaving the shop. A missing name, price or code is marked right under its box. Delivery and payment badges line up with the banner and are readable on pale banners. No shop text is smaller than 12px ([before and after](docs/screenshots/ux-fixes/phone-before-after.png))
- [x] M40 Easier to look around, build and order. Demos **open as the finished shop**, with **Edit this shop** in the bar on top, and the start page shows three real demo shops to tap. The editor **opens one step at a time** (**Show all** brings back the long form). On phones, products come 200 to 400px sooner: a shorter banner, and sort and filter behind one button. Bakes, beauty, handmade and Others shops have **quantity** in the cart, and the WhatsApp order says it (`BAK-001 x 2 ($70, $35 each)`) ([screenshots](docs/screenshots/ux-improvements/phone.png))
- [x] M41 Easier to read, and clearer for screen readers. Faint text (product codes, search and note hints, pop-up labels, the line above the shop name) now meets the 4.5 to 1 contrast rule in every demo. No editor label is smaller than 11px (the tiny drawings of each starter look are the one exception). The cart and saved buttons say how many items they hold, and each page has one main area ([before and after](docs/screenshots/small-text/before-after.png))
- [x] M42 New look for the start page, the editor and the dashboard. The first screen is now a **working example**: change a shop name, product or price and the real shop page updates beside it, with the message a buyer would send. Shop types show a product picture, and one shop can be tried in three looks. White and green, one self-hosted font (Public Sans). The rules are written down in [DESIGN.md](DESIGN.md). The shop pages buyers see are unchanged ([before and after](docs/screenshots/new-look/)). The demo video still shows the old look.
- [x] M43 Resize on the page. In **Edit on the page**, the shop name, city, banner line, delivery and payment badges and the banner buttons can each be made bigger or smaller right on the shop: tap one and a frame appears, then use **−** and **+** (steps of 10%, from 60% to 180%), drag the round handle on its corner, or **Reset**. Each part grows as a whole (text, padding and icons together), the text still wraps inside the page, and the sizes are saved with the shop (`shop.sizes`), so buyers and the downloaded shop see them too. Checked on all 9 demo shops at the smallest and biggest sizes on a phone and a laptop: no parts overlap or run off the page. [Screenshots](docs/screenshots/resize-on-page/)

## How the code is organised

- `js/config.js`: everything that differs between product types (fields, fonts, sections). Data, not code.
- `js/store.js`: the ONLY file that saves, loads, checks, exports or imports data. A database can replace its insides later.
- `js/render.js`: one template that draws any shop from its data, in the look its type asks for (config `page`).
- `js/buyer.js`: what a buyer does on the shop page: cart, saved items, search/filter/sort, product pop-up, Share. Kept in the buyer's browser only.
- `js/images.js`: shrinks photos before saving.
- `js/message.js`: cleans phone numbers and usernames, writes the message, builds the WhatsApp and Instagram links, and the Copy button.
- `js/backup-ui.js`: the storage meter and the Export / Import buttons.
- `js/step-saves.js`: the Save this step buttons and the Saved steps list (copies kept 7 days in the browser's IndexedDB; opened copies are cleaned by `ShopStore.sanitizeShop` like a backup file).
- `js/products-ui.js`: the add/edit/delete products part of the edit screen.
- `js/demo.js`: builds the made-up watch and tattoo demo shops and draws their pictures. `js/demo-more.js`: the other 7 demo shops. `js/demo-extras.js`: the extra items added to every demo shop.
- `js/design-ui.js`: the Banner and layout part of the edit screen (choices come from `ShopConfig.DESIGN_CHOICES`).
- `js/stats.js` and `js/dashboard.js`: counts buyer clicks in this browser and draws the seller dashboard.
- `js/export-csv.js`: the dashboard's Download your data buttons (products and daily activity as CSV files).
- `analysis/`: SQL and Python on sample data (see [analysis/README.md](analysis/README.md)).
- `js/shop-life.js`: movement and small extras on the buyer's page (reveals, progress line, fly to cart, Pick one for me, photo zoom). Also copied into the downloaded shop. Skipped under reduced motion.
- `js/start.js`: the live example, the buyer's message and the three looks on the start screen. It uses the same code as real shops (`render.js`, `message.js`).
- `js/motion.js`: sections slide in on the start screen. Runs only if the device does not ask for reduced motion.
- `js/app.js`: connects the form, preview and saving.
- `js/edit-on-page.js` and `css/edit-on-page.css`: the Edit on the page way of editing. `render.js` marks every editable text with `data-edit` (only when asked with `renderShop(shop, { edit: true })`, never for buyers or the downloaded shop); this file makes those texts typeable and saves them into the same shop data as the form.
- `js/seller-help.js`: the Tip buttons, the WhatsApp/Instagram checks, the idea chips for Delivery, Payment and Returns, and the Ready to share? checklist.
- `js/download.js`: Download my shop. Builds the zip in the browser with [JSZip](https://stuk.github.io/jszip/) (free, MIT licence, `js/vendor/`). `js/online-ui.js`: the Put your shop online part of the editor. `js/shop-page.js`: starts the downloaded shop (not used by the editor).
- `js/order-taps.js`: optional. Sends one small row (action, product code, app, random cart number) to the seller's own Google Form when a buyer taps WhatsApp or Instagram on the downloaded shop. No buyer details. Not used by the editor's preview.
- `js/sheet.js`: reads products and prices from the seller's Google Sheet (as CSV), and makes the starter sheet. If the sheet cannot be read, the shop uses the products in `shop-data.js`.
- `css/shop.css`: styles for the shop page buyers see. It uses only the seller's colours and font, and changes layout by the width of the shop itself (container queries), so the same styles fit the phone preview and a full page later. `css/builder.css`: styles for the editing screen and the dashboard. `css/start.css`: the start screen and the top bar. `css/fonts/`: the builder's own font.

## Try it in 10 minutes (timing test)

Open the live link on your phone, start a stopwatch, and see how far you get:

1. Pick **Watches**. Enter a shop name, banner text and about text. (2 min)
2. Pick colors and a font, and upload a logo. (1 min)
3. Add 3 products with photos from your phone. (4 min)
4. Enter your WhatsApp number (with country code) and Instagram username. (1 min)
5. Tap **Preview** and press **Message seller** on a product. WhatsApp should open with the message typed. (1 min)

Write down where you got stuck. That list is the first thing to fix.

## Testing with a real seller

- Give them the live link and watch them without helping. Note every question they ask.
- Remind them the shop lives only in their browser. Ask them to press **Export backup** at the end.
- Tell them there is no public link for buyers yet. For now they show the preview or share screenshots. A public link per seller is the first item in LATER.md.

## Free hosting limits (GitHub Pages, checked in the official docs)

- Site and repo: about 1 GB maximum. Bandwidth: 100 GB per month (soft). Builds: 10 per hour (soft). A deploy times out after 10 minutes.
- Static files only: no server, no database, no login. Free accounts need a public repo.

## Backups and safety

See [SECURITY.md](SECURITY.md) for what protects buyers, sellers and the site, and how it was tested.

- **Save this step** keeps a copy of the shop in this browser for 7 days, to go back to while editing. It is not a backup: clearing browser data removes it too.
- **Export backup** downloads a `.json` file with the whole shop (photos included). **Import backup** reads one back, after asking you to confirm.
- Imported files are never trusted: every field is checked and cleaned (colours, fonts, photos, text lengths, number of products), and anything unknown is dropped.
- The page has a content rule (CSP) so only its own scripts can run and only Google Fonts load from outside.
- The storage meter assumes the cautious limit of about 5 MB that most browsers allow per site.

## Publishing checklist (safe to repeat every time)

1. `git status` shows nothing unexpected (only project files, no `.env`, keys, or personal documents).
2. `git diff origin/main..main --stat` lists exactly the files you expect.
3. Push with `git push`. When asked for a password, paste a GitHub **token**, never your account password.
4. Never put a token, password, or API key in any file, commit message, or the README.
5. After publishing, check the live page, then delete or let expire any token you made.

## What I learned

- M0: A Git repo tracks changes; GitHub Pages serves the files in it as a website.
- M1: Keeping differences between product types in one config file means one template can serve all of them. Text typed by a seller must be escaped before going into the page.
- M2: A form can update one plain data object as you type, and the preview just redraws from that object. Text colour must be chosen from the background colour or it can become unreadable.
- M3: The page order is just the order of a list in the data. Moving a section means swapping two items, then redrawing. When a list of inputs is rebuilt on every keystroke you lose your cursor, so only rebuild on add or delete.
- M4: A change that can fail (storage full) should be saved first and undone if it fails, so the seller never loses data. The big text box means "Description" for General (now Others) and "Details" for the other types, set in the config.
- M5: WhatsApp has an official link that pre-fills the message (`wa.me/<number>?text=...`). Instagram's official `ig.me/m/<username>` link opens a chat but cannot pre-fill text, and is not supported on Instagram Web, so the page offers a Copy message button.
- M6: Data that comes from outside (a backup file) must be checked field by field, even if you made the file yourself. A save that can fail should never lose the old data.
- M7: Test on a real small phone width (320 px) and make tap targets big enough. Drawn images made by code avoid any photo licence worry.
- M9: A shop page must look good in any colours a seller picks, so lines and soft fills are mixed from the seller's own text colour (`color-mix`) instead of fixed greys. Buttons that only scroll the page are buttons, not links, so the page address never changes.
- M10: Component libraries such as 21st.dev are written for React and Tailwind, but the useful part is the layout and the motion, which plain CSS can copy. Every animation is switched off for people who ask their device for reduced motion. A demo video can be made from HTML too (HyperFrames renders a web page to MP4), so it reuses the real screenshots.
- M11: A pricing rule can live in the config as data (a starting price per size, a multiplier per body area, ink and detail level), so a new type gets a price guide without new code. Showing the working ("Large $450 x Ribs 1.3 ...") makes a suggested price easier to trust. Movement should add meaning, not hide content: with reduced motion asked for, the page shows the same content standing still.
- M13: A shop feels "made for you" when the layout matches what is sold (a boutique for watches, a flash sheet for tattoos), and the differences can still live in config as data. Without a backend, a cart can still be useful: it turns into one clear message for the seller.
- M25: A shared link shows a preview only if the page has Open Graph tags (`og:title`, `og:image` and so on), and the image needs a full web address. Data a seller types can become a formula when opened in a spreadsheet, so CSV cells that start with `=`, `+`, `-` or `@` get a leading `'`. Sample data must say it is sample data everywhere it appears.
- M26: An animation is only worth adding if it tells the user something: the heart says "saved", the progress button says "it worked", the hold says "this deletes". To find where a menu should grow from, measure the button that opened it, and remember that a scaled preview needs the numbers scaled back. Renaming a type on screen (General to Others) does not need a new saved key, so old shops keep working.
- M27: A layout can look fine at normal text size and break when someone zooms or uses larger text. Measuring the breakpoint in `em` inside a container query makes the layout switch based on how much text fits, not on screen pixels.
- M28: Keeping the data (products and prices) in a different file from the page code is what makes cheap updates possible: the page can read new prices from a Google Sheet while the photos and code stay put. A fallback matters: if the sheet cannot be read, buyers still see the last saved products instead of an empty page. Free hosting has limits (Netlify Free counts each upload), so the update path should avoid re-uploading.
- M29: Security for a site with no server is mostly about one rule: never trust text that comes from outside (a seller, a backup file, a spreadsheet). Escape it before it goes into the page, check it field by field, and add a Content Security Policy so that even a mistake cannot run a script. Some protections (like blocking other sites from framing the page) need server headers, which GitHub Pages cannot set but Netlify can.
- M31: A new kind of item does not always need a new kind of data. Extras are products with one flag (`extra: true`), so the cart, the Google Sheet, the download and the order message work without changes; only the places that show or count items needed to tell the two apart.
- M32: A dashboard becomes useful when every number leads somewhere: tapping "Sold" should show the sold items, and a checklist item should take you to the fix. Keeping one "state" object (tab, filters, sort, day range) and redrawing from it keeps the screen simple, and putting the keyboard focus back after each redraw means a seller can change prices one after another without losing their place.
- M33: Polish is found by looking, not by adding. Going through every demo at three screen sizes found small layout bugs (a logo that slid left, buttons of different widths, a price floating halfway down a wrapped name) that no single feature change would have shown. Before/after screenshots make each fix easy to check.
- M34: A rule like "codes can never repeat" has to hold everywhere data comes in, not only in the form: the editor blocks a taken code, but backups, old shops, demo extras and Google Sheet rows are fixed by one shared function (`ShopConfig.fillCodes`) when they load. Movement made the page feel alive only when it answered something the buyer did (add, filter, pick), and it plays once instead of on every redraw while the seller types.
- M35: A demo video is easier to follow when it tells one story (one seller, one product, one order) than when it lists every feature. Real recordings show that the product works; zooming in on the part that changes keeps small UI text readable, and typing can be sped up without losing what happened.
- M36: "No server" did not mean "no data": a Google Form is a free, append-only table that anyone can write to and only the seller can read, which is exactly what click counting needs. Deciding what NOT to collect came first (no buyer details at all), and the pre-filled link trick (the seller types the column names as answers) let the app find the form's hidden field ids without asking the seller to read page source.
- M37: Most first-time seller mistakes are small and predictable (a phone number without its country code, a product left at $0, a photo missing), so the best help sits right next to the field and checks the actual data, instead of a long guide. Optional fields must disappear completely when empty, or the shop looks unfinished.
- M38: Some sellers think in forms, others want to point at the thing they want to change. Drawing the same page with "editable" marks, instead of building a second editor, kept one source of truth: both ways read and write the same shop data, and the buyer's page code stays the same.
- M43: Resizing is easier to get right as a few steps (- / + and a handle) than as free dragging: every size stays inside a safe range, so a seller can never make the name so big that it breaks the page.
- M12: A long form feels lighter when it shows progress and the next step, and when each type starts with a good-looking default instead of a blank one. Words should follow the shop type ("Add a design" for tattoos, "Add a watch" for watches), which the config already knows, so no new if-statements were needed.

## Message button links (checked in the official docs)

- WhatsApp: https://faq.whatsapp.com/5913398998672934
- Instagram: https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ig-me-links

See [LATER.md](LATER.md) for what the real version will need.
