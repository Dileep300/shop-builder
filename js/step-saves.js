// step-saves.js
// "Save this step": a Save button at the end of each editing step. Each press keeps a
// copy of the whole shop for a few days, so the seller can keep changing things and
// still go back to how it was when they pressed Save.
//
// The copies live in this browser's IndexedDB (not localStorage), so photos do not fill
// up the 5 MB the shop itself uses. Nothing is sent anywhere.
// Uses `shop`, `$`, `saveNow`, `showBuilder`, `typeWords`, `updateMeter` from app.js, only when called.

const ShopSaves = (function () {
  const DB_NAME = "shopbuilder-saves";
  const STORE = "saves";
  const KEEP_DAYS = 7;      // a save is kept this long, then removed
  const MAX_SAVES = 10;     // the oldest goes when there are more
  const DAY = 24 * 60 * 60 * 1000;

  let dbPromise = null;
  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no IndexedDB")); return; }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    dbPromise.catch(() => { dbPromise = null; });
    return dbPromise;
  }

  // Runs one request in a transaction and resolves with its result.
  function run(mode, fn) {
    return open().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req ? req.result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    }));
  }

  // All saves, newest first. Saves past their date are removed on the way.
  async function list() {
    const all = (await run("readonly", s => s.getAll())) || [];
    const now = Date.now();
    const old = all.filter(r => !(r.expiresAt > now));
    for (const r of old) await remove(r.id);
    return all.filter(r => r.expiresAt > now).sort((a, b) => b.savedAt - a.savedAt);
  }

  async function add(step, label, shopData) {
    const now = Date.now();
    const record = {
      step, label,
      shopName: String(shopData.name || "").trim(),
      isDemo: !!shopData.isDemo,
      savedAt: now,
      expiresAt: now + KEEP_DAYS * DAY,
      shop: JSON.parse(JSON.stringify(shopData))     // a copy, not the live object
    };
    record.id = await run("readwrite", s => s.add(record));
    const all = await list();
    for (const r of all.slice(MAX_SAVES)) await remove(r.id);
    return record;
  }

  function get(id) { return run("readonly", s => s.get(id)); }
  function remove(id) { return run("readwrite", s => s.delete(id)); }

  async function removeDemos() {
    const all = await list();
    for (const r of all.filter(r => r.isDemo)) await remove(r.id);
  }

  return { list, add, get, remove, removeDemos, KEEP_DAYS };
})();

// ---------- the editor part ----------

// The steps that get a Save button, in screen order. The label for products comes
// from the shop type ("Designs" for tattoos).
const SAVE_STEPS = [
  { key: "basics", label: "Basics" },
  { key: "products", label: null },
  { key: "look", label: "Look" },
  { key: "contact", label: "Contact" },
  { key: "layout", label: "Banner and layout" },
  { key: "sections", label: "Page sections" },
  { key: "faq", label: "FAQ questions" },
  { key: "backup", label: "Backup", noSave: true }
];
function stepLabel(key) {
  const s = SAVE_STEPS.find(x => x.key === key);
  if (!s) return "Step";
  return s.label || (shop ? typeWords().plural : "Products");
}

function saveTime(ms) {
  const d = new Date(ms);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  if (d.toDateString() === today.toDateString()) return "today " + time;
  if (d.toDateString() === yesterday.toDateString()) return "yesterday " + time;
  return d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }) + " " + time;
}
function daysLeft(ms) {
  const n = Math.max(1, Math.ceil((ms - Date.now()) / 86400000));
  return n === 1 ? "kept 1 more day" : "kept " + n + " more days";
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// Adds a Save bar to the end of each step.
function buildSaveBars() {
  SAVE_STEPS.forEach((step, i) => {
    if (step.noSave) return;
    const group = $("g-" + step.key);
    if (!group || group.querySelector(".step-save")) return;
    const bar = el("div", "step-save");
    const btn = el("button", "btn small step-save-btn");
    btn.type = "button";
    btn.dataset.step = step.key;
    const icon = el("span", "step-save-icon");
    icon.setAttribute("aria-hidden", "true");
    btn.append(icon, el("span", "step-save-text", "Save this step"));
    const msg = el("p", "step-save-msg");
    msg.setAttribute("aria-live", "polite");
    const next = SAVE_STEPS[i + 1];
    const link = el("a", "step-save-next");
    link.href = "#g-" + next.key;
    link.dataset.next = next.key;
    bar.append(btn, msg, link);
    group.appendChild(bar);
    btn.addEventListener("click", () => saveStep(step.key, bar));
  });
}

async function saveStep(key, bar) {
  if (!shop) return;
  const btn = bar.querySelector(".step-save-btn");
  const msg = bar.querySelector(".step-save-msg");
  clearTimeout(saveTimer);
  saveNow();                                    // the shop itself is saved too
  btn.disabled = true;
  try {
    const rec = await ShopSaves.add(key, stepLabel(key), shop);
    btn.classList.add("saved");
    btn.querySelector(".step-save-text").textContent = "Saved";
    msg.className = "step-save-msg";
    msg.textContent = "Saved " + saveTime(rec.savedAt) + ". Kept for " + ShopSaves.KEEP_DAYS +
      " days. Keep changing things; you can go back to this save under Saved steps.";
    setTimeout(() => {
      btn.classList.remove("saved");
      btn.querySelector(".step-save-text").textContent = "Save again";
    }, 1800);
    refreshStepSaves();
  } catch (err) {
    msg.className = "step-save-msg error";
    msg.textContent = "Could not save this step in this browser (it may be in private mode or full). Use Export backup under Backup instead.";
  } finally {
    btn.disabled = false;
  }
}

// Clears the "Saved" notes under each step (for a new or different shop).
function resetSaveBars() {
  document.querySelectorAll(".step-save").forEach(bar => {
    bar.querySelector(".step-save-text").textContent = "Save this step";
    bar.querySelector(".step-save-btn").classList.remove("saved");
    bar.querySelector(".step-save-msg").textContent = "";
    // The way on to the next step is always there.
    const link = bar.querySelector(".step-save-next");
    link.textContent = "Next: " + stepLabel(link.dataset.next) + " →";
  });
}

// One row in a list of saves.
function saveRow(rec, buttons) {
  const li = el("li", "save-row");
  const info = el("div", "save-info");
  const title = el("b", null, rec.label + (rec.shopName ? " · " + rec.shopName : ""));
  if (rec.isDemo) title.append(el("span", "save-demo", "Demo"));
  info.append(title, el("small", null, "Saved " + saveTime(rec.savedAt) + " · " + daysLeft(rec.expiresAt)));
  const actions = el("div", "save-actions");
  buttons.forEach(([text, cls, fn]) => {
    const b = el("button", "btn small " + cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    actions.appendChild(b);
  });
  li.append(info, actions);
  return li;
}

function savesMessage(text, isError) {
  const m = $("saves-msg");
  m.textContent = text || "";
  m.className = isError ? "error" : "hint";
  m.hidden = !text;
}

// Opens a save: the shop goes back to how it was. The shop as it is right now is
// saved first ("Before going back"), so going back can be undone.
async function openSave(id) {
  let rec;
  try { rec = await ShopSaves.get(id); } catch (err) { rec = null; }
  const restored = rec && ShopStore.sanitizeShop(rec.shop);    // never trust stored data
  if (!restored) { savesMessage("That save could not be opened. It may have expired.", true); refreshStepSaves(); return; }
  if (shop) {
    clearTimeout(saveTimer);
    saveNow();
    try { await ShopSaves.add("undo", "Before going back", shop); } catch (err) { /* still go back */ }
  }
  shop = restored;
  const saved = ShopStore.saveShop(shop);
  showBuilder();
  updateMeter();
  const group = $("g-" + rec.step);
  if (group && typeof ShopFold !== "undefined") ShopFold.show(group);
  if (group && group.scrollIntoView) group.scrollIntoView();
  savesMessage(saved.ok
    ? "Back to your " + rec.label + " save from " + saveTime(rec.savedAt) + ". Make your changes. What you had a moment ago is saved as \u201cBefore going back\u201d."
    : saved.error, !saved.ok);
}

async function deleteSave(id) {
  try { await ShopSaves.remove(id); } catch (err) { /* list shows what is left */ }
  refreshStepSaves();
}

// Draws the Saved steps list (editor) and the "Pick up where you left off" card (start screen).
async function refreshStepSaves() {
  let all = [];
  let works = true;
  try { all = await ShopSaves.list(); } catch (err) { works = false; }

  const list = $("saves-list");
  if (list) {
    list.textContent = "";
    $("saves-empty").textContent = works
      ? "Nothing saved yet. Press Save this step at the end of any step."
      : "Saving steps does not work in this browser (it may be in private mode). Use Export backup instead.";
    $("saves-empty").hidden = all.length > 0;
    all.forEach(rec => list.appendChild(saveRow(rec, [
      ["Go back to this", "outline", () => openSave(rec.id)],
      ["Delete", "ghost", () => deleteSave(rec.id)]
    ])));
  }

  // Start screen: only the seller's own shops, not demos.
  const card = $("resume-card");
  if (card) {
    const own = all.filter(r => !r.isDemo).slice(0, 3);
    card.hidden = own.length === 0;
    const rl = $("resume-list");
    rl.textContent = "";
    own.forEach(rec => rl.appendChild(saveRow(rec, [["Open", "", () => openSave(rec.id)]])));
  }
}

function initStepSaves() {
  buildSaveBars();
  refreshStepSaves();
}
initStepSaves();
