// products-ui.js
// The "Products" part of the edit screen: list, add, edit, delete, Available/Sold,
// and the "Extra items" box below it (straps, care kits... see ShopConfig.extrasFor).
// It uses `shop`, `$`, `drawPreview` from app.js, but only when called, so the
// load order is fine.

let draft = null;        // the product being edited (a copy, so Cancel changes nothing)
let draftIndex = -1;     // position in shop.products, or -1 for a new product
let draftStart = "";     // how the form looked when it opened, to tell if anything was typed
let draftType = "";      // the shop type the form was opened for

function newProductId() {
  return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Change the product list AND save it. If the browser says storage is full,
// undo the change and report the error instead of losing data.
function commitProducts(mutate) {
  const backup = JSON.stringify(shop.products);
  mutate();
  const result = ShopStore.saveShop(shop);
  if (!result.ok) {
    shop.products = JSON.parse(backup);
    $("save-status").textContent = result.error;
    return result;
  }
  $("save-status").textContent = "Saved";
  updateMeter();
  drawPreview();
  renderProductList();
  updateProgress();
  flashPreview();
  return result;
}

// ---- the lists ----
// Main products go in #product-list, extra items (extra: true) in #extra-list.
// Each row keeps the product's real place in shop.products, so Edit and Delete
// change the right one.
function renderProductList() {
  const box = $("product-list");
  box.innerHTML = "";
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const item = cfg.itemName || "product";
  const plural = (cfg.productsHeading || "Products").toLowerCase();
  const mains = ShopConfig.mainItems(shop);
  $("products-sub").textContent = mains.length
    ? mains.length + (mains.length === 1 ? " " + item : " " + plural) + " in your shop. Tap Edit to change one."
    : "Add each " + item + " you sell, with a photo and a price.";
  if (!mains.length) {
    // A friendly empty state instead of a bare line of text.
    const empty = document.createElement("div");
    empty.className = "empty";
    const art = document.createElement("div");
    art.className = "empty-art";
    art.setAttribute("aria-hidden", "true");
    art.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));
    const title = document.createElement("strong");
    title.textContent = "No " + plural + " yet";
    const text = document.createElement("p");
    text.textContent = "Your first " + item + " shows up in the preview as soon as you save it.";
    empty.append(art, title, text);
    box.appendChild(empty);
  }
  const extraBox = $("extra-list");
  extraBox.innerHTML = "";
  shop.products.forEach((p, i) => (p.extra ? extraBox : box).appendChild(productRow(p, i)));
  renderExtraIdeas();
}

// The extras box: its hint and the one-tap name ideas for this shop type.
// An idea the seller already added is left out, so the chips never repeat the list.
function renderExtraIdeas() {
  const ex = ShopConfig.extrasFor(shop.type);
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const plural = cfg.custom ? "products" : (cfg.productsHeading || cfg.label).toLowerCase();
  $("extras-hint").textContent = "Other things you sell that go with your " + plural +
    ". Buyers see them in their own row and can add them to the same order. Tap an idea to start, or add your own.";
  const have = shop.products.filter(p => p.extra).map(p => p.name.trim().toLowerCase());
  const holder = $("extra-ideas");
  holder.querySelectorAll("button").forEach(b => b.remove());
  const left = ex.ideas.filter(name => !have.includes(name.toLowerCase()));
  left.forEach(name => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "idea-chip";
    b.textContent = "+ " + name;
    b.setAttribute("aria-label", "Add " + name);
    b.disabled = !!draft;      // waits while another item is being edited
    b.onclick = () => openProductEditor(-1, { extra: true, name });
    holder.appendChild(b);
  });
  holder.hidden = !left.length;
}

function productRow(p, i) {
    const row = document.createElement("div");
    row.className = "prod-row" + (p.extra ? " is-extra" : "");

    const thumb = document.createElement("div");
    thumb.className = "prod-thumb";
    if (p.photo) {
      const img = document.createElement("img");
      img.src = p.photo; img.alt = "";
      thumb.appendChild(img);
    }

    const info = document.createElement("div");
    info.className = "prod-info";
    const name = document.createElement("strong");
    name.textContent = p.name;
    // The product's own code, the one buyers' WhatsApp orders use.
    const code = document.createElement("span");
    code.className = "prod-code";
    code.textContent = p.code || "";
    const meta = document.createElement("span");
    meta.className = "prod-meta";
    const price = document.createElement("b");
    price.textContent = ShopConfig.formatPrice(p.price);
    const chip = document.createElement("span");
    chip.className = "chip " + (p.status === "sold" ? "sold" : "avail");
    chip.textContent = p.status === "sold" ? (p.extra ? "Sold out" : "Sold") : (p.extra ? "In stock" : "Available");
    meta.append(price, chip);
    info.append(name, code, meta);

    const sold = document.createElement("button");
    sold.className = "btn ghost small";
    const soldWord = p.extra ? "sold out" : "sold";
    const backWord = p.extra ? "in stock" : "available";
    sold.setAttribute("aria-label", (p.status === "sold" ? "Mark " + backWord + ": " : "Mark " + soldWord + ": ") + p.name);
    sold.textContent = p.status === "sold" ? "Mark " + backWord : "Mark " + soldWord;
    sold.onclick = () => commitProducts(() => {
      shop.products[i].status = p.status === "sold" ? "available" : "sold";
    });

    const edit = document.createElement("button");
    edit.className = "btn ghost small";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", "Edit " + p.name);
    edit.onclick = () => openProductEditor(i);

    const del = document.createElement("button");
    del.className = "btn ghost small danger";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + p.name);
    del.onclick = () => {
      if (!confirm('Delete "' + p.name + '"?')) return;
      commitProducts(() => shop.products.splice(i, 1));
    };

    const actions = document.createElement("div");
    actions.className = "prod-actions";
    actions.append(sold, edit, del);

    row.append(thumb, info, actions);
    return row;
}

// ---- the unfinished product ----
// What the seller has typed is kept in this browser as they go, so a refresh, a closed
// tab or a tap on × never loses it. It becomes a real product only when they press Save.
const DRAFT_KEY = "shopbuilder.draft.v1";
let draftTimer = 0;

// Everything in the form right now, as one plain object.
function readDraft() {
  const d = Object.assign({}, draft, {
    name: $("pe-name").value, price: $("pe-price").value, code: $("pe-code").value,
    details: $("pe-details").value, status: editorStatus(), photos: draft.photos.slice()
  });
  d.fields = Object.assign({}, draft.fields, draft.extra ? {} : editorFieldValues());
  d.photo = d.photos[0] || "";
  return d;
}
function draftDirty() { return !!draft && JSON.stringify(readDraft()) !== draftStart; }

function keepDraft() {
  clearTimeout(draftTimer);
  if (!draft) return;
  if (!draftDirty()) { forgetDraft(); return; }
  const d = readDraft();
  const record = { type: draftType, isDemo: !!shop.isDemo, item: d };
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(record)); }
  catch (err) {
    // No room for the photos: keep at least the words.
    record.item = Object.assign({}, d, { photos: [], photo: "" });
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(record)); } catch (e) { /* storage is full: Save will say so */ }
  }
}
function keepDraftSoon() { clearTimeout(draftTimer); draftTimer = setTimeout(keepDraft, 250); }
function forgetDraft() {
  clearTimeout(draftTimer);
  try { localStorage.removeItem(DRAFT_KEY); } catch (err) { /* nothing to remove */ }
  $("draft-note").hidden = true;
}

// When the page opens again: bring back the product the seller had not saved yet.
function restoreDraft() {
  let r = null;
  try { r = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (err) { r = null; }
  if (!r || !r.item || typeof r.item !== "object" || !shop || r.type !== shop.type || !!r.isDemo !== !!shop.isDemo) return;
  const item = cleanDraft(r.item);
  const words = item.extra ? "extra item" : (ShopConfig.PRODUCT_TYPES[shop.type].itemName || "product");
  openProductEditor(shop.products.findIndex(p => p.id === item.id), { draft: item, quiet: true });
  $("draft-note-text").textContent = item.name.trim()
    ? "\u201c" + item.name.trim() + "\u201d is not saved yet. We kept what you typed."
    : "You have an unfinished " + words + ". We kept what you typed.";
  $("draft-note").hidden = false;
}
// Stored data is never trusted: only known parts, of the right kind and length.
function cleanDraft(d) {
  const text = (v, max) => typeof v === "string" ? v.slice(0, max) : typeof v === "number" ? String(v) : "";
  const isPhoto = v => typeof v === "string" && v.length <= 600000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v);
  const fields = {};
  ShopConfig.fieldsFor(shop).forEach(f => { fields[f.key] = text(d.fields && d.fields[f.key], 60); });
  const photos = (Array.isArray(d.photos) ? d.photos : []).filter(isPhoto).slice(0, ShopConfig.MAX_PHOTOS);
  return { id: text(d.id, 40) || newProductId(), code: text(d.code, 12), name: text(d.name, 60), price: text(d.price, 14),
    status: d.status === "sold" ? "sold" : "available", photos, photo: photos[0] || "", details: text(d.details, 500), fields, extra: d.extra === true };
}

// Before unsaved typing is thrown away, ask. "then" runs only if the seller says so.
let draftDialog = null, draftThen = null;
function askThenDiscard(then) {
  if (!draftDirty()) { then(); return; }
  if (!draftDialog) {
    const d = document.createElement("dialog");
    d.className = "info-pop draft-pop";
    d.setAttribute("aria-labelledby", "draft-pop-title");
    d.innerHTML = '<div class="info-pop-head"><h3 id="draft-pop-title"></h3></div>' +
      '<div class="info-pop-body"><p id="draft-pop-text"></p><div class="editor-actions">' +
      '<button type="button" class="btn" data-keep>Keep editing</button>' +
      '<button type="button" class="btn ghost danger" data-drop>Discard changes</button></div></div>';
    d.querySelector("[data-keep]").addEventListener("click", () => d.close());
    d.querySelector("[data-drop]").addEventListener("click", () => { const go = draftThen; d.close(); if (go) go(); });
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => { draftThen = null; });
    document.body.appendChild(d);
    draftDialog = d;
  }
  const name = $("pe-name").value.trim();
  $("draft-pop-title").textContent = "Discard your changes?";
  $("draft-pop-text").textContent = (name ? "\u201c" + name + "\u201d has" : "This form has") + " changes you have not saved. Discarding cannot be undone.";
  draftThen = then;
  draftDialog.showModal();
}

// ---- the editor ----
// General problems (a full browser, a bad photo) show above the Save button.
function showEditorError(message) {
  const err = $("pe-error");
  err.textContent = message || "";
  err.hidden = !message;
}
// A problem with one box shows right under that box, which turns red.
function fieldError(id, message) {
  const box = $(id), errId = id + "-error";
  let err = $(errId);
  if (!message) {
    box.removeAttribute("aria-invalid");
    if (err) err.remove();
    setDescribed(box, errId, false);
    return;
  }
  if (!err) {
    err = document.createElement("p");
    err.className = "error";
    err.id = errId;
    (box.closest(".money, .code-box") || box).after(err);
  }
  err.textContent = message;
  box.setAttribute("aria-invalid", "true");
  setDescribed(box, errId, true);
}
// Screen readers read the message together with the box (keeping any hint it already had).
function setDescribed(box, id, on) {
  const ids = (box.getAttribute("aria-describedby") || "").split(/\s+/).filter(x => x && x !== id);
  if (on) ids.unshift(id);
  if (ids.length) box.setAttribute("aria-describedby", ids.join(" ")); else box.removeAttribute("aria-describedby");
}
function clearFieldErrors() { ["pe-name", "pe-price", "pe-code"].forEach(id => fieldError(id, "")); }

// Photos of the product being edited: the big tile shows the cover (first photo),
// the row below shows every photo with buttons to move it forward or remove it.
function refreshEditorPhoto() {
  const photos = draft.photos;
  const max = ShopConfig.MAX_PHOTOS;
  $("pe-thumb").hidden = !photos.length;
  $("pe-drop-empty").hidden = !!photos.length;
  if (photos.length) $("pe-thumb").src = photos[0];
  $("pe-photo-count").textContent = photos.length + " of " + max;
  const list = $("pe-photos");
  list.innerHTML = "";
  photos.forEach((src, i) => {
    const li = document.createElement("li");
    li.className = "pe-shot";
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Photo " + (i + 1);
    li.appendChild(img);
    if (i === 0) {
      const tag = document.createElement("span");
      tag.className = "cover-tag";
      tag.textContent = "Cover";
      li.appendChild(tag);
    } else {
      const left = document.createElement("button");
      left.type = "button";
      left.className = "shot-btn move";
      left.textContent = "←";
      left.setAttribute("aria-label", i === 1 ? "Make photo 2 the cover" : "Move photo " + (i + 1) + " forward");
      left.onclick = () => { [photos[i - 1], photos[i]] = [photos[i], photos[i - 1]]; refreshEditorPhoto(); keepDraftSoon(); };
      li.appendChild(left);
    }
    const del = document.createElement("button");
    del.type = "button";
    del.className = "shot-btn del";
    del.textContent = "×";
    del.setAttribute("aria-label", "Remove photo " + (i + 1));
    del.onclick = () => { photos.splice(i, 1); refreshEditorPhoto(); keepDraftSoon(); };
    li.appendChild(del);
    list.appendChild(li);
  });
  if (photos.length < max) {
    const li = document.createElement("li");
    const add = document.createElement("label");
    add.className = "pe-shot add-shot";
    add.htmlFor = "pe-photo";
    add.innerHTML = '<span aria-hidden="true">+</span><span>Add</span>';
    li.appendChild(add);
    list.appendChild(li);
  }
}

// The whole form is being redrawn (a new look, another shop type, a saved step). If a
// product is open, it stays open with everything typed in it.
function refreshProductEditor() {
  if (!draft) return;
  const kept = readDraft();
  const start = draftStart;
  openProductEditor(shop.products.findIndex(p => p.id === kept.id), { draft: kept, quiet: true });
  draftStart = start;
}

function closeProductEditor() {
  draft = null;
  draftStart = "";
  forgetDraft();
  clearFieldErrors();
  $("product-editor").hidden = true;
  $("product-add").hidden = false;
  $("extra-add").hidden = false;
  $("extra-ideas").querySelectorAll("button").forEach(b => { b.disabled = false; });
}

// opts (new items only): { extra: true } for an extra item, { name } to start with a name.
// opts.draft: carry on with these typed values. opts.quiet: do not scroll or move the cursor.
function openProductEditor(index, opts) {
  opts = opts || {};
  // Another product is open with unsaved changes: ask before replacing it.
  if (!opts.draft && draftDirty()) {
    const id = index >= 0 && shop.products[index] ? shop.products[index].id : null;
    if (id && id === draft.id) { $("product-editor").scrollIntoView({ block: "start" }); $("pe-name").focus(); return; }
    askThenDiscard(() => { closeProductEditor(); openProductEditor(index, opts); });
    return;
  }
  clearFieldErrors();
  draftIndex = index;
  draftType = shop.type;
  draft = opts.draft ? JSON.parse(JSON.stringify(opts.draft)) : index >= 0
    ? JSON.parse(JSON.stringify(shop.products[index]))
    : { id: newProductId(), code: ShopConfig.nextCode(shop), name: opts.name || "", price: "", status: "available", photo: "", photos: [], details: "", fields: {}, extra: !!opts.extra };
  const isExtra = !!draft.extra;
  // Older shops saved one "photo"; the editor always works with the "photos" list.
  if (!Array.isArray(draft.photos)) draft.photos = draft.photo ? [draft.photo] : [];
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];

  const item = isExtra ? "extra item" : (cfg.itemName || "product");
  $("pe-title").textContent = index >= 0 ? "Edit " + item : "New " + item;
  // The one editor box sits under the list it belongs to.
  const editorBox = $("product-editor");
  const anchor = isExtra ? $("extra-add") : $("product-add");
  if (anchor.nextElementSibling !== editorBox) anchor.after(editorBox);
  $("pe-name").value = draft.name;
  if (!draft.code) draft.code = ShopConfig.nextCode(shop);
  $("pe-code").value = draft.code;
  $("pe-price-label").textContent = "Price";
  document.querySelector(".money > span").textContent = ShopConfig.CURRENCY;
  $("pe-price").value = draft.price;
  $("pe-details-label").textContent = isExtra ? "Short note (optional)" : (cfg.detailsLabel || "Details");
  $("pe-details").placeholder = isExtra ? "For example: fits 18 to 22 mm watches" : "";
  // Status words: an extra item is in stock or sold out, not one of a kind.
  const segs = document.querySelectorAll("#pe-status label span");
  segs[0].textContent = isExtra ? "In stock" : "Available";
  segs[1].textContent = isExtra ? "Sold out" : "Sold";
  $("pe-details").value = draft.details || "";
  ShopPlain.attach($("pe-details"));
  ShopPlain.refresh($("pe-details"));
  setEditorStatus(draft.status);
  $("pe-photo").value = "";
  showEditorError("");
  refreshEditorPhoto();

  // The fields for this product type come from config.js.
  const holder = $("pe-fields");
  holder.innerHTML = "";
  holder.hidden = isExtra;
  (isExtra ? [] : ShopConfig.fieldsFor(shop)).forEach(f => {
    const cell = document.createElement("div");
    cell.className = "field";
    const label = document.createElement("label");
    label.textContent = f.label;
    label.htmlFor = "pe-f-" + f.key;
    let control;
    if (f.input === "select") {
      control = document.createElement("select");
      control.add(new Option("Choose...", ""));
      f.options.forEach(o => control.add(new Option(o, o)));
    } else {
      control = document.createElement("input");
      control.type = f.input === "number" ? "number" : "text";
      if (f.input === "number") { control.min = "0"; control.step = "any"; }
      control.maxLength = 60;
    }
    control.id = "pe-f-" + f.key;
    control.value = (draft.fields && draft.fields[f.key]) || "";
    cell.append(label, control);
    holder.appendChild(cell);
  });

  $("pe-price-hint").textContent = isExtra ? "" : cfg.priceHint || "";
  $("pe-price-hint").hidden = isExtra || !cfg.priceHint;
  holder.oninput = holder.onchange = updatePriceGuide;
  updatePriceGuide();

  $("product-editor").hidden = false;
  $("product-add").hidden = true;
  $("extra-add").hidden = true;
  // While the editor is open, the idea chips wait (they would start another new item).
  $("extra-ideas").querySelectorAll("button").forEach(b => { b.disabled = true; });
  if (typeof ShopFold !== "undefined" && !opts.quiet) ShopFold.show("g-products");
  draftStart = opts.draft ? "" : JSON.stringify(readDraft());
  if (opts.quiet) return;
  $("product-editor").scrollIntoView({ block: "start", behavior: "auto" });
  // A name picked from the ideas is already filled in: start at the price.
  $(index < 0 && opts.name ? "pe-price" : "pe-name").focus();
}

// Available / Sold is a two-button switch.
function setEditorStatus(value) {
  document.querySelectorAll('input[name="pe-status"]').forEach(r => { r.checked = r.value === value; });
}
function editorStatus() {
  const on = document.querySelector('input[name="pe-status"]:checked');
  return on ? on.value : "available";
}

// The values typed in the editor's type fields right now.
function editorFieldValues() {
  const values = {};
  ShopConfig.fieldsFor(shop).forEach(f => {
    const el = $("pe-f-" + f.key);
    if (el) values[f.key] = el.value.trim();
  });
  return values;
}

// Types with a price guide (tattoos) show a suggested price that updates as you pick.
let suggested = null;
function updatePriceGuide() {
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const box = $("pe-guide");
  const hasGuide = !(draft && draft.extra) && ShopConfig.fieldsFor(shop).some(f => f.price);
  box.hidden = !hasGuide;
  if (!hasGuide) return;
  const result = ShopConfig.suggestPrice(shop.type, editorFieldValues());
  suggested = result ? result.price : null;
  const list = $("pe-guide-parts");
  list.innerHTML = "";
  if (!result) {
    $("pe-guide-price").textContent = "";
    const li = document.createElement("li");
    li.textContent = "Pick a size to see a suggested price.";
    list.appendChild(li);
  } else {
    $("pe-guide-price").textContent = ShopConfig.formatPrice(result.price);
    result.parts.forEach(part => {
      const li = document.createElement("li");
      const what = document.createElement("span");
      what.textContent = part.label + ": " + part.option;
      const how = document.createElement("b");
      how.textContent = part.text;
      li.append(what, how);
      list.appendChild(li);
    });
    // Restart the little "pop" on the price so the change is easy to notice.
    const el = $("pe-guide-price");
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
  }
  $("pe-guide-use").disabled = suggested == null;
}

// Is the code typed in the editor usable? Returns "" if fine, or what is wrong.
// Codes can never repeat: two products with the same code would make WhatsApp orders unclear.
function checkEditorCode() {
  const box = $("pe-code");
  const typed = box.value.trim();
  let problem = "";
  if (!typed) problem = "Please give this product a code (or tap New code).";
  else if (!ShopConfig.cleanCode(typed)) problem = "A code can only have letters, numbers and dashes, 2 to 12 long, like WAT-007.";
  else {
    const owner = ShopConfig.codeOwner(shop, ShopConfig.cleanCode(typed), draft && draft.id);
    if (owner) problem = "The code " + ShopConfig.cleanCode(typed) + " is already used by \"" + owner.name + "\". Each product needs its own code.";
  }
  fieldError("pe-code", problem);
  return problem;
}

function saveProductEditor() {
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const name = $("pe-name").value.trim();
  const price = parseFloat($("pe-price").value);
  // Check every box, then take the seller to the first one that needs fixing.
  showEditorError("");
  fieldError("pe-name", name ? "" : "Please enter a name.");
  fieldError("pe-price", isNaN(price) || price < 0 ? "Please enter a price, like 25 or 24.99." : "");
  checkEditorCode();
  const wrong = ["pe-name", "pe-price", "pe-code"].map($).find(box => box.getAttribute("aria-invalid") === "true");
  if (wrong) {
    wrong.focus({ preventScroll: true });
    wrong.scrollIntoView({ block: "center", behavior: "auto" });
    return;
  }
  draft.code = ShopConfig.cleanCode($("pe-code").value);

  draft.name = name;
  draft.price = price;
  draft.details = $("pe-details").value.trim();
  draft.status = editorStatus();
  draft.photo = draft.photos[0] || "";
  draft.fields = draft.fields || {};
  if (!draft.extra) ShopConfig.fieldsFor(shop).forEach(f => { draft.fields[f.key] = $("pe-f-" + f.key).value.trim(); });

  const result = commitProducts(() => {
    // Look it up again: the list may have changed while the form was open.
    draftIndex = shop.products.findIndex(p => p.id === draft.id);
    if (draftIndex >= 0) shop.products[draftIndex] = draft;
    else shop.products.push(draft);
  });
  if (!result.ok) { showEditorError(result.error); return; }
  closeProductEditor();
}

function initProductUi() {
  $("product-add").addEventListener("click", () => openProductEditor(-1));
  $("extra-add").addEventListener("click", () => openProductEditor(-1, { extra: true }));
  $("pe-cancel").addEventListener("click", () => askThenDiscard(closeProductEditor));
  $("pe-close").addEventListener("click", () => askThenDiscard(closeProductEditor));
  // Keep what is typed as the seller goes, and once more when the page is left.
  ["input", "change"].forEach(ev => $("product-editor").addEventListener(ev, keepDraftSoon));
  window.addEventListener("pagehide", () => { if (draft) keepDraft(); });
  $("pe-name").addEventListener("input", () => fieldError("pe-name", ""));
  $("pe-price").addEventListener("input", () => fieldError("pe-price", ""));
  $("draft-note-go").addEventListener("click", () => {
    $("draft-note").hidden = true;
    ShopFold.show("g-products");
    $("product-editor").scrollIntoView({ block: "start", behavior: "auto" });
    $("pe-name").focus({ preventScroll: true });
  });
  $("pe-save").addEventListener("click", saveProductEditor);

  // Product code: capitals as you type, a warning straight away if it is taken,
  // and a button for the next free code.
  $("pe-code").addEventListener("input", e => {
    const box = e.target, at = box.selectionStart;
    box.value = box.value.toUpperCase().replace(/\s/g, "-");
    try { box.setSelectionRange(at, at); } catch (err) { /* some inputs do not allow it */ }
    if (box.value.trim()) checkEditorCode(); else fieldError("pe-code", "");
  });
  $("pe-code-new").addEventListener("click", () => {
    if (!draft) return;
    $("pe-code").value = ShopConfig.nextCode(shop);
    checkEditorCode();
    keepDraftSoon();
    $("pe-code").focus();
  });

  $("pe-guide-use").addEventListener("click", () => {
    if (suggested == null) return;
    $("pe-price").value = suggested;
    fieldError("pe-price", "");
    keepDraftSoon();
    $("pe-price").focus();
  });

  // Several photos can be picked at once. Each is shrunk before it is kept.
  $("pe-photo").addEventListener("change", async e => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length || !draft) return;
    showEditorError("");
    const room = ShopConfig.MAX_PHOTOS - draft.photos.length;
    if (room <= 0) { showEditorError("This product already has " + ShopConfig.MAX_PHOTOS + " photos. Remove one to add another."); return; }
    for (const file of files.slice(0, room)) {
      try {
        draft.photos.push(await ImageTools.resize(file, ShopConfig.PRODUCT_PHOTO_SIZE, ShopConfig.PRODUCT_PHOTO_QUALITY));
      } catch (ex) {
        showEditorError(ex.message);
      }
    }
    keepDraftSoon();
    if (files.length > room) showEditorError("Only " + ShopConfig.MAX_PHOTOS + " photos per product, so " + (files.length - room) + " were left out.");
    refreshEditorPhoto();
  });
}
