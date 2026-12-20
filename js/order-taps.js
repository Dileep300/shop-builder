// order-taps.js
// Optional: count which products buyers order or ask about, in the SELLER's own
// free Google Form (and the Google Sheet linked to it). No server, nothing to pay.
//
// How it works:
//  - The seller makes a Google Form with four short-answer questions named
//    action, code, channel and cart, and pastes the form's "pre-filled link" in
//    the editor. In that link the seller typed the words themselves as answers
//    (action, code, ...), so we can tell which entry.123 box is which.
//  - On the DOWNLOADED shop (shop-page.js), when a buyer taps a WhatsApp or
//    Instagram button, we send one small row per product to the form:
//      action  = "message" (asked about one product or the shop) or "order" (sent the cart)
//      code    = the product code, like WAT-003 ("SHOP" for a general message)
//      channel = whatsapp, instagram or instagram-copy
//      cart    = a random cart number, so the rows of one order stay together
//  - NOTHING about the buyer is sent: no name, phone number, message text,
//    location or device id. The shop page says so in its footer.
//  - Buyers whose browser asks sites not to track them (Global Privacy Control or
//    Do Not Track) are not counted.
//  - The editor's live preview never sends anything (only shop-page.js binds this),
//    so the seller's own clicks while building do not count.
//
// Sending to a Google Form's "formResponse" address from a web page is widely used,
// but it is not an official Google API, so Google could change it (see LATER.md #10).
// We use navigator.sendBeacon, which still finishes when the WhatsApp link opens and
// the page goes away. The answer from Google cannot be read (no CORS), so the editor's
// "Send a test tap" asks the seller to look in the form's Responses tab.

const ShopTaps = (function () {
  const NAMES = ["action", "code", "channel", "cart"];
  const MAX_ROWS = 25;            // a cart with more items than this sends the first 25
  const REPEAT_MS = 30000;        // the same tap again within 30 seconds is not counted twice
  const recent = {};

  // Read the seller's pre-filled link. Returns { ok, post, fields } or { ok: false, error }.
  function parse(raw) {
    const value = String(raw || "").trim();
    if (!value) return { ok: false, error: "Paste your form's pre-filled link first." };
    if (/^https?:\/\/forms\.gle\//i.test(value)) {
      return { ok: false, error: "Short forms.gle links do not work here. Use Get pre-filled link in the form's ⋮ menu; that link starts with https://docs.google.com/forms/d/e/" };
    }
    let u;
    try { u = new URL(value); } catch (e) { return { ok: false, error: "That is not a link. It should start with https://docs.google.com/forms/d/e/" }; }
    const m = u.pathname.match(/^\/forms(?:\/u\/\d+)?\/d\/e\/([A-Za-z0-9_-]{20,120})\/(?:viewform|formResponse)$/);
    if (u.protocol !== "https:" || u.hostname !== "docs.google.com" || !m) {
      return { ok: false, error: "That does not look like a Google Form pre-filled link. It starts with https://docs.google.com/forms/d/e/" };
    }
    const fields = {};
    u.searchParams.forEach((v, k) => {
      const name = v.trim().toLowerCase();
      if (/^entry\.\d{1,15}$/.test(k) && NAMES.includes(name) && !fields[name]) fields[name] = k;
    });
    if (!fields.action || !fields.code) {
      const missing = ["action", "code"].filter(n => !fields[n]).join(" and ");
      return { ok: false, error: "The link has no answer that says " + missing + ". In Get pre-filled link, type the words action, code, channel and cart as the answers, then copy the link again." };
    }
    return { ok: true, post: "https://docs.google.com/forms/d/e/" + m[1] + "/formResponse", fields };
  }

  function isFormLink(raw) { return parse(raw).ok; }

  // The buyer's browser asks sites not to track them.
  function optedOut() {
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1";
  }

  // A random cart number like "c7k2qp", made in the browser. Not linked to the buyer.
  function cartId() {
    const a = crypto.getRandomValues(new Uint8Array(4));
    return "c" + Array.from(a, b => b.toString(36).padStart(2, "0")).join("").slice(0, 6);
  }

  // Keep values short and plain: letters, digits, space and - _ . only.
  function clean(v) { return String(v == null ? "" : v).replace(/[^\w .-]/g, "").trim().slice(0, 40); }

  // Send rows to the form. force = true for the seller's own test (skips the opt-out check).
  // Returns how many rows were handed to the browser to send.
  function send(link, rows, force) {
    const f = parse(link);
    if (!f.ok || (!force && optedOut())) return 0;
    let n = 0;
    rows.slice(0, MAX_ROWS).forEach(r => {
      const body = new URLSearchParams();
      NAMES.forEach(name => {
        const v = clean(r[name]);
        if (f.fields[name] && v) body.append(f.fields[name], v);
      });
      let queued = false;
      try { queued = !!(navigator.sendBeacon && navigator.sendBeacon(f.post, body)); } catch (e) { queued = false; }
      if (!queued) {
        try { fetch(f.post, { method: "POST", mode: "no-cors", body, keepalive: true }).catch(() => {}); queued = true; } catch (e) { /* offline or blocked */ }
      }
      if (queued) n++;
    });
    return n;
  }

  function seenRecently(key) {
    const now = Date.now();
    Object.keys(recent).forEach(k => { if (now - recent[k] > REPEAT_MS) delete recent[k]; });
    if (recent[key]) return true;
    recent[key] = now;
    return false;
  }

  // Which app a button opens.
  function channelOf(el) {
    if (el.matches("[data-copy]")) return "instagram-copy";
    const href = el.getAttribute("href") || "";
    if (/^https:\/\/wa\.me\//i.test(href)) return "whatsapp";
    if (/^https:\/\/ig\.me\//i.test(href)) return "instagram";
    // The profile link (footer, and "Chat not opening?" under Instagram buttons) counts as Instagram too.
    if (/^https:\/\/(www\.)?instagram\.com\//i.test(href)) return "instagram";
    return "";
  }

  // What one tap should send, or [] if it should not count. Exported for tests.
  function rowsForTap(shop, el) {
    const channel = channelOf(el);
    if (!channel) return [];
    if (el.closest("[data-send]")) {
      // In the cart, "Open Instagram chat" comes after "Copy order", which already counted.
      if (channel === "instagram") return [];
      const items = ShopBuyer.cartItems(shop);
      if (!items.length) return [];
      const key = "order|" + items.map(p => p.id).join(",");
      if (seenRecently(key)) return [];
      const cart = cartId();
      return items.map(p => ({ action: "order", code: p.code || "NO-CODE", channel, cart }));
    }
    const open = ShopBuyer.ui.overlay;
    const p = open && open.kind === "product" ? shop.products.find(x => x.id === open.id) : null;
    const code = p ? (p.code || "NO-CODE") : "SHOP";
    if (seenRecently("message|" + code)) return [];   // "Message on Instagram" + "Copy message" = one ask
    return [{ action: "message", code, channel }];
  }

  // Watch the downloaded shop page. Runs in the capture phase, before buyer.js
  // handles the click, so the cart still holds what is being sent.
  function bind(root, getShop) {
    root.addEventListener("click", e => {
      const shop = getShop();
      if (!shop || !shop.tapsForm) return;
      const el = e.target.closest("a.mbtn, button.mbtn[data-copy], .foot-links a, .ig-fallback a");
      if (!el) return;
      const rows = rowsForTap(shop, el);
      if (rows.length) send(shop.tapsForm, rows, false);
    }, true);
  }

  return { NAMES, parse, isFormLink, optedOut, send, rowsForTap, bind };
})();
