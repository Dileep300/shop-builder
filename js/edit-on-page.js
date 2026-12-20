// edit-on-page.js
// A second way to edit: "Edit on the page". Instead of the form on the left and the
// preview on the right, the seller sees their whole shop, already laid out, and taps
// the words on it to change them: shop name, banner line, city, prices, product names,
// details, About, FAQ, WhatsApp and Instagram. Small buttons under each product add
// photos, mark it sold or delete it. A "Look" panel holds colours, fonts and the logo.
//
// Both ways change the same `shop` object (app.js) and save through ShopStore, so a
// seller can switch back and forth at any time. The form editor is not changed.
// render.js draws the page with data-edit="path in the shop" on every text that can be
// edited (only when ShopRender.renderShop(shop, { edit: true })); this file makes those
// texts typeable and saves what is typed.
// Uses from app.js: shop, $, setPath, getPath, saveNow, saveTimer, demoTouched,
// drawPreview, changed, fillForm, updateProgress, checkContact, setDevice.
// Uses from products-ui.js: commitProducts, newProductId.

const ShopEditPage = (function () {
  const MODE_KEY = "shopbuilder.editMode";   // "form" (default) or "page"
  let on = false;
  let dirty = false;          // typed something the rest of the page has not caught up with
  let photoFor = null;        // product id that the photo picker is adding to
  let pointerIsDown = false;
  let redrawing = false;      // the page is being redrawn by this file
  let delArmed = null;        // the Delete button waiting for its second tap
  let delTimer = null;

  const root = () => $("shop-root");
  const body = document.body;

  function isOn() { return on; }

  function savedMode() {
    try { return localStorage.getItem(MODE_KEY) === "page" ? "page" : "form"; } catch (e) { return "form"; }
  }
  function remember(mode) {
    try { localStorage.setItem(MODE_KEY, mode); } catch (e) { /* not remembered: fine */ }
  }

  // ---------- switching between the two ways of editing ----------
  function setMode(mode) {
    const page = mode === "page";
    remember(page ? "page" : "form");
    markPicker(page);
    if (page) enter(); else leave(true);
  }

  function markPicker(page) {
    document.querySelectorAll("[data-edit-mode]").forEach(b =>
      b.setAttribute("aria-pressed", String((b.dataset.editMode === "page") === page)));
  }

  function enter() {
    if (on) return;
    if (ShopBuyer.isOpen()) ShopBuyer.close(root(), shop);
    on = true;
    // The shop fills the screen, like "Open full page", with our own bar on top.
    body.classList.add("full-shop", "edit-page");
    $("full-head").hidden = true;
    $("ep-bar").hidden = false;
    $("phone").scrollTop = 0;
    drawPreview();
    markDevice();
    showHello(!helloSeen());
    $("ep-form").focus();
  }

  // toForm: the seller asked for the form editor (fill it in with what they typed).
  function leave(toForm) {
    if (!on) return;
    if (document.activeElement && root().contains(document.activeElement)) document.activeElement.blur();
    closeLook();
    if (ShopBuyer.isOpen()) ShopBuyer.close(root(), shop);
    on = false;
    body.classList.remove("full-shop", "edit-page");
    $("ep-bar").hidden = true;
    $("ep-hello").hidden = true;
    if (toForm && shop) {
      fillForm();         // the form shows everything typed on the page
      drawPreview();
      window.scrollTo(0, 0);
      const pick = document.querySelector('[data-edit-mode="form"]');
      if (pick) pick.focus({ preventScroll: true });
    }
  }

  // Called by app.js when the builder opens: go back to the way this seller last used.
  function restore() {
    markPicker(savedMode() === "page");
    if (savedMode() === "page") enter();
  }

  // A short note the first time (and on demos): how editing on the page works.
  const HELLO_KEY = "shopbuilder.editHelloSeen";
  function helloSeen() { try { return localStorage.getItem(HELLO_KEY) === "1"; } catch (e) { return false; } }
  function showHello(show) {
    $("ep-hello").hidden = !show;
    if (!show) { try { localStorage.setItem(HELLO_KEY, "1"); } catch (e) { /* fine */ } }
  }

  // Phone / Laptop in the bar uses the same choice as the form editor's preview.
  function markDevice() {
    const laptop = body.classList.contains("device-laptop");
    document.querySelectorAll("[data-ep-device]").forEach(b =>
      b.setAttribute("aria-pressed", String((b.dataset.epDevice === "laptop") === laptop)));
  }

  // ---------- after every redraw: make the marked texts typeable ----------
  const plainOnly = (function () {
    const t = document.createElement("span");
    try { t.contentEditable = "plaintext-only"; } catch (e) { return false; }
    return t.contentEditable === "plaintext-only";
  })();

  function afterDraw(r) {
    r.querySelectorAll("[data-edit]:not([contenteditable])").forEach(el => {
      el.contentEditable = plainOnly ? "plaintext-only" : "true";
      el.spellcheck = true;
      el.setAttribute("role", "textbox");
      el.setAttribute("aria-label", el.dataset.label || "Edit");
      if (el.hasAttribute("data-multi")) el.setAttribute("aria-multiline", "true");
      el.classList.toggle("ed-empty", !el.textContent.trim());
    });
  }

  // Where the caret is inside an element, counted in letters (to put it back after a redraw).
  function caretIn(el) {
    const sel = window.getSelection();
    if (!sel.rangeCount || !el.contains(sel.anchorNode)) return null;
    const r = sel.getRangeAt(0).cloneRange();
    r.selectNodeContents(el);
    r.setEnd(sel.anchorNode, sel.anchorOffset);
    return r.toString().length;
  }
  function placeCaret(el, at) {
    const sel = window.getSelection();
    const range = document.createRange();
    let left = at == null ? Infinity : at;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node, done = false;
    while ((node = walker.nextNode())) {
      if (left <= node.length) { range.setStart(node, left); done = true; break; }
      left -= node.length;
    }
    if (!done) { range.selectNodeContents(el); range.collapse(false); }
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  // Redraw the page so every place that shows a text (top bar, footer, About heading)
  // catches up, then put the seller back in the box they were typing in.
  function redraw() {
    if (!on) return;
    const active = document.activeElement;
    let key = null, caret = null;
    if (active && active.dataset && active.dataset.edit && root().contains(active)) {
      key = active.dataset.edit;
      caret = caretIn(active);
    }
    // The pop-up keeps its scroll position across the redraw.
    const sheetBody = root().querySelector(".layer .sheet-body");
    const sheetTop = sheetBody ? sheetBody.scrollTop : 0;
    dirty = false;
    checkContact();
    redrawing = true;
    try { drawPreview(); } finally { redrawing = false; }
    updateProgress();
    const nb = root().querySelector(".layer .sheet-body");
    if (nb) nb.scrollTop = sheetTop;
    if (key) {
      const again = root().querySelector('[data-edit="' + CSS.escape(key) + '"]');
      if (again) { again.focus({ preventScroll: true }); placeCaret(again, caret); }
    }
  }

  // Wait until a tap or click has finished, so the button being tapped is not
  // swapped for a new one halfway through the tap.
  function afterTap(fn) {
    if (!pointerIsDown) { setTimeout(fn, 0); return; }
    const go = () => { document.removeEventListener("pointerup", go, true); document.removeEventListener("pointercancel", go, true); setTimeout(fn, 0); };
    document.addEventListener("pointerup", go, true);
    document.addEventListener("pointercancel", go, true);
  }

  function saveSoon() {
    if (shop.isDemo) demoTouched = true;
    $("save-status").textContent = "Saving...";
    $("save-status").classList.add("busy");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 300);
  }

  // ---------- typing ----------
  function textOf(el) {
    let v = el.textContent.replace(/\u00a0/g, " ");
    if (!el.hasAttribute("data-multi")) v = v.replace(/[\r\n]+/g, " ");
    return v;
  }

  function onInput(e) {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!on || !el) return;
    const max = Number(el.dataset.max) || 200;
    let v = textOf(el);
    if (v.length > max) {
      v = v.slice(0, max);
      el.textContent = v;
      placeCaret(el, max);
    }
    el.classList.toggle("ed-empty", !v.trim());
    if (el.dataset.kind === "price") {
      const n = parsePrice(v);
      if (n == null) return;       // not a number yet: kept when it becomes one, undone on leaving
      setPath(shop, el.dataset.edit, n);
    } else {
      ensureFields(el.dataset.edit);
      setPath(shop, el.dataset.edit, v);
    }
    dirty = true;
    saveSoon();
  }

  function parsePrice(v) {
    const t = String(v).replace(/[^0-9.,]/g, "").replace(/,/g, "");
    if (!t) return null;
    const n = parseFloat(t);
    return isFinite(n) && n >= 0 && n <= 10000000 ? Math.round(n * 100) / 100 : null;
  }

  // Older products may have no "fields" object yet.
  function ensureFields(path) {
    const m = /^products\.(\d+)\.fields\./.exec(path);
    if (m && shop.products[m[1]] && !shop.products[m[1]].fields) shop.products[m[1]].fields = {};
  }

  // A price shows as "$180" but is typed as a plain number.
  function onFocusIn(e) {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!on || !el) return;
    if (el.dataset.kind === "price") {
      const raw = getPath(shop, el.dataset.edit);
      el.textContent = raw === "" || raw == null ? "" : String(raw);
      el.dataset.was = el.textContent;
    }
  }

  function onFocusOut(e) {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!on || !el || redrawing) return;
    // Wait a moment: when a redraw removed the box, the seller did not "leave" it, and
    // what they typed is already saved (a price is only saved once it is a number).
    setTimeout(() => { if (on && el.isConnected && document.activeElement !== el) boxDone(el); }, 0);
  }

  function boxDone(el) {
    if (el.dataset.kind === "price") {
      const n = parsePrice(textOf(el));
      if (n == null) {
        const was = parsePrice(el.dataset.was);
        setPath(shop, el.dataset.edit, was == null ? 0 : was);
        say("Prices are numbers only, like 25 or 24.99. The old price is back.");
      }
      dirty = true;
    }
    // Trim spaces at the ends once the seller is done with a box.
    if (el.dataset.kind !== "price") {
      const v = textOf(el), t = v.trim();
      if (t !== v) { setPath(shop, el.dataset.edit, t); dirty = true; }
    }
    if (dirty) { saveSoon(); afterTap(redraw); }
  }

  function onKeyDown(e) {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!on || !el) return;
    // Enter finishes a one-line text; Escape just leaves the box (what was typed stays).
    if ((e.key === "Enter" && !el.hasAttribute("data-multi")) || e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      el.blur();
    }
  }

  // Browsers without plain-text editing: paste only the words, never formatting.
  function onPaste(e) {
    const el = e.target.closest && e.target.closest("[data-edit]");
    if (!on || !el || plainOnly) return;
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text");
    document.execCommand("insertText", false, text);
  }

  // Select lists inside the product pop-up (Condition, Size...).
  function onChange(e) {
    const sel = e.target.closest && e.target.closest("[data-ed-select]");
    if (!on || !sel) return;
    ensureFields(sel.dataset.edSelect);
    setPath(shop, sel.dataset.edSelect, sel.value);
    changed();
  }

  // ---------- the buttons on the page ----------
  function productById(id) { return shop.products.find(p => p.id === id); }

  function typeItem() { return ShopConfig.PRODUCT_TYPES[shop.type].itemName || "product"; }

  function addProduct(extra) {
    const id = newProductId();
    const name = extra ? "New extra item" : "New " + typeItem();
    const result = commitProducts(() => {
      shop.products.push({ id, code: ShopConfig.nextCode(shop), name, price: 0, status: "available",
        photo: "", photos: [], details: "", fields: {}, extra: !!extra });
    });
    if (!result.ok) { say(result.error); return; }
    // Put the seller straight into the new name, all selected, ready to type over.
    const at = shop.products.findIndex(p => p.id === id);
    const el = root().querySelector('[data-edit="products.' + at + '.name"]');
    if (el) {
      el.scrollIntoView({ block: "center", behavior: "auto" });
      el.focus({ preventScroll: true });
      const r = document.createRange();
      r.selectNodeContents(el);
      const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    say((extra ? "Extra item" : "New " + typeItem()) + " added. Type its name, then tap the price.");
  }

  function onClick(e) {
    if (!on) return;
    const btn = e.target.closest("[data-ed-act]");
    if (!btn) {
      // A tap on any other button on the page disarms a waiting Delete.
      if (delArmed && !e.target.closest(".ed-del")) disarm();
      return;
    }
    e.preventDefault();
    e.stopPropagation();     // buyer.js must not treat these as buyer taps
    const act = btn.dataset.edAct;
    const p = btn.dataset.pid ? productById(btn.dataset.pid) : null;
    if (act === "add") return addProduct(false);
    if (act === "add-extra") return addProduct(true);
    if (act === "photos" && p) {
      if ((p.photos || []).length >= ShopConfig.MAX_PHOTOS) { say("This product already has " + ShopConfig.MAX_PHOTOS + " photos. Remove one to add another."); return; }
      photoFor = p.id;
      $("ep-photo").value = "";
      $("ep-photo").click();
      return;
    }
    if (act === "status" && p) {
      commitProducts(() => { p.status = p.status === "sold" ? "available" : "sold"; });
      say(p.name + (p.status === "sold" ? " is marked sold." : " is for sale again."));
      return;
    }
    if (act === "delete" && p) {
      // Two taps: the first asks, the second deletes. No pop-up box.
      if (delArmed !== btn) {
        disarm();
        delArmed = btn;
        btn.classList.add("armed");
        btn.textContent = "Tap again to delete";
        delTimer = setTimeout(disarm, 4000);
        return;
      }
      disarm();
      commitProducts(() => { shop.products = shop.products.filter(x => x.id !== p.id); });
      say(p.name + " deleted.");
      return;
    }
    if (act === "cover" && p) {
      const i = Number(btn.dataset.i);
      commitProducts(() => {
        const list = p.photos.slice();
        const [pic] = list.splice(i, 1);
        list.unshift(pic);
        p.photos = list; p.photo = list[0] || "";
      });
      return;
    }
    if (act === "photo-del" && p) {
      const i = Number(btn.dataset.i);
      commitProducts(() => {
        p.photos = (p.photos || []).filter((_, k) => k !== i);
        p.photo = p.photos[0] || "";
      });
      return;
    }
    if (act === "faq-add") {
      if (shop.faq.length >= ShopConfig.MAX_FAQ) return;
      shop.faq.push({ q: "", a: "" });
      changed();
      const el = root().querySelector('[data-edit="faq.' + (shop.faq.length - 1) + '.q"]');
      if (el) { el.scrollIntoView({ block: "center", behavior: "auto" }); el.focus({ preventScroll: true }); }
      return;
    }
    if (act === "faq-del") {
      const i = Number(btn.dataset.i);
      if (delArmed !== btn) {
        disarm();
        delArmed = btn;
        btn.classList.add("armed");
        btn.textContent = "Tap again to delete";
        delTimer = setTimeout(disarm, 4000);
        return;
      }
      disarm();
      shop.faq.splice(i, 1);
      changed();
      say("Question deleted.");
    }
  }

  function disarm() {
    clearTimeout(delTimer);
    if (delArmed && delArmed.isConnected) {
      delArmed.classList.remove("armed");
      delArmed.textContent = delArmed.dataset.edAct === "faq-del" ? "Delete question" : "Delete";
    }
    delArmed = null;
  }

  // Photos picked for a product: shrink each one, then add it (first photo = cover).
  async function onPhotos(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const p = photoFor && productById(photoFor);
    photoFor = null;
    if (!files.length || !p) return;
    const room = ShopConfig.MAX_PHOTOS - (p.photos || []).length;
    const add = [];
    for (const file of files.slice(0, Math.max(0, room))) {
      try { add.push(await ImageTools.resize(file, ShopConfig.PRODUCT_PHOTO_SIZE, ShopConfig.PRODUCT_PHOTO_QUALITY)); }
      catch (ex) { say(ex.message); }
    }
    if (!add.length) return;
    const result = commitProducts(() => {
      p.photos = (Array.isArray(p.photos) ? p.photos : (p.photo ? [p.photo] : [])).concat(add);
      p.photo = p.photos[0];
    });
    if (!result.ok) { say(result.error); return; }
    say(files.length > room
      ? "Only " + ShopConfig.MAX_PHOTOS + " photos per product, so " + (files.length - room) + " were left out."
      : (add.length === 1 ? "Photo added." : add.length + " photos added."));
  }

  // ---------- the Look panel: colours, fonts, logo ----------
  // The real controls from the form are moved in while the panel is open and moved
  // back when it closes, so they work exactly the same in both ways of editing.
  const LOOK_PARTS = ["starter-looks", "theme-list", "logo-row", "logo-error", "head-font-list", "font-list"];
  const homes = new Map();

  function openLook() {
    LOOK_PARTS.forEach(id => {
      const el = $(id);
      if (!el || homes.has(id)) return;
      const mark = document.createComment("home of " + id);
      el.before(mark);
      homes.set(id, mark);
      $("ep-slot-" + id).appendChild(el);
    });
    $("ep-look").hidden = false;
    $("ep-look-btn").setAttribute("aria-expanded", "true");
    $("ep-look-title").focus();
  }
  function closeLook() {
    homes.forEach((mark, id) => { const el = $(id); if (el) mark.replaceWith(el); else mark.remove(); });
    homes.clear();
    if (!$("ep-look").hidden) {
      $("ep-look").hidden = true;
      $("ep-look-btn").setAttribute("aria-expanded", "false");
      if (on) $("ep-look-btn").focus();
    }
  }

  // ---------- messages ----------
  let sayTimer = null;
  function say(text) {
    const box = $("ep-say");
    box.textContent = text;
    box.hidden = false;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { box.hidden = true; }, 3500);
  }

  // ---------- wiring ----------
  function init() {
    // The logo row has no id in the form; give it one so it can move into the Look panel.
    const logoRow = document.querySelector("#g-look .logo-row");
    if (logoRow && !logoRow.id) logoRow.id = "logo-row";

    document.querySelectorAll("[data-edit-mode]").forEach(b =>
      b.addEventListener("click", () => setMode(b.dataset.editMode)));
    $("ep-form").addEventListener("click", () => setMode("form"));
    $("ep-look-btn").addEventListener("click", () => ($("ep-look").hidden ? openLook() : closeLook()));
    $("ep-look-close").addEventListener("click", closeLook);
    $("ep-hello-ok").addEventListener("click", () => showHello(false));
    document.querySelectorAll("[data-ep-device]").forEach(b =>
      b.addEventListener("click", () => { setDevice(b.dataset.epDevice); markDevice(); }));
    $("ep-photo").addEventListener("change", onPhotos);

    const r = root();
    // buyer.js redraws only the pop-up layer when a product opens: make its texts typeable too.
    new MutationObserver(() => { if (on) afterDraw(r); }).observe(r, { childList: true, subtree: true });
    r.addEventListener("click", onClick, true);   // before buyer.js
    r.addEventListener("input", onInput);
    r.addEventListener("focusin", onFocusIn);
    r.addEventListener("focusout", onFocusOut);
    r.addEventListener("keydown", onKeyDown, true);
    r.addEventListener("paste", onPaste);
    r.addEventListener("change", onChange);
    document.addEventListener("pointerdown", () => { pointerIsDown = true; }, true);
    document.addEventListener("pointerup", () => { pointerIsDown = false; }, true);
    document.addEventListener("pointercancel", () => { pointerIsDown = false; }, true);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && on && !$("ep-look").hidden) closeLook();
    });

    // Keep the "Saving... / Saved" words in the bar in step with the main one.
    const status = $("save-status");
    new MutationObserver(() => { $("ep-status").textContent = status.textContent; })
      .observe(status, { childList: true, characterData: true, subtree: true });

  }

  init();
  return { isOn, afterDraw, restore, leave, setMode };
})();

// The builder may already be open (app.js opens it straight away for a saved shop).
if (shop && !$("builder").hidden) ShopEditPage.restore();
