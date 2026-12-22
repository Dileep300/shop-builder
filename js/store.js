// store.js
// The ONLY file that reads, writes, checks, exports or imports saved data.
// Everything else calls ShopStore.loadShop() / ShopStore.saveShop() / etc.
// Later, to add a database and login, we rewrite the inside of these
// functions and the rest of the app does not change.

const ShopStore = (function () {
  const KEY = "shopbuilder.shop.v1";

  // Most browsers allow about 5 million characters per website. We assume the
  // cautious figure, so the meter warns early rather than late.
  const STORAGE_LIMIT_CHARS = 5000000;

  // Limits applied to anything we load or import.
  const MAX_BACKUP_CHARS = 8000000;
  const MAX_PRODUCTS = 100;
  const MAX_FAQ = ShopConfig.MAX_FAQ;
  const MAX_LOGO_CHARS = 200000;
  const MAX_PHOTO_CHARS = 600000;
  const MAX_BANNER_CHARS = 700000;

  // ---------- cleaning data ----------
  // Backup files come from outside, so we never trust them. sanitizeShop builds a
  // fresh shop and copies across ONLY known fields, after checking each one.
  function str(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function color(v, fallback) { return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback; }
  function image(v, maxChars) {
    return typeof v === "string" && v.length <= maxChars &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) ? v : "";
  }

  // Returns a clean shop, or null if the data cannot be a shop at all.
  function sanitizeShop(raw) {
    if (!raw || typeof raw !== "object" || !ShopConfig.PRODUCT_TYPES[raw.type]) return null;
    const shop = ShopConfig.createDefaultShop(raw.type);

    shop.name = str(raw.name, 40).trim() || shop.name;
    shop.logo = image(raw.logo, MAX_LOGO_CHARS);
    const c = raw.colors || {};
    shop.colors = {
      primary: color(c.primary, shop.colors.primary),
      background: color(c.background, shop.colors.background),
      text: color(c.text, shop.colors.text)
    };
    shop.font = ShopConfig.bodyFonts().some(f => f.name === raw.font) ? raw.font : shop.font;
    // Older shops had one font for everything: their headings keep using it.
    shop.headFont = ShopConfig.FONTS.some(f => f.name === raw.headFont) ? raw.headFont
      : (typeof raw.font === "string" && ShopConfig.FONTS.some(f => f.name === raw.font) ? shop.font : shop.headFont);
    if (typeof raw.bannerText === "string") shop.bannerText = str(raw.bannerText, 80);
    if (typeof raw.aboutText === "string") shop.aboutText = str(raw.aboutText, 600);
    shop.lookKept = raw.lookKept === true;
    shop.isDemo = raw.isDemo === true;   // a made-up demo shop, opened from a type tile
    // "Others" shops: what they sell, and the names of their own product details.
    shop.sellWhat = str(raw.sellWhat, 40);
    shop.city = str(raw.city, ShopConfig.CITY_MAX).trim();
    // Sizes set on the page: only known parts, only numbers, kept inside the limits.
    const sz = raw.sizes && typeof raw.sizes === "object" ? raw.sizes : {};
    shop.sizes = {};
    ShopConfig.RESIZE_PARTS.forEach(part => {
      const v = ShopConfig.cleanSize(sz[part.key]);
      if (v != null && v !== 1) shop.sizes[part.key] = v;
    });
    const cf = Array.isArray(raw.customFields) ? raw.customFields : [];
    shop.customFields = ShopConfig.CUSTOM_KEYS.map((k, i) => str(cf[i], 24));
    // Google Sheet with products and prices for the downloaded shop (only real Sheets links).
    shop.sheetUrl = typeof ShopSheet !== "undefined" && ShopSheet.isSheetLink(raw.sheetUrl) ? str(raw.sheetUrl, 300).trim() : "";
    // Google Form that counts order taps (order-taps.js); only a valid pre-filled link is kept.
    shop.tapsForm = typeof ShopTaps !== "undefined" && typeof raw.tapsForm === "string" && raw.tapsForm.length <= 1500 &&
      ShopTaps.isFormLink(raw.tapsForm) ? raw.tapsForm.trim() : "";

    if (Array.isArray(raw.faq)) {
      shop.faq = raw.faq.slice(0, MAX_FAQ)
        .filter(f => f && typeof f === "object")
        .map(f => ({ q: str(f.q, 120), a: str(f.a, 400) }));
    }

    const ct = raw.contact || {};
    shop.contact = { instagram: str(ct.instagram, 60), whatsapp: str(ct.whatsapp, 20) };
    // Optional delivery, payment and returns lines, shown as small badges to buyers.
    const inf = raw.info && typeof raw.info === "object" ? raw.info : {};
    ShopConfig.INFO_FIELDS.forEach(f => { shop.info[f.key] = str(inf[f.key], ShopConfig.INFO_MAX); });
    // The seller's own ticks in "Ready to share?" (things only they can check).
    const sc = raw.shareChecks && typeof raw.shareChecks === "object" ? raw.shareChecks : {};
    Object.keys(shop.shareChecks).forEach(k => { shop.shareChecks[k] = sc[k] === true; });

    // Sections: keep the saved order and on/off, ignore unknown ones, add any missing.
    const known = ShopConfig.SECTIONS.map(s => s.id);
    const seen = [];
    const sections = [];
    (Array.isArray(raw.sections) ? raw.sections : []).forEach(s => {
      if (s && known.includes(s.id) && !seen.includes(s.id)) {
        seen.push(s.id);
        sections.push({ id: s.id, enabled: s.enabled !== false });
      }
    });
    known.forEach(id => { if (!seen.includes(id)) sections.push({ id, enabled: true }); });
    shop.sections = sections;

    // Layout choices: only values listed in ShopConfig.DESIGN_CHOICES are kept.
    const d = raw.design && typeof raw.design === "object" ? raw.design : {};
    const design = ShopConfig.designFor(raw.type);
    ShopConfig.DESIGN_CHOICES.forEach(ch => {
      if (ch.options.some(o => o[0] === d[ch.key])) design[ch.key] = d[ch.key];
    });
    // Shops saved before product card styles existed keep the framed cards they had.
    if (raw.design && typeof raw.design === "object" && !("cards" in d)) design.cards = "framed";
    ["heroArt", "trust", "announcePin"].forEach(k => { if (typeof d[k] === "boolean") design[k] = d[k]; });
    design.bannerPhoto = image(d.bannerPhoto, MAX_BANNER_CHARS);
    design.announce = str(d.announce, 80);
    const bi = d.barItems && typeof d.barItems === "object" ? d.barItems : {};
    ShopConfig.BAR_ITEMS.forEach(it => { if (typeof bi[it.key] === "boolean") design.barItems[it.key] = bi[it.key]; });
    const mi = d.menuItems && typeof d.menuItems === "object" ? d.menuItems : {};
    ShopConfig.MENU_ITEMS.forEach(it => { if (typeof mi[it.key] === "boolean") design.menuItems[it.key] = mi[it.key]; });
    shop.design = design;

    // Products. Field keys must exist in some product type's config.
    const fieldKeys = [];
    Object.values(ShopConfig.PRODUCT_TYPES).forEach(t => t.fields.forEach(f => fieldKeys.push(f.key)));
    ShopConfig.CUSTOM_KEYS.forEach(k => fieldKeys.push(k));
    const products = [];
    (Array.isArray(raw.products) ? raw.products : []).slice(0, MAX_PRODUCTS).forEach((p, i) => {
      if (!p || typeof p !== "object") return;
      const name = str(p.name, 60).trim();
      const price = Number(p.price);
      if (!name || !isFinite(price) || price < 0 || price > 10000000) return;
      // Photos: a list (newest backups) or one "photo" (older backups). The first is the cover.
      const photos = (Array.isArray(p.photos) ? p.photos : [p.photo])
        .map(ph => image(ph, MAX_PHOTO_CHARS)).filter(Boolean).slice(0, ShopConfig.MAX_PHOTOS);
      const fields = {};
      fieldKeys.forEach(k => { if (p.fields && typeof p.fields[k] === "string") fields[k] = str(p.fields[k], 60); });
      const extra = p.extra === true;   // an extra item (strap, care kit...): no type details
      products.push({
        id: str(p.id, 40) || "p" + i,
        code: ShopConfig.cleanCode(p.code),   // checked for repeats below
        name: name,
        price: price,
        status: p.status === "sold" ? "sold" : "available",
        photos: photos,
        photo: photos[0] || "",      // the cover, kept so older code and backups still work
        details: str(p.details, 500),
        fields: extra ? {} : fields,
        extra: extra
      });
    });
    shop.products = products;
    ShopConfig.fillCodes(shop);   // every product gets its own code, never repeated
    return shop;
  }

  // ---------- load / save ----------
  // Returns the saved shop, or null if nothing is saved (or the data is broken).
  function loadShop() {
    try {
      const text = localStorage.getItem(KEY);
      return text ? sanitizeShop(JSON.parse(text)) : null;
    } catch (err) {
      console.error("Could not load shop:", err);
      return null;
    }
  }

  // Returns { ok: true } or { ok: false, error: "..." }.
  // It never throws, so the app can show a friendly message instead of crashing.
  function saveShop(shop) {
    // Safety net: whatever changed the products, every one leaves here with its own code.
    if (shop && Array.isArray(shop.products)) ShopConfig.fillCodes(shop);
    try {
      localStorage.setItem(KEY, JSON.stringify(shop));
      return { ok: true };
    } catch (err) {
      const full = err && (err.name === "QuotaExceededError" || err.code === 22);
      return {
        ok: false,
        error: full
          ? "Browser storage is full. Remove a photo or product and try again."
          : "Could not save: " + err.message
      };
    }
  }

  function clearShop() {
    localStorage.removeItem(KEY);
  }

  // How full is browser storage? (key + value characters, against the cautious limit)
  function usage() {
    let used = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        used += k.length + (localStorage.getItem(k) || "").length;
      }
    } catch (err) { /* ignore */ }
    return { usedChars: used, limitChars: STORAGE_LIMIT_CHARS, fraction: Math.min(1, used / STORAGE_LIMIT_CHARS) };
  }

  // ---------- backup files ----------
  // Text for the backup file.
  function exportJson(shop) {
    return JSON.stringify({
      app: "shop-builder",
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      shop: shop
    }, null, 2);
  }

  // A friendly file name like "old-hours-backup-2026-12-17.json".
  function backupFileName(shop) {
    const slug = String(shop.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "shop";
    return slug + "-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  }

  // Reads backup text. Returns { ok: true, shop } or { ok: false, error }.
  function parseBackup(text) {
    if (typeof text !== "string" || text.length > MAX_BACKUP_CHARS) {
      return { ok: false, error: "That file is too big to be a Shop Builder backup." };
    }
    let data;
    try { data = JSON.parse(text); }
    catch (err) { return { ok: false, error: "That file is not a Shop Builder backup (it could not be read)." }; }
    if (!data || data.app !== "shop-builder" || !data.shop) {
      return { ok: false, error: "That file is not a Shop Builder backup." };
    }
    const shop = sanitizeShop(data.shop);
    if (!shop) return { ok: false, error: "The backup has no valid shop in it." };
    return { ok: true, shop: shop };
  }

  return { loadShop, saveShop, clearShop, usage, exportJson, backupFileName, parseBackup, sanitizeShop };
})();
