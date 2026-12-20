// sheet.js
// Lets a seller change products and prices in a free Google Sheet, so their
// downloaded shop shows the change without uploading the whole site again.
//
// How it works:
//  - The seller downloads a starter sheet (a CSV of their products) from the
//    editor and imports it into Google Sheets.
//  - They share the sheet as "Anyone with the link can view" and paste the link
//    into the editor. The link is saved in shop-data.js inside the download.
//  - Each time a buyer opens the shop, shop-page.js asks Google for the sheet as
//    CSV (the "gviz" CSV address, which browsers are allowed to read from any
//    site). If that works, the sheet becomes the product list. If it fails (no
//    internet, sheet made private, bad row), the products baked into the
//    download are used, so the shop never shows up empty.
//
// Rules for the sheet:
//  - One row per product. Columns: id, code, name, price, status, details, photo link,
//    then one column per product detail (named like in the editor: Brand, Size...).
//  - The id ties a row to the photos inside the download. A row with a new or
//    empty id is a new product; it can use a photo link (https://...) or none.
//  - "code" is the product code buyers' orders use (WAT-003). It must not repeat: a
//    repeated, empty or broken code gets the next free one, so orders stay clear.
//  - Deleting a row removes that product; the order of rows is the order on the page.
//
// Used by the editor (starter CSV, "Check my sheet") and by the downloaded shop.

const ShopSheet = (function () {
  const MAX_ROWS = 100;
  const TIMEOUT_MS = 6000;
  // "extra item": "yes" marks an extra (strap, care kit...) shown in its own row on the page.
  const BASE_COLS = ["id", "code", "name", "price", "status", "details", "photo link", "extra item"];

  // Turn a link to a Google Sheet into an address that returns it as CSV.
  //  - "Publish to the web" link (.../spreadsheets/d/e/<id>/pub...): the published CSV.
  //    Google serves it as plain text exactly as typed; changes show within about 5 minutes.
  //  - Normal share link (.../spreadsheets/d/<id>/edit...): Google's "gviz" CSV, which
  //    needs the sheet shared as "Anyone with the link can view". It keeps the tab the
  //    seller had open (#gid=...).
  // Returns "" if it is not a Google Sheets link.
  function csvUrl(link) {
    const s = String(link || "").trim();
    const gid = s.match(/[#&?]gid=(\d+)/);
    const pub = s.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/([A-Za-z0-9_-]{20,})\/pub(?:html)?(?:[/?#].*)?$/);
    if (pub) return "https://docs.google.com/spreadsheets/d/e/" + pub[1] + "/pub?output=csv" + (gid ? "&single=true&gid=" + gid[1] : "");
    const m = s.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]{20,})(?:[/?#].*)?$/);
    if (!m) return "";
    return "https://docs.google.com/spreadsheets/d/" + m[1] + "/gviz/tq?tqx=out:csv&headers=1" + (gid ? "&gid=" + gid[1] : "");
  }
  function isSheetLink(link) { return csvUrl(link) !== ""; }

  // ---------- CSV in and out ----------
  // A small CSV reader: handles quotes, commas and line breaks inside quotes.
  function parseCsv(text) {
    const rows = [];
    let row = [], cell = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(c => c.trim() !== ""));
  }

  function csvCell(v) {
    let s = String(v == null ? "" : v);
    // A cell starting with = + - @ would run as a formula in Sheets or Excel.
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  // The starter sheet: the seller's current products, one per row.
  function starterCsv(shop) {
    const fields = ShopConfig.fieldsFor(shop);
    const head = BASE_COLS.concat(fields.map(f => f.label));
    const lines = [head.map(csvCell).join(",")];
    shop.products.forEach(p => {
      const row = [p.id, p.code || "", p.name, p.price, p.status === "sold" ? "sold" : "available", p.details || "", "", p.extra ? "yes" : ""]
        .concat(fields.map(f => (!p.extra && p.fields && p.fields[f.key]) || ""));
      lines.push(row.map(csvCell).join(","));
    });
    return lines.join("\r\n") + "\r\n";
  }

  // ---------- reading the sheet ----------
  function str(v, max) { return String(v == null ? "" : v).trim().slice(0, max); }
  // "$1,200.50" -> 1200.5. Returns NaN if there is no number.
  function money(v) {
    const n = Number(String(v || "").replace(/[^0-9.]/g, ""));
    return String(v || "").trim() === "" ? NaN : n;
  }
  function photoLink(v) {
    const s = str(v, 500);
    return /^https:\/\/[^\s"'()<>\\]+$/.test(s) ? s : "";
  }

  // Build the product list from the sheet's rows. Returns null if the sheet does not
  // look right (no name/price columns, or no usable rows), so the caller keeps the
  // baked-in products instead.
  function productsFrom(shop, rows) {
    if (!rows || rows.length < 2) return null;
    const head = rows[0].map(h => str(h, 40).toLowerCase());
    const col = name => head.indexOf(name);
    if (col("name") < 0 || col("price") < 0) return null;
    const fields = ShopConfig.fieldsFor(shop);
    const byId = {};
    shop.products.forEach(p => { byId[p.id] = p; });
    const used = {};
    const out = [];
    // The sheet's code if it is usable and not taken by an earlier row; else the code
    // the product already had; else "" and fillCodes() below gives it the next free one.
    const codes = new Set();
    const pickCode = (typed, old) => {
      const c = [typed, old && ShopConfig.cleanCode(old.code)].find(x => x && !codes.has(x)) || "";
      if (c) codes.add(c);
      return c;
    };
    rows.slice(1, MAX_ROWS + 1).forEach((r, i) => {
      const get = name => (col(name) >= 0 ? r[col(name)] : "");
      const name = str(get("name"), 60);
      const price = money(get("price"));
      if (!name || !isFinite(price) || price < 0 || price > 10000000) return;   // skip half-filled rows
      let id = str(get("id"), 40);
      const old = id && !used[id] ? byId[id] : null;
      if (!id || used[id]) id = "s" + (i + 1);
      used[id] = true;
      const link = photoLink(get("photo link"));
      const photos = link ? [link] : (old ? old.photos || (old.photo ? [old.photo] : []) : []);
      // Extra item: the "extra item" column says so (yes / y / extra); sheets made before
      // that column existed keep what the product was.
      const extra = col("extra item") >= 0 ? /^\s*(yes|y|extra|true|x)\s*$/i.test(get("extra item") || "") : !!(old && old.extra);
      const f = extra ? {} : Object.assign({}, old ? old.fields : {});
      if (!extra) fields.forEach(fd => {
        const c = head.indexOf(fd.label.toLowerCase());
        if (c >= 0) f[fd.key] = str(r[c], 60);
      });
      out.push({
        id: id,
        code: pickCode(ShopConfig.cleanCode(get("code")), old),
        name: name,
        price: price,
        status: /^\s*(sold|sold out|no|0)\s*$/i.test(get("status") || "") ? "sold" : "available",
        photos: photos,
        photo: photos[0] || "",
        details: col("details") >= 0 ? str(get("details"), 500) : (old ? old.details : ""),
        fields: f,
        extra: extra
      });
    });
    if (!out.length) return null;
    ShopConfig.fillCodes({ type: shop.type, products: out });   // no repeats, none missing
    return out;
  }

  // Ask Google for the sheet. Resolves to { ok: true, products } or { ok: false, error }.
  // Never rejects, so a broken sheet can never break the shop.
  function fetchProducts(shop, link) {
    const url = csvUrl(link);
    if (!url) return Promise.resolve({ ok: false, error: "That is not a Google Sheets link." });
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = setTimeout(() => ctrl && ctrl.abort(), TIMEOUT_MS);
    return fetch(url, { cache: "no-store", credentials: "omit", signal: ctrl ? ctrl.signal : undefined })
      .then(res => {
        if (!res.ok) throw new Error("status " + res.status);
        const type = res.headers.get("content-type") || "";
        // A private sheet answers with a Google sign-in page, not CSV.
        if (type.indexOf("text/html") >= 0) throw new Error("private");
        return res.text();
      })
      .then(text => {
        const products = productsFrom(shop, parseCsv(text));
        return products ? { ok: true, products }
          : { ok: false, error: "The sheet needs a name and a price column, and at least one filled-in row." };
      })
      .catch(err => ({
        ok: false,
        error: err && err.message === "private"
          ? "The sheet is private. In Google Sheets, tap Share and set it to Anyone with the link can view."
          : "Could not read the sheet. Check the link, and that it is shared as Anyone with the link can view."
      }))
      .then(r => { clearTimeout(timer); return r; });
  }

  return { csvUrl, isSheetLink, parseCsv, starterCsv, productsFrom, fetchProducts };
})();
