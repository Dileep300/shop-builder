// start.js
// The live example on the start screen. The visitor changes a made-up demo shop on
// the left, and the real shop page (render.js) is drawn again on the right. The
// message further down and the three looks use the same real code, so nothing on the
// start screen is a mock-up. Nothing typed here is saved.

(function () {
  const $ = id => document.getElementById(id);
  const made = {};      // demo shops already built: their photos are drawn once
  const typed = {};     // what the visitor typed, kept per example shop
  let type = "bakes";

  function demo(t) { return made[t] || (made[t] = demoFor(t)); }
  function firstItem(s) { return ShopConfig.mainItems(s).find(p => p.status !== "sold"); }

  // A copy of the demo with the visitor's words in it.
  function current() {
    const base = demo(type), words = typed[type];
    const first = firstItem(base);
    const item = Object.assign({}, first, { name: words.name.trim() || first.name, price: Number(words.price) || 0 });
    const rest = ShopConfig.mainItems(base).filter(p => p !== first && p.status !== "sold").slice(0, 2);
    return { item, shop: Object.assign({}, base, { name: words.shop.trim() || base.name, products: [item].concat(rest) }) };
  }

  // Draw the real page, then keep only the parts this screen shows.
  function draw(box, shop, keep) {
    box.innerHTML = ShopRender.renderShop(shop, { inPreview: true });
    const page = box.firstElementChild;
    page.querySelectorAll("[data-section], .tools, .extras, .shop-bar, footer, .sec-side").forEach(el => {
      if (!keep(el)) el.remove();
    });
    return page;
  }

  function update() {
    const { item, shop } = current();
    draw($("try-result"), shop, el => el.dataset.section === "products");
    $("ask-text").textContent = ShopMessage.text(shop, item);
    $("ask-photo").src = item.photo;
  }

  function pick(t) {
    type = t;
    if (!typed[t]) {
      const s = demo(t), p = firstItem(s);
      typed[t] = { shop: s.name, name: p.name, price: String(p.price) };
    }
    $("try-shop").value = typed[t].shop;
    $("try-name").value = typed[t].name;
    $("try-price").value = typed[t].price;
    update();
  }

  [["try-shop", "shop"], ["try-name", "name"], ["try-price", "price"]].forEach(([id, key]) => {
    $(id).addEventListener("input", e => {
      if (key === "price") e.target.value = e.target.value.replace(/[^\d.]/g, "");
      typed[type][key] = e.target.value;
      update();
    });
  });
  document.querySelectorAll('[name="try-type"]').forEach(r => r.addEventListener("change", () => pick(r.value)));
  $("try").addEventListener("submit", e => e.preventDefault());

  // ---- one clothing shop in its three starter looks ----
  function showLook(i) {
    const base = demo("clothing"), l = ShopConfig.lookFor("clothing", i);
    draw($("looks-stage"), Object.assign({}, base, { colors: l.colors, font: l.font, headFont: l.headFont, design: l.design }),
      el => el.dataset.section === "top" || el.dataset.section === "products");
    $("looks-pick").querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
  }
  ShopConfig.PRODUCT_TYPES.clothing.looks.forEach((_, i) => {
    const l = ShopConfig.lookFor("clothing", i);
    const head = ShopConfig.FONTS.find(f => f.name === l.headFont);
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = l.name;
    b.style.cssText = `--b:${l.colors.background};--t:${l.colors.text};--p:${l.colors.primary};font-family:${head.css}`;
    b.addEventListener("click", () => showLook(i));
    $("looks-pick").appendChild(b);
  });

  pick(type);
  showLook(0);
})();
