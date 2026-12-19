// stats.js
// Counts what happens on the shop page, for the seller's dashboard.
//
// IMPORTANT, and shown on the dashboard too: there is no server yet, so these
// counts live in THIS browser only (localStorage). Today that means they are
// mostly the seller's own clicks while previewing. Once shops are online, the
// same five events (view, cart, save, message, share) can be sent to a server
// instead, and the dashboard will show real buyers. Nothing else needs to change.

const ShopStats = (function () {
  const KEY = "shopbuilder.stats.v1";
  const KINDS = ["view", "cart", "save", "message", "share"];
  const KEEP_DAYS = 60;          // older days are dropped
  const MAX_PRODUCTS = 200;

  function empty() {
    const totals = {};
    KINDS.forEach(k => { totals[k] = 0; });
    return { totals, byProduct: {}, days: {}, since: dayKey(new Date()) };
  }

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!d || typeof d !== "object" || !d.totals) return empty();
      return d;
    } catch (e) {
      return empty();
    }
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage full: skip counting */ }
  }

  // A day as "2026-12-19" in the seller's own time zone (not UTC), so a click at
  // 9 PM counts for today, not tomorrow.
  function dayKey(d) {
    const pad = n => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function today() { return dayKey(new Date()); }

  // Add one event. productId may be null (for example a message to the whole shop).
  function track(kind, productId) {
    if (!KINDS.includes(kind)) return;
    const d = load();
    d.totals[kind] = (d.totals[kind] || 0) + 1;
    const day = today();
    d.days[day] = d.days[day] || {};
    d.days[day][kind] = (d.days[day][kind] || 0) + 1;
    Object.keys(d.days).sort().slice(0, -KEEP_DAYS).forEach(k => delete d.days[k]);
    if (productId && (d.byProduct[productId] || Object.keys(d.byProduct).length < MAX_PRODUCTS)) {
      d.byProduct[productId] = d.byProduct[productId] || {};
      d.byProduct[productId][kind] = (d.byProduct[productId][kind] || 0) + 1;
    }
    save(d);
  }

  function clear() { localStorage.removeItem(KEY); }

  // Watch clicks on the shop page. This listener runs in the capture phase, so it
  // sees each click BEFORE buyer.js handles it: "is this already in the cart?"
  // still has its old answer, and only adding (not removing) is counted.
  function bind(root) {
    root.addEventListener("click", e => {
      const t = e.target;
      const open = ShopBuyer.ui.overlay;
      const current = open && open.kind === "product" ? open.id : null;
      const view = t.closest("[data-view]");
      if (view) { track("view", view.dataset.view); return; }
      const add = t.closest("[data-add]");
      if (add) { if (!ShopBuyer.inCart(add.dataset.add)) track("cart", add.dataset.add); return; }
      const wish = t.closest("[data-wish]");
      if (wish) { if (!ShopBuyer.isSaved(wish.dataset.wish)) track("save", wish.dataset.wish); return; }
      const share = t.closest("[data-share]");
      if (share) { track("share", share.dataset.share); return; }
      // Message links (WhatsApp, Instagram) and "Copy message / order" buttons.
      if (t.closest("a.mbtn, button[data-copy]")) track("message", current);
    }, true);
  }

  return { KINDS, load, track, clear, bind, dayKey };
})();
