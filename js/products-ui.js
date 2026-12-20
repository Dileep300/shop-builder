// products-ui.js
// The "Products" part of the edit screen: list, add, edit, delete, Available/Sold,
// and the "Extra items" box below it (straps, care kits... see ShopConfig.extrasFor).
// It uses `shop`, `$`, `drawPreview` from app.js, but only when called, so the
// load order is fine.

let draft = null;        // the product being edited (a copy, so Cancel changes nothing)
let draftIndex = -1;     // position in shop.products, or -1 for a new product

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

// ---- the editor ----
function showEditorError(message) {
  const err = $("pe-error");
  err.textContent = message || "";
  err.hidden = !message;
}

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
      left.onclick = () => { [photos[i - 1], photos[i]] = [photos[i], photos[i - 1]]; refreshEditorPhoto(); };
      li.appendChild(left);
    }
    const del = document.createElement("button");
    del.type = "button";
    del.className = "shot-btn del";
    del.textContent = "×";
    del.setAttribute("aria-label", "Remove photo " + (i + 1));
    del.onclick = () => { photos.splice(i, 1); refreshEditorPhoto(); };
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

function closeProductEditor() {
  draft = null;
  $("product-editor").hidden = true;
  $("product-add").hidden = false;
  $("extra-add").hidden = false;
  $("extra-ideas").querySelectorAll("button").forEach(b => { b.disabled = false; });
}

// opts (new items only): { extra: true } for an extra item, { name } to start with a name.
function openProductEditor(index, opts) {
  opts = opts || {};
  draftIndex = index;
  draft = index >= 0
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
  $("pe-code").removeAttribute("aria-invalid");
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
  if (problem) box.setAttribute("aria-invalid", "true"); else box.removeAttribute("aria-invalid");
  return problem;
}

function saveProductEditor() {
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const name = $("pe-name").value.trim();
  const price = parseFloat($("pe-price").value);
  if (!name) { showEditorError("Please enter a name."); return; }
  if (isNaN(price) || price < 0) { showEditorError("Please enter a price, like 25 or 24.99."); return; }
  const codeProblem = checkEditorCode();
  if (codeProblem) { showEditorError(codeProblem); $("pe-code").focus(); return; }
  draft.code = ShopConfig.cleanCode($("pe-code").value);

  draft.name = name;
  draft.price = price;
  draft.details = $("pe-details").value.trim();
  draft.status = editorStatus();
  draft.photo = draft.photos[0] || "";
  draft.fields = draft.fields || {};
  if (!draft.extra) ShopConfig.fieldsFor(shop).forEach(f => { draft.fields[f.key] = $("pe-f-" + f.key).value.trim(); });

  const result = commitProducts(() => {
    if (draftIndex >= 0) shop.products[draftIndex] = draft;
    else shop.products.push(draft);
  });
  if (!result.ok) { showEditorError(result.error); return; }
  closeProductEditor();
}

function initProductUi() {
  $("product-add").addEventListener("click", () => openProductEditor(-1));
  $("extra-add").addEventListener("click", () => openProductEditor(-1, { extra: true }));
  $("pe-cancel").addEventListener("click", closeProductEditor);
  $("pe-close").addEventListener("click", closeProductEditor);
  $("pe-save").addEventListener("click", saveProductEditor);

  // Product code: capitals as you type, a warning straight away if it is taken,
  // and a button for the next free code.
  $("pe-code").addEventListener("input", e => {
    const box = e.target, at = box.selectionStart;
    box.value = box.value.toUpperCase().replace(/\s/g, "-");
    try { box.setSelectionRange(at, at); } catch (err) { /* some inputs do not allow it */ }
    showEditorError(box.value.trim() ? checkEditorCode() : "");
  });
  $("pe-code-new").addEventListener("click", () => {
    if (!draft) return;
    $("pe-code").value = ShopConfig.nextCode(shop);
    showEditorError(checkEditorCode());
    $("pe-code").focus();
  });

  $("pe-guide-use").addEventListener("click", () => {
    if (suggested == null) return;
    $("pe-price").value = suggested;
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
    if (files.length > room) showEditorError("Only " + ShopConfig.MAX_PHOTOS + " photos per product, so " + (files.length - room) + " were left out.");
    refreshEditorPhoto();
  });
}
