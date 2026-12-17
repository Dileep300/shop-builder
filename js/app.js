// app.js
// Wires the page together: choose a type -> edit the shop -> live preview + autosave.
// The shop is one plain object (see createDefaultShop in config.js).

let shop = ShopStore.loadShop();   // null on first visit
let saveTimer = null;

const $ = id => document.getElementById(id);

// ---- tiny helpers to read/write "colors.primary" style paths ----
function getPath(obj, path) { return path.split(".").reduce((o, k) => o[k], obj); }
function setPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  keys.reduce((o, k) => o[k], obj)[last] = value;
}

// ---- drawing and saving ----
function drawPreview() {
  $("shop-root").innerHTML = ShopRender.renderShop(shop);
}

function saveNow() {
  const result = ShopStore.saveShop(shop);
  $("save-status").textContent = result.ok ? "Saved" : result.error;
}

function changed() {
  drawPreview();
  $("save-status").textContent = "Saving...";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);
}

// ---- screens ----
function showChooser() {
  $("chooser").hidden = false;
  $("builder").hidden = true;
  $("start-over").hidden = true;
  $("save-status").textContent = "";
}

function showBuilder() {
  $("chooser").hidden = true;
  $("builder").hidden = false;
  $("start-over").hidden = false;
  fillForm();
  drawPreview();
}

function fillForm() {
  document.querySelectorAll("[data-path]").forEach(el => {
    el.value = getPath(shop, el.dataset.path);
  });
  $("f-type").value = shop.type;
  const hasLogo = !!shop.logo;
  $("logo-thumb").hidden = !hasLogo;
  $("logo-remove").hidden = !hasLogo;
  if (hasLogo) $("logo-thumb").src = shop.logo;
}

// ---- step 1: type cards, built from config ----
Object.keys(ShopConfig.PRODUCT_TYPES).forEach(type => {
  const b = document.createElement("button");
  b.className = "type-card";
  b.textContent = ShopConfig.PRODUCT_TYPES[type].label;
  b.onclick = () => {
    shop = ShopConfig.createDefaultShop(type);
    saveNow();
    showBuilder();
  };
  $("type-grid").appendChild(b);
});

// ---- step 2: fill dropdowns from config ----
Object.keys(ShopConfig.PRODUCT_TYPES).forEach(type => {
  $("f-type").add(new Option(ShopConfig.PRODUCT_TYPES[type].label, type));
});
ShopConfig.FONTS.forEach(f => $("f-font").add(new Option(f.name, f.name)));

// Every input with data-path updates the shop as you type.
document.querySelectorAll("[data-path]").forEach(el => {
  el.addEventListener("input", () => {
    setPath(shop, el.dataset.path, el.value);
    changed();
  });
});

// Changing the shop type keeps everything, and swaps the banner text
// only if the seller has not edited it.
$("f-type").addEventListener("change", e => {
  const oldCfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const newCfg = ShopConfig.PRODUCT_TYPES[e.target.value];
  if (shop.bannerText === oldCfg.defaultBanner) shop.bannerText = newCfg.defaultBanner;
  shop.type = e.target.value;
  fillForm();
  changed();
});

// Logo upload: shrink to 256 px, then save as text.
$("f-logo").addEventListener("change", async e => {
  const file = e.target.files[0];
  const err = $("logo-error");
  err.hidden = true;
  if (!file) return;
  try {
    shop.logo = await ImageTools.resize(file, 256, 0.85);
    fillForm();
    changed();
  } catch (ex) {
    err.textContent = ex.message;
    err.hidden = false;
  }
  e.target.value = "";
});
$("logo-remove").addEventListener("click", () => {
  shop.logo = "";
  fillForm();
  changed();
});

// Start over
$("start-over").addEventListener("click", () => {
  if (!confirm("Delete this shop and start again? Export a backup first if you want to keep it.")) return;
  ShopStore.clearShop();
  shop = null;
  showChooser();
});

// Phone screens: switch between Edit and Preview.
$("tab-edit").onclick = () => setTab(false);
$("tab-preview").onclick = () => setTab(true);
function setTab(preview) {
  document.body.classList.toggle("show-preview", preview);
  $("tab-edit").classList.toggle("active", !preview);
  $("tab-preview").classList.toggle("active", preview);
  window.scrollTo(0, 0);
}

// ---- go ----
if (shop) showBuilder(); else showChooser();
