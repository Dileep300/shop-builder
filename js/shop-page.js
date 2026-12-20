// shop-page.js
// Starts the DOWNLOADED shop (the zip from "Download my shop"). It is not used by
// the editor. The page has no editor: it draws the seller's shop from
// shop-data.js with the same render.js and buyer.js the live preview uses.
//
// If the seller linked a Google Sheet, the products and prices are read from it
// after the page shows (see sheet.js). If the sheet cannot be read, the products
// from shop-data.js stay, so buyers always see a shop.

(function () {
  const root = document.getElementById("shop-root");
  const base = window.SHOP_DATA;
  if (!root || !base || !Array.isArray(base.products)) return;
  let shop = base;

  function draw() {
    root.innerHTML = ShopRender.renderShop(shop);
    ShopBuyer.afterDraw(root, shop);
  }

  // Order taps first: it must see the cart before buyer.js handles the click.
  if (typeof ShopTaps !== "undefined") ShopTaps.bind(root, () => shop);
  ShopBuyer.bind(root, () => shop);   // cart, saved items, search, pop-ups

  // "See products", "Message seller" and the shop name scroll to that part of the page.
  root.addEventListener("click", e => {
    const btn = e.target.closest("[data-jump]");
    if (!btn) return;
    const target = root.querySelector('[data-section="' + btn.dataset.jump + '"]') ||
      (btn.dataset.jump === "top" ? root.firstElementChild : null);
    if (!target) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    target.scrollIntoView({ behavior, block: "start" });
    if (btn.hasAttribute("data-focus-search")) {
      const q = target.querySelector("[data-q]");
      if (q) q.focus({ preventScroll: true });
    }
  });

  draw();

  // Newer products and prices from the seller's Google Sheet, if they linked one.
  if (base.sheetUrl && typeof ShopSheet !== "undefined") {
    ShopSheet.fetchProducts(base, base.sheetUrl).then(r => {
      if (!r.ok) { console.warn("Shop: using the saved products. " + r.error); return; }
      // Leave an open pop-up alone; the new list shows next time the page opens.
      if (ShopBuyer.isOpen()) return;
      shop = Object.assign({}, base, { products: r.products });
      draw();
    });
  }
})();
