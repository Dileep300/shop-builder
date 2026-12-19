// products-ui.js
// The "Products" part of the edit screen: list, add, edit, delete, Available/Sold.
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

// ---- the list ----
function renderProductList() {
  const box = $("product-list");
  box.innerHTML = "";
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const item = cfg.itemName || "product";
  const plural = (cfg.productsHeading || "Products").toLowerCase();
  $("products-sub").textContent = shop.products.length
    ? shop.products.length + (shop.products.length === 1 ? " " + item : " " + plural) + " in your shop. Tap Edit to change one."
    : "Add each " + item + " you sell, with a photo and a price.";
  if (!shop.products.length) {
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
  shop.products.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "prod-row";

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
    const meta = document.createElement("span");
    meta.className = "prod-meta";
    const price = document.createElement("b");
    price.textContent = ShopConfig.formatPrice(p.price);
    const chip = document.createElement("span");
    chip.className = "chip " + (p.status === "sold" ? "sold" : "avail");
    chip.textContent = p.status === "sold" ? "Sold" : "Available";
    meta.append(price, chip);
    info.append(name, meta);

    const sold = document.createElement("button");
    sold.className = "btn ghost small";
    sold.setAttribute("aria-label", (p.status === "sold" ? "Mark available: " : "Mark sold: ") + p.name);
    sold.textContent = p.status === "sold" ? "Mark available" : "Mark sold";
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
    box.appendChild(row);
  });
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
}

function openProductEditor(index) {
  draftIndex = index;
  draft = index >= 0
    ? JSON.parse(JSON.stringify(shop.products[index]))
    : { id: newProductId(), name: "", price: "", status: "available", photo: "", photos: [], details: "", fields: {} };
  // Older shops saved one "photo"; the editor always works with the "photos" list.
  if (!Array.isArray(draft.photos)) draft.photos = draft.photo ? [draft.photo] : [];
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];

  const item = cfg.itemName || "product";
  $("pe-title").textContent = index >= 0 ? "Edit " + item : "New " + item;
  $("pe-name").value = draft.name;
  $("pe-price-label").textContent = "Price";
  document.querySelector(".money > span").textContent = ShopConfig.CURRENCY;
  $("pe-price").value = draft.price;
  $("pe-details-label").textContent = cfg.detailsLabel || "Details";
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
  ShopConfig.fieldsFor(shop).forEach(f => {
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

  $("pe-price-hint").textContent = cfg.priceHint || "";
  $("pe-price-hint").hidden = !cfg.priceHint;
  holder.oninput = holder.onchange = updatePriceGuide;
  updatePriceGuide();

  $("product-editor").hidden = false;
  $("product-add").hidden = true;
  $("product-editor").scrollIntoView({ block: "start", behavior: "auto" });
  $("pe-name").focus();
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
  const hasGuide = ShopConfig.fieldsFor(shop).some(f => f.price);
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

function saveProductEditor() {
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const name = $("pe-name").value.trim();
  const price = parseFloat($("pe-price").value);
  if (!name) { showEditorError("Please enter a name."); return; }
  if (isNaN(price) || price < 0) { showEditorError("Please enter a price, like 25 or 24.99."); return; }

  draft.name = name;
  draft.price = price;
  draft.details = $("pe-details").value.trim();
  draft.status = editorStatus();
  draft.photo = draft.photos[0] || "";
  draft.fields = draft.fields || {};
  ShopConfig.fieldsFor(shop).forEach(f => { draft.fields[f.key] = $("pe-f-" + f.key).value.trim(); });

  const result = commitProducts(() => {
    if (draftIndex >= 0) shop.products[draftIndex] = draft;
    else shop.products.push(draft);
  });
  if (!result.ok) { showEditorError(result.error); return; }
  closeProductEditor();
}

function initProductUi() {
  $("product-add").addEventListener("click", () => openProductEditor(-1));
  $("pe-cancel").addEventListener("click", closeProductEditor);
  $("pe-close").addEventListener("click", closeProductEditor);
  $("pe-save").addEventListener("click", saveProductEditor);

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
