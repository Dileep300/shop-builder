// seller-help.js
// Help for first-time sellers (LATER.md item 14) and the delivery/payment lines (item 17):
//  - a small "i" button next to fields that confuse people (country code, photos, prices),
//    which opens the help in a pop-up;
//  - live checks under WhatsApp and Instagram, with a link to test them;
//  - idea chips for the optional Delivery, Payment and Returns lines;
//  - "Ready to share?": a checklist above Download my shop.
// Uses `shop`, `$` and `changed` from app.js, only when called.

// ---------- tips next to fields ----------
// Key: the id of the field (or of the label-like heading). The tip text is written here,
// never typed by a seller, so it may hold simple HTML.
const SELLER_TIPS = {
  "f-name": "Use the same name as your Instagram or TikTok, so buyers know it is you. Short names fit better on phones.",
  "f-city": "Write the city or area buyers know, like <i>Jersey City</i>. Never put your home address on the page.",
  "f-banner": "Say what you sell and what makes it yours, in one line. For example: <i>Hand-poured soy candles, made to order.</i>",
  "f-about": "Who makes it, how, and one personal detail. For example: <i>I'm Priya. I pour every candle by hand in my kitchen in Edison and ship within 3 days.</i>",
  "logo-label": "A square picture works best: your logo, or a clear photo of your best product. Keep any words big, because it shows small.",
  "pe-photos-label": "Shoot by a window in daylight, on a plain background, and let the product fill the photo. Add one photo that shows the size, for example in a hand.",
  "pe-price-label": "Use the price you would say in a chat. If delivery costs extra, say so in the Delivery line (step 4).",
  "pe-details-label": "Answer the question buyers ask most: size, material, condition or care.",
  "f-ig": "Type only your username: the part after <b>instagram.com/</b>. You can also paste your profile link; we keep only the name.",
  "f-wa": "Start with your country code, then your number. Leave out the first 0 of a local number. Spaces, dashes and + are fine." +
    "<ul class=\"tip-codes\">" +
    "<li><b>US and Canada</b> 1 &nbsp;→&nbsp; 1 555 123 4567</li>" +
    "<li><b>India</b> 91 &nbsp;→&nbsp; 91 98765 43210</li>" +
    "<li><b>UK</b> 44 &nbsp;→&nbsp; 44 7700 900123 (not 07700)</li>" +
    "<li><b>UAE</b> 971 &nbsp;·&nbsp; <b>Australia</b> 61 &nbsp;·&nbsp; <b>Singapore</b> 65</li>" +
    "</ul>"
};

function labelFor(id) {
  return document.querySelector('label[for="' + id + '"]') || $(id);
}

// One shared pop-up for every field. A native <dialog> opened with showModal()
// dims the page behind it, keeps keyboard focus inside, and closes with Esc.
let infoDialog = null;
let infoOpener = null;

function getInfoDialog() {
  if (infoDialog) return infoDialog;
  const d = document.createElement("dialog");
  d.className = "info-pop";
  d.setAttribute("aria-labelledby", "info-pop-title");
  d.innerHTML =
    '<div class="info-pop-head"><h3 id="info-pop-title"></h3>' +
    '<button type="button" class="info-pop-close" aria-label="Close"><span aria-hidden="true">\u00d7</span></button></div>' +
    '<div class="info-pop-body" id="info-pop-body"></div>';
  d.querySelector(".info-pop-close").addEventListener("click", () => d.close());
  // A tap on the dimmed area outside the card closes it too.
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    document.documentElement.classList.remove("info-pop-open");
    if (infoOpener && document.contains(infoOpener)) infoOpener.focus();
    infoOpener = null;
  });
  document.body.appendChild(d);
  infoDialog = d;
  return d;
}

function openInfo(btn, title, html) {
  const d = getInfoDialog();
  d.querySelector("#info-pop-title").textContent = title;
  d.querySelector("#info-pop-body").innerHTML = html;
  infoOpener = btn;
  document.documentElement.classList.add("info-pop-open");
  if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  d.querySelector(".info-pop-close").focus();
}

// The label's own words, without live parts such as the photo count.
function labelText(label) {
  const copy = label.cloneNode(true);
  copy.querySelectorAll(".count").forEach(el => el.remove());
  return copy.textContent.replace(/\s+/g, " ").trim();
}

// Put a small "i" button right after the label. Tapping it opens the pop-up.
function addTip(id, html) {
  const label = labelFor(id);
  if (!label || label.closest(".label-row")) return;
  const row = document.createElement("div");
  row.className = "label-row";
  label.parentNode.insertBefore(row, label);
  row.appendChild(label);

  const title = labelText(label);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "info-btn";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-label", "More about " + title);
  btn.innerHTML = '<span aria-hidden="true">i</span>';
  btn.addEventListener("click", () => openInfo(btn, title, html));
  row.appendChild(btn);
}

Object.keys(SELLER_TIPS).forEach(id => addTip(id, SELLER_TIPS[id]));

// ---------- live checks under WhatsApp and Instagram ----------
const igCheck = document.createElement("p");
igCheck.className = "hint contact-check";
igCheck.id = "ig-check";
igCheck.hidden = true;
$("ig-error").after(igCheck);

function setCheck(el, html, warn) {
  el.hidden = !html;
  el.innerHTML = html || "";
  el.classList.toggle("warn", !!warn);
}

function helpEsc(v) {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// A 10-digit number is often a local number with the country code left out
// (5551234567 in the US, 9876543210 in India). It can be right, so this only warns.
function waLooksLocal(digits) { return digits.length === 10; }

function updateContactHelp() {
  if (!shop) return;
  const wa = ShopMessage.cleanWhatsapp(shop.contact.whatsapp.trim());
  if (!wa) setCheck($("wa-check"), "");
  else if (waLooksLocal(wa)) {
    setCheck($("wa-check"), "That is 10 digits. Is the country code missing? Put <b>1</b> in front for the US or Canada, or <b>91</b> for India.", true);
  } else {
    const url = ShopMessage.whatsappUrl(shop, "Hi! Testing my shop link.");
    setCheck($("wa-check"), "Buyers' chats will open with <b>+" + helpEsc(wa) + "</b>. " +
      '<a href="' + helpEsc(url) + '" target="_blank" rel="noopener noreferrer">Test my WhatsApp link</a>');
  }
  const ig = ShopMessage.cleanInstagram(shop.contact.instagram);
  setCheck(igCheck, ig ? 'Check it is you: <a href="' + helpEsc(ShopMessage.instagramProfileUrl(shop)) +
    '" target="_blank" rel="noopener noreferrer">open instagram.com/' + helpEsc(ig) + "</a>" : "");
}

// ---------- Delivery, Payment and Returns: placeholders and idea chips ----------
// A chip is greyed out once its words are already in the line.
const infoChipRefreshers = [];
document.querySelectorAll("[data-info]").forEach(input => {
  const f = ShopConfig.INFO_FIELDS.find(x => x.key === input.dataset.info);
  if (!f) return;
  input.placeholder = f.placeholder;
  input.maxLength = ShopConfig.INFO_MAX;
  const chips = document.createElement("div");
  chips.className = "idea-chips info-ideas";
  chips.setAttribute("role", "group");
  chips.setAttribute("aria-label", "Ideas for " + f.label);
  chips.innerHTML = '<span class="idea-label" aria-hidden="true">Tap to add:</span>';
  const refresh = () => {
    const now = input.value.toLowerCase();
    chips.querySelectorAll(".idea-chip").forEach(b => { b.disabled = now.includes(b.textContent.toLowerCase()); });
  };
  f.ideas.forEach(idea => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "idea-chip";
    b.textContent = idea;
    b.addEventListener("click", () => {
      const now = input.value.trim();
      if (now.toLowerCase().includes(idea.toLowerCase())) return;
      input.value = (now ? now + ", " + idea : idea).slice(0, ShopConfig.INFO_MAX);
      input.dispatchEvent(new Event("input", { bubbles: true }));   // app.js saves it
    });
    chips.appendChild(b);
  });
  input.after(chips);
  input.addEventListener("input", refresh);
  input.addEventListener("focus", refresh);
  infoChipRefreshers.push(refresh);
});

// ---------- Ready to share? ----------
function shareItem(ok, text, fixHref, optional, small) {
  const mark = ok ? "✓" : (optional ? "+" : "!");
  return `<li class="${ok ? "ok" : (optional ? "opt" : "todo")}"><span class="mark" aria-hidden="true">${mark}</span>
    <span class="check-text">${helpEsc(text)}${optional ? ' <span class="opt-word">(optional)</span>' : ""}${small ? `<small>${helpEsc(small)}</small>` : ""}</span>
    ${ok || !fixHref ? "" : `<a class="btn ghost small fix-btn" href="${fixHref}">${optional ? "Add" : "Fix"}</a>`}</li>`;
}

// "watch" -> "watches", "design" -> "designs"
function pluralOf(word) { return /(s|x|ch|sh)$/.test(word) ? word + "es" : word + "s"; }

function namesOf(list) {
  return list.slice(0, 3).map(p => p.name).join(", ") + (list.length > 3 ? " and " + (list.length - 3) + " more" : "");
}

function updateShareCheck() {
  if (!shop) return;
  const done = stepsDone();                      // app.js: the four main steps
  const items = ShopConfig.mainItems(shop);
  const word = typeWords();                      // app.js: "product" / "design"...
  const noPhoto = items.filter(p => !((p.photos && p.photos.length) || p.photo));
  const noPrice = items.filter(p => p.status !== "sold" && !(Number(p.price) > 0));
  const wa = ShopMessage.cleanWhatsapp(shop.contact.whatsapp.trim());
  const info = ShopConfig.infoLines(shop).length;
  const answered = ShopConfig.answeredFaq(shop).length;

  // [ok, required]
  const rows = [];
  const add = (ok, required, html) => rows.push({ ok, required, html });
  if (shop.isDemo) add(false, true, shareItem(false, "This is a made-up demo shop. Start your own shop before you share anything.", null, false));
  add(done.basics, true, shareItem(done.basics, done.basics ? "Shop name and About are written" : "Write your shop name and a few words About you", "#g-basics"));
  add(items.length > 0, true, shareItem(items.length > 0,
    items.length ? items.length + " " + (items.length === 1 ? word.item : pluralOf(word.item)) + " added" : "Add your first " + word.item, "#g-products"));
  if (items.length) {
    add(!noPhoto.length, true, shareItem(!noPhoto.length,
      noPhoto.length ? noPhoto.length + " without a photo" : "Every " + word.item + " has a photo", "#g-products", false, noPhoto.length ? namesOf(noPhoto) : ""));
    add(!noPrice.length, true, shareItem(!noPrice.length,
      noPrice.length ? noPrice.length + " still at $0" : "Every " + word.item + " has a price", "#g-products", false, noPrice.length ? namesOf(noPrice) : ""));
  }
  add(done.contact, true, shareItem(done.contact, done.contact ? "Buyers can message you" : "Add WhatsApp or Instagram so buyers can reach you", "#g-contact"));
  if (wa) add(!waLooksLocal(wa), true, shareItem(!waLooksLocal(wa),
    waLooksLocal(wa) ? "Check the country code on your WhatsApp number" : "WhatsApp number has a country code", "#g-contact"));
  add(!!(shop.city || "").trim(), false, shareItem(!!(shop.city || "").trim(), (shop.city || "").trim() ? "City shows under your name" : "Add your city", "#g-basics", !(shop.city || "").trim()));
  add(info > 0, false, shareItem(info > 0, info ? "Delivery and payment: " + info + " of 3 lines filled" : "Add delivery, payment and returns", "#g-contact", !info));
  add(answered > 0, false, shareItem(answered > 0, answered ? answered + " FAQ answer" + (answered === 1 ? "" : "s") + " on your page" : "Answer a few FAQ questions", "#g-faq", !answered));
  $("share-list").innerHTML = rows.map(r => r.html).join("");

  // The seller's own ticks
  document.querySelectorAll("[data-share-check]").forEach(box => { box.checked = !!shop.shareChecks[box.dataset.shareCheck]; });
  const testUrl = ShopMessage.whatsappUrl(shop, "Hi! Testing my shop link.") || ShopMessage.instagramProfileUrl(shop);
  $("share-test-row").hidden = !testUrl;
  if (testUrl) {
    $("share-test").href = testUrl;
    $("share-test").textContent = wa ? "open my WhatsApp chat" : "open my Instagram";
  }

  const ticks = Object.keys(shop.shareChecks);
  const required = rows.filter(r => r.required);
  const total = required.length + ticks.length;
  const ready = required.filter(r => r.ok).length + ticks.filter(k => shop.shareChecks[k]).length;
  const count = $("share-check-count");
  count.textContent = ready === total ? "Ready to share" : ready + " of " + total + " done";
  $("share-check").classList.toggle("ready", ready === total);
}

document.querySelectorAll("[data-share-check]").forEach(box => {
  box.addEventListener("change", () => {
    shop.shareChecks[box.dataset.shareCheck] = box.checked;
    changed();
  });
});

// Called by updateOnline() (online-ui.js) every time the shop changes.
function updateSellerHelp() {
  updateContactHelp();
  infoChipRefreshers.forEach(fn => fn());
  updateShareCheck();
}

if (shop && !$("builder").hidden) updateSellerHelp();
