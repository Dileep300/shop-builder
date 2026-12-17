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

  function banner(shop) {
    const logo = shop.logo ? `<img class="logo" src="${esc(shop.logo)}" alt="">` : "";
    return `<section class="sec banner">
      ${logo}
      <h1>${esc(shop.name)}</h1>
      <p>${esc(shop.bannerText)}</p>
    </section>`;
  }

  function productCard(shop, p) {
    const typeCfg = ShopConfig.PRODUCT_TYPES[shop.type];
    const rows = typeCfg.fields.map(f => {
      const v = p.fields && p.fields[f.key];
      return v ? `<li><span>${esc(f.label)}</span> ${esc(v)}</li>` : "";
    }).join("");
    const sold = p.status === "sold";
    return `<article class="card ${sold ? "is-sold" : ""}">
      <div class="photo">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}">` : "No photo"}</div>
      <h3>${esc(p.name)} ${sold ? '<em class="tag">Sold</em>' : ""}</h3>
      <p class="price">${esc(ShopConfig.formatPrice(p.price))}</p>
      <ul class="details">${rows}</ul>
      ${p.details ? `<p class="notes">${esc(p.details)}</p>` : ""}
    </article>`;
  }

  function products(shop) {
    const list = shop.products.length
      ? shop.products.map(p => productCard(shop, p)).join("")
      : "<p class='empty'>No products yet.</p>";
    return `<section class="sec products"><h2>Products</h2><div class="grid">${list}</div></section>`;
  }

  function about(shop) {
    return `<section class="sec about"><h2>About</h2><p>${esc(shop.aboutText)}</p></section>`;
  }

  function faq(shop) {
    const items = shop.faq.map(f =>
      `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
    return `<section class="sec faq"><h2>FAQ</h2>${items}</section>`;
  }

  function contact(shop) {
    // Real Message buttons arrive in milestone M5. For now just show the details.
    const rows = [];
    if (shop.contact.instagram) rows.push(`<li>Instagram: @${esc(shop.contact.instagram.replace(/^@/, ""))}</li>`);
    if (shop.contact.whatsapp) rows.push(`<li>WhatsApp: ${esc(shop.contact.whatsapp)}</li>`);
    const body = rows.length ? `<ul class="contact-list">${rows.join("")}</ul>` : "<p class='empty'>No contact details yet.</p>";
    return `<section class="sec contact"><h2>Contact</h2>${body}</section>`;
  }

  const SECTION_RENDERERS = { banner, products, about, faq, contact };

  // Build the whole page, in the order the seller chose, skipping sections turned off.
  function renderShop(shop) {
    const font = ShopConfig.FONTS.find(f => f.name === shop.font) || ShopConfig.FONTS[0];
    const c = shop.colors;
    const style = `--primary:${esc(c.primary)};--on-primary:${readableOn(c.primary)};--bg:${esc(c.background)};--text:${esc(c.text)};font-family:${font.css};`;
    const body = shop.sections
      .filter(s => s.enabled && SECTION_RENDERERS[s.id])
      .map(s => SECTION_RENDERERS[s.id](shop))
      .join("");
    return `<div class="shop" style="${style}">${body}</div>`;
  }

  return { renderShop };
})();
