// dashboard.js
// The seller's dashboard. Four tabs, and each one says plainly where its numbers come from:
//  1. Overview  - REAL, worked out from the shop itself (products, prices, sold), with a
//                 listing checklist whose "Fix" buttons go straight to the problem.
//  2. Products  - REAL: a table to search, filter and sort, with quick actions
//                 (mark sold / available, change the price, open in the editor).
//                 Also the CSV downloads.
//  3. Activity  - REAL but LOCAL: clicks counted by stats.js in this browser only,
//                 so today mostly the seller's own clicks while previewing.
//  4. Sample    - SAMPLE DATA, made up, clearly labelled: what a dashboard could
//                 show once shops are online.
//
// Tapping a number or a bar (Sold, Available, "Good" ...) opens the Products tab
// filtered to just those products.
//
// It uses `shop`, `$`, `commitProducts`, `openProductEditor`, `setTab`, `demoTouched`
// from app.js and products-ui.js. It loads after them, so everything exists.

const ShopDashboard = (function () {
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  const money = n => ShopConfig.formatPrice(Math.round(n * 100) / 100);
  const pct = (a, b) => b ? Math.round(a / b * 100) + "%" : "0%";
  const photosOf = p => Array.isArray(p.photos) ? p.photos.length : (p.photo ? 1 : 0);
  const MAX_PRICE = 10000000;     // the same limit store.js uses when it checks a shop

  const TABS = [
    { id: "overview", label: "Overview" },
    { id: "products", label: "Products" },
    { id: "activity", label: "Activity" },
    { id: "sample", label: "Sample" }
  ];
  const RANGES = [7, 14, 30];
  const SORTS = [
    { key: "name", label: "Name (A to Z)", dir: 1 },
    { key: "price", label: "Price (high to low)", dir: -1 },
    { key: "price", label: "Price (low to high)", dir: 1 },
    { key: "views", label: "Most viewed", dir: -1 },
    { key: "msgs", label: "Most messaged", dir: -1 },
    { key: "status", label: "Available first", dir: 1 }
  ];

  // What the seller is looking at. Kept while the dashboard is open and between visits,
  // and cleared when a different shop is loaded.
  // kind: null (everything), "main" (main products) or "extra" (extra items like straps or care kits).
  const state = { tab: "overview", range: 14, q: "", status: "all", kind: null, field: null, ids: null, sort: { key: "name", dir: 1 } };
  let forShop = null;             // the shop object the filters belong to
  let checklistIds = {};          // "nophoto" -> [product ids], filled by the overview

  // ---------- small building blocks ----------
  // A number box. `num` (optional) lets the number count up when the dashboard opens.
  // `show` (optional, { status, kind }) makes the box a button that opens the Products tab filtered.
  function tile(label, value, note, num, show) {
    const count = num ? ` data-count="${num.value}" data-fmt="${num.fmt || "int"}"` : "";
    const inner = `<span class="stat-label">${esc(label)}</span><strong${count}>${esc(value)}</strong>${note ? `<small>${esc(note)}</small>` : ""}`;
    if (!show) return `<div class="stat">${inner}</div>`;
    return `<button type="button" class="stat stat-btn" data-show-status="${esc(show.status || "all")}" data-show-kind="${esc(show.kind || "")}" aria-label="${esc(label + ": " + value + ". Show these products")}">${inner}<span class="stat-go" aria-hidden="true">→</span></button>`;
  }

  // Horizontal bars, one colour, each row labelled with its value (no legend needed).
  // rows: [{ label, value, text?, filter? }]. A row with `filter` is a button.
  function bars(rows, title, fieldKey) {
    if (!rows.length) return "";
    const max = Math.max(1, ...rows.map(r => r.value));
    const body = rows.map(r => {
      const w = r.value ? Math.max(2, r.value / max * 100) : 0;
      const inside = `<span class="bar-label">${esc(r.label)}</span>
        <span class="bar-track"><span class="bar-fill" style="width:${w.toFixed(1)}%"></span></span>
        <span class="bar-value">${esc(r.text || r.value)}</span>`;
      if (fieldKey && r.filter != null) {
        return `<li class="clickable"><button type="button" class="bar-btn" data-show-field="${esc(fieldKey)}" data-show-value="${esc(r.filter)}" data-show-label="${esc(r.label)}"
          aria-label="${esc(r.label + ": " + (r.text || r.value) + ". Show these products")}">${inside}</button></li>`;
      }
      return `<li title="${esc(r.label)}: ${esc(r.text || r.value)}">${inside}</li>`;
    }).join("");
    return `<figure class="chart"><figcaption>${esc(title)}${fieldKey ? ' <span class="cap-hint">Tap a bar to see those products</span>' : ""}</figcaption><ul class="hbars">${body}</ul>${table(rows, title)}</figure>`;
  }

  // The same numbers as a plain table, for screen readers and anyone who prefers numbers.
  function table(rows, title) {
    return `<details class="as-table"><summary>Show as a table</summary><table><caption class="sr-only">${esc(title)}</caption>
      <tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${esc(r.text || r.value)}</td></tr>`).join("")}</tbody></table></details>`;
  }

  // Upright bars over time. Hover, tap or focus a bar to see its number.
  function columns(points, title) {
    const max = Math.max(1, ...points.map(p => p.value));
    const every = points.length <= 7 ? 1 : points.length <= 14 ? 2 : 5;
    const last = points.length - 1;
    const cols = points.map((p, i) => `<li tabindex="0" data-tip="${esc(p.tip || p.label + ": " + p.value)}">
        <span class="col-fill" style="height:${(p.value / max * 100).toFixed(1)}%"></span>
        <span class="col-label">${(last - i) % every === 0 ? esc(p.short) : ""}</span></li>`).join("");
    return `<figure class="chart"><figcaption>${esc(title)}</figcaption><ul class="cols" aria-label="${esc(title)}">${cols}</ul>${table(points, title)}</figure>`;
  }

  // 7 / 14 / 30 days switch, shared by Activity and Sample.
  function rangeSwitch() {
    return `<div class="dseg range" role="group" aria-label="How many days">${RANGES.map(n =>
      `<button type="button" data-range="${n}" aria-pressed="${state.range === n}">${n} days</button>`).join("")}</div>`;
  }

  // The last `n` days as dates, oldest first.
  function lastDays(n) {
    const out = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 12);
      out.push(day);
    }
    return out;
  }
  const dayKey = d => ShopStats.dayKey(d);              // the same key stats.js uses (local date)
  const longDay = d => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const shortDay = d => d.toLocaleDateString(undefined, { day: "numeric" });

  function section(id, title, kind, tag, body, extra) {
    return `<section class="dash-sec dash-${kind}" aria-labelledby="dash-h-${id}">
      <div class="dash-sec-head"><h2 id="dash-h-${id}">${esc(title)}</h2><div class="dash-sec-tools">${extra || ""}<span class="data-tag tag-${kind}">${esc(tag)}</span></div></div>${body}</section>`;
  }

  // ---------- 1. Overview (real) ----------
  function overview() {
    // Main products. Extra items (straps, care kits...) get their own tile.
    const items = ShopConfig.mainItems(shop);
    const extras = ShopConfig.extraItems(shop);
    const avail = items.filter(p => p.status !== "sold");
    const sold = items.filter(p => p.status === "sold");
    const sum = list => list.reduce((s, p) => s + Number(p.price || 0), 0);
    const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
    const word = (cfg.productsHeading || "Products").toLowerCase();
    const avg = items.length ? sum(items) / items.length : 0;

    const tiles = [
      tile("Listed", items.length, word, { value: items.length }, { kind: "main" }),
      tile("Extra items", extras.length, extras.filter(p => p.status !== "sold").length + " in stock", { value: extras.length }, { kind: "extra" }),
      tile("Available", avail.length, "ready to sell", { value: avail.length }, { status: "available", kind: "main" }),
      tile("Sold", sold.length, pct(sold.length, items.length) + " of everything listed", { value: sold.length }, { status: "sold", kind: "main" })
    ].join("");
    const money3 = [
      tile("Value available", money(sum(avail)), "if everything sells at its price", { value: sum(avail), fmt: "money" }),
      tile("Value sold", money(sum(sold)), "at listed prices", { value: sum(sold), fmt: "money" }),
      tile("Average price", items.length ? money(avg) : "-", "", items.length ? { value: avg, fmt: "money" } : null)
    ].join("");

    // Products grouped by the type's filter field (Condition, Size, Style ...), else by status.
    const ff = ShopConfig.pageFor(shop).filterField;
    const field = ff && ShopConfig.fieldsFor(shop).find(f => f.key === ff);
    let groups;
    if (field) {
      const counts = {};
      items.forEach(p => { const v = (p.fields && p.fields[ff]) || ""; counts[v] = (counts[v] || 0) + 1; });
      groups = bars(Object.keys(counts).sort((a, b) => counts[b] - counts[a])
        .map(k => ({ label: k || "Not set", value: counts[k], filter: k })),
        word.charAt(0).toUpperCase() + word.slice(1) + " by " + field.label.toLowerCase(), ff);
    } else {
      groups = bars([{ label: "Available", value: avail.length }, { label: "Sold", value: sold.length }], "Available and sold");
    }

    // Listing checklist: simple things that help a product sell. Each open item has a Fix button.
    const noPhoto = items.filter(p => !photosOf(p));
    const onePhoto = items.filter(p => photosOf(p) === 1);
    const noDetails = items.filter(p => !(p.details || "").trim());
    checklistIds = { nophoto: noPhoto.map(p => p.id), onephoto: onePhoto.map(p => p.id), nodetails: noDetails.map(p => p.id) };
    const contact = ShopMessage.cleanWhatsapp((shop.contact.whatsapp || "").trim()) || ShopMessage.cleanInstagram((shop.contact.instagram || "").trim());
    const fixBtn = (attr, text) => `<button type="button" class="btn ghost small fix-btn" ${attr}>${esc(text)}</button>`;
    const check = (ok, text, names, fix) => `<li class="${ok ? "ok" : "todo"}"><span class="mark" aria-hidden="true">${ok ? "✓" : "!"}</span>
      <span class="check-text">${esc(text)}${names && names.length ? `<small>${esc(names.slice(0, 3).map(p => p.name).join(", "))}${names.length > 3 ? " and " + (names.length - 3) + " more" : ""}</small>` : ""}</span>
      ${ok ? "" : fix}</li>`;
    const showList = (key, label) => fixBtn(`data-show-list="${key}" data-show-label="${esc(label)}"`, "Show them");
    const checklist = `<ul class="checklist">
      ${check(items.length >= 6, items.length >= 6 ? "6 or more products listed" : "List at least 6 products so the shop looks full", null, fixBtn('data-fix="add"', "Add one"))}
      ${check(!noPhoto.length, noPhoto.length ? noPhoto.length + " without a photo" : "Every product has a photo", noPhoto, showList("nophoto", "Without a photo"))}
      ${check(!onePhoto.length, onePhoto.length ? onePhoto.length + " with only one photo (buyers like 2 or 3)" : "Every product has more than one photo", onePhoto, showList("onephoto", "Only one photo"))}
      ${check(!noDetails.length, noDetails.length ? noDetails.length + " without details" : "Every product has details", noDetails, showList("nodetails", "Without details"))}
      ${check(!!contact, contact ? "Buyers can message you" : "Add WhatsApp or Instagram so buyers can reach you", null, fixBtn('data-fix="contact"', "Fix"))}
      ${check(!!shop.logo, shop.logo ? "Logo added" : "Add a logo", null, fixBtn('data-fix="logo"', "Fix"))}
    </ul>`;
    const todo = [items.length >= 6, !noPhoto.length, !onePhoto.length, !noDetails.length, !!contact, !!shop.logo].filter(x => !x).length;

    return section("now", "Your shop right now", "real", "Real: worked out from your products",
      `<p class="dash-note">Tap a number or a bar to see those products in the Products tab.</p>
      <div class="stats four">${tiles}</div>
      <div class="stats three">${money3}</div>
      <div class="dash-two">${groups}<div class="chart"><p class="figcap">Listing checklist <span class="cap-hint">${todo ? todo + " to fix" : "all done"}</span></p>${checklist}</div></div>`);
  }

  // ---------- 2. Products (real) ----------
  function productRows() {
    const st = ShopStats.load();
    return shop.products.map((p, i) => {
      const c = st.byProduct[p.id] || {};
      return { p, i, views: c.view || 0, carts: c.cart || 0, saves: c.save || 0, msgs: c.message || 0 };
    });
  }

  function matches(r, fields) {
    const p = r.p;
    if (state.status === "available" && p.status === "sold") return false;
    if (state.status === "sold" && p.status !== "sold") return false;
    if (state.kind === "main" && p.extra) return false;
    if (state.kind === "extra" && !p.extra) return false;
    if (state.field && ((p.fields && p.fields[state.field.key]) || "") !== state.field.value) return false;
    if (state.ids && !state.ids.list.includes(p.id)) return false;
    const q = state.q.trim().toLowerCase();
    if (q) {
      const text = [p.name, p.details].concat(fields.map(f => (p.fields && p.fields[f.key]) || "")).join(" ").toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  }

  function sorted(rows) {
    const { key, dir } = state.sort;
    const val = r => key === "name" ? r.p.name.toLowerCase()
      : key === "price" ? Number(r.p.price) || 0
      : key === "status" ? (r.p.status === "sold" ? 1 : 0)
      : r[key] || 0;
    return rows.slice().sort((a, b) => {
      const x = val(a), y = val(b);
      const c = typeof x === "string" ? x.localeCompare(y) : x - y;
      return c * dir || a.p.name.localeCompare(b.p.name) || a.i - b.i;
    });
  }

  function productsPanel() {
    return section("products", "Your products", "real", "Real: your products and this device's clicks",
      `<div class="prod-tools">
        <div class="search-box"><label class="sr-only" for="prod-search">Search your products</label>
          <input type="search" id="prod-search" placeholder="Search by name or detail" value="${esc(state.q)}" autocomplete="off"></div>
        <div class="sort-box"><label for="prod-sort">Sort</label>
          <select id="prod-sort">${SORTS.map((s, i) => `<option value="${i}"${s.key === state.sort.key && s.dir === state.sort.dir ? " selected" : ""}>${esc(s.label)}</option>`).join("")}${
            SORTS.some(s => s.key === state.sort.key && s.dir === state.sort.dir) ? "" : '<option value="x" data-extra="1" selected>Custom (column)</option>'}</select></div>
      </div>
      <div id="prod-dynamic">${productsDynamic()}</div>`) +
      downloads();
  }

  // The part that changes while the seller searches, filters or sorts.
  function productsDynamic() {
    const fields = ShopConfig.fieldsFor(shop);
    const all = productRows();
    const count = s => all.filter(r => s === "all" || (s === "sold") === (r.p.status === "sold")).length;
    const seg = `<div class="dseg" role="group" aria-label="Show">${[["all", "All"], ["available", "Available"], ["sold", "Sold"]].map(([v, l]) =>
      `<button type="button" data-status="${v}" aria-pressed="${state.status === v}">${l} <span class="dseg-n">${count(v)}</span></button>`).join("")}</div>`;
    const chips = [];
    if (state.kind) chips.push(`<button type="button" class="filter-chip" data-clear="kind" aria-label="Remove filter ${state.kind === "extra" ? "Extra items" : "Main products"}">${state.kind === "extra" ? "Extra items" : "Main products"} <span aria-hidden="true">×</span></button>`);
    if (state.field) chips.push(`<button type="button" class="filter-chip" data-clear="field" aria-label="Remove filter ${esc(state.field.label)}">${esc(state.field.label)} <span aria-hidden="true">×</span></button>`);
    if (state.ids) chips.push(`<button type="button" class="filter-chip" data-clear="ids" aria-label="Remove filter ${esc(state.ids.label)}">${esc(state.ids.label)} <span aria-hidden="true">×</span></button>`);
    const rows = sorted(all.filter(r => matches(r, fields)));
    const filtered = state.q.trim() || state.kind || state.field || state.ids || state.status !== "all";
    const summary = `<p class="prod-count" id="prod-count">${rows.length === all.length ? "Showing all " + all.length : "Showing " + rows.length + " of " + all.length}${filtered ? ' <button type="button" class="link-btn" data-clear="all">Clear filters</button>' : ""}</p>`;

    let body;
    if (!all.length) {
      body = `<p class="empty-note">No products yet. <button type="button" class="link-btn" data-fix="add">Add your first one</button></p>`;
    } else if (!rows.length) {
      body = `<p class="empty-note">No products match. <button type="button" class="link-btn" data-clear="all">Clear filters</button></p>`;
    } else {
      body = productTable(rows, fields);
    }
    const sheet = shop.sheetUrl ? `<p class="hint sheet-hint">Your shop also reads prices from your Google Sheet. Prices changed here update this browser and your next download; change the sheet too.</p>` : "";
    return `<div class="prod-filters">${seg}${chips.join("")}</div>${summary}${sheet}${body}`;
  }

  function sortHeader(key, label, defDir) {
    const on = state.sort.key === key;
    const ariaSort = on ? (state.sort.dir === 1 ? "ascending" : "descending") : "none";
    const arrow = on ? (state.sort.dir === 1 ? "↑" : "↓") : "";
    return `<th scope="col" aria-sort="${ariaSort}"><button type="button" class="th-btn" data-sort="${key}" data-dir="${defDir}">${esc(label)}<span class="th-arrow" aria-hidden="true">${arrow}</span></button></th>`;
  }

  function productTable(rows, fields) {
    const head = `<thead><tr>${sortHeader("name", "Product", 1)}${sortHeader("price", "Price", -1)}${sortHeader("status", "Status", 1)}
      ${sortHeader("views", "Views", -1)}${sortHeader("carts", "In cart", -1)}${sortHeader("saves", "Saved", -1)}${sortHeader("msgs", "Messages", -1)}<th scope="col"><span class="sr-only">Actions</span></th></tr></thead>`;
    const body = rows.map(r => {
      const p = r.p;
      const sold = p.status === "sold";
      const words = p.extra ? ["In stock", "Sold out"] : ["Available", "Sold"];
      const pic = (Array.isArray(p.photos) && p.photos[0]) || p.photo || "";
      const detail = fields.map(f => p.fields && p.fields[f.key]).filter(Boolean).slice(0, 3).join(" · ");
      return `<tr class="${sold ? "is-sold" : ""}">
        <td class="c-name"><div class="t-prod"><span class="t-thumb">${pic ? `<img src="${esc(pic)}" alt="">` : ""}</span><span class="t-name"><b>${esc(p.name)}${p.extra ? ' <span class="t-extra">Extra</span>' : ""}</b>${detail ? `<small>${esc(detail)}</small>` : ""}</span></div></td>
        <td class="c-price" data-label="Price"><span class="t-money"><span aria-hidden="true">${esc(ShopConfig.CURRENCY)}</span><input type="number" min="0" step="0.01" inputmode="decimal" data-set-price="${r.i}" data-key="price-${esc(p.id)}"
          value="${esc(Number(p.price) || 0)}" aria-label="Price of ${esc(p.name)}"></span></td>
        <td class="c-status" data-label="Status"><button type="button" class="status-btn ${sold ? "sold" : "avail"}" data-toggle="${r.i}" data-key="status-${esc(p.id)}"
          aria-label="${esc(p.name)} is ${esc(words[sold ? 1 : 0].toLowerCase())}. Mark as ${esc(words[sold ? 0 : 1].toLowerCase())}">${sold ? words[1] : words[0]}</button></td>
        <td class="c-num" data-label="Views">${r.views}</td>
        <td class="c-num" data-label="In cart">${r.carts}</td>
        <td class="c-num" data-label="Saved">${r.saves}</td>
        <td class="c-num" data-label="Messages">${r.msgs}</td>
        <td class="c-act"><button type="button" class="btn ghost small" data-edit="${r.i}" aria-label="Edit ${esc(p.name)} in the editor">Edit</button></td>
      </tr>`;
    }).join("");
    return `<div class="t-wrap"><table class="prod-table"><caption class="sr-only">Your products. Views, cart, saved and messages are clicks counted in this browser.</caption>${head}<tbody>${body}</tbody></table></div>
      <p class="hint">Views, In cart, Saved and Messages are clicks counted in this browser (see the Activity tab).</p>`;
  }

  // ---------- 3. Activity on this device (real, local only) ----------
  function activity() {
    const d = ShopStats.load();
    const t = d.totals;
    const tiles = [
      tile("Product views", t.view || 0, "pop-ups opened", { value: t.view || 0 }),
      tile("Added to cart", t.cart || 0, "", { value: t.cart || 0 }),
      tile("Saved", t.save || 0, "hearts", { value: t.save || 0 }),
      tile("Message clicks", t.message || 0, "WhatsApp, Instagram, copy", { value: t.message || 0 }),
      tile("Shares", t.share || 0, "", { value: t.share || 0 })
    ].join("");

    const names = { view: "views", cart: "added to cart", save: "saved", message: "messages", share: "shares" };
    const points = lastDays(state.range).map(day => {
      const c = d.days[dayKey(day)] || {};
      const total = ShopStats.KINDS.reduce((s, k) => s + (c[k] || 0), 0);
      const parts = ShopStats.KINDS.filter(k => c[k]).map(k => c[k] + " " + names[k]);
      return { label: longDay(day), short: shortDay(day), value: total, text: total + (parts.length ? " (" + parts.join(", ") + ")" : ""),
               tip: longDay(day) + ": " + (parts.length ? parts.join(", ") : "nothing") };
    });
    const daily = points.some(p => p.value) ? columns(points, "Clicks per day, last " + state.range + " days")
      : `<p class="empty-note">No clicks in the last ${state.range} days. Open the preview and tap a product to see this fill in.</p>`;

    const top = shop.products
      .map(p => ({ label: p.name, value: ((d.byProduct[p.id] || {}).view || 0) }))
      .filter(r => r.value).sort((a, b) => b.value - a.value).slice(0, 5);
    const topChart = top.length ? bars(top, "Most viewed (all time)") : "";
    const since = d.since ? new Date(d.since + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
    return section("device", "Activity on this device", "local", "Real, but counted in this browser only",
      `<p class="dash-note">These are clicks on your shop page made <strong>in this browser</strong>${since ? " since " + esc(since) : ""}. Right now that is mostly you, trying the preview. Your shop is not online yet, so buyers' visits cannot be counted. When it is, real buyer numbers will show here.</p>
      <div class="stats five">${tiles}</div>${daily}${topChart}
      <button type="button" class="btn ghost small" id="stats-reset">Reset these counts</button>`, rangeSwitch());
  }

  // ---------- 4. Sample data (made up, clearly labelled) ----------
  // A tiny random-number maker with a fixed seed, so the sample looks the same each time.
  function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h += 0x6D2B79F5; let r = Math.imul(h ^ (h >>> 15), 1 | h); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  }
  function sample() {
    const rnd = seeded(shop.name + shop.type);
    // Always make 30 days, then show the last 7, 14 or 30, so the numbers do not jump around.
    const all = lastDays(30).map((day, i) => {
      const weekend = day.getDay() === 0 || day.getDay() === 6;
      const value = Math.round(16 + rnd() * 28 + (weekend ? 14 : 0) + i * 0.6);
      return { label: longDay(day), short: shortDay(day), value };
    });
    const days = all.slice(-state.range);
    const visits = days.reduce((s, x) => s + x.value, 0);
    const views = Math.round(visits * (0.5 + rnd() * 0.1));
    const carts = Math.round(views * (0.18 + rnd() * 0.05));
    const msgs = Math.round(carts * (0.45 + rnd() * 0.1));
    const n = state.range;
    const funnel = bars([
      { label: "Visited the shop", value: visits },
      { label: "Opened a product", value: views, text: views + " (" + pct(views, visits) + ")" },
      { label: "Added to cart", value: carts, text: carts + " (" + pct(carts, visits) + ")" },
      { label: "Sent a message", value: msgs, text: msgs + " (" + pct(msgs, visits) + ")" }
    ], "From visit to message (last " + n + " days)");
    const ig = Math.round(visits * (0.45 + rnd() * 0.1)), wa = Math.round(visits * (0.2 + rnd() * 0.05)), tt = Math.round(visits * (0.12 + rnd() * 0.05));
    const sources = bars([
      { label: "Instagram", value: ig }, { label: "WhatsApp", value: wa }, { label: "TikTok", value: tt },
      { label: "Direct link", value: Math.max(0, visits - ig - wa - tt) }
    ].sort((a, b) => b.value - a.value), "Where visitors came from");
    return section("sample", "What it could look like online", "sample", "Sample data: made up, not your shop",
      `<p class="dash-note">An example of the charts a real dashboard can show once your shop is online and buyers visit it. <strong>None of these numbers are real.</strong></p>
      <div class="sample-wrap"><span class="watermark" aria-hidden="true">Sample</span>
        <div class="stats four">${tile("Visits", visits, n + " days, sample", { value: visits })}${tile("Product views", views, "sample", { value: views })}${tile("Messages", msgs, "sample", { value: msgs })}${tile("Visit to message", pct(msgs, visits), "sample", { value: visits ? Math.round(msgs / visits * 100) : 0, fmt: "pct" })}</div>
        ${columns(days, "Visits per day (sample)")}
        <div class="dash-two">${funnel}${sources}</div>
      </div>`, rangeSwitch());
  }

  // ---------- download the data (CSV for Excel, Sheets, SQL or Python) ----------
  function downloads() {
    return section("csv", "Download your data", "real", "Real: your products and this device's clicks",
      `<p class="dash-note">Open these in Excel or Google Sheets, or load them into SQL or Python. The products file has one row per product with its price, status, details and clicks. The activity file has one row per day.</p>
      <div class="csv-row">
        <button type="button" class="btn small" id="csv-products">Download products (CSV)</button>
        <button type="button" class="btn ghost small" id="csv-activity">Download daily activity (CSV)</button>
      </div>`);
  }

  // ---------- tabs ----------
  function tabBar() {
    const count = { products: shop.products.length };
    return `<div class="dash-tabs" role="tablist" aria-label="Dashboard sections">${TABS.map(t =>
      `<button type="button" role="tab" id="dtab-${t.id}" aria-controls="dpanel-${t.id}" aria-selected="${state.tab === t.id}" tabindex="${state.tab === t.id ? 0 : -1}" data-tab="${t.id}">${esc(t.label)}${count[t.id] != null ? ` <span class="tab-n">${count[t.id]}</span>` : ""}${t.id === "sample" ? ' <span class="tab-sample">made up</span>' : ""}</button>`).join("")}</div>`;
  }
  function panel(id, html) {
    return `<div class="dash-panel" role="tabpanel" id="dpanel-${id}" aria-labelledby="dtab-${id}" tabindex="-1"${state.tab === id ? "" : " hidden"}>${html}</div>`;
  }

  function showTab(id, focusTab) {
    state.tab = id;
    document.querySelectorAll("#dash-body [role=tab]").forEach(b => {
      const on = b.dataset.tab === id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll("#dash-body .dash-panel").forEach(p => { p.hidden = p.id !== "dpanel-" + id; });
    if (focusTab) $("dtab-" + id).focus();
  }

  // Open the Products tab with a filter, from a number, a bar or a checklist item.
  function showProducts(filter) {
    state.q = "";
    state.status = filter.status || "all";
    state.kind = filter.kind || null;
    state.field = filter.field || null;
    state.ids = filter.ids || null;
    state.tab = "products";
    draw();
    const top = $("dpanel-products");
    top.scrollIntoView({ block: "start" });
    top.focus({ preventScroll: true });
  }

  // ---------- the screen ----------
  // Draw everything. Whatever had the keyboard focus gets it back afterwards, so
  // changing a price or marking something sold does not lose your place.
  function draw() {
    const active = document.activeElement;
    const key = active && active.closest && active.closest("#dash-body") ? (active.dataset.key || (active.id ? "#" + active.id : "")) : "";
    $("dash-name").textContent = shop.name.trim() || "your shop";
    $("dash-body").innerHTML = tabBar() +
      panel("overview", overview()) +
      panel("products", productsPanel()) +
      panel("activity", activity()) +
      panel("sample", sample());
    restoreFocus(key);
  }

  function drawProducts() {
    const active = document.activeElement;
    const key = active && active.closest && active.closest("#prod-dynamic") ? (active.dataset.key || "") : "";
    $("prod-dynamic").innerHTML = productsDynamic();
    restoreFocus(key);
  }

  function restoreFocus(key) {
    if (!key) return;
    const el = key.charAt(0) === "#" ? document.getElementById(key.slice(1))
      : document.querySelector(`#dash-body [data-key="${CSS.escape(key)}"]`);
    if (el) el.focus({ preventScroll: true });
  }

  // Numbers count up when the dashboard opens (not when motion is turned off).
  function countUp() {
    if (!document.documentElement.classList.contains("motion")) return;
    const els = Array.from(document.querySelectorAll("#dash-body [data-count]"));
    const fmt = (kind, v) => kind === "money" ? money(v) : kind === "pct" ? Math.round(v) + "%" : String(Math.round(v));
    els.forEach(el => { el.dataset.final = el.textContent; });
    const start = performance.now(), ms = 650;
    function step(now) {
      const t = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      els.forEach(el => {
        if (!el.isConnected) return;
        el.textContent = t < 1 ? fmt(el.dataset.fmt, Number(el.dataset.count) * e) : el.dataset.final;
      });
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // A short message at the bottom of the screen, also read out by screen readers.
  let toastTimer = null;
  function toast(text) {
    const el = $("dash-live");
    el.textContent = text;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove("on"); }, 3200);
  }

  // ---------- quick actions on products ----------
  function changeProducts(mutate, message) {
    const result = commitProducts(mutate);
    if (!result.ok) { toast(result.error); draw(); return; }
    if (shop.isDemo) demoTouched = true;
    draw();
    toast(message);
  }

  function toggleStatus(i) {
    const p = shop.products[i];
    if (!p) return;
    const sold = p.status === "sold";
    const now = p.extra ? (sold ? "in stock" : "sold out") : (sold ? "available" : "sold");
    changeProducts(() => { p.status = sold ? "available" : "sold"; }, `"${p.name}" is now ${now}.`);
  }

  function setPrice(input) {
    const p = shop.products[Number(input.dataset.setPrice)];
    if (!p) return;
    const v = parseFloat(input.value);
    if (!isFinite(v) || v < 0 || v > MAX_PRICE) {
      input.value = Number(p.price) || 0;
      toast("Please enter a price, like 25 or 24.99.");
      return;
    }
    const price = Math.round(v * 100) / 100;
    if (price === Number(p.price)) { input.value = price; return; }
    changeProducts(() => { p.price = price; }, `"${p.name}" now costs ${ShopConfig.formatPrice(price)}.`);
  }

  // ---------- going to the editor ----------
  function toEditor() {
    open(false);
    setTab(false);                  // on phones, show the Edit side (not the Preview)
  }
  function editProduct(i) {
    if (!shop.products[i]) return;
    toEditor();
    openProductEditor(i);
  }
  function fix(what) {
    if (what === "add") { toEditor(); openProductEditor(-1); return; }
    const target = what === "contact" ? { box: "g-contact", focus: "f-wa" } : { box: "logo-label", focus: "f-logo" };
    toEditor();
    const box = $(target.box);
    if (box && typeof ShopFold !== "undefined") ShopFold.show(box);
    if (box) box.scrollIntoView({ block: "start" });
    const f = $(target.focus);
    if (f) f.focus({ preventScroll: true });
  }

  // ---------- open and close ----------
  function open(on) {
    if (on && !shop) return;
    if (on && ShopBuyer.isOpen()) ShopBuyer.close($("shop-root"), shop);
    if (on && forShop !== shop) {
      forShop = shop;
      state.q = ""; state.status = "all"; state.kind = null; state.field = null; state.ids = null;
    }
    $("dashboard").hidden = !on;
    $("builder").hidden = on;
    const btn = $("dash-btn");
    btn.textContent = on ? "← Editor" : "Dashboard";
    btn.setAttribute("aria-pressed", String(on));
    if (on) { draw(); countUp(); }
    window.scrollTo(0, 0);
    (on ? $("dash-title") : btn).focus({ preventScroll: true });
  }

  // One set of listeners on the dashboard; the content inside is redrawn freely.
  function bindEvents() {
    const body = $("dash-body");
    body.addEventListener("click", e => {
      const t = e.target;
      const tab = t.closest("[data-tab]");
      if (tab) { showTab(tab.dataset.tab, false); return; }
      const st = t.closest("[data-show-status]");
      if (st) { showProducts({ status: st.dataset.showStatus, kind: st.dataset.showKind || null }); return; }
      const bar = t.closest("[data-show-field]");
      if (bar) {
        const f = ShopConfig.fieldsFor(shop).find(x => x.key === bar.dataset.showField);
        showProducts({ kind: "main", field: { key: bar.dataset.showField, value: bar.dataset.showValue, label: (f ? f.label + ": " : "") + bar.dataset.showLabel } });
        return;
      }
      const list = t.closest("[data-show-list]");
      if (list) { showProducts({ ids: { list: (checklistIds[list.dataset.showList] || []).slice(), label: list.dataset.showLabel } }); return; }
      const fx = t.closest("[data-fix]");
      if (fx) { fix(fx.dataset.fix); return; }
      const rg = t.closest("[data-range]");
      if (rg) { state.range = Number(rg.dataset.range); draw(); return; }
      const ss = t.closest("[data-status]");
      if (ss) { state.status = ss.dataset.status; drawProducts(); return; }
      const cl = t.closest("[data-clear]");
      if (cl) {
        const what = cl.dataset.clear;
        if (what === "kind" || what === "all") state.kind = null;
        if (what === "field" || what === "all") state.field = null;
        if (what === "ids" || what === "all") state.ids = null;
        if (what === "all") { state.status = "all"; state.q = ""; $("prod-search").value = ""; }
        drawProducts();
        if (!cl.isConnected) $("prod-search").focus();
        return;
      }
      const so = t.closest("[data-sort]");
      if (so) {
        const key = so.dataset.sort;
        state.sort = state.sort.key === key ? { key, dir: -state.sort.dir } : { key, dir: Number(so.dataset.dir) };
        drawProducts();
        syncSortSelect();
        const again = document.querySelector(`#prod-dynamic [data-sort="${key}"]`);
        if (again) again.focus();
        return;
      }
      const tg = t.closest("[data-toggle]");
      if (tg) { toggleStatus(Number(tg.dataset.toggle)); return; }
      const ed = t.closest("[data-edit]");
      if (ed) { editProduct(Number(ed.dataset.edit)); return; }
      if (t.closest("#csv-products")) { toast("Downloaded " + ShopExport.products(shop) + "."); return; }
      if (t.closest("#csv-activity")) { toast("Downloaded " + ShopExport.activity(shop) + "."); return; }
      if (t.closest("#stats-reset")) {
        if (!confirm("Reset the activity counts on this device?")) return;
        ShopStats.clear();
        draw();
        toast("Activity counts reset.");
      }
    });

    body.addEventListener("input", e => {
      if (e.target.id === "prod-search") { state.q = e.target.value; drawProducts(); }
    });
    body.addEventListener("change", e => {
      if (e.target.id === "prod-sort") {
        const s = SORTS[Number(e.target.value)];
        if (s) { state.sort = { key: s.key, dir: s.dir }; drawProducts(); }
      } else if (e.target.matches("[data-set-price]")) {
        setPrice(e.target);
      }
    });
    // Enter in a price box saves it right away.
    body.addEventListener("keydown", e => {
      if (e.key === "Enter" && e.target.matches("[data-set-price]")) { e.preventDefault(); setPrice(e.target); return; }
      // Arrow keys move between tabs (the usual way tabs work with a keyboard).
      const tab = e.target.closest("[role=tab]");
      if (!tab) return;
      const ids = TABS.map(x => x.id);
      let i = ids.indexOf(tab.dataset.tab);
      if (e.key === "ArrowRight") i = (i + 1) % ids.length;
      else if (e.key === "ArrowLeft") i = (i - 1 + ids.length) % ids.length;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = ids.length - 1;
      else return;
      e.preventDefault();
      showTab(ids[i], true);
    });
  }

  function syncSortSelect() {
    const sel = $("prod-sort");
    if (!sel) return;
    const i = SORTS.findIndex(s => s.key === state.sort.key && s.dir === state.sort.dir);
    if (i >= 0) sel.value = String(i);
    else {
      // A column sort with no matching menu entry: show it as a temporary choice.
      let extra = sel.querySelector("option[data-extra]");
      if (!extra) { extra = new Option("", "x"); extra.dataset.extra = "1"; sel.add(extra); }
      extra.textContent = "Custom (column)";
      sel.value = "x";
    }
  }

  function init() {
    ShopStats.bind($("shop-root"));
    bindEvents();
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
