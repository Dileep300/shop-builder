# Shop Builder

A free website builder for small sellers on Instagram and TikTok who have no website.
A seller picks a template for their product type (watches, clothing, shoes, general),
customizes it, and gets a shop page. Buyers message the seller to buy.

**Status:** Version 1 demo, in progress. No login, no payments. Data is saved in the browser only.

## How to run

Open a Terminal in this folder and run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. Press Ctrl+C in the Terminal to stop.

## Tech

Plain HTML, CSS and JavaScript. No framework, no build tools. Hosted free on GitHub Pages.

## Milestones

- [x] M0 Setup and hello page
- [x] M1 Core structure (config + storage)
- [ ] M2 Shop setup form + live preview
- [ ] M3 Page sections
- [ ] M4 Products
- [ ] M5 Message buttons
- [ ] M6 Backup and storage safety
- [ ] M7 Demo and launch

## How the code is organised

- `js/config.js`: everything that differs between product types (fields, fonts, sections). Data, not code.
- `js/store.js`: the ONLY file that saves or loads data. A database can replace its insides later.
- `js/render.js`: one template that draws any shop from its data.
- `js/app.js`: starts the app.
- `css/shop.css`: styles.

## Free hosting limits (GitHub Pages, checked in the official docs)

- Site and repo: about 1 GB maximum. Bandwidth: 100 GB per month (soft). Builds: 10 per hour (soft). A deploy times out after 10 minutes.
- Static files only: no server, no database, no login. Free accounts need a public repo.

## What I learned

- M0: A Git repo tracks changes; GitHub Pages serves the files in it as a website.
- M1: Keeping differences between product types in one config file means one template can serve all of them. Text typed by a seller must be escaped before going into the page.

See [LATER.md](LATER.md) for what the real version will need.
