// message.js
// Everything about "Message seller": cleaning the seller's contact details,
// writing the message text, building the links, and the Copy button.
//
// Official behaviour (checked in the docs, December 2026):
//  - WhatsApp: https://wa.me/<number>?text=<url-encoded text> opens a chat with the
//    text already typed. The number is digits only, with the country code.
//    https://faq.whatsapp.com/5913398998672934
//  - Instagram: https://ig.me/m/<username> opens a chat with that account. The docs
//    describe no way to pre-fill text, and say ig.me links are not supported on
//    Instagram Web. So we also offer a Copy message button, plus a plain
//    https://www.instagram.com/<username>/ profile link as a fallback (it opens
//    everywhere; the buyer taps Message there).
//    https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/ig-me-links

const ShopMessage = (function () {
  // "+1 (555) 123-4567" -> "15551234567". Returns "" if it cannot be a real number.
  function cleanWhatsapp(raw) {
    const digits = String(raw || "").replace(/\D/g, "").replace(/^0+/, "");
    return digits.length >= 8 && digits.length <= 15 ? digits : "";
  }

  // "@myshop", "myshop", or "https://instagram.com/myshop/" -> "myshop".
  function cleanInstagram(raw) {
    let u = String(raw || "").trim();
    u = u.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "");
    u = u.split(/[/?#]/)[0];
    return /^[A-Za-z0-9._]{1,30}$/.test(u) ? u : "";
  }

  // How a product is named in a message to the seller: its code (WAT-003), which is
  // unique in the shop, so the seller never has to guess which piece the buyer means.
  // Products saved before codes existed fall back to the name in quotes.
  function ref(product) {
    return product.code ? product.code : "\"" + product.name + "\"";
  }

  // The message the buyer sends. With a product it mentions that product by its code.
  function text(shop, product) {
    const name = (shop.name || "").trim();
    if (product) {
      const price = ShopConfig.formatPrice(product.price);
      return "Hi! I'm interested in " + ref(product) +
        (price ? " (" + price + ")" : "") + (name ? " from " + name : "") + ". Is it still available?";
    }
    return "Hi" + (name ? " " + name : "") + "! I found your shop and have a question.";
  }

  // The message for a whole cart: one line per item (by code), the total, and the buyer's note.
  // verb is "order" for most shops and "book" for tattoos (from config page.cart).
  // howMany(p): how many of that item (1 when left out). More than one reads
  // "BAK-002 x 3 ($45, $15 each)".
  function orderText(shop, items, note, verb, howMany) {
    const count = p => (howMany ? howMany(p) : 1);
    const lines = items.map((p, i) => {
      const n = count(p), price = ShopConfig.formatPrice(p.price);
      return (i + 1) + ". " + ref(p) + (n > 1 ? " x " + n + " (" + ShopConfig.formatPrice(p.price * n) + ", " + price + " each)" : " (" + price + ")");
    });
    const total = items.reduce((sum, p) => sum + Number(p.price || 0) * count(p), 0);
    const name = (shop.name || "").trim();
    let msg = "Hi" + (name ? " " + name : "") + "! I'd like to " + (verb || "order") + ":\n" + lines.join("\n") +
      "\nTotal: " + ShopConfig.formatPrice(total);
    if (note && note.trim()) msg += "\nNote: " + note.trim();
    return msg + (verb === "book" ? "\nWhat dates do you have free?" : "\nIs everything still available?");
  }

  // Text for the Share button. There is no public shop link yet (see LATER.md),
  // so we share the item and the seller's WhatsApp or Instagram link instead.
  function shareText(shop, product) {
    const where = whatsappUrl(shop, text(shop, product)) || instagramProfileUrl(shop);
    return product.name + (product.code ? " [" + product.code + "]" : "") + " (" + ShopConfig.formatPrice(product.price) + ")" + ((shop.name || "").trim() ? " from " + shop.name.trim() : "") +
      (where ? ". Message the seller: " + where : "");
  }

  function whatsappUrl(shop, message) {
    const n = cleanWhatsapp(shop.contact.whatsapp);
    return n ? "https://wa.me/" + n + "?text=" + encodeURIComponent(message) : "";
  }

  function instagramUrl(shop) {
    const u = cleanInstagram(shop.contact.instagram);
    return u ? "https://ig.me/m/" + encodeURIComponent(u) : "";
  }

  // The seller's public profile page. Not a chat, but it opens on every device.
  function instagramProfileUrl(shop) {
    const u = cleanInstagram(shop.contact.instagram);
    return u ? "https://www.instagram.com/" + encodeURIComponent(u) + "/" : "";
  }

  async function copyText(value) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch (err) {
      // Older browsers: select a hidden box and use the old copy command.
      const box = document.createElement("textarea");
      box.value = value;
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.appendChild(box);
      box.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      box.remove();
      return ok;
    }
  }

  // One click listener on the shop area handles every "Copy message" button,
  // even after the page is redrawn.
  function bindCopy(root) {
    root.addEventListener("click", async e => {
      const btn = e.target.closest("[data-copy]");
      if (!btn || btn.closest("[data-send]")) return;   // cart buttons: buyer.js shows the progress
      const ok = await copyText(btn.dataset.copy);
      const old = btn.dataset.label || btn.textContent;
      btn.dataset.label = old;
      btn.textContent = ok ? "Copied! Paste it in the chat" : "Could not copy. Select and copy manually";
      setTimeout(() => { btn.textContent = old; }, 2500);
    });
  }

  return { cleanWhatsapp, cleanInstagram, ref, text, orderText, shareText, whatsappUrl, instagramUrl, instagramProfileUrl, copyText, bindCopy };
})();
