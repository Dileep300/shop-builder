// download.js
// "Download my shop": builds a zip the seller can put online anywhere.
//
// What is in the zip:
//   index.html            the buyer page only (no editor), with the shop's name as title
//   shop-data.js          the seller's texts, products and prices (kept apart from the
//                         page code, so products can change without touching the page)
//   photos/               every photo as a real image file, shrunk on the way out
//   css/shop.css          the shop page styles (same file the live preview uses)
//   js/...                config, message, buyer, shop-life, render, sheet, order-taps and shop-page scripts
//   HOW-TO-PUT-ONLINE.txt the same steps the editor shows after the download
//
// The zip is made in the browser with JSZip (free, MIT licence, js/vendor/). It is
// loaded only when the seller presses the button. Nothing is uploaded anywhere.

const ShopDownload = (function () {
  // Files copied from this site into the zip, as they are.
  const PAGE_FILES = ["css/shop.css", "js/config.js", "js/message.js", "js/buyer.js", "js/shop-life.js",
    "js/render.js", "js/sheet.js", "js/order-taps.js", "js/shop-page.js"];

  // Photo sizes in the download (longest side in pixels). A phone screen is about
  // 1200 pixels wide at most, so bigger photos only make the shop slower.
  const PHOTO_MAX = 1200, BANNER_MAX = 1800, LOGO_MAX = 512;
  const QUALITY = 0.78;

  let zipLoaded = null;
  function loadJsZip() {
    if (window.JSZip) return Promise.resolve();
    if (!zipLoaded) {
      zipLoaded = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "js/vendor/jszip.min.js";
        s.onload = resolve;
        s.onerror = () => { zipLoaded = null; reject(new Error("Could not load the zip tool. Check your internet and try again.")); };
        document.head.appendChild(s);
      });
    }
    return zipLoaded;
  }

  // ---------- helpers ----------
  function esc(v) {
    return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  // "Night Moth Tattoo!" -> "night-moth-tattoo"
  function slug(text, fallback) {
    const s = String(text || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
    return s || fallback;
  }
  function fileName(shop) { return slug(shop.name, "my-shop") + "-shop.zip"; }

  // A data: URL photo as raw bytes.
  function dataUrlBytes(url) {
    const b64 = url.slice(url.indexOf(",") + 1);
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function typeOf(url) { const m = /^data:image\/(jpeg|png|webp)/.exec(url); return m ? m[1] : ""; }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("bad image"));
      img.src = url;
    });
  }
  function canvasBlob(canvas, type, quality) {
    return new Promise(resolve => canvas.toBlob(b => resolve(b), type, quality));
  }

  // Shrink one photo. Returns { bytes, ext, before, after }. Keeps whichever is
  // smaller: the shrunk copy or the original. PNG logos stay PNG (they may be see-through).
  async function shrink(url, maxSide) {
    const original = dataUrlBytes(url);
    const kind = typeOf(url);
    const keepPng = kind === "png" && maxSide === LOGO_MAX;
    const ext = keepPng ? "png" : "jpg";
    try {
      const img = await loadImage(url);
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!keepPng) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await canvasBlob(canvas, keepPng ? "image/png" : "image/jpeg", QUALITY);
      const sameKind = (kind === "jpeg" && ext === "jpg") || (kind === "png" && ext === "png");
      if (blob && (!sameKind || blob.size < original.length)) {
        return { bytes: new Uint8Array(await blob.arrayBuffer()), ext, before: original.length, after: blob.size };
      }
    } catch (e) { /* fall through: use the photo as it is */ }
    const asIs = kind === "png" ? "png" : kind === "webp" ? "webp" : "jpg";
    return { bytes: original, ext: asIs, before: original.length, after: original.length };
  }

  // ---------- the shop data ----------
  // A copy of the shop with every photo swapped for a file in photos/. The same
  // photo used twice (a cover is also photo 1) is written once.
  async function withPhotoFiles(shop, zip, onStep) {
    const data = JSON.parse(JSON.stringify(shop));
    delete data.isDemo; delete data.lookKept;
    const files = new Map();   // data URL -> "photos/name.jpg"
    const totals = { before: 0, after: 0, count: 0 };

    async function file(url, base, maxSide) {
      if (!url || url.indexOf("data:image/") !== 0) return url || "";
      if (files.has(url)) return files.get(url);
      let name = base, n = 2;
      const taken = new Set(files.values());
      const r = await shrink(url, maxSide);
      while (taken.has("photos/" + name + "." + r.ext)) name = base + "-" + n++;
      const path = "photos/" + name + "." + r.ext;
      zip.file(path, r.bytes);
      files.set(url, path);
      totals.before += r.before; totals.after += r.after; totals.count++;
      if (onStep) onStep(totals.count);
      return path;
    }

    data.logo = await file(data.logo, "logo", LOGO_MAX);
    if (data.design) data.design.bannerPhoto = await file(data.design.bannerPhoto, "banner", BANNER_MAX);
    for (const p of data.products) {
      const base = slug(p.name, "product");
      const list = Array.isArray(p.photos) && p.photos.length ? p.photos : (p.photo ? [p.photo] : []);
      const out = [];
      for (let i = 0; i < list.length; i++) out.push(await file(list[i], base + "-" + (i + 1), PHOTO_MAX));
      p.photos = out;
      p.photo = out[0] || "";
    }
    return { data, totals };
  }

  function dataFile(data) {
    return "// shop-data.js\n" +
      "// Your shop's texts, products and prices. The page (index.html) reads this file.\n" +
      "// Made by Shop Builder on " + new Date().toISOString().slice(0, 10) + ".\n" +
      "// If you linked a Google Sheet (sheetUrl below), the products and prices in the\n" +
      "// sheet are shown instead, and the products here are only used when the sheet\n" +
      "// cannot be read.\n" +
      "window.SHOP_DATA = " + JSON.stringify(data, null, 2) + ";\n";
  }

  // ---------- the page ----------
  function pageHtml(shop) {
    const name = ShopConfig.displayName(shop);
    const about = (shop.bannerText || shop.aboutText || "").trim().slice(0, 160);
    const bg = /^#[0-9a-fA-F]{6}$/.test(shop.colors.background) ? shop.colors.background : "#ffffff";
    const fonts = document.querySelector('link[href^="https://fonts.googleapis.com/css2"]');
    const fontLink = fonts ? `\n  <link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  <link href="${esc(fonts.getAttribute("href"))}" rel="stylesheet">` : "";
    // Content rule: only this shop's own scripts run. Photos may also come from https
    // links in the seller's Google Sheet, and the sheet itself is read from Google.
    // docs.google.com is also where order taps go, if the seller linked a Google Form.
    const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src https://fonts.gstatic.com; img-src 'self' data: https:; " +
      "connect-src https://docs.google.com https://*.googleusercontent.com; " +
      "object-src 'none'; base-uri 'self'; form-action 'none'";
    const icon = shop.logo ? `\n  <link rel="icon" href="${esc(shop.logo)}">` : "";
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(name)}</title>
  <meta name="description" content="${esc(about || name)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(name)}">
  <meta property="og:description" content="${esc(about || name)}">
  <meta name="theme-color" content="${esc(bg)}">
  <meta http-equiv="Content-Security-Policy" content="${csp}">${icon}${fontLink}
  <link rel="stylesheet" href="css/shop.css">
  <style>html, body { margin: 0; background: ${bg}; } #shop-root { min-height: 100vh; }</style>
</head>
<body>
  <div id="shop-root"><noscript><p style="padding:1rem">Please turn on JavaScript to see this shop.</p></noscript></div>
  <script src="js/config.js"></script>
  <script src="js/message.js"></script>
  <script src="js/buyer.js"></script>
  <script src="js/shop-life.js"></script>
  <script src="js/render.js"></script>
  <script src="js/sheet.js"></script>
  <script src="js/order-taps.js"></script>
  <script src="shop-data.js"></script>
  <script src="js/shop-page.js"></script>
</body>
</html>
`;
  }

  const GUIDE_TEXT = `HOW TO PUT YOUR SHOP ONLINE (free)
===================================

Look first: open index.html in this folder to see your shop.
(Unzip the file first if your computer has not done it already.)

Put it online with Netlify Drop (free):
1. Go to https://app.netlify.com/drop
2. Drag this zip file, or the unzipped folder, onto the page.
3. Netlify gives you a link that ends in .netlify.app.
   Until you claim it, the link is locked with a password.
4. Claim it: sign up for a free Netlify account (email or Google)
   and press Claim. Then the link is public and stays online.
5. Optional: in Netlify, open Site configuration, then Change site name,
   to get a link like your-shop-name.netlify.app.
6. Put the link in your Instagram or TikTok bio.

Good to know (checked December 2026):
- Netlify's Free plan has 300 credits a month. Each new upload uses
  15 credits, and visitors use a little too. So do not upload again
  for every small change.
- To change prices and products without uploading again, link a
  Google Sheet in Shop Builder (Extras > Put it online) before you download.
- To change something else (photos, colours, texts), edit the shop in
  Shop Builder, download again, and drag the new folder onto your site's
  Deploys page in Netlify.
- Your products and prices are in shop-data.js. The page code is in
  index.html, css/ and js/.
- Keep the _headers file. Netlify reads it and sends extra safety rules
  with your page (for example, other sites cannot show your shop inside
  theirs to trick buyers).

Stay safe:
- Orders arrive as a normal WhatsApp or Instagram message, and a buyer
  can change the text before sending. Always check the items and prices
  against your own shop before you accept money or send anything.
- Share your Google Sheet as "Anyone with the link" with Viewer access.
  Never Editor: anyone with an edit link could change your prices.
- Never send anyone your Netlify, Google or Instagram password or a
  login code, even if the message looks like it comes from support.
`;

  // Safety rules Netlify sends with every file of the shop (Netlify reads a file
  // named _headers in the uploaded folder). GitHub Pages and opening the file on a
  // computer ignore it, so nothing breaks there.
  //  - frame-ancestors / X-Frame-Options: no other site can show the shop inside
  //    its own page (a trick called clickjacking).
  //  - nosniff: browsers treat each file only as what it says it is.
  //  - Referrer-Policy: other sites see only the shop's address, never the full page path.
  //  - Permissions-Policy: the shop never asks for the camera, microphone or location.
  const HEADERS_TEXT = `/*
  Content-Security-Policy: frame-ancestors 'none'
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
`;

  // ---------- build ----------
  // onStep(message) reports progress. Resolves to { blob, name, totals }.
  async function build(shop, onStep) {
    const say = onStep || function () {};
    say("Getting ready…");
    await loadJsZip();
    const zip = new JSZip();

    say("Copying the page…");
    const texts = await Promise.all(PAGE_FILES.map(f =>
      fetch(f, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("Could not copy " + f + "."); return r.text(); })));
    PAGE_FILES.forEach((f, i) => zip.file(f, texts[i]));

    say("Shrinking photos…");
    const { data, totals } = await withPhotoFiles(shop, zip, n => say("Shrinking photos… " + n));
    zip.file("shop-data.js", dataFile(data));
    zip.file("index.html", pageHtml(data));
    zip.file("HOW-TO-PUT-ONLINE.txt", GUIDE_TEXT.replace(/\n/g, "\r\n"));
    zip.file("_headers", HEADERS_TEXT);

    say("Making the zip…");
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } });
    return { blob, name: fileName(shop), totals };
  }

  // Build and save the zip. Resolves to { name, totals, size }.
  async function download(shop, onStep) {
    const r = await build(shop, onStep);
    const url = URL.createObjectURL(r.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = r.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return { name: r.name, totals: r.totals, size: r.blob.size };
  }

  return { build, download, fileName };
})();
