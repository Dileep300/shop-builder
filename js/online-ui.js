// online-ui.js
// The "Put your shop online" part of the editor (Extras, step 9):
//  - Download my shop (download.js), ready once the four main steps are done;
//  - the optional Google Sheet link for prices (sheet.js);
//  - the "How to put your shop online" steps, shown after a download.
// Uses `shop`, `$` and `changed` from app.js, only when called.

const STEP_NAMES = { basics: "Basics", products: "Products", look: "Look", contact: "Contact" };

// Called by updateProgress() in app.js whenever the shop changes.
function updateOnline(done) {
  if (!shop) return;
  const left = Object.keys(done).filter(k => !done[k]).map(k => STEP_NAMES[k]);
  $("dl-wait").hidden = left.length === 0;
  $("dl-wait-list").textContent = left.join(", ");
  $("dl-btn").disabled = left.length > 0;
  const input = $("f-sheet");
  if (document.activeElement !== input) input.value = shop.sheetUrl || "";
  $("sheet-remove").hidden = !shop.sheetUrl;
  if (shop.sheetUrl) $("sheet-box").open = true;
  const taps = $("f-taps");
  if (document.activeElement !== taps) taps.value = shop.tapsForm || "";
  $("taps-remove").hidden = !shop.tapsForm;
  if (shop.tapsForm) $("taps-box").open = true;
  if (typeof updateSellerHelp === "function") updateSellerHelp();   // seller-help.js: tips and Ready to share?
}

function sizeText(bytes) {
  return bytes >= 1000000 ? (bytes / 1000000).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1000)) + " KB";
}

function sheetMessage(text, isError) {
  const el = $("sheet-msg");
  el.textContent = text;
  el.className = isError ? "error" : "hint";
}

// ---- Google Sheet link ----
$("f-sheet").addEventListener("input", () => {
  const v = $("f-sheet").value.trim();
  if (!v) { shop.sheetUrl = ""; sheetMessage("", false); changed(); return; }
  if (ShopSheet.isSheetLink(v)) {
    shop.sheetUrl = v.slice(0, 300);
    sheetMessage("Link saved. Press Check my sheet to test it.", false);
    changed();
  } else {
    sheetMessage("That does not look like a Google Sheets link. It starts with https://docs.google.com/spreadsheets/", true);
  }
});

$("sheet-remove").addEventListener("click", () => {
  shop.sheetUrl = "";
  $("f-sheet").value = "";
  sheetMessage("Link removed. Your download will use the products from this editor.", false);
  changed();
  $("f-sheet").focus();
});

$("sheet-check").addEventListener("click", async () => {
  const link = $("f-sheet").value.trim();
  if (!ShopSheet.isSheetLink(link)) { sheetMessage("Paste your Google Sheet link first.", true); return; }
  const btn = $("sheet-check");
  btn.disabled = true;
  sheetMessage("Reading your sheet…", false);
  const r = await ShopSheet.fetchProducts(shop, link);
  btn.disabled = false;
  if (!r.ok) { sheetMessage(r.error, true); return; }
  const sold = r.products.filter(p => p.status === "sold").length;
  const n = r.products.length;
  sheetMessage("It works. Found " + n + " product" + (n === 1 ? "" : "s") + (sold ? " (" + sold + " sold)" : "") +
    ". Your online shop will show what the sheet says. Changes can take a few minutes to show.", false);
});

$("sheet-csv").addEventListener("click", () => {
  const blob = new Blob([ShopSheet.starterCsv(shop)], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = ShopDownload.fileName(shop).replace(/-shop\.zip$/, "-products.csv");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  sheetMessage("Downloaded " + a.download + ". Next, import it into a new Google Sheet.", false);
});

// ---- Order taps: the seller's Google Form (order-taps.js) ----
function tapsMessage(text, isError) {
  const el = $("taps-msg");
  el.textContent = text;
  el.className = isError ? "error" : "hint";
}

$("f-taps").addEventListener("input", () => {
  const v = $("f-taps").value.trim();
  if (!v) { shop.tapsForm = ""; tapsMessage("", false); changed(); return; }
  const r = ShopTaps.parse(v);
  if (!r.ok) { tapsMessage(r.error, true); return; }
  shop.tapsForm = v;
  tapsMessage("Link saved" + (r.fields.channel ? "" : " (no channel answer, so the app will not be recorded)") +
    ". Press Send a test row to check it.", false);
  changed();
});

$("taps-remove").addEventListener("click", () => {
  shop.tapsForm = "";
  $("f-taps").value = "";
  tapsMessage("Link removed. Your download will not count order taps.", false);
  changed();
  $("f-taps").focus();
});

$("taps-test").addEventListener("click", () => {
  const r = ShopTaps.parse($("f-taps").value);
  if (!r.ok) { tapsMessage(r.error, true); return; }
  const n = ShopTaps.send($("f-taps").value, [{ action: "test", code: "TEST-001", channel: "editor", cart: "test" }], true);
  tapsMessage(n ? "Sent. Open your form's Responses tab: a row with action \"test\" should show within a minute. Delete it from the sheet afterwards. No row? Check steps 1 and 2."
    : "Your browser could not send it. Check your internet connection and try again.", !n);
});

// ---- Download my shop ----
$("dl-btn").addEventListener("click", async () => {
  const btn = $("dl-btn");
  if (btn.disabled) return;
  btn.disabled = true;
  btn.classList.add("busy");
  $("dl-error").hidden = true;
  try {
    const r = await ShopDownload.download(shop, text => { $("dl-msg").textContent = text; });
    const t = r.totals;
    let text = "Downloaded " + r.name + " (" + sizeText(r.size) + ").";
    if (t.count) text += " " + t.count + " photo" + (t.count === 1 ? "" : "s") + " shrunk from " + sizeText(t.before) + " to " + sizeText(t.after) + ".";
    $("dl-msg").textContent = text;
    $("go-online").hidden = false;
    $("go-online").scrollIntoView({ behavior: "smooth", block: "start" });
    $("go-online").focus({ preventScroll: true });
  } catch (err) {
    console.error(err);
    $("dl-msg").textContent = "";
    $("dl-error").textContent = (err && err.message) || "Something went wrong. Please try again.";
    $("dl-error").hidden = false;
  } finally {
    btn.classList.remove("busy");
    btn.disabled = false;
  }
});

// The editor may already be open (app.js runs first), so fill this part in now.
if (shop && !$("builder").hidden) updateProgress();
