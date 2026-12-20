// export-csv.js
// "Download your data" on the dashboard: two CSV files a seller (or an analyst)
// can open in Excel, Google Sheets, or load into SQL or Python.
//
//  1. products CSV  - one row per product: main or extra item, price, status, photos, the type's
//     own fields (size, condition, style ...) and the clicks counted on this device.
//  2. activity CSV  - one row per day: views, carts, saves, messages, shares
//     counted on this device (see stats.js: this browser only, not real buyers yet).
//
// Safety: a cell that starts with = + - @ could run as a formula in a spreadsheet,
// so it gets a leading ' (the usual fix for "CSV injection").

const ShopExport = (function () {
  function cell(v) {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCsv(header, rows) {
    return [header].concat(rows).map(r => r.map(cell).join(",")).join("\r\n") + "\r\n";
  }

  function slug(shop) {
    return String(shop.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "shop";
  }
  function today() { return new Date().toISOString().slice(0, 10); }

  // One row per product. Field columns come from the shop type's config,
  // so a tattoo shop gets style/size/placement and a watch shop gets brand/condition.
  function productsCsv(shop) {
    const cfg = ShopConfig.PRODUCT_TYPES[shop.type];
    const fields = ShopConfig.fieldsFor(shop);
    // "Others" shops name their own details: use the name as the column ("detail_scent", not "c1").
    const column = f => cfg.custom ? "detail_" + (f.label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || f.key) : f.key;
    const stats = ShopStats.load();
    const header = ["product_id", "product_code", "name", "shop_type", "item_kind", "price", "status", "photo_count", "has_details"]
      .concat(fields.map(column))
      .concat(ShopStats.KINDS.map(k => k + "_clicks"));
    const rows = shop.products.map(p => {
      const counts = stats.byProduct[p.id] || {};
      const photos = Array.isArray(p.photos) ? p.photos.length : (p.photo ? 1 : 0);
      return [p.id, p.code || "", p.name, shop.type, p.extra ? "extra" : "main", Number(p.price) || 0, p.status === "sold" ? "sold" : "available",
        photos, (p.details || "").trim() ? "yes" : "no"]
        .concat(fields.map(f => (p.fields && p.fields[f.key]) || ""))
        .concat(ShopStats.KINDS.map(k => counts[k] || 0));
    });
    return toCsv(header, rows);
  }

  // One row per day that has any activity, oldest first.
  function activityCsv() {
    const d = ShopStats.load();
    const header = ["date"].concat(ShopStats.KINDS);
    const rows = Object.keys(d.days).sort().map(day => [day].concat(ShopStats.KINDS.map(k => d.days[day][k] || 0)));
    return toCsv(header, rows);
  }

  function download(name, text) {
    // The BOM helps Excel read names with accents or emoji correctly.
    const blob = new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return name;
  }

  function products(shop) { return download(slug(shop) + "-products-" + today() + ".csv", productsCsv(shop)); }
  function activity(shop) { return download(slug(shop) + "-activity-" + today() + ".csv", activityCsv()); }

  return { products, activity, productsCsv, activityCsv, cell };
})();
