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
  return result;
}

// ---- the list ----
function renderProductList() {
  const box = $("product-list");
  box.innerHTML = "";
  if (!shop.products.length) {
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "No products yet. Add your first one.";
    box.appendChild(hint);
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
    meta.textContent = ShopConfig.formatPrice(p.price) + " · " + (p.status === "sold" ? "Sold" : "Available");
    info.append(name, meta);

    const sold = document.createElement("button");
    sold.className = "btn ghost small";
    sold.textContent = p.status === "sold" ? "Mark available" : "Mark sold";
    sold.onclick = () => commitProducts(() => {
      shop.products[i].status = p.status === "sold" ? "available" : "sold";
    });

    const edit = document.createElement("button");
    edit.className = "btn ghost small";
    edit.textContent = "Edit";
    edit.onclick = () => openProductEditor(i);

    const del = document.createElement("button");
    del.className = "btn ghost small danger";
    del.textContent = "Delete";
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

function refreshEditorPhoto() {
  $("pe-thumb").hidden = !draft.photo;
  $("pe-photo-remove").hidden = !draft.photo;
  if (draft.photo) $("pe-thumb").src = draft.photo;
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
    : { id: newProductId(), name: "", price: "", status: "available", photo: "", details: "", fields: {} };
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];

  $("pe-title").textContent = index >= 0 ? "Edit product" : "New product";
  $("pe-name").value = draft.name;
  $("pe-price-label").textContent = "Price (" + ShopConfig.CURRENCY + ")";
  $("pe-price").value = draft.price;
  $("pe-details-label").textContent = cfg.detailsLabel || "Details";
  $("pe-details").value = draft.details || "";
  $("pe-status").value = draft.status;
  $("pe-photo").value = "";
  showEditorError("");
  refreshEditorPhoto();

  // The fields for this product type come from config.js.
  const holder = $("pe-fields");
  holder.innerHTML = "";
  cfg.fields.forEach(f => {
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
    holder.append(label, control);
  });

  $("pe-price-hint").textContent = cfg.priceHint || "";
  $("pe-price-hint").hidden = !cfg.priceHint;
  holder.oninput = holder.onchange = updatePriceGuide;
  updatePriceGuide();

  $("product-editor").hidden = false;
  $("product-add").hidden = true;
  $("product-editor").scrollIntoView({ block: "nearest" });
  $("pe-name").focus();
}

// The values typed in the editor's type fields right now.
function editorFieldValues() {
  const values = {};
  ShopConfig.PRODUCT_TYPES[shop.type].fields.forEach(f => {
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
  const hasGuide = cfg.fields.some(f => f.price);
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
  draft.status = $("pe-status").value;
  draft.fields = draft.fields || {};
  cfg.fields.forEach(f => { draft.fields[f.key] = $("pe-f-" + f.key).value.trim(); });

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
  $("pe-save").addEventListener("click", saveProductEditor);

  $("pe-guide-use").addEventListener("click", () => {
    if (suggested == null) return;
    $("pe-price").value = suggested;
    $("pe-price").focus();
  });

  $("pe-photo").addEventListener("change", async e => {
    const file = e.target.files[0];
    if (!file || !draft) return;
    showEditorError("");
    try {
      draft.photo = await ImageTools.resize(file, ShopConfig.PRODUCT_PHOTO_SIZE, ShopConfig.PRODUCT_PHOTO_QUALITY);
      refreshEditorPhoto();
    } catch (ex) {
      showEditorError(ex.message);
    }
    e.target.value = "";
  });
  $("pe-photo-remove").addEventListener("click", () => {
    draft.photo = "";
    refreshEditorPhoto();
  });
}
