# Security and safety

Shop Builder is a demo with no server, no login and no payments. Everything a seller
types stays in their own browser until they choose to download it. This page lists
what protects sellers, buyers and the site, what was tested, and what is still open.

Last full check: December 19, 2026 (M29).

## Reporting a problem

If you find a security problem, please open a GitHub issue that only says you found
one (no details), and I will reply with a private way to share them. Please do not
post a working attack in public.

## What protects whom

### Buyers (people visiting a shop page)

- **Seller text cannot become code.** Every piece of seller text (names, prices,
  About, FAQ, product details, Google Sheet cells) is escaped before it goes into the
  page (`esc()` in `js/render.js` and `js/dashboard.js`).
- **Only the shop's own scripts can run.** Both the editor and the downloaded shop set
  a Content Security Policy: `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`,
  `form-action 'none'`. Even if some text slipped through, an injected script would be blocked.
- **No tracking.** No analytics, ads or cookies. The cart, saved items and dashboard
  counts live in the buyer's own browser (`localStorage`). The only outside requests
  are Google Fonts and, if the seller linked one, their Google Sheet.
- **Links out are safe.** WhatsApp and Instagram links are built only from a cleaned
  phone number (digits only) or a cleaned username (letters, numbers, `.` and `_`).
  Every link that opens a new tab uses `rel="noopener noreferrer"`, so the other site
  cannot control the shop tab or see its address.
- **No payment details are ever asked for.** Orders are a message to the seller.

### Sellers

- **Backup files are checked field by field** (`sanitizeShop` in `js/store.js`): unknown
  fields are dropped, text is cut to size, colours must be `#rrggbb`, photos must be
  real JPEG/PNG/WebP data, and the file size is capped.
- **Photos are redrawn** on a canvas and saved as JPEG, so a strange image file
  cannot carry anything else along.
- **Google Sheet data is checked too** (`js/sheet.js`): only real Google Sheets links
  are accepted, rows are capped at 100, text is cut to size, photo links must be plain
  `https://` addresses, and if anything fails the shop falls back to the saved products.
- **Spreadsheet exports are safe to open.** CSV cells that start with `=`, `+`, `-` or `@`
  get a leading `'`, so Excel or Sheets will not run them as formulas.
- **The downloaded shop ships with a `_headers` file** that Netlify uses to stop other
  sites from showing the shop inside their own page (clickjacking), plus
  `nosniff`, a referrer rule and a rule that blocks camera, microphone and location.
- **Safety tips** in the editor and in `HOW-TO-PUT-ONLINE.txt`: check order messages
  against your prices (buyers can edit the text), share the Google Sheet as Viewer
  never Editor, never share passwords or login codes.

### The site and the repository

- Served over HTTPS only by GitHub Pages (with HSTS). No mixed `http://` content.
- `main` is protected: changes go through pull requests, no force pushes.
- GitHub secret scanning and push protection are on. No keys, tokens or passwords
  are in the code (checked).
- One outside library, JSZip 3.10.1 (the latest), is stored in `js/vendor/` and
  only used to *make* zip files, never to open zips from others.

## How it was tested (M29)

- Saved a shop with attack text in every field (`"><img onerror=...>`, `<script>`,
  `javascript:` photo links, broken colours) and opened the shop, product pop-up,
  cart, menu and dashboard in Chrome. Result: no injected element in the page, no
  pop-up, no console errors.
- Fed the same text through the Google Sheet reader. Result: escaped, and the bad photo
  link was rejected.
- Imported a backup with `__proto__` and `constructor` tricks. Result: no effect on
  other objects.
- Checked every link in the app and the docs: all internal links point to real files;
  all outside links go to official WhatsApp, Instagram, Google, Netlify or JSZip pages.

## Known limits (not fixed, on purpose or for later)

- **GitHub Pages cannot send custom headers**, so the demo site itself cannot block
  being shown inside another site. It has no login or payments, so the risk is low.
  Downloaded shops on Netlify are protected by `_headers`.
- **`style-src 'unsafe-inline'`** is allowed because seller colours are set as inline
  CSS variables. Colours are checked to be `#rrggbb` first.
- **Google Fonts** means Google sees each visitor's IP address. Self-hosting the fonts
  would fix that (LATER.md item 19).
- **Order messages can be edited by the buyer** before sending. There is no server to
  check them, so the seller must check prices (tip shown in the app).
