// render.js
// ONE template for every product type. It takes a shop (plain data)
// and returns the HTML for the shop page. Product fields come from config.js.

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

  // Is the Contact section on, with at least one working Message link?
  function canMessage(shop) {
    const on = shop.sections.some(s => s.id === "contact" && s.enabled);
    return on && !!(ShopMessage.whatsappUrl(shop, "") || ShopMessage.instagramUrl(shop));
  }

  function productsOn(shop) {
    return shop.sections.some(s => s.id === "products" && s.enabled);
  }

  // Buttons that scroll to another section. They are buttons, not links,
  // so the page address never changes (app.js handles the click).
  function jump(target, label, cls) {
    return `<button type="button" class="hbtn ${cls}" data-jump="${target}">${label}</button>`;
  }

  function banner(shop) {
    const logo = shop.logo ? `<img class="logo" src="${esc(shop.logo)}" alt="">` : "";
    const available = shop.products.filter(p => p.status !== "sold").length;
    const count = productsOn(shop) && shop.products.length
      ? `<p class="hero-meta">${available} ${available === 1 ? "item" : "items"} available</p>`
      : "";
    let actions = "";
    if (productsOn(shop) && shop.products.length) actions += jump("products", "See products", "solid");
    if (canMessage(shop)) actions += jump("contact", "Message seller", "line");
    return `<section class="sec banner">
      ${logo}
      <h1>${esc(shop.name)}</h1>
      ${shop.bannerText ? `<p class="hero-text">${esc(shop.bannerText)}</p>` : ""}
      ${actions ? `<div class="hero-actions">${actions}</div>` : ""}
      ${count}
    </section>`;
  }

  // Three short steps so buyers know there is no checkout: they message the seller.
  function howToBuy() {
    return `<ol class="steps" aria-label="How to buy">
      <li><span class="step-num">1</span>Pick an item you like</li>
      <li><span class="step-num">2</span>Tap Message seller</li>
      <li><span class="step-num">3</span>Agree on price and delivery in the chat</li>
    </ol>`;
  }

  // The Message links for the whole shop (product = null) or for one product.
  function messageButtons(shop, product) {
    const msg = ShopMessage.text(shop, product);
    const wa = ShopMessage.whatsappUrl(shop, msg);
    const ig = ShopMessage.instagramUrl(shop);
    if (!wa && !ig) return "";
    let html = "";
    if (wa) html += `<a class="mbtn" href="${esc(wa)}" target="_blank" rel="noopener">Message on WhatsApp</a>`;
    if (ig) {
      html += `<a class="mbtn" href="${esc(ig)}" target="_blank" rel="noopener">Message on Instagram</a>`;
      html += `<button type="button" class="mbtn alt" data-copy="${esc(msg)}">Copy message</button>`;
      html += `<p class="mnote">Instagram cannot pre-fill text. Copy the message, then paste it in the chat. On a computer, open Instagram on your phone.</p>`;
    }
    return html;
  }

  function productCard(shop, p) {
    const typeCfg = ShopConfig.PRODUCT_TYPES[shop.type];
    const rows = typeCfg.fields.map(f => {
      const v = p.fields && p.fields[f.key];
      return v ? `<li><span>${esc(f.label)}</span> ${esc(v)}</li>` : "";
    }).join("");
    const sold = p.status === "sold";
    const buttons = sold ? "" : messageButtons(shop, p);
    return `<article class="card ${sold ? "is-sold" : ""}">
      <div class="photo">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}">` : "<span>No photo</span>"}${sold ? '<em class="tag">Sold</em>' : ""}</div>
      <div class="card-body">
        <h3>${esc(p.name)}</h3>
        <div class="price-row"><p class="price">${esc(ShopConfig.formatPrice(p.price))}</p>${sold ? "" : '<span class="stock">Available</span>'}</div>
        ${rows ? `<ul class="details">${rows}</ul>` : ""}
        ${p.details ? `<p class="notes">${esc(p.details)}</p>` : ""}
        ${buttons ? `<details class="msg"><summary>Message seller</summary>${buttons}</details>` : ""}
      </div>
    </article>`;
  }

  function products(shop) {
    const n = shop.products.length;
    const list = n
      ? `<div class="grid">${shop.products.map(p => productCard(shop, p)).join("")}</div>`
      : "<p class='empty'>No products yet. Check back soon.</p>";
    const steps = n && canMessage(shop) ? howToBuy() : "";
    return `<section class="sec products" data-section="products">
      <div class="sec-head"><h2>${esc(ShopConfig.PRODUCT_TYPES[shop.type].productsHeading || "Products")}</h2>${n ? `<span class="sec-count">${n} ${n === 1 ? "item" : "items"}</span>` : ""}</div>
      ${steps}
      ${list}
    </section>`;
  }

  function about(shop) {
    return `<section class="sec about" data-section="about"><div class="about-card"><h2>About</h2><p>${esc(shop.aboutText)}</p></div></section>`;
  }

  function faq(shop) {
    const items = shop.faq.filter(f => f.q || f.a).map(f =>
      `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
    const body = items || "<p class='empty'>No questions yet.</p>";
    return `<section class="sec faq" data-section="faq"><h2>FAQ</h2><div class="faq-list">${body}</div></section>`;
  }

  function contact(shop) {
    const buttons = messageButtons(shop, null);
    const body = buttons
      ? `<p class="contact-lead">Have a question or want to buy? Send a message and the seller will reply in the chat.</p>${buttons}`
      : "<p class='empty'>No contact details yet.</p>";
    return `<section class="sec contact" data-section="contact"><div class="contact-card"><h2>Contact</h2>${body}</div></section>`;
  }

  const SECTION_RENDERERS = { banner, products, about, faq, contact };

  // Build the whole page, in the order the seller chose, skipping sections turned off.
  function renderShop(shop) {
    const font = ShopConfig.FONTS.find(f => f.name === shop.font) || ShopConfig.FONTS[0];
    const c = shop.colors;
    const style = `--primary:${esc(c.primary)};--accent:${esc(accentColour(c))};--on-primary:${readableOn(c.primary)};--bg:${esc(c.background)};--text:${esc(c.text)};font-family:${font.css};`;
    const body = shop.sections
      .filter(s => s.enabled && SECTION_RENDERERS[s.id])
      .map(s => SECTION_RENDERERS[s.id](shop))
      .join("");
    const foot = `<footer class="shop-foot">${esc(shop.name)} · Made with Shop Builder</footer>`;
    return `<div class="shop" style="${style}">${body}${foot}</div>`;
  }

  return { renderShop };
})();
