// backup-ui.js
// The "Backup" part of the screen: storage meter, Export, Import.
// Uses `shop`, `$`, `fillForm`, `drawPreview`, `showBuilder` from app.js, only when called.

function updateMeter() {
  const u = ShopStore.usage();
  const pct = Math.round(u.fraction * 100);
  const bar = $("meter-bar");
  bar.style.width = Math.max(2, pct) + "%";
  bar.className = "meter-bar" + (pct >= 90 ? " danger" : pct >= 70 ? " warn" : "");
  const kb = Math.round(u.usedChars / 1000);
  let text = "Browser storage: about " + pct + "% used (" + kb + " KB of about 5,000 KB).";
  if (pct >= 90) text += " Almost full. Export a backup and remove some photos.";
  else if (pct >= 70) text += " Getting full. Export a backup soon.";
  $("meter-text").textContent = text;
}

function backupMessage(text, isError) {
  const el = $("backup-msg");
  el.textContent = text || "";
  el.className = isError ? "error" : "hint";
  el.hidden = !text;
}

function exportBackup() {
  const text = ShopStore.exportJson(shop);
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = ShopStore.backupFileName(shop);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  backupMessage("Backup downloaded as " + a.download + ". Keep it somewhere safe, like your email or cloud drive.");
}

async function importBackupFile(file) {
  backupMessage("");
  if (!file) return;
  const result = ShopStore.parseBackup(await file.text());
  if (!result.ok) { backupMessage(result.error, true); showImportMessageOnChooser(result.error); return; }

  const incoming = result.shop;
  const sentence = 'Replace your current shop with "' + incoming.name + '" (' + incoming.products.length +
    " products)? The shop you have now will be overwritten.";
  if (shop && !confirm(sentence)) return;

  const previous = shop;
  shop = incoming;
  const saved = ShopStore.saveShop(shop);
  if (!saved.ok) {
    shop = previous;
    backupMessage(saved.error, true);
    showImportMessageOnChooser(saved.error);
    return;
  }
  showBuilder();
  updateMeter();
  backupMessage('Imported "' + incoming.name + '".');
}

// On the first screen there is no backup message area, so use a simple alert.
function showImportMessageOnChooser(message) {
  if (!shop) alert(message);
}

function initBackupUi() {
  $("export-btn").addEventListener("click", exportBackup);
  const input = $("import-file");
  $("import-btn").addEventListener("click", () => input.click());
  $("import-btn-first").addEventListener("click", () => input.click());
  input.addEventListener("change", async e => {
    const file = e.target.files[0];
    e.target.value = "";
    await importBackupFile(file);
  });
}
