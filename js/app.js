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
  $("save-status").classList.remove("busy");
  updateMeter();
}

// Warn when a contact detail cannot be turned into a working link.
function checkContact() {
  const ig = shop.contact.instagram.trim();
  const wa = shop.contact.whatsapp.trim();
  $("ig-error").hidden = !ig || !!ShopMessage.cleanInstagram(ig);
  $("wa-error").hidden = !wa || !!ShopMessage.cleanWhatsapp(wa);
}

function changed() {
  checkContact();
  drawPreview();
  $("save-status").textContent = "Saving...";
  $("save-status").classList.add("busy");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);
}

// ---- screens ----
function showChooser() {
  $("chooser").hidden = false;
  $("builder").hidden = true;
  $("start-over").hidden = true;
  $("save-status").textContent = "";
  window.scrollTo(0, 0);
}

function showBuilder() {
  $("chooser").hidden = true;
  $("builder").hidden = false;
  $("start-over").hidden = false;
  fillForm();
  drawPreview();
  // Play the shop's entrance once when the builder opens (not on every keystroke).
  $("shop-root").firstElementChild.classList.add("enter");
  window.scrollTo(0, 0);
}

function fillForm() {
  document.querySelectorAll("[data-path]").forEach(el => {
    el.value = getPath(shop, el.dataset.path);
  });
  $("f-type").value = shop.type;
  checkContact();
  updateMeter();
  renderSectionList();
  renderFaqList();
  closeProductEditor();
  renderProductList();
  const hasLogo = !!shop.logo;
  $("logo-thumb").hidden = !hasLogo;
  $("logo-remove").hidden = !hasLogo;
  if (hasLogo) $("logo-thumb").src = shop.logo;
}

// ---- step 1: type cards, built from config ----
Object.keys(ShopConfig.PRODUCT_TYPES).forEach(type => {
  const cfg = ShopConfig.PRODUCT_TYPES[type];
  const b = document.createElement("button");
  b.className = "type-card";
  const title = document.createElement("strong");
  title.textContent = cfg.label;
  const asks = document.createElement("span");
  asks.textContent = cfg.fields.length
    ? "Asks for " + cfg.fields.map(f => f.label.toLowerCase()).join(", ")
    : "Asks for a description";
  const go = document.createElement("span");
  go.className = "go";
  go.setAttribute("aria-hidden", "true");
  go.textContent = "→";
  b.append(title, asks, go);
  b.onclick = () => {
    shop = ShopConfig.createDefaultShop(type);
    saveNow();
    showBuilder();
  };
  $("type-grid").appendChild(b);
});

// Demos: a finished, made-up watch shop and a made-up tattoo artist.
$("demo-btn").addEventListener("click", () => {
  shop = ShopDemo.create();
  saveNow();
  showBuilder();
});
$("demo-tattoo-btn").addEventListener("click", () => {
  shop = ShopDemo.createTattoo();
  saveNow();
  showBuilder();
});

// The hero's "See a demo shop" does the same as the demo card below.
$("hero-demo").addEventListener("click", () => $("demo-btn").click());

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

// ---- page sections: on/off and move up/down ----
function sectionLabel(id) {
  return ShopConfig.SECTIONS.find(s => s.id === id).label;
}

function renderSectionList() {
  const ul = $("section-list");
  ul.innerHTML = "";
  shop.sections.forEach((sec, i) => {
    const li = document.createElement("li");

    const label = document.createElement("label");
    label.className = "check";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = sec.enabled;
    box.addEventListener("change", () => { sec.enabled = box.checked; changed(); });
    label.append(box, " " + sectionLabel(sec.id));

    const up = document.createElement("button");
    up.textContent = "↑";
    up.setAttribute("aria-label", "Move " + sectionLabel(sec.id) + " up");
    up.disabled = i === 0;
    up.onclick = () => moveSection(i, -1);

    const down = document.createElement("button");
    down.textContent = "↓";
    down.setAttribute("aria-label", "Move " + sectionLabel(sec.id) + " down");
    down.disabled = i === shop.sections.length - 1;
    down.onclick = () => moveSection(i, 1);

    li.append(label, up, down);
    ul.appendChild(li);
  });
}

function moveSection(i, step) {
  const j = i + step;
  if (j < 0 || j >= shop.sections.length) return;
  [shop.sections[i], shop.sections[j]] = [shop.sections[j], shop.sections[i]];
  renderSectionList();
  changed();
}

// ---- FAQ questions: add, edit, delete ----
const MAX_FAQ = ShopConfig.MAX_FAQ;

function renderFaqList() {
  const box = $("faq-list");
  box.innerHTML = "";
  shop.faq.forEach((item, i) => {
    const wrap = document.createElement("div");
    wrap.className = "faq-item";

    const q = document.createElement("input");
    q.type = "text"; q.placeholder = "Question"; q.maxLength = 120; q.value = item.q;
    q.addEventListener("input", () => { item.q = q.value; changed(); });

    const a = document.createElement("textarea");
    a.placeholder = "Answer"; a.maxLength = 400; a.value = item.a;
    a.addEventListener("input", () => { item.a = a.value; changed(); });

    const del = document.createElement("button");
    del.className = "btn ghost small danger";
    del.textContent = "Delete";
    del.onclick = () => { shop.faq.splice(i, 1); renderFaqList(); changed(); };

    wrap.append(q, a, del);
    box.appendChild(wrap);
  });
  $("faq-add").disabled = shop.faq.length >= MAX_FAQ;
}

$("faq-add").addEventListener("click", () => {
  if (shop.faq.length >= MAX_FAQ) return;
  shop.faq.push({ q: "", a: "" });
  renderFaqList();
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
  $("tab-edit").setAttribute("aria-pressed", String(!preview));
  $("tab-preview").setAttribute("aria-pressed", String(preview));
  window.scrollTo(0, 0);
}

initProductUi();
initBackupUi();
ShopMessage.bindCopy($("shop-root"));

// "See products" and "Message seller" in the shop banner scroll to that section.
$("shop-root").addEventListener("click", e => {
  const btn = e.target.closest("[data-jump]");
  if (!btn) return;
  const target = $("shop-root").querySelector('[data-section="' + btn.dataset.jump + '"]');
  if (!target) return;
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  // On a computer the preview is a phone frame with its own scroll bar: scroll only
  // that, so the editing form beside it stays where it is.
  const frame = target.closest(".phone");
  if (frame && frame.scrollHeight > frame.clientHeight + 1) {
    const top = frame.scrollTop + target.getBoundingClientRect().top - frame.getBoundingClientRect().top;
    frame.scrollTo({ top, behavior });
  } else {
    target.scrollIntoView({ behavior, block: "start" });
  }
});

// Quick links: mark the part of the form you are looking at.
(function highlightJumpLinks() {
  if (!("IntersectionObserver" in window)) return;
  const links = Array.from(document.querySelectorAll(".jump a"));
  const seen = new Map();
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => seen.set(en.target.id, en.isIntersecting));
    const current = links.find(a => seen.get(a.getAttribute("href").slice(1)));
    links.forEach(a => a.classList.toggle("on", a === current));
  }, { rootMargin: "-20% 0px -55% 0px" });
  links.forEach(a => { const g = document.querySelector(a.getAttribute("href")); if (g) io.observe(g); });
})();

// ---- go ----
if (shop) showBuilder(); else showChooser();
