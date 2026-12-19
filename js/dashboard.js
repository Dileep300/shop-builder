// dashboard.js
// The seller's dashboard: a first, basic version (a framework to build on).
//
// It has three parts, and each one says plainly where its numbers come from:
//  1. "Your shop right now"  - REAL, worked out from the shop itself (products, prices, sold).
//  2. "Activity on this device" - REAL but LOCAL: clicks counted by stats.js in this
//     browser only, so today mostly the seller's own clicks while previewing.
//  3. "What it could look like online" - SAMPLE DATA, made up, clearly labelled.
//     It shows the charts a real dashboard could have once shops are online.
//
// It uses `shop` and `$` from app.js. It loads last, so everything else exists.

const ShopDashboard = (function () {
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  const money = n => ShopConfig.formatPrice(Math.round(n * 100) / 100);
  const pct = (a, b) => b ? Math.round(a / b * 100) + "%" : "0%";

  // ---------- small building blocks ----------
  function tile(label, value, note) {
    return `<div class="stat"><span class="stat-label">${esc(label)}</span><strong>${esc(value)}</strong>${note ? `<small>${esc(note)}</small>` : ""}</div>`;
  }

  // Horizontal bars, one colour, each row labelled with its value (no legend needed).
  // rows: [{ label, value, text? }]
  function bars(rows, title) {
    if (!rows.length) return "";
    const max = Math.max(1, ...rows.map(r => r.value));
    const body = rows.map(r => {
      const w = r.value ? Math.max(2, r.value / max * 100) : 0;
      return `<li title="${esc(r.label)}: ${esc(r.text || r.value)}"><span class="bar-label">${esc(r.label)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${w.toFixed(1)}%"></span></span>
        <span class="bar-value">${esc(r.text || r.value)}</span></li>`;
    }).join("");
    return `<figure class="chart"><figcaption>${esc(title)}</figcaption><ul class="hbars">${body}</ul>${table(rows, title)}</figure>`;
  }

  // The same numbers as a plain table, for screen readers and anyone who prefers numbers.
  function table(rows, title) {
    return `<details class="as-table"><summary>Show as a table</summary><table><caption class="sr-only">${esc(title)}</caption>
      <tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${esc(r.text || r.value)}</td></tr>`).join("")}</tbody></table></details>`;
  }

  // Upright bars over time (sample visits). Hover or focus a bar to see its number.
  function columns(points, title) {
    const max = Math.max(1, ...points.map(p => p.value));
    const cols = points.map((p, i) => `<li tabindex="0" data-tip="${esc(p.label)}: ${p.value}">
        <span class="col-fill" style="height:${(p.value / max * 100).toFixed(1)}%"></span>
        <span class="col-label">${i % 2 === 0 ? esc(p.short) : ""}</span></li>`).join("");
    return `<figure class="chart"><figcaption>${esc(title)}</figcaption><ul class="cols" aria-label="${esc(title)}">${cols}</ul>${table(points, title)}</figure>`;
  }

  // ---------- 1. the shop right now (real) ----------
  function shopNow() {
    // Main products. Extra items (straps, care kits...) get their own tile below.
    const items = ShopConfig.mainItems(shop);
    const extras = ShopConfig.extraItems(shop);
    const avail = items.filter(p => p.status !== "sold");
    const sold = items.filter(p => p.status === "sold");
    const sum = list => list.reduce((s, p) => s + Number(p.price || 0), 0);
    const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
    const word = (cfg.productsHeading || "Products").toLowerCase();

    const tiles = [
      tile("Listed", items.length, word),
      tile("Extra items", extras.length, extras.filter(p => p.status !== "sold").length + " in stock"),
      tile("Available", avail.length, "ready to sell"),
      tile("Sold", sold.length, pct(sold.length, items.length) + " of everything listed"),
      tile("Value available", money(sum(avail)), "if everything sells at its price"),
      tile("Value sold", money(sum(sold)), "at listed prices"),
      tile("Average price", items.length ? money(sum(items) / items.length) : "-", "")
    ].join("");

    // Products grouped by the type's filter field (Condition, Size, Style ...), else by status.
    const ff = ShopConfig.pageFor(shop).filterField;
    const field = ff && ShopConfig.fieldsFor(shop).find(f => f.key === ff);
    let groups;
    if (field) {
      const counts = {};
      items.forEach(p => { const v = (p.fields && p.fields[ff]) || "Not set"; counts[v] = (counts[v] || 0) + 1; });
      groups = bars(Object.keys(counts).sort((a, b) => counts[b] - counts[a]).map(k => ({ label: k, value: counts[k] })),
        word.charAt(0).toUpperCase() + word.slice(1) + " by " + field.label.toLowerCase());
    } else {
      groups = bars([{ label: "Available", value: avail.length }, { label: "Sold", value: sold.length }], "Available and sold");
    }

    // Listing checklist: simple things that help a product sell.
    const photosOf = p => Array.isArray(p.photos) ? p.photos.length : (p.photo ? 1 : 0);
    const noPhoto = items.filter(p => !photosOf(p));
    const onePhoto = items.filter(p => photosOf(p) === 1);
    const noDetails = items.filter(p => !(p.details || "").trim());
    const contact = ShopMessage.cleanWhatsapp((shop.contact.whatsapp || "").trim()) || ShopMessage.cleanInstagram((shop.contact.instagram || "").trim());
    const check = (ok, text, names) => `<li class="${ok ? "ok" : "todo"}"><span class="mark" aria-hidden="true">${ok ? "✓" : "!"}</span>
      <span>${esc(text)}${names && names.length ? `<small>${esc(names.slice(0, 3).map(p => p.name).join(", "))}${names.length > 3 ? " and " + (names.length - 3) + " more" : ""}</small>` : ""}</span></li>`;
    const checklist = `<ul class="checklist">
      ${check(items.length >= 6, items.length >= 6 ? "6 or more products listed" : "List at least 6 products so the shop looks full")}
      ${check(!noPhoto.length, noPhoto.length ? noPhoto.length + " without a photo" : "Every product has a photo", noPhoto)}
      ${check(!onePhoto.length, onePhoto.length ? onePhoto.length + " with only one photo (buyers like 2 or 3)" : "Every product has more than one photo", onePhoto)}
      ${check(!noDetails.length, noDetails.length ? noDetails.length + " without details" : "Every product has details", noDetails)}
      ${check(!!contact, contact ? "Buyers can message you" : "Add WhatsApp or Instagram so buyers can reach you")}
      ${check(!!shop.logo, shop.logo ? "Logo added" : "Add a logo")}
    </ul>`;

    return section("now", "Your shop right now", "real", "Real: worked out from your products",
      `<div class="stats">${tiles}</div><div class="dash-two">${groups}<div class="chart"><p class="figcap">Listing checklist</p>${checklist}</div></div>`);
  }

  // ---------- 2. activity on this device (real, local only) ----------
  function activity() {
    const d = ShopStats.load();
    const t = d.totals;
    const tiles = [
      tile("Product views", t.view || 0, "pop-ups opened"),
      tile("Added to cart", t.cart || 0, ""),
      tile("Saved", t.save || 0, "hearts"),
      tile("Message clicks", t.message || 0, "WhatsApp, Instagram, copy"),
      tile("Shares", t.share || 0, "")
    ].join("");
    const top = shop.products
      .map(p => ({ label: p.name, value: ((d.byProduct[p.id] || {}).view || 0) }))
      .filter(r => r.value).sort((a, b) => b.value - a.value).slice(0, 5);
    const topChart = top.length ? bars(top, "Most viewed")
      : `<p class="empty-note">No product views yet. Open the preview and tap a product to see this fill in.</p>`;
    const since = d.since ? new Date(d.since + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
    return section("device", "Activity on this device", "local", "Real, but counted in this browser only",
      `<p class="dash-note">These are clicks on your shop page made <strong>in this browser</strong>${since ? " since " + esc(since) : ""}. Right now that is mostly you, trying the preview. Your shop is not online yet, so buyers' visits cannot be counted. When it is, real buyer numbers will show here.</p>
      <div class="stats five">${tiles}</div>${topChart}
      <button type="button" class="btn ghost small" id="stats-reset">Reset these counts</button>`);
  }

  // ---------- 3. sample data (made up, clearly labelled) ----------
  // A tiny random-number maker with a fixed seed, so the sample looks the same each time.
  function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; let r = Math.imul(h ^ (h >>> 15), 1 | h); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  }
  function sample() {
    const rnd = seeded(shop.name + shop.type);
    const days = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const day = new Date(now); day.setDate(now.getDate() - i);
      const weekend = day.getDay() === 0 || day.getDay() === 6;
      const value = Math.round(18 + rnd() * 30 + (weekend ? 14 : 0) + (13 - i) * 1.2);
      days.push({ label: day.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
                  short: day.toLocaleDateString(undefined, { day: "numeric" }), value });
    }
    const visits = days.reduce((s, x) => s + x.value, 0);
    const views = Math.round(visits * (0.5 + rnd() * 0.1));
    const carts = Math.round(views * (0.18 + rnd() * 0.05));
    const msgs = Math.round(carts * (0.45 + rnd() * 0.1));
    const funnel = bars([
      { label: "Visited the shop", value: visits },
      { label: "Opened a product", value: views, text: views + " (" + pct(views, visits) + ")" },
      { label: "Added to cart", value: carts, text: carts + " (" + pct(carts, visits) + ")" },
      { label: "Sent a message", value: msgs, text: msgs + " (" + pct(msgs, visits) + ")" }
    ], "From visit to message (last 14 days)");
    const ig = Math.round(visits * (0.45 + rnd() * 0.1)), wa = Math.round(visits * (0.2 + rnd() * 0.05)), tt = Math.round(visits * (0.12 + rnd() * 0.05));
    const sources = bars([
      { label: "Instagram", value: ig }, { label: "WhatsApp", value: wa }, { label: "TikTok", value: tt },
      { label: "Direct link", value: Math.max(0, visits - ig - wa - tt) }
    ].sort((a, b) => b.value - a.value), "Where visitors came from");
    return section("sample", "What it could look like online", "sample", "Sample data: made up, not your shop",
      `<p class="dash-note">An example of the charts a real dashboard can show once your shop is online and buyers visit it. <strong>None of these numbers are real.</strong></p>
      <div class="sample-wrap"><span class="watermark" aria-hidden="true">Sample</span>
        <div class="stats four">${tile("Visits", visits, "14 days, sample")}${tile("Product views", views, "sample")}${tile("Messages", msgs, "sample")}${tile("Visit to message", pct(msgs, visits), "sample")}</div>
        ${columns(days, "Visits per day (sample)")}
        <div class="dash-two">${funnel}${sources}</div>
      </div>`);
  }

  // ---------- download the data (CSV for Excel, Sheets, SQL or Python) ----------
  function downloads() {
    return section("csv", "Download your data", "real", "Real: your products and this device's clicks",
      `<p class="dash-note">Open these in Excel or Google Sheets, or load them into SQL or Python. The products file has one row per product with its price, status, details and clicks. The activity file has one row per day.</p>
      <div class="csv-row">
        <button type="button" class="btn small" id="csv-products">Download products (CSV)</button>
        <button type="button" class="btn ghost small" id="csv-activity">Download daily activity (CSV)</button>
      </div>
      <p class="hint" id="csv-msg" role="status" aria-live="polite"></p>`);
  }

  function section(id, title, kind, tag, body) {
    return `<section class="dash-sec dash-${kind}" aria-labelledby="dash-h-${id}">
      <div class="dash-sec-head"><h2 id="dash-h-${id}">${esc(title)}</h2><span class="data-tag tag-${kind}">${esc(tag)}</span></div>${body}</section>`;
  }

  // ---------- the screen ----------
  function draw() {
    $("dash-name").textContent = shop.name.trim() || "your shop";
    $("dash-body").innerHTML = shopNow() + activity() + downloads() + sample();
    $("csv-products").addEventListener("click", () => {
      $("csv-msg").textContent = "Downloaded " + ShopExport.products(shop) + ".";
    });
    $("csv-activity").addEventListener("click", () => {
      $("csv-msg").textContent = "Downloaded " + ShopExport.activity(shop) + ".";
    });
    $("stats-reset").addEventListener("click", () => {
      if (!confirm("Reset the activity counts on this device?")) return;
      ShopStats.clear();
      draw();
    });
  }

  function open(on) {
    if (on && !shop) return;
    if (on && ShopBuyer.isOpen()) ShopBuyer.close($("shop-root"), shop);
    $("dashboard").hidden = !on;
    $("builder").hidden = on;
    const btn = $("dash-btn");
    btn.textContent = on ? "← Editor" : "Dashboard";
    btn.setAttribute("aria-pressed", String(on));
    if (on) draw();
    window.scrollTo(0, 0);
    (on ? $("dash-title") : btn).focus({ preventScroll: true });
  }

  function init() {
    ShopStats.bind($("shop-root"));
    $("dash-btn").addEventListener("click", () => open($("dashboard").hidden));
    // The button shows only while a shop is being edited (not on the start screen).
    const sync = () => { $("dash-btn").hidden = !shop || $("builder").hidden && $("dashboard").hidden; };
    new MutationObserver(sync).observe($("builder"), { attributes: true, attributeFilter: ["hidden"] });
    sync();
    // Start over: leave the dashboard and forget the old shop's counts.
    $("start-over").addEventListener("click", () => {
      if (shop) return;                 // the seller pressed Cancel
      ShopStats.clear();
      $("dashboard").hidden = true;
      sync();
    });
  }

  init();
  return { open };
})();
