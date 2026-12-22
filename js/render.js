// render.js
// ONE template for every product type. It takes a shop (plain data) and returns the
// HTML for the shop page buyers see. Product fields come from config.js, and so does
// the page "look" (boutique, studio or modern), so each type feels made for it.
// What the buyer is doing (cart, saved items, search, open pop-up) lives in buyer.js.

const ShopRender = (function () {
  // Seller text goes into the page, so we must neutralise any HTML in it.
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // Pick white or dark text so it stays readable on whatever colour the seller chose.
  function readableOn(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return "#ffffff";
    const n = parseInt(m[1], 16);
    const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return lum > 0.6 ? "#111111" : "#ffffff";
  }

  // Brightness of a colour, 0 (black) to 1 (white), for contrast maths.
  function luminance(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return 0;
    const n = parseInt(m[1], 16);
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
  }

  // The main colour is used for coloured text and borders. If it is too close to the
  // background (a pale yellow on white) fall back to the text colour so it stays readable.
  function accentColour(c) {
    const a = luminance(c.primary), b = luminance(c.background);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    return ratio >= 3 ? c.primary : c.text;
  }

  // ---- small helpers ----
  // Simple line icons, drawn here (no icon library needed).
  const ICONS = {
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
    // The Save heart on products: an outline, a fill that rises like liquid when saved,
    // and a little splash (M26, shop.css "Liquid heart").
    heartLiquid: '<span class="lh" aria-hidden="true"><svg class="lh-line" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>' +
      '<svg class="lh-fill" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg><i class="lh-drops"></i></span>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/></svg>',
    dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.1"/><circle cx="15" cy="15" r="1.1"/><circle cx="15" cy="9" r="1.1"/><circle cx="9" cy="15" r="1.1"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    // Delivery, payment and returns badges
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><path d="M16 14.5h2"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 5 11l4 4"/><path d="M5 11h9a5 5 0 0 1 0 10h-3"/></svg>'
  };

  // A relative photo path ("photos/banner.jpg" in a downloaded shop) used inside a CSS
  // variable is read against css/shop.css, where the variable is used, so the browser
  // would ask for css/photos/banner.jpg. Turn it into a full address first.
  // data: and https: photos are already full addresses.
  function fullUrl(src) {
    if (/^(data|https?|blob):/i.test(src)) return src;
    try { return new URL(src, document.baseURI).href; } catch (e) { return src; }
  }

  // The seller's delivery, payment and returns lines as small badges. Empty lines are
  // left out, and nothing at all is drawn when the seller filled in none of them.
  function infoBadges(shop, where) {
    const lines = ShopConfig.infoLines(shop);
    if (!lines.length) return "";
    return `<ul class="info-badges ib-${where}"${where === "hero" ? rz("badges") : ""} aria-label="Delivery and payment">${lines.map(l =>
      `<li>${ICONS[l.icon] || ""}<span><b>${esc(l.badge)}:</b> ${esc(l.value)}</span></li>`).join("")}</ul>`;
  }

  // Every photo of a product, cover first. Older shops only have "photo".
  function photosOf(p) {
    if (Array.isArray(p.photos) && p.photos.length) return p.photos;
    return p.photo ? [p.photo] : [];
  }

  // Photos that buyers swipe through (a strip that snaps to one photo at a time),
  // with dots underneath and arrow buttons for a mouse. buyer.js moves the strip and
  // lights up the right dot. Used on product cards and in the product pop-up.
  // id: the product, label: its name, opts.view: tapping a photo opens the pop-up.
  function slides(photos, id, label, opts) {
    const many = photos.length > 1;
    const pics = photos.map((src, i) => {
      const alt = opts.view ? "" : esc(label) + (many ? ", photo " + (i + 1) + " of " + photos.length : "");
      const img = `<img src="${esc(src)}" alt="${alt}" ${opts.lazy && i ? 'loading="lazy"' : ""} draggable="false">`;
      // Only the first photo is a stop for the Tab key; the arrows move between the rest.
      return opts.view
        ? `<button type="button" class="photo-btn slide" data-view="${esc(id)}" ${i ? 'tabindex="-1"' : ""} aria-label="View ${esc(label)}">${img}</button>`
        : `<div class="slide">${img}</div>`;
    }).join("");
    if (!many) return `<div class="slides" data-slides>${pics}</div>`;
    const dots = photos.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("");
    return `<div class="slides" data-slides>${pics}</div>
      <button type="button" class="slide-arrow prev" data-slide="-1" aria-label="Previous photo of ${esc(label)}" disabled>${ICONS.prev}</button>
      <button type="button" class="slide-arrow next" data-slide="1" aria-label="Next photo of ${esc(label)}">${ICONS.next}</button>
      <span class="dots" aria-hidden="true">${dots}</span>`;
  }

  // ---- editing on the page (edit-on-page.js) ----
  // When the seller picks "Edit on the page", the page is drawn with E = true: each text
  // the seller can change carries data-edit="its place in the shop data", and empty ones
  // show a faded example. Pages for buyers (and downloaded shops) are drawn with E = false.
  let E = false;
  function ed(path, label, ph, max, extra) {
    if (!E) return "";
    return ` data-edit="${esc(path)}" data-label="${esc(label)}" data-ph="${esc(ph || "")}" data-max="${max}"${extra ? " " + extra : ""}`;
  }
  // A banner part the seller can make bigger or smaller on the page (shop.sizes).
  function rz(key) { return E ? ` data-resize="${key}"` : ""; }
  // The sizes as CSS variables on the page, for example --sz-name:1.3 (shop.css uses them).
  function sizeVars(shop) {
    const sz = shop.sizes || {};
    return ShopConfig.RESIZE_PARTS.map(p => {
      const v = ShopConfig.cleanSize(sz[p.key]);
      return v != null && v !== 1 ? `--sz-${p.key}:${v};` : "";
    }).join("");
  }
  function anA(word) { return (/^[aeiou]/i.test(word) ? "an " : "a ") + word; }

  // Small edit buttons under a product while editing on the page.
  function cardTools(shop, p) {
    if (!E) return "";
    const sold = p.status === "sold";
    const words = p.extra ? ["in stock", "sold out"] : ["available", "sold"];
    const id = esc(p.id);
    return `<div class="ed-tools" role="group" aria-label="Change ${esc(p.name)}">
      <button type="button" class="ed-tool" data-ed-act="photos" data-pid="${id}">Photos</button>
      <button type="button" class="ed-tool" data-ed-act="status" data-pid="${id}">Mark ${sold ? words[0] : words[1]}</button>
      ${p.extra ? "" : `<button type="button" class="ed-tool" data-view="${id}">More details</button>`}
      <button type="button" class="ed-tool ed-del" data-ed-act="delete" data-pid="${id}">Delete</button>
    </div>`;
  }

  function nameOf(shop) { return ShopConfig.displayName(shop); }
  function typeOf(shop) { return ShopConfig.PRODUCT_TYPES[shop.type]; }
  function page(shop) { return ShopConfig.pageFor(shop); }
  // The seller's layout choices (Layout section in the editor), with defaults filled in.
  function design(shop) { return Object.assign(ShopConfig.designFor(shop.type), shop.design); }
  // The page look: the seller's pick, or the one that comes with the shop type.
  function lookOf(shop) { const l = design(shop).look; return l && l !== "auto" ? l : (page(shop).look || "modern"); }
  // Where the logo shows: "bar", "banner", both or neither.
  // The ⋯ corner menu: which sections live in it instead of on the page.
  // Only sections that are turned on (Page sections) and ticked for the menu.
  function menuIds(shop) {
    const d = design(shop);
    if (E || d.menu === "off") return [];   // while editing on the page, everything shows on the page
    return shop.sections.filter(s => s.enabled && d.menuItems[s.id] && hasContent(shop, s.id)).map(s => s.id);
  }
  // About and FAQ stay hidden from buyers until the seller has written them.
  function hasContent(shop, id) {
    if (E && (id === "about" || id === "faq")) return true;   // shown empty, ready to write
    if (id === "about") return !!shop.aboutText.trim();
    if (id === "faq") return ShopConfig.answeredFaq(shop).length > 0;
    return true;
  }
  function inMenu(shop, id) { return menuIds(shop).includes(id); }
  // "Message seller" buttons scroll to Contact, or open the menu at Contact if it lives there.
  function toContact(shop) { return inMenu(shop, "contact") ? 'data-open-menu="contact"' : 'data-jump="contact"'; }
  function menuButton(cls, words) {
    return `<button type="button" class="${cls}" data-open-menu aria-label="${esc(words || "More: about, help and contact")}">${ICONS.dots}${words ? `<span class="fab-text" aria-hidden="true">${esc(words)}</span>` : ""}</button>`;
  }
  // What the ⋯ button in the bottom bar says, from what is really inside it.
  function menuWords(shop) {
    const ids = menuIds(shop);
    if (ids.length === 1) return { about: "About us", faq: "Questions", contact: "How to buy" }[ids[0]] || "More";
    return ids.includes("contact") ? "Help and contact" : "About and help";
  }
  function logoIn(shop, where) { const l = design(shop).logo; return !!shop.logo && (l === "both" || l === where); }

  // Words for the cart. Tattoos say "Booking list" instead of "Cart" (config page.cart).
  function cartWords(shop) {
    return Object.assign({ title: "Your cart", add: "Add to cart", added: "In cart", send: "Send order", verb: "order" },
      page(shop).cart);
  }

  // Spoken name of a bar button with a count on it: "Your cart, 2".
  function countLabel(words, n) { return n ? `${words}, ${n}` : words; }

  // "watch" -> "watches", "design" -> "designs"
  function plural(word, n) {
    if (n === 1) return word;
    return /(s|x|ch|sh)$/.test(word) ? word + "es" : word + "s";
  }
  function itemWord(shop, n) { return plural(typeOf(shop).itemName || "item", n); }

  // Is the Contact section on, with at least one working Message link?
  function canMessage(shop) {
    const on = shop.sections.some(s => s.id === "contact" && s.enabled);
    return on && hasContact(shop);
  }
  // Is there a WhatsApp or Instagram to send a message or an order to?
  function hasContact(shop) {
    return !!(ShopMessage.whatsappUrl(shop, "") || ShopMessage.instagramUrl(shop));
  }

  function productsOn(shop) {
    return shop.sections.some(s => s.id === "products" && s.enabled);
  }

  // Main products only. Extra items (straps, care kits...) have their own row, so the
  // banner, the counts, search and filters are about the main products.
  function mains(shop) { return ShopConfig.mainItems(shop); }
  function available(shop) { return mains(shop).filter(p => p.status !== "sold"); }

  // The price of everything in the list, counting how many of each the buyer wants.
  function total(shop, items) { return items.reduce((s, p) => s + Number(p.price || 0) * ShopBuyer.qtyOf(shop, p.id), 0); }

  // "- 2 +" for shops that make more than one of a thing (config "qty": bakes, beauty,
  // handmade, Others). Watches or tattoos are one of a kind, so they have none.
  function stepper(shop, p) {
    if (!ShopBuyer.hasQty(shop) || p.status === "sold") return "";
    const n = ShopBuyer.qtyOf(shop, p.id), id = esc(p.id), name = esc(p.name);
    return `<span class="qty" role="group" aria-label="How many: ${name}">
      <button type="button" data-qty="-1" data-pid="${id}" aria-label="One less" ${n <= 1 ? "disabled" : ""}>−</button>
      <b data-qty-n="${id}">${n}</b>
      <button type="button" data-qty="1" data-pid="${id}" aria-label="One more" ${n >= ShopBuyer.MAX_QTY ? "disabled" : ""}>+</button></span>`;
  }

  // Buttons that scroll to another section. They are buttons, not links,
  // so the page address never changes (app.js handles the click).
  function jump(target, label, cls, attr) {
    return `<button type="button" class="hbtn ${cls}" ${attr || `data-jump="${target}"`}>${label}</button>`;
  }

  // Short line under a product name, from the type's cardFields (e.g. "Marlowe · 1968").
  // "Small (2 to 4 in)" is shortened to "Small" so it fits on a card.
  function short(v) { return String(v).replace(/\s*\(.*\)$/, ""); }
  function metaLine(shop, p) {
    const keys = page(shop).cardFields || [];
    return keys.map(k => p.fields && p.fields[k]).filter(Boolean).map(short).join(" · ");
  }

  // ---------- floating top bar (sticks to the top while scrolling) ----------
  // The seller picks what it shows (Layout > Floating bar), and can add a one-line
  // announcement that either stays on screen with the bar or scrolls away.
  function announce(shop) {
    const text = design(shop).announce.trim();
    if (E) return `<p class="announce"><span${ed("design.announce", "Announcement line", "Tap to add a short announcement (optional)", 80)}>${esc(design(shop).announce)}</span></p>`;
    return text ? `<p class="announce">${esc(text)}</p>` : "";
  }

  function topbar(shop) {
    const d = design(shop), show = d.barItems;
    const logo = show.logo && logoIn(shop, "bar") ? `<img class="mini-logo" src="${esc(shop.logo)}" alt="">` : "";
    const name = show.name ? `<span>${esc(nameOf(shop))}</span>` : `<span class="sr-only">${esc(nameOf(shop))}</span>`;
    const saved = ShopBuyer.wishCount(shop);
    const n = ShopBuyer.cartCount(shop);
    const w = cartWords(shop);
    let actions = "";
    if (show.search && productsOn(shop) && mains(shop).length >= 3) {
      actions += `<button type="button" class="ibtn" data-jump="products" data-focus-search aria-label="Search ${esc(itemWord(shop, 2))}">${ICONS.search}</button>`;
    }
    if (show.message && canMessage(shop)) actions += `<button type="button" class="bar-msg" ${toContact(shop)}>Message</button>`;
    if (show.saved) actions += `<button type="button" class="ibtn" data-saved-only aria-pressed="${ShopBuyer.ui.savedOnly}" aria-label="${esc(countLabel("Show saved " + itemWord(shop, 2), saved))}">${ICONS.heart}<span class="badge" data-wish-count>${saved || ""}</span></button>`;
    if (show.cart) actions += `<button type="button" class="ibtn" data-open-cart aria-label="${esc(countLabel(w.title, n))}">${ICONS.bag}<span class="badge" data-cart-count>${n || ""}</span></button>`;
    // The ⋯ menu sits at either end of the bar when the seller picks a top corner.
    const hasMenu = menuIds(shop).length > 0;
    const menuLeft = hasMenu && d.menu === "top-left" ? menuButton("ibtn menu-btn") : "";
    if (hasMenu && d.menu === "top-right") actions += menuButton("ibtn menu-btn");
    const pinned = d.announcePin ? announce(shop) : "";
    return `${d.announcePin ? "" : announce(shop)}<div class="sbar-wrap">${pinned}<header class="sbar">
      <div class="sbar-left">${menuLeft}<button type="button" class="sbar-brand" data-jump="top">${logo}${name}</button></div>
      <div class="top-actions">${actions}</div>
    </header></div>`;
  }

  // ---------- banner (hero) ----------
  // The art beside the title: an arched photo (boutique) or fanned flash cards (studio).
  function heroArt(shop, look) {
    const pics = mains(shop).filter(p => p.photo && p.status !== "sold");
    if (!pics.length || !productsOn(shop) || !design(shop).heroArt) return "";
    if (look === "studio") {
      return `<div class="hero-art fan" aria-hidden="true">${pics.slice(0, 3).map(p =>
        `<span class="flash"><img src="${esc(p.photo)}" alt=""></span>`).join("")}</div>`;
    }
    if (look === "boutique") {
      return `<div class="hero-art arch" aria-hidden="true"><img src="${esc(pics[0].photo)}" alt=""></div>`;
    }
    return "";
  }

  function banner(shop) {
    const pg = page(shop);
    const look = lookOf(shop);
    // The studio look normally leaves the logo out of the banner; picking "Banner only"
    // or "Bar and banner" on purpose still shows it.
    const wantLogo = logoIn(shop, "banner") && (look !== "studio" || design(shop).logo !== "both");
    const logo = wantLogo ? `<img class="logo" src="${esc(shop.logo)}" alt="">` : "";
    let actions = "";
    if (productsOn(shop) && mains(shop).length) actions += jump("products", "Shop the " + esc(itemWord(shop, 2)), "solid");
    if (canMessage(shop)) actions += jump("contact", "Message seller", "line", toContact(shop));
    const ornament = look === "boutique" ? '<span class="ornament" aria-hidden="true"></span>' : "";
    const words = esc(nameOf(shop)).split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ");
    // The seller's city, with a pin, right under the shop name.
    const city = (shop.city || "").trim();
    const where = E
      ? `<p class="hero-city"${rz("city")}>${ICONS.pin}<span${ed("city", "City", "Add your city (optional)", ShopConfig.CITY_MAX)}>${esc(city)}</span></p>`
      : city ? `<p class="hero-city">${ICONS.pin}<span><span class="sr-only">Based in </span>${esc(city)}</span></p>` : "";
    // Photo banner: the seller's banner photo, or else their first product photo.
    let bg = "";
    if (design(shop).banner === "photo") {
      const first = mains(shop).find(p => p.photo);
      const src = design(shop).bannerPhoto || (first && first.photo);
      if (src) bg = ` style="--hero-img:url('${esc(fullUrl(src))}')"`;
    }
    return `<section class="sec banner ${bg ? "has-photo" : ""}" data-section="top"${bg}>
      <div class="hero-copy">
        ${logo}
        <p class="kicker">${esc(pg.eyebrow || typeOf(shop).label)}</p>
        ${E ? `<h1${rz("name")}${ed("name", "Shop name", "Your shop name", 40)}>${esc(shop.name)}</h1>` : `<h1>${words}</h1>`}
        ${where}
        ${ornament}
        ${E ? `<p class="hero-text"${rz("tagline")}${ed("bannerText", "Banner text", "For example: " + (typeOf(shop).defaultBanner || "One short line about your shop"), 80)}>${esc(shop.bannerText)}</p>`
          : shop.bannerText ? `<p class="hero-text">${esc(shop.bannerText)}</p>` : ""}
        ${infoBadges(shop, "hero")}
        ${actions ? `<div class="hero-actions"${rz("buttons")}>${actions}</div>` : ""}
      </div>
      ${heroArt(shop, look)}
    </section>${look === "studio" ? ticker(shop) : ""}${design(shop).trust ? trust(shop) : ""}`;
  }

  // Studio look: a moving strip of design names under the hero (still if motion is off).
  function ticker(shop) {
    const names = mains(shop).map(p => esc(p.name));
    if (names.length < 2 || !productsOn(shop)) return "";
    const run = names.map(n => `<span>${n}</span><i>✦</i>`).join("");
    return `<div class="ticker" aria-hidden="true"><div class="ticker-run">${run}${run}</div></div>`;
  }

  // Facts only (never invented claims): stock count, how to reach the seller, no sign-up.
  function trust(shop) {
    if (!productsOn(shop) || !mains(shop).length) return "";
    const n = available(shop).length;
    const chips = [`<li><strong>${n}</strong> ${esc(itemWord(shop, n))} available</li>`];
    if (ShopMessage.whatsappUrl(shop, "")) chips.push("<li class=\"t-more\">Replies on WhatsApp</li>");
    if (ShopMessage.instagramUrl(shop)) chips.push("<li class=\"t-more\">DMs open on Instagram</li>");
    chips.push("<li>Order by message, no sign-up</li>");
    return `<ul class="trust" aria-label="About this shop">${chips.join("")}</ul>`;
  }

  // ---------- products ----------
  // short: the small buttons on extra items just say "Add" / "Added" (the full
  // "Add to booking" goes in the label read out by screen readers).
  function addButton(shop, p, cls, short) {
    const w = cartWords(shop);
    if (p.status === "sold") return `<button type="button" class="${cls}" disabled>Sold</button>`;
    const on = ShopBuyer.inCart(p.id);
    const word = short ? (on ? "Added" : "Add") : (on ? w.added : w.add);
    const label = on ? ICONS.check + esc(word) : esc(word);
    const extra = short ? ` data-short aria-label="${esc(w.add + ": " + p.name)}"` : "";
    return `<button type="button" class="${cls} ${on ? "on" : ""}" data-add="${esc(p.id)}" aria-pressed="${on}"${extra}>${label}</button>`;
  }

  function productCard(shop, p, i) {
    const look = lookOf(shop);
    const sold = p.status === "sold";
    const saved = ShopBuyer.isSaved(p.id);
    const meta = metaLine(shop, p);
    const ff = page(shop).filterField;
    const search = [p.name, p.code, p.details].concat(Object.values(p.fields || {})).join(" ").toLowerCase();
    const at = shop.products.indexOf(p);   // place in shop.products, for editing on the page
    const num = look === "studio" ? `<em class="num-tag">No. ${String(i + 1).padStart(2, "0")}</em>` : "";
    return `<article class="card ${sold ? "is-sold" : ""}" data-id="${esc(p.id)}" data-index="${i}" data-price="${Number(p.price) || 0}"
        data-group="${esc(ff && p.fields ? p.fields[ff] || "" : "")}" data-search="${esc(search)}" data-sold="${sold}">
      <div class="photo">
        ${photosOf(p).length ? slides(photosOf(p), p.id, p.name, { view: true, lazy: true })
          : `<button type="button" class="photo-btn" data-view="${esc(p.id)}" aria-label="View ${esc(p.name)}"><span>No photo</span></button>`}
        ${sold ? '<em class="tag">Sold</em>' : num}
        <button type="button" class="heart ${saved ? "on" : ""}" data-wish="${esc(p.id)}" aria-pressed="${saved}" aria-label="Save ${esc(p.name)}">${ICONS.heartLiquid}</button>
      </div>
      <div class="card-body">
        <h3>${E ? `<span class="name-btn"${ed("products." + at + ".name", "Name", "Name", 60)}>${esc(p.name)}</span>`
          : `<button type="button" class="name-btn" data-view="${esc(p.id)}">${esc(p.name)}</button>`}</h3>
        ${p.code ? `<p class="pcode"><span class="sr-only">Code </span>${esc(p.code)}</p>` : ""}
        ${meta ? `<p class="meta">${esc(meta)}</p>` : ""}
        <p class="price"${ed("products." + at + ".price", "Price", "0", 12, 'data-kind="price"')}>${esc(ShopConfig.formatPrice(p.price))}</p>
        ${addButton(shop, p, "add")}
        ${cardTools(shop, p)}
      </div>
    </article>`;
  }

  // Search, filter buttons, "Available only" and sort. Only when there is something to sort.
  function tools(shop) {
    if (mains(shop).length < 3) return "";
    const ui = ShopBuyer.ui;
    const ff = page(shop).filterField;
    const values = [];
    if (ff) mains(shop).forEach(p => { const v = p.fields && p.fields[ff]; if (v && !values.includes(v)) values.push(v); });
    const chips = values.length > 1
      ? `<div class="chips" role="group" aria-label="Filter">${["", ...values].map(v =>
          `<button type="button" class="fchip" data-chip="${esc(v)}" aria-pressed="${ui.chip === v}">${v ? esc(short(v)) : "All"}</button>`).join("")}</div>`
      : "";
    const sorts = [["featured", "Featured"], ["low", "Lowest price"], ["high", "Highest price"], ["name", "A to Z"]];
    return `<div class="tools">
      <label class="search">${ICONS.search}<span class="sr-only">Search</span>
        <input type="search" data-q value="${esc(ui.q)}" placeholder="Search ${esc(itemWord(shop, 2))}" autocomplete="off"></label>
      <button type="button" class="tools-btn" data-tools aria-expanded="${ui.tools}" aria-label="Sort and filter">${ICONS.sliders}<i class="${ui.avail || ui.sort !== "featured" ? "on" : ""}" aria-hidden="true"></i></button>
      ${chips}
      <div class="tools-row ${ui.tools ? "open" : ""}">
        <label class="switch"><input type="checkbox" data-avail ${ui.avail ? "checked" : ""}><span class="track" aria-hidden="true"></span>Available only</label>
        <label class="sort"><span class="sr-only">Sort by</span><select data-sort>${sorts.map(([v, t]) =>
          `<option value="${v}" ${ui.sort === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      </div>
    </div>`;
  }

  // ---------- extra items ----------
  // A small card for one extra item: photo, name, price and an Add button.
  function extraCard(shop, p) {
    const sold = p.status === "sold";
    const pic = p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : `<span class="x-none" aria-hidden="true">+</span>`;
    if (E) {
      const at = shop.products.indexOf(p);
      return `<li class="xcard ed-xcard ${sold ? "is-sold" : ""}" data-id="${esc(p.id)}">
        <span class="x-photo">${pic}</span>
        <div class="x-body">
          <span class="name-btn x-name"${ed("products." + at + ".name", "Name", "Name", 60)}>${esc(p.name)}</span>
          <span class="x-price"${ed("products." + at + ".price", "Price", "0", 12, 'data-kind="price"')}>${esc(ShopConfig.formatPrice(p.price))}</span>
        </div>
        ${cardTools(shop, p)}
      </li>`;
    }
    return `<li class="xcard ${sold ? "is-sold" : ""}" data-id="${esc(p.id)}">
      <button type="button" class="x-photo" data-view="${esc(p.id)}" tabindex="-1" aria-hidden="true">${pic}</button>
      <div class="x-body">
        <button type="button" class="name-btn x-name" data-view="${esc(p.id)}">${esc(p.name)}</button>
        <span class="x-price">${sold ? "Sold out" : esc(ShopConfig.formatPrice(p.price))}</span>
      </div>
      ${sold ? "" : addButton(shop, p, "x-add", true)}
    </li>`;
  }

  // The row of extra items under the products. Sold-out extras go last.
  function extrasRow(shop) {
    const list = ShopConfig.extraItems(shop);
    if (!list.length && !E) return "";
    const ex = ShopConfig.extrasFor(shop.type);
    const addX = E ? `<li class="ed-add-x"><button type="button" class="ed-add-card small" data-ed-act="add-extra"><span aria-hidden="true">+</span> Add an extra item</button></li>` : "";
    const sorted = list.filter(p => p.status !== "sold").concat(list.filter(p => p.status === "sold"));
    return `<div class="shop-extras" aria-labelledby="extras-title">
      <div class="ex-head"><p class="kicker">${esc(ex.kicker)}</p><h3 id="extras-title">${esc(ex.heading)}</h3></div>
      <ul class="ex-row">${sorted.map(p => extraCard(shop, p)).join("")}${addX}</ul>
    </div>`;
  }

  // In a main product's pop-up: up to 4 extras that are in stock, to add in one tap.
  function goesWith(shop, p) {
    if (p.extra || p.status === "sold") return "";
    const list = ShopConfig.extraItems(shop).filter(x => x.status !== "sold").slice(0, 4);
    if (!list.length) return "";
    return `<div class="pd-extras"><p class="pd-ex-title">Goes well with</p>
      <ul class="ex-mini">${list.map(x => `<li>
        <span class="xm-pic">${x.photo ? `<img src="${esc(x.photo)}" alt="">` : ""}</span>
        <span class="xm-name">${esc(x.name)}<small>${esc(ShopConfig.formatPrice(x.price))}</small></span>
        ${addButton(shop, x, "xm-add", true)}</li>`).join("")}</ul></div>`;
  }

  // "Pick one for me": a playful way in when a buyer does not know where to start
  // (shop-life.js does the spin). Only when there are at least 2 to choose from.
  function pickButton(shop) {
    if (available(shop).length < 2) return "";
    return `<button type="button" class="pick-btn" data-pick>${ICONS.dice}<span>Pick one for me</span></button>`;
  }

  function products(shop) {
    const items = mains(shop);
    const n = items.length;
    const pg = page(shop);
    const extras = extrasRow(shop);
    const addCard = E ? `<button type="button" class="ed-add-card" data-ed-act="add"><span aria-hidden="true">+</span> Add ${esc(anA(typeOf(shop).itemName || "product"))}</button>` : "";
    const list = n || E
      ? `<div class="grid">${items.map((p, i) => productCard(shop, p, i)).join("")}${addCard}</div>
         <div class="no-match" hidden><p>Nothing matches. Try another word or filter.</p><button type="button" class="link-btn" data-reset>Show everything</button></div>`
      : extras ? "" : `<p class="s-empty">No ${esc(itemWord(shop, 2))} yet. Check back soon.</p>`;
    return `<section class="sec products" data-section="products">
      <div class="sec-head"><div><p class="kicker">${esc(pg.collection || "Products")}</p>
        <h2>${esc(typeOf(shop).productsHeading || (typeOf(shop).custom ? "Products" : typeOf(shop).label))}</h2></div>
        ${n ? `<div class="sec-side"><span class="sec-count" data-results aria-live="polite">${n} ${esc(itemWord(shop, n))}</span>${pickButton(shop)}</div>` : ""}</div>
      ${tools(shop)}
      ${list}
      ${extras}
    </section>`;
  }

  // ---------- about, faq, contact ----------
  function about(shop) {
    if (!hasContent(shop, "about")) return "";
    const logo = shop.logo ? `<img class="about-logo" src="${esc(shop.logo)}" alt="">` : "";
    return `<section class="sec about" data-section="about"><div class="about-card">${logo}
      <div><p class="kicker">${esc(page(shop).about || "About")}</p><h2>About ${esc(nameOf(shop))}</h2><p class="about-text"${ed("aboutText", "About you", typeOf(shop).aboutHint || "Who you are and what you sell.", 600, "data-multi")}>${esc(shop.aboutText)}</p></div></div></section>`;
  }

  function faq(shop) {
    if (E) {
      // Every question, answered or not, as plain boxes (a <details> would open and close on every tap).
      const rows = shop.faq.map((f, i) => `<div class="ed-faq">
        <p class="ed-q"${ed("faq." + i + ".q", "Question " + (i + 1), "Write a question", 120)}>${esc(f.q)}</p>
        <p class="ed-a"${ed("faq." + i + ".a", "Answer " + (i + 1), "Write the answer. Buyers only see questions that have one.", 400, "data-multi")}>${esc(f.a)}</p>
        <button type="button" class="ed-tool ed-del" data-ed-act="faq-del" data-i="${i}">Delete question</button>
      </div>`).join("");
      const more = shop.faq.length < ShopConfig.MAX_FAQ
        ? `<button type="button" class="ed-add-card small" data-ed-act="faq-add"><span aria-hidden="true">+</span> Add a question</button>` : "";
      return `<section class="sec faq" data-section="faq"><p class="kicker">Good to know</p><h2>Questions</h2><div class="faq-list ed-faq-list">${rows}</div>${more}</section>`;
    }
    if (!hasContent(shop, "faq")) return "";
    const body = ShopConfig.answeredFaq(shop).map(f =>
      `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
    return `<section class="sec faq" data-section="faq"><p class="kicker">Good to know</p><h2>Questions</h2><div class="faq-list">${body}</div></section>`;
  }

  // The Message links for the whole shop (product = null) or for one product.
  function messageButtons(shop, product) {
    const msg = ShopMessage.text(shop, product);
    const wa = ShopMessage.whatsappUrl(shop, msg);
    const ig = ShopMessage.instagramUrl(shop);
    if (!wa && !ig) return "";
    let html = "";
    if (wa) html += `<a class="mbtn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>`;
    if (ig) {
      html += `<a class="mbtn" href="${esc(ig)}" target="_blank" rel="noopener noreferrer">Message on Instagram</a>`;
      html += `<button type="button" class="mbtn alt" data-copy="${esc(msg)}">Copy message</button>`;
      html += `<p class="mnote">Instagram cannot pre-fill text. Copy the message, then paste it in the chat.</p>`;
      html += profileLink(shop);
    }
    return html;
  }

  // Fallback when the ig.me chat link does not open (Instagram on a computer, or some
  // personal accounts): a plain link to the seller's profile, which works everywhere.
  function profileLink(shop) {
    const url = ShopMessage.instagramProfileUrl(shop);
    if (!url) return "";
    const user = ShopMessage.cleanInstagram(shop.contact.instagram);
    return `<p class="mnote ig-fallback">Chat not opening? <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open @${esc(user)} on Instagram</a> and tap Message.</p>`;
  }

  // Three short steps so buyers know there is no online payment: they message the seller.
  function howToBuy(shop) {
    const w = cartWords(shop);
    return `<ol class="steps" aria-label="How ordering works">
      <li><span class="step-num">1</span>${esc(w.add)}</li>
      <li><span class="step-num">2</span>${esc(w.send)} by message</li>
      <li><span class="step-num">3</span>Agree on payment and delivery in the chat</li>
    </ol>`;
  }

  // While editing on the page: the WhatsApp number and Instagram name, typed right in the Contact card.
  function contactEdit(shop) {
    if (!E) return "";
    const wa = shop.contact.whatsapp.trim(), ig = shop.contact.instagram.trim();
    const waBad = wa && !ShopMessage.cleanWhatsapp(wa), igBad = ig && !ShopMessage.cleanInstagram(ig);
    return `<div class="ed-contact">
      <p><span class="ed-k">WhatsApp</span> <span class="ed-pre">+</span><span${ed("contact.whatsapp", "WhatsApp number with country code", "15551234567", 20, 'inputmode="tel"')}>${esc(shop.contact.whatsapp)}</span></p>
      ${waBad ? `<p class="ed-warn">That does not look like a full phone number with country code.</p>` : ""}
      <p><span class="ed-k">Instagram</span> <span class="ed-pre">@</span><span${ed("contact.instagram", "Instagram username", "myshop", 60, 'autocapitalize="none"')}>${esc(shop.contact.instagram)}</span></p>
      ${igBad ? `<p class="ed-warn">That does not look like an Instagram username.</p>` : ""}
    </div>`;
  }

  function contact(shop) {
    const buttons = messageButtons(shop, null);
    const body = buttons
      ? `<p class="contact-lead">Questions, custom requests or ready to buy? Send a message and the seller replies in the chat.</p>
         ${shop.products.length ? howToBuy(shop) : ""}${infoBadges(shop, "contact")}<div class="contact-btns">${buttons}</div>`
      : "<p class='s-empty'>No contact details yet.</p>";
    return `<section class="sec contact" data-section="contact"><div class="contact-card"><p class="kicker">Get in touch</p><h2>Talk to ${esc(nameOf(shop))}</h2>${contactEdit(shop)}${body}</div></section>`;
  }

  // ---------- cart bar, cart panel and product pop-up ----------
  // The bar at the bottom of the screen once something is in the cart.
  function dock(shop) {
    const items = ShopBuyer.cartItems(shop);
    if (!items.length) return `<div class="dock" hidden></div>`;
    const w = cartWords(shop);
    return `<div class="dock"><button type="button" class="dock-btn" data-open-cart>
      <span class="dock-count">${ShopBuyer.cartCount(shop)}</span>
      <span class="dock-text">${esc(w.title)} · <strong>${esc(ShopConfig.formatPrice(total(shop, items)))}</strong></span>
      <span class="dock-go">View <span aria-hidden="true">→</span></span></button></div>`;
  }

  // The order buttons in the cart. app.js/buyer.js rebuilds them when the note changes.
  function sendButtons(shop) {
    const w = cartWords(shop);
    const items = ShopBuyer.cartItems(shop);
    const msg = ShopMessage.orderText(shop, items, ShopBuyer.ui.note, w.verb, p => ShopBuyer.qtyOf(shop, p.id));
    const wa = ShopMessage.whatsappUrl(shop, msg);
    const ig = ShopMessage.instagramUrl(shop);
    let html = "";
    if (wa) html += `<a class="mbtn" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${esc(w.send)} on WhatsApp</a>`;
    if (ig) html += `<button type="button" class="mbtn ${wa ? "alt" : ""}" data-copy="${esc(msg)}">Copy ${w.verb === "book" ? "request" : "order"} for Instagram</button>
      <a class="mbtn alt" href="${esc(ig)}" target="_blank" rel="noopener noreferrer">Open Instagram chat</a>
      <p class="mnote">Instagram cannot pre-fill text: copy first, then paste it in the chat.</p>${profileLink(shop)}`;
    if (!html) html = `<p class="mnote">The seller has not added WhatsApp or Instagram yet, so this cannot be sent.</p>`;
    return html;
  }

  function cartPanel(shop) {
    const w = cartWords(shop);
    const items = ShopBuyer.cartItems(shop);
    let body;
    if (!items.length) {
      body = `<div class="cart-empty">${ICONS.bag}<p>Nothing here yet.</p><button type="button" class="mbtn" data-close>Browse ${esc(itemWord(shop, 2))}</button></div>`;
    } else {
      const rows = items.map(p => `<li class="cline">
        <span class="line-pic">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : ""}</span>
        <span class="line-name"><strong>${esc(p.name)}</strong>${p.code || metaLine(shop, p) ? `<small>${esc([p.code, metaLine(shop, p)].filter(Boolean).join(" · "))}</small>` : ""}${stepper(shop, p)}</span>
        <span class="line-price" data-line="${esc(p.id)}">${esc(ShopConfig.formatPrice(p.price * ShopBuyer.qtyOf(shop, p.id)))}</span>
        <button type="button" class="line-x" data-remove="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">${ICONS.close}</button>
      </li>`).join("");
      body = `<ul class="lines">${rows}</ul>
        <div class="total"><span>Total</span><strong data-cart-total>${esc(ShopConfig.formatPrice(total(shop, items)))}</strong></div>
        ${infoBadges(shop, "cart")}
        <p class="pay-note">No payment here. Your ${w.verb === "book" ? "request" : "order"} goes to the seller as a message, and you agree on payment and delivery in the chat.</p>
        <label class="note"><span>Add a note (optional)</span>
          <textarea data-note rows="2" maxlength="300" placeholder="${w.verb === "book" ? "Placement, size, days that suit you" : "Questions, delivery area, anything else"}">${esc(ShopBuyer.ui.note)}</textarea></label>
        <div class="send" data-send>${sendButtons(shop)}</div>`;
    }
    return `<div class="sheet cart-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-head"><h2 id="sheet-title" tabindex="-1">${esc(w.title)}</h2>
        <button type="button" class="ibtn" data-close aria-label="Close">${ICONS.close}</button></div>
      <div class="sheet-body">${body}</div></div>`;
  }

  // While editing on the page: every photo with buttons to make it the cover or remove it.
  function photoTools(p) {
    const photos = photosOf(p), id = esc(p.id);
    const shots = photos.map((src, i) => `<li><img src="${esc(src)}" alt="Photo ${i + 1}">
      ${i ? `<button type="button" class="ed-shot" data-ed-act="cover" data-pid="${id}" data-i="${i}" aria-label="Make photo ${i + 1} the cover">Make cover</button>` : `<span class="ed-cover">Cover</span>`}
      <button type="button" class="ed-shot ed-x" data-ed-act="photo-del" data-pid="${id}" data-i="${i}" aria-label="Remove photo ${i + 1}">×</button></li>`).join("");
    const add = photos.length < ShopConfig.MAX_PHOTOS
      ? `<li><button type="button" class="ed-add-shot" data-ed-act="photos" data-pid="${id}"><span aria-hidden="true">+</span> Add</button></li>` : "";
    return `<ul class="ed-photos" aria-label="Photos">${shots}${add}</ul>`;
  }

  // Small photos under the big one in the pop-up: tap one to jump to it.
  function thumbs(p) {
    const photos = photosOf(p);
    if (photos.length < 2) return "";
    return `<div class="pd-thumbs" role="group" aria-label="Photos">${photos.map((src, i) =>
      `<button type="button" data-goto="${i}" aria-label="Show photo ${i + 1}" aria-pressed="${i === 0}"><img src="${esc(src)}" alt=""></button>`).join("")}</div>`;
  }

  function productPanel(shop, p) {
    const w = cartWords(shop);
    const sold = p.status === "sold";
    const saved = ShopBuyer.isSaved(p.id);
    const at = shop.products.indexOf(p);
    const rows = (p.extra && E ? [] : ShopConfig.fieldsFor(shop)).map(f => {
      const v = p.fields && p.fields[f.key];
      if (E) {
        const path = "products." + at + ".fields." + f.key;
        if (f.input === "select") {
          return `<div><dt>${esc(f.label)}</dt><dd><select class="ed-select" data-ed-select="${esc(path)}" aria-label="${esc(f.label)}">
            <option value="">Choose...</option>${f.options.map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></dd></div>`;
        }
        return `<div><dt>${esc(f.label)}</dt><dd${ed(path, f.label, "Add", 60, f.input === "number" ? 'inputmode="decimal"' : "")}>${esc(v || "")}</dd></div>`;
      }
      return v ? `<div><dt>${esc(f.label)}</dt><dd>${esc(v)}</dd></div>` : "";
    }).join("");
    const ask = sold ? "" : messageButtons(shop, p);
    return `<div class="sheet product-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-head"><span class="sheet-kicker ${sold ? "sold" : ""}">${sold ? (p.extra ? "Sold out" : "Sold") : (p.extra ? "In stock" : "Available")}</span>
        <button type="button" class="ibtn" data-close aria-label="Close">${ICONS.close}</button></div>
      <div class="sheet-body pd">
        <div class="pd-media">
          <div class="pd-photo">${photosOf(p).length ? slides(photosOf(p), p.id, p.name, {}) : "<span>No photo</span>"}</div>
          ${E ? photoTools(p) : thumbs(p)}
        </div>
        <div class="pd-info">
          <h2 id="sheet-title" tabindex="-1">${E ? `<span${ed("products." + at + ".name", "Name", "Name", 60)}>${esc(p.name)}</span>` : esc(p.name)}</h2>
          <p class="pd-price"${ed("products." + at + ".price", "Price", "0", 12, 'data-kind="price"')}>${esc(ShopConfig.formatPrice(p.price))}</p>
          ${p.code ? `<p class="pd-code">Code <strong>${esc(p.code)}</strong> <span>Your message to the seller uses this code.</span></p>` : ""}
          ${rows ? `<dl class="specs">${rows}</dl>` : ""}
          ${E ? `<p class="pd-notes"${ed("products." + at + ".details", p.extra ? "Short note" : (typeOf(shop).detailsLabel || "Details"), "Tap to add details buyers should know", 500, "data-multi")}>${esc(p.details || "")}</p>${cardTools(shop, p)}`
            : p.details ? `<p class="pd-notes">${esc(p.details)}</p>` : ""}
          ${addButton(shop, p, "big-add")}
          ${ShopBuyer.hasQty(shop) && !sold && !E ? `<p class="pd-qty" data-pd-qty="${esc(p.id)}" ${ShopBuyer.inCart(p.id) ? "" : "hidden"}><span>How many?</span>${stepper(shop, p)}</p>` : ""}
          ${goesWith(shop, p)}
          <div class="pd-row">
            <button type="button" class="pill ${saved ? "on" : ""}" data-wish="${esc(p.id)}" aria-pressed="${saved}">${ICONS.heartLiquid}<span>${saved ? "Saved" : "Save"}</span></button>
            <button type="button" class="pill" data-share="${esc(p.id)}">${ICONS.share}<span>Share</span></button>
          </div>
          ${ask ? `<details class="msg"><summary>Ask about this ${esc(p.extra ? "item" : typeOf(shop).itemName || "item")}</summary>${ask}</details>` : ""}
        </div>
      </div></div>`;
  }

  // The ⋯ menu: About, FAQ and How to buy / Contact, folded into one panel.
  // `open` is the part to unfold first ("contact" when a Message button opened it).
  function menuPanel(shop, open) {
    const ids = menuIds(shop);
    const first = ids.includes(open) ? open : ids[0];
    const parts = {
      about: () => `${shop.logo ? `<img class="about-logo" src="${esc(shop.logo)}" alt="">` : ""}<p class="about-text">${esc(shop.aboutText)}</p>`,
      faq: () => {
        const items = ShopConfig.answeredFaq(shop).map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
        return items ? `<div class="faq-list">${items}</div>` : "<p class='s-empty'>No questions yet.</p>";
      },
      contact: () => {
        const buttons = messageButtons(shop, null);
        return buttons
          ? `<p class="contact-lead">Questions, custom requests or ready to buy? Send a message and the seller replies in the chat.</p>
             ${shop.products.length ? howToBuy(shop) : ""}${infoBadges(shop, "contact")}<div class="contact-btns">${buttons}</div>`
          : "<p class='s-empty'>No contact details yet.</p>";
      }
    };
    const titles = { about: "About " + nameOf(shop) };
    ShopConfig.MENU_ITEMS.forEach(it => { if (!titles[it.key]) titles[it.key] = it.title; });
    const body = ids.map(id => `<details class="m-part m-${id}" ${id === first ? "open" : ""}>
        <summary>${esc(titles[id])}</summary><div class="m-body">${parts[id]()}</div></details>`).join("");
    return `<div class="sheet menu-sheet" data-menu-sheet role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-head"><h2 id="sheet-title" tabindex="-1">${esc(nameOf(shop))}</h2>
        <button type="button" class="ibtn" data-close aria-label="Close">${ICONS.close}</button></div>
      <div class="sheet-body">${body}</div></div>`;
  }

  // The layer that holds the open panel. It sticks to the top of the visible area.
  function layer(shop) {
    const o = ShopBuyer.ui.overlay;
    let panel = "";
    if (o && o.kind === "cart") panel = cartPanel(shop);
    if (o && o.kind === "menu" && menuIds(shop).length) panel = menuPanel(shop, o.open);
    if (o && o.kind === "product") {
      const p = shop.products.find(x => x.id === o.id);
      if (p) panel = productPanel(shop, p);
    }
    if (!panel) return `<div class="layer"></div>`;
    return `<div class="layer open"><div class="layer-inner"><div class="backdrop" data-close></div>${panel}</div></div>`;
  }

  // The footer reads like the seller signed it: their name, how to reach them, back to top.
  function footer(shop) {
    const wa = ShopMessage.whatsappUrl(shop, ShopMessage.text(shop, null));
    const ig = ShopMessage.instagramProfileUrl(shop);   // a profile link opens on phones and computers
    const links = [
      wa ? `<a href="${esc(wa)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : "",
      ig ? `<a href="${esc(ig)}" target="_blank" rel="noopener noreferrer">Instagram</a>` : ""
    ].filter(Boolean).join("");
    return `<footer class="shop-foot">
      <div class="foot-sign"><p class="foot-name">${esc(nameOf(shop))}</p>
        ${(shop.city || "").trim() ? `<p class="foot-city">${ICONS.pin}${esc(shop.city.trim())}</p>` : ""}
        ${links ? `<p class="foot-links">${links}</p>` : ""}</div>
      <div class="foot-end"><button type="button" class="foot-top" data-jump="top">Back to top ↑</button>
        <span class="foot-made">Made with Shop Builder</span></div>
      ${shop.tapsForm ? `<p class="foot-privacy">This shop counts which products get ordered or asked about: only the product code and the app used (WhatsApp or Instagram). Never your name, number or messages.</p>` : ""}
    </footer>`;
  }

  const SECTION_RENDERERS = { banner, products, about, faq, contact };

  // Build the whole page, in the order the seller chose, skipping sections turned off.
  // opts.edit: draw the page for editing on the page (edit-on-page.js), never for buyers.
  // opts.inPreview: the shop is drawn inside the builder, which already has its own <main>.
  function renderShop(shop, opts) {
    const mainTag = opts && opts.inPreview ? "div" : "main";
    E = !!(opts && opts.edit);
    const font = ShopConfig.FONTS.find(f => f.name === shop.font) || ShopConfig.FONTS[0];
    const head = ShopConfig.FONTS.find(f => f.name === shop.headFont) || font;
    const c = shop.colors;
    const look = lookOf(shop);
    const d = design(shop);
    // Layout choices become classes on the page; shop.css does the rest.
    const classes = [`look-${look}`, `banner-${d.banner}`, `align-${d.align}`, `height-${d.height}`, `bar-${d.bar}`,
      `logo-${d.logoShape}`, `cards-${d.cards}`, `orn-${page(shop).ornament || "rule"}`, `photo-${d.photoShape}`, `cols-${d.phoneCols}`, `btn-${d.buttons}`,
      d.announce.trim() && d.announcePin ? "has-announce" : "", head.single ? "head-single" : ""].join(" ");
    const style = `--primary:${esc(c.primary)};--accent:${esc(accentColour(c))};--on-primary:${readableOn(c.primary)};--bg:${esc(c.background)};--text:${esc(c.text)};font-family:${font.css};--head:${head.css};${sizeVars(shop)}`;
    const body = shop.sections
      .filter(s => s.enabled && SECTION_RENDERERS[s.id] && !inMenu(shop, s.id))
      .map(s => SECTION_RENDERERS[s.id](shop))
      .join("");
    const foot = footer(shop);
    // Bottom corners: the ⋯ button shares one bar with the cart. On phones and tablets the
    // bar is solid, so the button never sits on top of a product; on wide screens it is a
    // round button in the empty margin.
    const hasFab = menuIds(shop).length > 0 && d.menu.startsWith("bottom");
    const fab = hasFab ? menuButton("fab", menuWords(shop)) : "";
    return `<div class="shop ${classes}${E ? " is-editing" : ""}" style="${style}">${layer(shop)}${topbar(shop)}<${mainTag}>${body}</${mainTag}>${foot}<div class="shop-bar ${hasFab ? "has-menu menu-" + d.menu : ""}">${dock(shop)}${fab}</div><p class="sr-only" aria-live="polite" data-announce></p></div>`;
  }

  return { renderShop, layer, dock, sendButtons, cartWords, countLabel, itemWord, photosOf, total };
})();
