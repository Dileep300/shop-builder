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
  // "Edit on the page" (edit-on-page.js) draws the same shop with its texts ready to type in.
  const editing = typeof ShopEditPage !== "undefined" && ShopEditPage.isOn();
  $("shop-root").innerHTML = ShopRender.renderShop(shop, { edit: editing, inPreview: true });
  ShopBuyer.afterDraw($("shop-root"), shop);   // keep the buyer's search and filters
  if (editing) ShopEditPage.afterDraw($("shop-root"));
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

let demoTouched = false;   // has the visitor changed the demo shop they opened?

function changed() {
  if (shop.isDemo) demoTouched = true;
  checkContact();
  drawPreview();
  updateProgress();
  flashPreview();
  $("save-status").textContent = "Saving...";
  $("save-status").classList.add("busy");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);
}

// ---- screens ----
function showChooser() {
  closeProductEditor();
  if (shop && ShopBuyer.isOpen()) ShopBuyer.close($("shop-root"), shop);
  if (typeof ShopEditPage !== "undefined") ShopEditPage.leave(false);   // edit-on-page.js
  $("chooser").hidden = false;
  $("builder").hidden = true;
  $("start-over").hidden = true;
  $("leave-demo").hidden = true;
  $("save-status").textContent = "";
  if (typeof refreshStepSaves === "function") refreshStepSaves();   // step-saves.js
  window.scrollTo(0, 0);
}

function showBuilder() {
  $("chooser").hidden = true;
  $("builder").hidden = false;
  // A demo shop gets a way back to the other types; the seller's own shop gets Start over.
  $("start-over").hidden = !!shop.isDemo;
  $("leave-demo").hidden = !shop.isDemo;
  fillForm();
  if (typeof ShopLife !== "undefined") ShopLife.replay();   // the banner's words rise in again
  drawPreview();
  // Play the shop's entrance once when the builder opens (not on every keystroke).
  $("shop-root").firstElementChild.classList.add("enter");
  if (typeof resetSaveBars === "function") { resetSaveBars(); refreshStepSaves(); }   // step-saves.js
  window.scrollTo(0, 0);
  if (typeof ShopFold !== "undefined") ShopFold.start();   // open the first unfinished step (fold.js)
  if (typeof ShopEditPage !== "undefined") ShopEditPage.restore();   // the way this seller last edited
}

function fillForm() {
  document.querySelectorAll("[data-path]").forEach(el => {
    el.value = getPath(shop, el.dataset.path);
  });
  $("f-type").value = shop.type;
  fillTypeWords();
  markTheme();
  markFont();
  checkContact();
  updateMeter();
  renderSectionList();
  renderFaqList();
  fillDesignForm();
  ["f-banner", "f-about"].forEach(id => ShopPlain.refresh($(id)));
  refreshProductEditor();       // an open, unsaved product stays open
  renderProductList();
  const hasLogo = !!shop.logo;
  $("logo-thumb").hidden = !hasLogo;
  $("logo-empty").hidden = hasLogo;
  $("logo-remove").hidden = !hasLogo;
  if (hasLogo) $("logo-thumb").src = shop.logo;
  updateProgress();
}

// Words that depend on the shop type ("Add a design" for tattoos, "Add a watch" for watches).
function typeWords() {
  const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
  const item = cfg.itemName || "product";
  return { cfg, item, plural: cfg.productsHeading || "Products", label: cfg.label };
}
function fillTypeWords() {
  const w = typeWords();
  $("b-eyebrow").textContent = "Step 2 · " + (w.cfg.custom ? "Your shop" : w.label + " shop");
  // "Others" shops say what they sell and name their own product details.
  $("others-box").hidden = !w.cfg.custom;
  $("product-add-text").textContent = "Add " + (/^[aeiou]/.test(w.item) ? "an " : "a ") + w.item;
  $("h-products").textContent = w.plural;
  $("rail-products").textContent = w.plural;
  // Content stays empty for the seller; the boxes show an example instead.
  $("f-banner").placeholder = "For example: " + w.cfg.defaultBanner;
  $("f-about").placeholder = w.cfg.aboutHint || "Who you are and what you sell.";
  const kind = w.cfg.shopKind || "your kind of shop";
  $("look-suggest-text").textContent = "We picked colours, a font and a layout that suit " + kind + ".";
  $("layout-suggest-text").textContent = "Already set up for " + kind + ".";
  buildSuggestedTheme();
  buildStarterLooks();
}

// ---- progress: four main steps that tick off as the seller fills them in ----
function startingShop() { return ShopConfig.createDefaultShop(shop.type); }
function stepsDone() {
  const start = startingShop();
  const c = shop.colors, s0 = start.colors;
  const lookChanged = !!shop.logo || shop.font !== start.font || shop.headFont !== start.headFont ||
    c.primary !== s0.primary || c.background !== s0.background || c.text !== s0.text;
  return {
    basics: shop.name.trim() !== "" && shop.name !== start.name && shop.aboutText.trim() !== "" && shop.aboutText !== start.aboutText,
    products: ShopConfig.mainItems(shop).length > 0,
    look: lookChanged || !!shop.lookKept,
    contact: !!(ShopMessage.cleanInstagram(shop.contact.instagram.trim()) || ShopMessage.cleanWhatsapp(shop.contact.whatsapp.trim()))
  };
}
const STEP_NEXT = {
  basics: "Name your shop",
  products: null,                 // filled in from the shop type
  look: "Pick a look",
  contact: "Add how to reach you"
};
function updateProgress() {
  if (!shop) return;
  const done = stepsDone();
  const keys = Object.keys(done);
  const count = keys.filter(k => done[k]).length;
  const pct = Math.round(count / keys.length * 100);
  $("prog-count").textContent = count + " of " + keys.length;
  $("prog-pct").textContent = pct + "%";
  $("prog-fill").style.width = Math.max(pct, 3) + "%";
  $("builder").classList.toggle("all-done", count === keys.length);
  keys.forEach(k => {
    const link = document.querySelector('.rail a[data-step="' + k + '"]');
    const group = $("g-" + k);
    if (link) link.classList.toggle("done", done[k]);
    if (group) group.classList.toggle("done", done[k]);
  });
  const next = keys.find(k => !done[k]);
  const w = typeWords();
  const btn = $("prog-next");
  if (next) {
    $("prog-next-text").textContent = next === "products" ? "Add your first " + w.item : STEP_NEXT[next];
    btn.setAttribute("href", "#g-" + next);
  } else {
    $("prog-next-text").textContent = "See your shop";
    btn.setAttribute("href", "#phone");
  }
  $("b-name").textContent = shop.name.trim() || "your shop";
  if (typeof updateOnline === "function") updateOnline(done);   // online-ui.js: Download my shop
}

// The "Next" button: on phones the preview is a separate tab, so open it first.
$("prog-next").addEventListener("click", e => {
  const href = $("prog-next").getAttribute("href");
  if (href === "#phone" && window.matchMedia("(max-width: 860px)").matches) {
    e.preventDefault();
    setTab(true);
  }
});

// The phone frame glows for a moment after each change (not when motion is turned off).
let flashTimer = null;
function flashPreview() {
  const phone = $("phone");
  phone.classList.add("flash");
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => phone.classList.remove("flash"), 600);
}

// ---- look: ready-made colour sets and font cards ----
// One colour-set button. The type's own suggested set goes first, marked with a dot.
function themeButton(name, colors, suggested) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "theme" + (suggested ? " suggested" : "");
  b.dataset.colors = [colors.primary, colors.background, colors.text].join().toLowerCase();
  b.setAttribute("aria-pressed", "false");
  const sw = document.createElement("span");
  sw.className = "swatch";
  sw.setAttribute("aria-hidden", "true");
  sw.style.background = colors.background;
  [colors.primary, colors.text].forEach(col => {
    const dot = document.createElement("i");
    dot.style.background = col;
    sw.appendChild(dot);
  });
  const label = document.createElement("span");
  label.textContent = name;
  b.append(sw, label);
  if (suggested) b.appendChild(sugDot());
  b.addEventListener("click", () => {
    shop.colors = Object.assign({}, colors);
    ["c-primary", "c-bg", "c-text"].forEach(id => { const el = $(id); el.value = getPath(shop, el.dataset.path); });
    markTheme();
    changed();
  });
  return b;
}
// The small dot that marks a suggested choice (with words for screen readers).
function sugDot() {
  const d = document.createElement("span");
  d.className = "sug-dot";
  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = " (suggested)";
  d.appendChild(sr);
  return d;
}
ShopConfig.THEMES.forEach(t => $("theme-list").appendChild(themeButton(t.name, t.colors, false)));
// Put this shop type's suggested colours first (or mark the ready-made set it matches).
function buildSuggestedTheme() {
  const old = document.querySelector(".theme.suggested");
  if (old) old.remove();
  document.querySelectorAll(".theme .sug-dot").forEach(d => d.remove());
  const c = ShopConfig.themeFor(shop.type).colors;
  const key = [c.primary, c.background, c.text].join().toLowerCase();
  const same = Array.from(document.querySelectorAll(".theme")).find(b => b.dataset.colors === key);
  if (same) same.appendChild(sugDot());
  else $("theme-list").prepend(themeButton(ShopConfig.PRODUCT_TYPES[shop.type].label, c, true));
  markTheme();
  markFont();
}
function markTheme() {
  const c = shop.colors;
  document.querySelectorAll(".theme").forEach(b => {
    const on = b.dataset.colors === [c.primary, c.background, c.text].join().toLowerCase();
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
  markStarterLooks();
}
["c-primary", "c-bg", "c-text"].forEach(id => $(id).addEventListener("input", () => { markTheme(); updateLookButtons(); }));

// Font cards: one list for headings (all fonts) and one for text (body fonts only).
// key is "headFont" or "font" in the shop.
function buildFontCards(listId, fonts, key) {
  fonts.forEach(f => {
    const label = document.createElement("label");
    label.className = "font-card";
    const r = document.createElement("input");
    r.type = "radio"; r.name = listId; r.value = f.name; r.className = "sr-only";
    r.addEventListener("change", () => { shop[key] = f.name; markFont(); changed(); });
    const aa = document.createElement("span");
    aa.className = "aa";
    aa.style.fontFamily = f.css;
    aa.setAttribute("aria-hidden", "true");
    aa.textContent = "Aa";
    const name = document.createElement("span");
    name.textContent = f.name;
    label.append(r, aa, name);
    $(listId).appendChild(label);
  });
}
buildFontCards("head-font-list", ShopConfig.FONTS, "headFont");
buildFontCards("font-list", ShopConfig.bodyFonts(), "font");

function markFont() {
  const t = shop ? ShopConfig.themeFor(shop.type) : {};
  [["head-font-list", "headFont"], ["font-list", "font"]].forEach(([listId, key]) => {
    document.querySelectorAll("#" + listId + " input").forEach(r => {
      r.checked = r.value === shop[key];
      const card = r.closest(".font-card");
      card.classList.toggle("on", r.checked);
      const dot = card.querySelector(".sug-dot");
      if (r.value === t[key] && !dot) card.appendChild(sugDot());
      if (r.value !== t[key] && dot) dot.remove();
    });
  });
  updateLookButtons();
  markStarterLooks();
}

// ---- starter looks: complete looks (colours, fonts, layout) in one tap ----
function sameLook(l) {
  const c = shop.colors, k = x => [x.primary, x.background, x.text].join().toLowerCase();
  const plain = d => JSON.stringify(Object.assign({}, d, { bannerPhoto: "", announce: "" }));
  return k(c) === k(l.colors) && shop.font === l.font && shop.headFont === l.headFont &&
    plain(Object.assign(ShopConfig.designFor(shop.type), shop.design)) === plain(l.design);
}
function buildStarterLooks() {
  const box = $("starter-looks");
  box.innerHTML = "";
  ShopConfig.PRODUCT_TYPES[shop.type].looks.forEach((_, i) => {
    const l = ShopConfig.lookFor(shop.type, i);
    const head = ShopConfig.FONTS.find(f => f.name === l.headFont);
    const body = ShopConfig.FONTS.find(f => f.name === l.font);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "starter-look";
    b.dataset.look = i;
    b.setAttribute("aria-pressed", "false");
    // A tiny drawing of the look: its background, a heading in its heading font, its button.
    const mini = document.createElement("span");
    mini.className = "sl-mini";
    mini.setAttribute("aria-hidden", "true");
    mini.style.background = l.colors.background;
    mini.style.color = l.colors.text;
    const h = document.createElement("span");
    h.className = "sl-head";
    h.style.fontFamily = head.css;
    if (head.single) h.style.fontWeight = "400";
    h.textContent = l.name;
    const line = document.createElement("span");
    line.className = "sl-line";
    line.style.fontFamily = body.css;
    line.textContent = head.name === body.name ? head.name : head.name + " + " + body.name;
    const btn = document.createElement("span");
    btn.className = "sl-btn sl-btn-" + (l.design.buttons || "auto");
    btn.style.background = l.colors.primary;
    mini.append(h, line, btn);
    const words = document.createElement("span");
    words.className = "sl-words";
    const name = document.createElement("strong");
    name.textContent = l.name;
    if (i === 0) name.appendChild(sugDot());
    const note = document.createElement("span");
    note.textContent = l.note;
    words.append(name, note);
    b.append(mini, words);
    b.addEventListener("click", () => {
      const keep = { bannerPhoto: shop.design.bannerPhoto, announce: shop.design.announce };
      shop.colors = Object.assign({}, l.colors);
      shop.font = l.font;
      shop.headFont = l.headFont;
      shop.design = Object.assign(JSON.parse(JSON.stringify(l.design)), keep);
      shop.lookKept = true;
      fillForm();
      changed();
    });
    box.appendChild(b);
  });
  markStarterLooks();
}
function markStarterLooks() {
  if (!shop) return;
  document.querySelectorAll(".starter-look").forEach(b => {
    const on = sameLook(ShopConfig.lookFor(shop.type, Number(b.dataset.look)));
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
}

// "Keep this look" ticks off the Look step without changing anything.
// "Back to the suggested look" shows once colours or font differ from the suggestion.
function updateLookButtons() {
  if (!shop) return;
  const t = ShopConfig.themeFor(shop.type), c = shop.colors;
  const isSuggested = shop.font === t.font && shop.headFont === t.headFont &&
    [c.primary, c.background, c.text].join().toLowerCase() === [t.colors.primary, t.colors.background, t.colors.text].join().toLowerCase();
  $("look-restore").hidden = isSuggested;
  $("look-keep").hidden = !!shop.lookKept;
}
$("look-keep").addEventListener("click", () => {
  shop.lookKept = true;
  updateLookButtons();
  changed();
});
$("look-restore").addEventListener("click", () => {
  const t = ShopConfig.themeFor(shop.type);
  shop.colors = Object.assign({}, t.colors);
  shop.font = t.font;
  shop.headFont = t.headFont;
  fillForm();
  changed();
});

// ---- step 1: type cards, built from config ----
// Each type is a tile: the big card starts a new shop of that type, and the
// "See a demo" link under it opens a finished, made-up shop of the same type.
function demoFor(type) {
  const shop = type === "watches" ? ShopDemo.create()
    : type === "tattoos" ? ShopDemo.createTattoo()
    : ShopDemoMore.forType(type);
  return ShopDemoExtras.add(shop);     // every demo also shows a few extra items
}

// A demo opens as the finished shop, the way a buyer sees it. "Edit this shop" in the
// bar on top goes to the editor.
function openDemo(type) {
  const made = demoFor(type);
  if (!made) return;
  made.isDemo = true;
  shop = made;
  demoTouched = false;
  saveNow();
  showBuilder();
  if (typeof ShopEditPage !== "undefined") ShopEditPage.leave(false);
  setFullPage(true, "demo");
}
document.querySelectorAll("[data-demo]").forEach(b => b.addEventListener("click", () => openDemo(b.dataset.demo)));

Object.keys(ShopConfig.PRODUCT_TYPES).forEach(type => {
  const cfg = ShopConfig.PRODUCT_TYPES[type];
  const tile = document.createElement("div");
  tile.className = "type-tile";
  const b = document.createElement("button");
  b.className = "type-card";
  const title = document.createElement("strong");
  title.textContent = cfg.label;
  const asks = document.createElement("span");
  asks.textContent = cfg.tileText ? cfg.tileText : cfg.fields.length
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

  // "See a demo": a finished, made-up shop of this type.
  const demo = document.createElement("button");
  demo.type = "button";
  demo.className = "demo-link";
  const words = document.createElement("span");
  words.textContent = "See a demo shop";
  demo.setAttribute("aria-label", "See a demo shop: " + cfg.label.toLowerCase());
  const arrow = document.createElement("span");
  arrow.className = "demo-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  demo.append(words, arrow);
  demo.onclick = () => openDemo(type);

  tile.append(b, demo);
  $("type-grid").appendChild(tile);
});

// ---- step 2: fill dropdowns from config ----
Object.keys(ShopConfig.PRODUCT_TYPES).forEach(type => {
  $("f-type").add(new Option(ShopConfig.PRODUCT_TYPES[type].label, type));
});

// Every input with data-path updates the shop as you type.
document.querySelectorAll("[data-path]").forEach(el => {
  el.addEventListener("input", () => {
    setPath(shop, el.dataset.path, el.value);
    changed();
  });
});

// Changing the shop type keeps everything, and swaps the banner text
// only if the seller has not edited it.
// Design the seller never touched follows the new type's suggestions too.
$("f-type").addEventListener("change", e => {
  const oldType = shop.type, newType = e.target.value;
  const oldCfg = ShopConfig.PRODUCT_TYPES[oldType];
  const newCfg = ShopConfig.PRODUCT_TYPES[newType];
  if (shop.bannerText === oldCfg.defaultBanner) shop.bannerText = newCfg.defaultBanner;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const oldTheme = ShopConfig.themeFor(oldType), newTheme = ShopConfig.themeFor(newType);
  if (same(shop.colors, oldTheme.colors) && shop.font === oldTheme.font && shop.headFont === oldTheme.headFont) {
    shop.colors = Object.assign({}, newTheme.colors);
    shop.font = newTheme.font;
    shop.headFont = newTheme.headFont;
  }
  // Compare the layout without the seller's own photo and announcement.
  const plain = d => Object.assign({}, d, { bannerPhoto: "", announce: "" });
  if (same(plain(shop.design), plain(ShopConfig.designFor(oldType)))) {
    shop.design = Object.assign(ShopConfig.designFor(newType), { bannerPhoto: shop.design.bannerPhoto, announce: shop.design.announce });
  }
  // Suggested FAQ questions nobody answered yet switch to the new type's.
  if (shop.faq.every(f => !f.a.trim()) && same(shop.faq.map(f => f.q), oldCfg.faqIdeas || [])) {
    shop.faq = (newCfg.faqIdeas || []).map(q => ({ q, a: "" }));
  }
  shop.type = newType;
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
    // Parts that live in the ⋯ corner menu (Layout) say so here.
    const d = shop.design;
    if (d && d.menu !== "off" && d.menuItems && d.menuItems[sec.id]) {
      const tag = document.createElement("span");
      tag.className = "in-menu";
      tag.textContent = "in ⋯ menu";
      label.appendChild(tag);
    }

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
    a.placeholder = "Your answer"; a.maxLength = 400; a.value = item.a;
    a.addEventListener("input", () => { item.a = a.value; changed(); });
    wrap.append(q, a);
    ShopPlain.attach(a);              // the tip goes right under the answer

    const del = document.createElement("button");
    del.className = "btn ghost small danger";
    del.textContent = "Delete";
    del.onclick = () => { shop.faq.splice(i, 1); renderFaqList(); changed(); };

    wrap.append(del);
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

// Start over: press and hold (about 1.2 seconds) instead of a pop-up.
// A red fill grows while you hold. Let go early and nothing is deleted.
// Works with a mouse, a finger, and the keyboard (hold Space or Enter).
(function holdToStartOver() {
  const btn = $("start-over");
  const text = btn.querySelector(".hold-text");
  const HOLD_MS = 1200;
  let start = 0, frame = 0, hintTimer = 0;

  function setText(t) { text.textContent = t; }
  function begin(e) {
    if (frame) return;
    if (e && e.type === "pointerdown") {
      if (e.button !== 0) return;
      btn.setPointerCapture(e.pointerId);
    }
    clearTimeout(hintTimer);
    btn.classList.remove("letgo");
    btn.classList.add("holding");
    setText("Keep holding...");
    start = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - start) / HOLD_MS);
      btn.style.setProperty("--hold", k);
      if (k >= 1) { frame = 0; finish(); return; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  function cancel() {
    if (!frame) return;
    cancelAnimationFrame(frame);
    frame = 0;
    const quick = performance.now() - start < 350;
    btn.classList.remove("holding");
    btn.classList.add("letgo");
    btn.style.setProperty("--hold", 0);
    // A quick tap explains what to do instead of deleting.
    setText(quick ? "Hold to delete" : "Start over");
    if (quick) hintTimer = setTimeout(() => setText("Start over"), 1800);
  }
  function finish() {
    btn.classList.remove("holding");
    btn.style.setProperty("--hold", 0);
    setText("Start over");
    ShopStore.clearShop();
    shop = null;
    showChooser();
  }

  btn.addEventListener("pointerdown", begin);
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => btn.addEventListener(ev, cancel));
  btn.addEventListener("contextmenu", e => e.preventDefault());    // long press on a phone
  btn.addEventListener("keydown", e => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); begin(); }
  });
  btn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") cancel(); });
  btn.addEventListener("blur", cancel);
  btn.addEventListener("click", e => e.preventDefault());           // a click alone never deletes
})();

// Leave a demo: back to the type tiles to start a shop or see another demo.
// Demos are made-up, so this asks only if the visitor changed something.
$("leave-demo").addEventListener("click", leaveDemo);
function leaveDemo() {
  if (demoTouched && !confirm("Leave this demo? Your changes to it won't be kept.")) return;
  ShopStore.clearShop();
  shop = null;
  if (typeof ShopStats !== "undefined") ShopStats.clear();   // the demo's click counts go too
  if (typeof ShopSaves !== "undefined") ShopSaves.removeDemos().catch(() => {}).then(refreshStepSaves);   // and its saved steps
  $("dashboard").hidden = true;
  showChooser();
  const types = $("choose-title");
  if (types) types.scrollIntoView();
}

// Phone screens: switch between Edit and Preview.
$("tab-edit").onclick = () => setTab(false);
$("tab-preview").onclick = () => setTab(true);
function setTab(preview) {
  if (ShopBuyer.isOpen()) ShopBuyer.close($("shop-root"), shop);   // an open cart would lock the page
  document.body.classList.toggle("show-preview", preview);
  $("builder").classList.toggle("on-preview", preview);
  $("tab-edit").classList.toggle("active", !preview);
  $("tab-preview").classList.toggle("active", preview);
  $("tab-edit").setAttribute("aria-pressed", String(!preview));
  $("tab-preview").setAttribute("aria-pressed", String(preview));
  window.scrollTo(0, 0);
}

ShopPlain.attach($("f-banner"));
ShopPlain.attach($("f-about"));
initProductUi();
// City suggestions for the City box (the seller can also type any other city).
ShopConfig.CITIES.forEach(c => $("city-list").appendChild(new Option(c)));
initDesignUi();
initBackupUi();
ShopMessage.bindCopy($("shop-root"));
ShopBuyer.bind($("shop-root"), () => shop);   // cart, saved items, search, pop-ups

// ---- Phone / Laptop preview ----
// The seller picks which device to preview on. Laptop draws the shop at 1280 x 800
// (a common laptop size) and shrinks it to fit the preview column, so it shows the
// same wide layout a buyer would get on a computer.
const LAPTOP = { width: 1308, height: 840 };   // screen plus frame and base, in px
const DEVICE_KEY = "shopbuilder.previewDevice";

function fitLaptop() {
  if (!document.body.classList.contains("device-laptop")) return;
  const stage = $("device-stage");
  const w = stage.clientWidth;
  if (!w) return;                                 // preview hidden (phone Edit tab)
  const scale = Math.min(1, w / (LAPTOP.width + 120));
  stage.style.setProperty("--scale", scale.toFixed(4));
  stage.style.setProperty("--stage-h", Math.ceil(LAPTOP.height * scale + 10) + "px");
}

function setDevice(device) {
  const laptop = device === "laptop";
  document.body.classList.toggle("device-laptop", laptop);
  document.querySelectorAll("[data-device]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.device === device)));
  $("preview-note").textContent = laptop ? "What buyers see on a laptop" : "What buyers see on a phone";
  if (ShopBuyer.isOpen()) ShopBuyer.close($("shop-root"), shop);
  $("phone").scrollTop = 0;
  try { localStorage.setItem(DEVICE_KEY, device); } catch (e) { /* not saved: fine */ }
  fitLaptop();
}
document.querySelectorAll("[data-device]").forEach(b => b.addEventListener("click", () => setDevice(b.dataset.device)));
if ("ResizeObserver" in window) new ResizeObserver(fitLaptop).observe($("device-stage"));
window.addEventListener("resize", fitLaptop);
setDevice((function () { try { return localStorage.getItem(DEVICE_KEY); } catch (e) { return null; } })() === "laptop" ? "laptop" : "phone");

// Full-page view: the shop fills the whole screen, like the real website buyers
// would see on a computer. The phone frame becomes the full screen.
// mode "demo": a visitor looking at a finished demo shop. The bar then offers
// "All types" and "Edit this shop", and Back returns to the types.
let fullMode = "";
function backFromFull() {
  if (fullMode === "demo") { setFullPage(false); leaveDemo(); } else setFullPage(false);
}
function setFullPage(on, mode) {
  if (ShopBuyer.isOpen()) ShopBuyer.close($("shop-root"), shop);
  fullMode = on ? mode || "page" : "";
  const demo = fullMode === "demo";
  document.body.classList.toggle("demo-view", demo);
  $("full-types").hidden = !demo;
  $("full-title").textContent = demo ? "Demo shop" : "What buyers see";
  $("full-more").hidden = !demo;
  $("full-exit").textContent = demo ? "Edit this shop" : "← Editor";
  if (on) ShopBack.opened(backFromFull); else ShopBack.closed(backFromFull);
  document.body.classList.toggle("full-shop", on);
  $("full-head").hidden = !on;
  $("phone").scrollTop = 0;
  if (on) $("full-exit").focus({ preventScroll: true }); else if ($("full-open").offsetParent) $("full-open").focus({ preventScroll: true });
}
$("full-open").addEventListener("click", () => setFullPage(true));
$("full-exit").addEventListener("click", () => {
  const demo = fullMode === "demo";
  setFullPage(false);
  if (!demo) return;
  setTab(false);                 // phones: the Edit side
  if (typeof ShopEditPage !== "undefined") ShopEditPage.restore();
});
$("full-types").addEventListener("click", backFromFull);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.body.classList.contains("full-shop") && !document.body.classList.contains("edit-page") && !ShopBuyer.isOpen()) backFromFull();
});

// "See products" and "Message seller" in the shop banner scroll to that section.
$("shop-root").addEventListener("click", e => {
  const btn = e.target.closest("[data-jump]");
  if (!btn) return;
  // The shop name in the top bar jumps to the top, even if the banner is turned off.
  const target = $("shop-root").querySelector('[data-section="' + btn.dataset.jump + '"]') ||
    (btn.dataset.jump === "top" ? $("shop-root").firstElementChild : null);
  if (!target) return;
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  // On a computer the preview is a phone frame with its own scroll bar: scroll only
  // that, so the editing form beside it stays where it is.
  const frame = target.closest(".phone");
  if (frame && frame.scrollHeight > frame.clientHeight + 1) {
    // The laptop preview is shrunk, so screen distances are divided by its scale.
    const scale = frame.getBoundingClientRect().width / frame.offsetWidth || 1;
    const top = frame.scrollTop + (target.getBoundingClientRect().top - frame.getBoundingClientRect().top) / scale;
    frame.scrollTo({ top, behavior });
  } else {
    target.scrollIntoView({ behavior, block: "start" });
  }
  // The search button in the floating bar also puts the cursor in the search box.
  if (btn.hasAttribute("data-focus-search")) {
    const q = target.querySelector("[data-q]");
    if (q) q.focus({ preventScroll: true });
  }
});

// Quick links: mark the part of the form you are looking at.
(function highlightJumpLinks() {
  if (!("IntersectionObserver" in window)) return;
  const links = Array.from(document.querySelectorAll(".rail a"));
  const seen = new Map();
  const mark = () => {
    // With one step open at a time, that step is the current one (fold.js).
    const open = typeof ShopFold !== "undefined" ? ShopFold.current() : "";
    const current = open ? links.find(a => a.getAttribute("href") === "#" + open) : links.find(a => seen.get(a.getAttribute("href").slice(1)));
    links.forEach(a => {
      a.classList.toggle("on", a === current);
      if (a === current) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
    });
    // On smaller screens the steps are a sideways strip: keep the current one in view.
    const strip = document.querySelector(".rail");
    if (current && strip.scrollWidth > strip.clientWidth + 1) {
      strip.scrollTo({ left: current.offsetLeft - 16, behavior: "auto" });
    }
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => seen.set(en.target.id, en.isIntersecting));
    mark();
  }, { rootMargin: "-20% 0px -55% 0px" });
  document.addEventListener("shop-fold", mark);
  links.forEach(a => { const g = document.querySelector(a.getAttribute("href")); if (g) io.observe(g); });
})();

// ---- go ----
if (shop) { showBuilder(); restoreDraft(); } else showChooser();
