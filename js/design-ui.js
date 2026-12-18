// design-ui.js
// The "Banner and layout" part of the edit screen: banner style, floating bar,
// logo placement and product layout. Every choice is saved in shop.design and
// drawn by render.js (as classes on the page) and shop.css.
// The buttons are built from ShopConfig.DESIGN_CHOICES, so a new option in
// config.js shows up here by itself.
// It uses `shop`, `$` and `changed` from app.js, but only when called.

// Draws one choice (a row of buttons that act like radio buttons).
function buildChoice(holder, choice) {
  const set = document.createElement("fieldset");
  set.className = "choice" + (choice.visual ? " visual" : "");
  const legend = document.createElement("legend");
  legend.textContent = choice.label;
  set.appendChild(legend);
  const row = document.createElement("div");
  row.className = "choice-row";
  choice.options.forEach(([value, text]) => {
    const label = document.createElement("label");
    label.className = "opt";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "d-" + choice.key;
    input.value = value;
    input.className = "sr-only";
    input.addEventListener("change", () => {
      shop.design[choice.key] = value;
      fillDesignForm();
      changed();
    });
    label.appendChild(input);
    // A tiny drawing of the choice (banner styles and logo places only).
    if (choice.visual) {
      const mini = document.createElement("span");
      mini.className = "mini mini-" + choice.key + "-" + value;
      mini.setAttribute("aria-hidden", "true");
      mini.append(document.createElement("i"), document.createElement("b"));
      label.appendChild(mini);
    }
    const words = document.createElement("span");
    words.textContent = text;
    label.appendChild(words);
    row.appendChild(label);
  });
  set.appendChild(row);
  holder.appendChild(set);
}

// Put the saved choices back into the form (after loading, or a change).
function fillDesignForm() {
  const d = shop.design;
  const suggested = ShopConfig.designFor(shop.type);
  ShopConfig.DESIGN_CHOICES.forEach(ch => {
    document.querySelectorAll('input[name="d-' + ch.key + '"]').forEach(r => {
      r.checked = r.value === d[ch.key];
      const opt = r.closest(".opt");
      opt.classList.toggle("on", r.checked);
      // A dot marks the choice suggested for this shop type.
      const dot = opt.querySelector(".sug-dot");
      if (r.value === suggested[ch.key] && !dot) opt.appendChild(sugDot());
      if (r.value !== suggested[ch.key] && dot) dot.remove();
    });
  });
  document.querySelectorAll("[data-design-flag]").forEach(box => { box.checked = !!d[box.dataset.designFlag]; });
  document.querySelectorAll("[data-bar-item]").forEach(box => { box.checked = !!d.barItems[box.dataset.barItem]; });
  document.querySelectorAll("[data-menu-item]").forEach(box => { box.checked = !!d.menuItems[box.dataset.menuItem]; });
  $("menu-items-wrap").hidden = d.menu === "off";
  renderSectionList();             // the Sections list marks what is in the menu
  if (typeof markStarterLooks === "function") markStarterLooks();
  if (document.activeElement !== $("f-announce")) $("f-announce").value = d.announce;

  // Banner photo: only for the Photo banner style.
  $("banner-photo-row").hidden = d.banner !== "photo";
  const has = !!d.bannerPhoto;
  $("banner-photo-thumb").hidden = !has;
  $("banner-photo-empty").hidden = has;
  $("banner-photo-remove").hidden = !has;
  if (has) $("banner-photo-thumb").src = d.bannerPhoto;
  const anyPhoto = shop.products.some(p => p.photo);
  $("banner-photo-text").textContent = has
    ? "Your banner photo. A wide picture works best; it is darkened a little so the text stays readable."
    : anyPhoto ? "No banner photo yet, so your first product photo is used."
      : "Add a banner photo (or a product photo). Until then the banner uses your shop colour.";
  $("logo-none-hint").hidden = !!shop.logo;
}

function initDesignUi() {
  // Choice buttons
  ShopConfig.DESIGN_CHOICES.forEach(ch => {
    const holder = document.querySelector('[data-choice="' + ch.key + '"]');
    if (holder) buildChoice(holder, ch);
  });

  // On/off switches stored straight in shop.design
  document.querySelectorAll("[data-design-flag]").forEach(box => {
    box.addEventListener("change", () => { shop.design[box.dataset.designFlag] = box.checked; changed(); });
  });

  // What the floating bar shows
  ShopConfig.BAR_ITEMS.forEach(it => {
    const label = document.createElement("label");
    label.className = "check chip-check";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.dataset.barItem = it.key;
    box.addEventListener("change", () => { shop.design.barItems[it.key] = box.checked; changed(); });
    label.append(box, " " + it.label);
    $("bar-items").appendChild(label);
  });

  // What goes into the ⋯ corner menu
  ShopConfig.MENU_ITEMS.forEach(it => {
    const label = document.createElement("label");
    label.className = "check chip-check";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.dataset.menuItem = it.key;
    box.addEventListener("change", () => { shop.design.menuItems[it.key] = box.checked; renderSectionList(); changed(); });
    label.append(box, " " + it.label);
    $("menu-items").appendChild(label);
  });

  $("f-announce").addEventListener("input", e => { shop.design.announce = e.target.value; changed(); });

  // Banner photo: shrink to 1400 px wide, then save as text like the other photos.
  $("f-banner-photo").addEventListener("change", async e => {
    const file = e.target.files[0];
    e.target.value = "";
    const err = $("banner-photo-error");
    err.hidden = true;
    if (!file) return;
    try {
      shop.design.bannerPhoto = await ImageTools.resize(file, 1400, 0.72);
      fillDesignForm();
      changed();
    } catch (ex) {
      err.textContent = ex.message;
      err.hidden = false;
    }
  });
  $("banner-photo-remove").addEventListener("click", () => {
    shop.design.bannerPhoto = "";
    fillDesignForm();
    changed();
  });

  $("layout-reset").addEventListener("click", () => {
    if (!confirm("Put the banner, bar, logo and product layout back to our suggestion for this kind of shop? Your products, text, colours, banner photo and announcement stay.")) return;
    shop.design = Object.assign(ShopConfig.designFor(shop.type), { bannerPhoto: shop.design.bannerPhoto, announce: shop.design.announce });
    fillDesignForm();
    changed();
  });
}
