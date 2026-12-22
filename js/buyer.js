// buyer.js
// Everything a BUYER does on the shop page: the cart, saved items (the heart),
// search / filter / sort, the product pop-up and the Share button.
//
// There is no server, so:
//  - the cart and saved items are kept in this browser only (localStorage);
//  - "checkout" sends the cart to the seller as a WhatsApp message (or copies it
//    for Instagram). Payment and delivery are agreed in the chat.
//
// render.js reads the state below to draw the page; bind() listens for clicks.

// ---------- the phone's Back button ----------
// Opening a pop-up adds one step to the browser history, so Back closes the pop-up
// instead of leaving the shop. Closing it any other way takes that step out again.
const ShopBack = (function () {
  const stack = [];        // what Back should close, the newest last
  let spare = 0;           // steps still in the history whose pop-up is already closed
  let ignore = 0;          // Back moves we made ourselves
  let timer = 0;

  function opened(closeFn) {
    if (stack.includes(closeFn)) return;
    if (spare) { spare--; stack.push(closeFn); return; }     // reuse the step that was about to go
    try { history.pushState({ shopBack: true }, ""); stack.push(closeFn); } catch (e) { /* not allowed here: Back works as before */ }
  }
  function closed(closeFn) {
    const i = stack.indexOf(closeFn);
    if (i < 0) return;       // closed by Back itself: the step is already gone
    spare += stack.length - i;
    stack.length = i;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!spare) return;
      const n = spare;
      spare = 0;
      ignore++;
      history.go(-n);
    }, 0);
  }
  window.addEventListener("popstate", () => {
    if (ignore) { ignore--; return; }
    const closeFn = stack.pop();
    if (closeFn) closeFn();
  });
  return { opened, closed };
})();

const ShopBuyer = (function () {
  const KEY = "shopbuilder.buyer.v1";

  // What the buyer has picked: a list of product ids, and how many of each (qty) for
  // shops that sell more than one of the same thing. No number means one.
  const MAX_QTY = 99;
  const saved = load();

  // What the buyer is looking at right now (not saved).
  const ui = {
    q: "",              // search words
    chip: "",           // filter button value ("" = All)
    avail: false,       // Available only
    savedOnly: false,   // heart in the top bar: show saved items only
    sort: "featured",
    note: "",           // note added in the cart
    tools: false,       // phones: the sort and filter row is open
    overlay: null       // null, { kind: "cart" }, { kind: "product", id } or { kind: "menu", open }
  };

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "{}");
      const ids = v => Array.isArray(v) ? v.filter(x => typeof x === "string").slice(0, 200) : [];
      const qty = {};
      if (d.qty && typeof d.qty === "object") ids(d.cart).forEach(id => { const n = d.qty[id]; if (Number.isInteger(n) && n > 1 && n <= MAX_QTY) qty[id] = n; });
      return { cart: ids(d.cart), wish: ids(d.wish), qty };
    } catch (e) {
      return { cart: [], wish: [], qty: {} };
    }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* storage full: keep it in memory only */ }
  }

  function toggle(list, id) {
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    if (list === saved.cart) delete saved.qty[id];      // back to one next time
    persist();
    return i < 0;   // true = added
  }

  // Only products that still exist and are not sold count (the seller may have changed them).
  function cartItems(shop) {
    return saved.cart.map(id => shop.products.find(p => p.id === id)).filter(p => p && p.status !== "sold");
  }
  function hasQty(shop) { return !!ShopConfig.PRODUCT_TYPES[shop.type].qty; }
  function qtyOf(shop, id) { return hasQty(shop) ? saved.qty[id] || 1 : 1; }
  function cartCount(shop) { return cartItems(shop).reduce((n, p) => n + qtyOf(shop, p.id), 0); }
  // One more or one less. The numbers change in place, so quick taps stay smooth.
  function changeQty(root, shop, id, step) {
    const n = Math.max(1, Math.min(MAX_QTY, qtyOf(shop, id) + step));
    if (n > 1) saved.qty[id] = n; else delete saved.qty[id];
    persist();
    showQty(root, shop, id);
    const items = cartItems(shop), p = items.find(x => x.id === id);
    const line = root.querySelector('[data-line="' + CSS.escape(id) + '"]');
    if (line && p) line.textContent = ShopConfig.formatPrice(p.price * n);
    const sum = root.querySelector("[data-cart-total]");
    if (sum) sum.textContent = ShopConfig.formatPrice(ShopRender.total(shop, items));
    const send = root.querySelector("[data-send]");
    if (send) send.innerHTML = ShopRender.sendButtons(shop);
    showCount(root, shop);
    announce(root, n + (p ? " " + p.name : ""));
  }
  function showQty(root, shop, id) {
    const n = qtyOf(shop, id), key = CSS.escape(id);
    root.querySelectorAll('[data-qty-n="' + key + '"]').forEach(el => { el.textContent = n; });
    root.querySelectorAll('[data-qty][data-pid="' + key + '"]').forEach(b => {
      b.disabled = b.dataset.qty === "-1" ? n <= 1 : n >= MAX_QTY;
    });
  }
  function showCount(root, shop) {
    const cc = root.querySelector("[data-cart-count]");
    if (cc) {
      const n = cartCount(shop);
      cc.textContent = n || "";
      cc.closest("[data-open-cart]").setAttribute("aria-label", ShopRender.countLabel(ShopRender.cartWords(shop).title, n));
    }
    const dock = root.querySelector(".dock");
    if (dock) dock.outerHTML = ShopRender.dock(shop);
  }
  function inCart(id) { return saved.cart.includes(id); }
  function isSaved(id) { return saved.wish.includes(id); }
  function wishCount(shop) { return saved.wish.filter(id => shop.products.some(p => p.id === id)).length; }

  // ---------- filter + sort (show/hide cards without redrawing them) ----------
  // animate: the buyer changed a filter, so cards glide to their new places (shop-life.js).
  function applyFilters(root, shop, animate) {
    const grid = root.querySelector(".grid");
    if (!grid) return;
    if (animate && typeof ShopLife !== "undefined") { ShopLife.flip(grid, () => applyFilters(root, shop, false)); return; }
    const q = ui.q.trim().toLowerCase();
    const cards = Array.from(grid.querySelectorAll(".card"));
    let shown = 0;
    cards.forEach(card => {
      const ok = (!q || q.split(/\s+/).every(w => card.dataset.search.includes(w))) &&
        (!ui.chip || card.dataset.group === ui.chip) &&
        (!ui.avail || card.dataset.sold !== "true") &&
        (!ui.savedOnly || isSaved(card.dataset.id));
      card.hidden = !ok;
      if (ok) shown++;
    });
    const by = {
      featured: (a, b) => a.dataset.index - b.dataset.index,
      low: (a, b) => a.dataset.price - b.dataset.price,
      high: (a, b) => b.dataset.price - a.dataset.price,
      name: (a, b) => a.querySelector(".name-btn").textContent.localeCompare(b.querySelector(".name-btn").textContent)
    }[ui.sort] || (() => 0);
    cards.slice().sort(by).forEach((c, i) => { c.style.order = i; });

    const total = cards.length;
    const word = ShopRender.itemWord(shop, total);
    const count = root.querySelector("[data-results]");
    if (count) count.textContent = shown === total ? total + " " + word : shown + " of " + total + " " + word;
    // A dot on the sort and filter button while something in it is switched on.
    const dot = root.querySelector("[data-tools] i");
    if (dot) dot.classList.toggle("on", ui.avail || ui.sort !== "featured");
    const none = root.querySelector(".no-match");
    if (none) none.hidden = shown > 0;
    const savedBtn = root.querySelector("[data-saved-only]");
    if (savedBtn) savedBtn.setAttribute("aria-pressed", String(ui.savedOnly));
  }

  function resetFilters() {
    ui.q = ""; ui.chip = ""; ui.avail = false; ui.savedOnly = false; ui.sort = "featured";
  }

  // ---------- small redraws after a click ----------
  // Update every Add / heart button, the badges, the cart bar and the open panel.
  function refresh(root, shop) {
    const w = ShopRender.cartWords(shop);
    root.querySelectorAll("[data-add]").forEach(b => {
      const on = inCart(b.dataset.add);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      const short = b.hasAttribute("data-short");     // small Add buttons on extra items
      b.innerHTML = on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>' + escText(short ? "Added" : w.added)
        : escText(short ? "Add" : w.add);
    });
    root.querySelectorAll("[data-wish]").forEach(b => {
      const on = isSaved(b.dataset.wish);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      const label = b.querySelector(":scope > span:not(.lh)");   // the "Save" word on the pill (not the heart)
      if (label) label.textContent = on ? "Saved" : "Save";
    });
    // "How many?" in the pop-up shows once the item is in the cart.
    root.querySelectorAll("[data-pd-qty]").forEach(el => { el.hidden = !inCart(el.dataset.pdQty); showQty(root, shop, el.dataset.pdQty); });
    showCount(root, shop);
    const wc = root.querySelector("[data-wish-count]");
    if (wc) {
      const n = wishCount(shop);
      wc.textContent = n || "";
      wc.closest("[data-saved-only]").setAttribute("aria-label", ShopRender.countLabel("Show saved " + ShopRender.itemWord(shop, 2), n));
    }
    if (ui.overlay && ui.overlay.kind === "cart") {
      redrawLayer(root, shop);
      // The button just pressed is gone: keep the keyboard (and Esc) inside the cart.
      const title = root.querySelector(".layer #sheet-title");
      if (title) title.focus({ preventScroll: true });
    }
    if (ui.savedOnly) applyFilters(root, shop);
  }

  function escText(s) { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  function announce(root, text) {
    const live = root.querySelector("[data-announce]");
    if (!live) return;
    live.textContent = "";
    setTimeout(() => { live.textContent = text; }, 30);
  }

  // ---------- the pop-up layer (cart panel or product details) ----------
  let opener = null;     // the button that opened the panel, to put focus back on close

  // The scrolling box the shop sits in: the phone frame on a computer, the page on a phone.
  function scroller(root) {
    const frame = root.closest(".phone");
    if (frame && getComputedStyle(frame).overflowY !== "visible" && frame.scrollHeight > frame.clientHeight + 1) return frame;
    return null;
  }

  function redrawLayer(root, shop) {
    const old = root.querySelector(".layer");
    if (!old) return;
    const shopEl = root.querySelector(".shop");
    const frame = scroller(root);
    // How tall the visible area is, so the panel fits on screen.
    const h = frame ? frame.clientHeight : window.innerHeight - Math.max(0, shopEl.getBoundingClientRect().top);
    shopEl.style.setProperty("--view-h", h + "px");
    old.outerHTML = ShopRender.layer(shop);
    const lock = frame || document.documentElement;
    lock.classList.toggle("shop-locked", !!ui.overlay);
  }

  function open(root, shop, overlay, from) {
    opener = from && from.closest("[data-open-cart]") ? "[data-open-cart]" :
      from && from.closest("[data-open-menu]") ? (from.matches(".fab, .menu-btn") ? ".fab, .menu-btn" : null) :
      from && from.dataset.view ? '[data-id="' + CSS.escape(from.dataset.view) + '"] .name-btn' : null;
    ui.overlay = overlay;
    redrawLayer(root, shop);
    if (!onBack) onBack = () => { if (backShop) closeNow(root, backShop()); };
    backShop = () => shop;
    ShopBack.opened(onBack);
    if (overlay.kind === "menu") growFrom(root, from);
    const title = root.querySelector(".layer #sheet-title");
    if (title) title.focus({ preventScroll: true });
  }

  function close(root, shop) {
    if (!ui.overlay || closing) return;
    // The ⋯ menu shrinks back into the button it came from, then the layer goes.
    const sheet = root.querySelector(".layer [data-menu-sheet].grow");
    if (sheet && !calm()) {
      closing = true;
      sheet.closest(".layer").classList.add("closing");
      sheet.classList.add("shrink");
      let done = false;
      const finish = () => { if (done) return; done = true; closing = false; closeNow(root, shop); };
      sheet.addEventListener("animationend", finish, { once: true });
      setTimeout(finish, 320);      // in case the animation never runs
      return;
    }
    closeNow(root, shop);
  }

  let onBack = null, backShop = null;    // what the phone's Back button does while a panel is open

  function closeNow(root, shop) {
    if (onBack) ShopBack.closed(onBack);
    if (!ui.overlay) return;
    ui.overlay = null;
    redrawLayer(root, shop);
    document.querySelectorAll(".shop-locked").forEach(el => el.classList.remove("shop-locked"));
    const back = opener && root.querySelector(opener);
    if (back) back.focus({ preventScroll: true });
  }

  // ---------- small moments (M26, from "10 high-craft transitions") ----------
  let closing = false;
  function calm() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  // Origin-aware menu: the ⋯ menu grows out of the button that opened it,
  // wherever that button is (any corner, the top bar, or a Message button).
  function growFrom(root, from) {
    const sheet = root.querySelector(".layer [data-menu-sheet]");
    if (!sheet || !from || calm()) return;
    sheet.style.animation = "none";          // measure where the sheet sits when still
    const s = sheet.getBoundingClientRect(), b = from.getBoundingClientRect();
    // The laptop preview is scaled down: turn screen pixels into the sheet's own pixels.
    const k = s.width ? sheet.offsetWidth / s.width : 1;
    const x = (b.left + b.width / 2 - s.left) * k, y = (b.top + b.height / 2 - s.top) * k;
    sheet.style.transformOrigin = Math.round(x) + "px " + Math.round(y) + "px";
    sheet.style.animation = "";
    sheet.classList.add("grow");
  }

  // Liquid heart: replay the fill and splash on the heart(s) of the item just saved.
  function splashHearts(root, id, on) {
    root.querySelectorAll('[data-wish="' + CSS.escape(id) + '"]').forEach(b => {
      b.classList.remove("just-saved");
      if (!on || calm()) return;
      void b.offsetWidth;                    // restart the animation
      b.classList.add("just-saved");
      clearTimeout(b._splash);
      b._splash = setTimeout(() => b.classList.remove("just-saved"), 1100);   // after the splash ends
    });
  }

  // Button to progress: the send buttons in the cart fill like a progress bar,
  // then show a tick, so the buyer sees that something happened.
  // WhatsApp opens straight away (it is a normal link); copying waits for the copy.
  async function progressButton(btn) {
    if (btn.classList.contains("busy")) return;
    const label = btn.textContent;
    const isCopy = btn.matches("[data-copy]");
    const isWa = /wa\.me|whatsapp/i.test(btn.getAttribute("href") || "");
    const show = (cls, text) => {
      btn.classList.remove("busy", "done", "failed");
      if (cls) btn.classList.add(cls);
      btn.innerHTML = (cls ? '<span class="pb-fill" aria-hidden="true"></span>' : "") +
        (cls === "done" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>' : "") +
        '<span class="pb-text"></span>';
      btn.querySelector(".pb-text").textContent = text;
    };
    const wait = ms => new Promise(r => setTimeout(r, calm() ? 0 : ms));
    show("busy", isCopy ? "Copying..." : isWa ? "Opening WhatsApp..." : "Opening Instagram...");
    if (isCopy) btn.disabled = true;
    const [ok] = await Promise.all([isCopy ? ShopMessage.copyText(btn.dataset.copy) : Promise.resolve(true), wait(650)]);
    btn.disabled = false;
    if (ok) show("done", isCopy ? "Copied. Now paste it in the Instagram chat" : isWa ? "WhatsApp opened" : "Instagram opened");
    else show("failed", "Could not copy. Select the text and copy it yourself");
    const live = btn.closest(".shop") && btn.closest(".shop").querySelector("[data-announce]");
    if (live) { live.textContent = ""; setTimeout(() => { live.textContent = btn.textContent; }, 30); }
    await new Promise(r => setTimeout(r, 2600));   // the message stays readable, motion or not
    if (btn.isConnected) { btn.classList.remove("done", "failed"); btn.textContent = label; }
  }

  async function share(root, shop, id) {
    const p = shop.products.find(x => x.id === id);
    if (!p) return;
    const text = ShopMessage.shareText(shop, p);
    if (navigator.share) {
      try { await navigator.share({ title: p.name, text }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const ok = await ShopMessage.copyText(text);
    const btn = root.querySelector('[data-share="' + CSS.escape(id) + '"] span');
    if (btn) { btn.textContent = ok ? "Copied!" : "Could not copy"; setTimeout(() => { btn.textContent = "Share"; }, 2000); }
    announce(root, ok ? "Copied. Paste it anywhere to share." : "Could not copy.");
  }

  // ---------- photo strips (swipe on a phone, arrows with a mouse) ----------
  // The strip scrolls sideways and snaps to one photo at a time. Swiping is the
  // browser's own scrolling, so it feels natural on a phone; we only keep the dots,
  // arrows and pop-up thumbnails in step with the photo showing.
  function stripIndex(strip) {
    return strip.clientWidth ? Math.round(strip.scrollLeft / strip.clientWidth) : 0;
  }
  function goToPhoto(strip, i) {
    const n = strip.children.length;
    i = Math.max(0, Math.min(n - 1, i));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left: i * strip.clientWidth, behavior: calm ? "auto" : "smooth" });
  }
  function syncStrip(strip) {
    const i = stripIndex(strip);
    const box = strip.parentElement;
    box.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === i));
    const prev = box.querySelector(".slide-arrow.prev"), next = box.querySelector(".slide-arrow.next");
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i >= strip.children.length - 1;
    const media = strip.closest(".pd-media");
    if (media) media.querySelectorAll("[data-goto]").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
  }

  // One set of listeners on the shop area handles every buyer button, even after redraws.
  // getShop() returns the current shop (it changes while the seller edits).
  function bind(root, getShop) {
    root.addEventListener("click", e => {
      const shop = getShop();
      if (!shop) return;
      const t = e.target;
      const add = t.closest("[data-add]");
      if (add) {
        const p = shop.products.find(x => x.id === add.dataset.add);
        const added = toggle(saved.cart, add.dataset.add);
        refresh(root, shop);
        if (added && typeof ShopLife !== "undefined") ShopLife.flyToCart(root, add);
        const w = ShopRender.cartWords(shop);
        announce(root, (p ? p.name : "Item") + (added ? " added to " : " removed from ") + w.title.toLowerCase());
        return;
      }
      const qty = t.closest("[data-qty]");
      if (qty) { changeQty(root, shop, qty.dataset.pid, Number(qty.dataset.qty)); return; }
      const tools = t.closest("[data-tools]");
      if (tools) {
        ui.tools = !ui.tools;
        tools.setAttribute("aria-expanded", String(ui.tools));
        root.querySelector(".tools-row").classList.toggle("open", ui.tools);
        return;
      }
      const rm = t.closest("[data-remove]");
      if (rm) { toggle(saved.cart, rm.dataset.remove); refresh(root, shop); announce(root, "Removed"); return; }
      const wish = t.closest("[data-wish]");
      if (wish) {
        const on = toggle(saved.wish, wish.dataset.wish);
        refresh(root, shop);
        splashHearts(root, wish.dataset.wish, on);
        announce(root, on ? "Saved" : "Removed from saved");
        return;
      }
      const arrow = t.closest("[data-slide]");
      if (arrow) {
        const strip = arrow.parentElement.querySelector("[data-slides]");
        if (strip) goToPhoto(strip, stripIndex(strip) + Number(arrow.dataset.slide));
        return;
      }
      const thumb = t.closest("[data-goto]");
      if (thumb) {
        const strip = thumb.closest(".pd-media").querySelector("[data-slides]");
        if (strip) goToPhoto(strip, Number(thumb.dataset.goto));
        return;
      }
      const view = t.closest("[data-view]");
      if (view) { open(root, shop, { kind: "product", id: view.dataset.view }, view); return; }
      const menu = t.closest("[data-open-menu]");
      if (menu) { open(root, shop, { kind: "menu", open: menu.dataset.openMenu || "" }, menu); return; }
      const cart = t.closest("[data-open-cart]");
      if (cart) { open(root, shop, { kind: "cart" }, cart); return; }
      if (t.closest("[data-close]")) { close(root, shop); return; }
      const send = t.closest("[data-send] .mbtn");
      if (send) { progressButton(send); return; }
      const sh = t.closest("[data-share]");
      if (sh) { share(root, shop, sh.dataset.share); return; }
      const chip = t.closest("[data-chip]");
      if (chip) {
        ui.chip = chip.dataset.chip;
        root.querySelectorAll("[data-chip]").forEach(c => c.setAttribute("aria-pressed", String(c === chip)));
        applyFilters(root, shop, true);
        return;
      }
      if (t.closest("[data-saved-only]")) {
        ui.savedOnly = !ui.savedOnly;
        applyFilters(root, shop, true);
        const sec = root.querySelector('[data-section="products"]');
        if (ui.savedOnly && sec) sec.scrollIntoView({ block: "start" });
        return;
      }
      if (t.closest("[data-reset]")) {
        resetFilters();
        const q = root.querySelector("[data-q]"); if (q) q.value = "";
        const a = root.querySelector("[data-avail]"); if (a) a.checked = false;
        const s = root.querySelector("[data-sort]"); if (s) s.value = "featured";
        root.querySelectorAll("[data-chip]").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.chip === "")));
        applyFilters(root, shop, true);
      }
    });

    // Movement and small extras on the page: progress line, reveals, Pick one for me,
    // photo zoom (shop-life.js). The shop works the same without it.
    if (typeof ShopLife !== "undefined") ShopLife.bind(root, getShop, (shop, id, from) => open(root, shop, { kind: "product", id }, from));

    // Scrolling does not bubble, so listen in the capture phase for any photo strip.
    let syncFrame = 0;
    root.addEventListener("scroll", e => {
      const strip = e.target;
      if (!strip.matches || !strip.matches("[data-slides]")) return;
      cancelAnimationFrame(syncFrame);
      syncFrame = requestAnimationFrame(() => syncStrip(strip));
    }, true);

    root.addEventListener("input", e => {
      const shop = getShop();
      if (!shop) return;
      if (e.target.matches("[data-q]")) { ui.q = e.target.value; applyFilters(root, shop); }
      if (e.target.matches("[data-note]")) {
        ui.note = e.target.value;
        const send = root.querySelector("[data-send]");
        if (send) send.innerHTML = ShopRender.sendButtons(shop);
      }
    });
    root.addEventListener("change", e => {
      const shop = getShop();
      if (!shop) return;
      if (e.target.matches("[data-avail]")) { ui.avail = e.target.checked; applyFilters(root, shop, true); }
      if (e.target.matches("[data-sort]")) { ui.sort = e.target.value; applyFilters(root, shop, true); }
    });

    // Keyboard: Esc closes the panel; Tab stays inside the open panel.
    root.addEventListener("keydown", e => {
      if (!ui.overlay) return;
      if (e.key === "Escape") { e.stopPropagation(); close(root, getShop()); return; }
      if (e.key !== "Tab") return;
      const items = Array.from(root.querySelectorAll(".layer .sheet a[href], .layer .sheet button:not([disabled]), .layer .sheet textarea, .layer .sheet summary"))
        .filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !root.querySelector(".layer").contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  // After the whole shop is redrawn (the seller typed something), put filters back.
  function afterDraw(root, shop) {
    // The seller deleted the product that is open in the pop-up: close it.
    if (ui.overlay && ui.overlay.kind === "product" && !shop.products.some(p => p.id === ui.overlay.id)) { ui.overlay = null; if (onBack) ShopBack.closed(onBack); }
    applyFilters(root, shop);
    if (typeof ShopLife !== "undefined") ShopLife.after(root, shop);
    if (!ui.overlay) document.querySelectorAll(".shop-locked").forEach(el => el.classList.remove("shop-locked"));
  }

  function isOpen() { return !!ui.overlay; }

  return { ui, cartItems, inCart, isSaved, wishCount, hasQty, qtyOf, cartCount, MAX_QTY, bind, afterDraw, isOpen, close };
})();
