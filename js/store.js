// store.js
// The ONLY file that reads or writes saved data.
// Everything else calls ShopStore.loadShop() / ShopStore.saveShop().
// Later, to add a database and login, we rewrite the inside of these
// functions and the rest of the app does not change.

const ShopStore = (function () {
  const KEY = "shopbuilder.shop.v1";

  // Returns the saved shop, or null if nothing is saved (or the data is broken).
  function loadShop() {
    try {
      const text = localStorage.getItem(KEY);
      return text ? JSON.parse(text) : null;
    } catch (err) {
      console.error("Could not load shop:", err);
      return null;
    }
  }

  // Returns { ok: true } or { ok: false, error: "..." }.
  // It never throws, so the app can show a friendly message instead of crashing.
  function saveShop(shop) {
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

  return { loadShop, saveShop, clearShop };
})();
