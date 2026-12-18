// config.js
// ALL the differences between product types live here, as data.
// The rest of the code never says "if watches ...": it just reads this file.
// To add a new product type, add one entry to PRODUCT_TYPES. Nothing else changes.

const ShopConfig = {
  // The fields each product type asks for.
  // input: "text" | "number" | "select"
  PRODUCT_TYPES: {
    watches: {
      // How the buyer page looks and talks for this type (see render.js).
      // look: "boutique" | "studio" | "modern". cardFields: shown under the name on a card.
      // filterField: its values become the filter buttons above the products.
      page: { look: "boutique", eyebrow: "Fine watches", collection: "The collection", about: "Our story",
              cardFields: ["brand", "year"], filterField: "condition" },
      label: "Watches",
      itemName: "watch",              // one product, in the editor ("Add a watch")
      theme: { colors: { primary: "#1f3a34", background: "#faf7f2", text: "#232323" }, font: "Playfair Display" },
      fields: [
        { key: "brand", label: "Brand", input: "text" },
        { key: "year", label: "Year", input: "number" },
        { key: "condition", label: "Condition", input: "select",
          options: ["New", "Like new", "Good", "Fair", "For parts"] }
      ],
      defaultBanner: "Hand-picked vintage watches",
      sample: { name: "Tidewater Diver", price: 180,
                fields: { brand: "Tidewater", year: "1974", condition: "Good" } }
    },
    clothing: {
      page: { look: "modern", eyebrow: "Clothing", collection: "New in", about: "About us",
              cardFields: ["size", "condition"], filterField: "size" },
      label: "Clothing",
      itemName: "item",
      theme: { colors: { primary: "#7a4b8c", background: "#fbf8fb", text: "#231f26" }, font: "Poppins" },
      fields: [
        { key: "size", label: "Size", input: "select",
          options: ["XS", "S", "M", "L", "XL", "XXL"] },
        { key: "condition", label: "Condition", input: "select",
          options: ["New", "Like new", "Good", "Fair"] }
      ],
      defaultBanner: "Thrifted and pre-loved clothing",
      sample: { name: "Denim jacket", price: 35,
                fields: { size: "M", condition: "Like new" } }
    },
    shoes: {
      page: { look: "modern", eyebrow: "Shoes", collection: "Fresh pairs", about: "About us",
              cardFields: ["brand", "size"], filterField: "brand" },
      label: "Shoes",
      itemName: "pair",
      theme: { colors: { primary: "#1d4e89", background: "#f7f9fc", text: "#1a1f29" }, font: "Montserrat" },
      fields: [
        { key: "size", label: "Size (US)", input: "number" },
        { key: "brand", label: "Brand", input: "text" },
        { key: "condition", label: "Condition", input: "select",
          options: ["New", "Like new", "Good", "Fair"] }
      ],
      defaultBanner: "Clean sneakers, fair prices",
      sample: { name: "Canvas high-tops", price: 45,
                fields: { size: "9", brand: "Northpeak", condition: "Good" } }
    },
    tattoos: {
      page: { look: "studio", eyebrow: "Tattoo studio", collection: "Flash sheet", about: "The artist",
              cardFields: ["style", "placement"], filterField: "style",
              cart: { title: "Booking list", add: "Add to booking", added: "Added",
                      send: "Send booking request", verb: "book" } },
      label: "Tattoos",
      itemName: "design",
      theme: { colors: { primary: "#151313", background: "#f6f1e7", text: "#1d1a17" }, font: "Space Mono" },
      productsHeading: "Designs",    // what the shop page calls this type's products
      fields: [
        { key: "style", label: "Style", input: "select",
          options: ["Fine line", "Traditional", "Neo-traditional", "Blackwork", "Realism",
                    "Lettering", "Geometric", "Watercolour"] },
        // The four fields below have a "price" list: they drive the suggested price.
        // "base" = a starting price in dollars, "times" = a multiplier on top of it.
        { key: "tsize", label: "Size", input: "select", price: "base",
          options: ["Tiny (under 2 in)", "Small (2 to 4 in)", "Medium (4 to 6 in)", "Large (6 to 10 in)",
                    "Extra large (over 10 in)", "Half sleeve", "Full sleeve"],
          prices: [80, 150, 250, 450, 700, 1200, 2200] },
        { key: "placement", label: "Body area", input: "select", price: "times",
          options: ["Forearm", "Upper arm", "Calf", "Thigh", "Wrist", "Back", "Chest",
                    "Ankle", "Foot", "Hand or fingers", "Neck", "Ribs"],
          prices: [1, 1, 1, 1, 1.05, 1.05, 1.15, 1.1, 1.2, 1.25, 1.25, 1.3] },
        { key: "ink", label: "Ink", input: "select", price: "times",
          options: ["Black only", "Black and grey", "One accent colour", "Full colour"],
          prices: [1, 1.1, 1.2, 1.35] },
        { key: "detail", label: "Detail level", input: "select", price: "times",
          options: ["Simple", "Medium", "Highly detailed"],
          prices: [1, 1.25, 1.6] },
        { key: "hours", label: "Hours in the chair", input: "number" }
      ],
      priceHint: "Tattoo prices usually depend on size, body area, ink and detail. " +
        "Fill those in and the shop suggests a price you can use or change.",
      detailsLabel: "Notes for the buyer",
      defaultBanner: "Custom and flash tattoos, booked by message",
      sample: { name: "Moth flash", price: 180,
                fields: { style: "Blackwork", tsize: "Small (2 to 4 in)", placement: "Forearm",
                          ink: "Black only", detail: "Medium", hours: "2" } }
    },
    general: {
      page: { look: "modern", eyebrow: "Shop", collection: "Shop", about: "About us",
              cardFields: [], filterField: "" },
      label: "General",
      itemName: "product",
      fields: [],
      detailsLabel: "Description",   // the big text box is this type's description
      defaultBanner: "Small shop, big finds",
      sample: { name: "Ceramic mug", price: 12, fields: {},
                details: "Hand-glazed, holds 350 ml." }
    }
  },

  // The page sections. Order here = default order on the page.
  SECTIONS: [
    { id: "banner", label: "Banner" },
    { id: "products", label: "Products" },
    { id: "about", label: "About" },
    { id: "faq", label: "FAQ" },
    { id: "contact", label: "Contact" }
  ],

  // ---- Banner and layout choices (editor section "Layout") ----
  // Every choice the seller can make about how the page is laid out. The editor
  // builds its buttons from this list and store.js checks saved values against it,
  // so adding an option here is all it takes. "auto" = what the shop type does.
  DESIGN_CHOICES: [
    { key: "banner", label: "Banner style", visual: true, options: [
      ["solid", "Solid colour"], ["gradient", "Gradient"], ["photo", "Photo"], ["light", "Light"]] },
    { key: "align", label: "Banner text", options: [["center", "Centred"], ["left", "Left"]] },
    { key: "height", label: "Banner height", options: [["compact", "Compact"], ["normal", "Normal"], ["tall", "Tall"]] },
    { key: "bar", label: "Floating bar style", options: [["glass", "Frosted"], ["solid", "Shop colour"], ["plain", "Plain"]] },
    { key: "logo", label: "Logo placement", visual: true, options: [
      ["both", "Bar and banner"], ["bar", "Bar only"], ["banner", "Banner only"], ["none", "Hidden"]] },
    { key: "logoShape", label: "Logo shape", options: [["circle", "Circle"], ["rounded", "Rounded"], ["square", "Square"]] },
    { key: "photoShape", label: "Product photo shape", options: [
      ["auto", "Auto"], ["square", "Square"], ["portrait", "Tall"], ["landscape", "Wide"]] },
    { key: "phoneCols", label: "Products per row on phones", options: [["2", "Two"], ["1", "One, bigger"]] },
    { key: "buttons", label: "Button shape", options: [["auto", "Auto"], ["pill", "Pill"], ["rounded", "Rounded"], ["square", "Square"]] },
    { key: "look", label: "Page style", options: [
      ["auto", "Auto (by shop type)"], ["boutique", "Boutique"], ["studio", "Studio"], ["modern", "Modern"]] }
  ],
  // What the floating bar at the top of the page can show (on/off each).
  BAR_ITEMS: [
    { key: "logo", label: "Logo" }, { key: "name", label: "Shop name" }, { key: "search", label: "Search button" },
    { key: "message", label: "Message button" }, { key: "saved", label: "Saved items" }, { key: "cart", label: "Cart" }
  ],
  // A brand-new shop starts with these (the page looks exactly as it did before).
  DESIGN_DEFAULTS: {
    banner: "solid", align: "center", height: "normal", bar: "glass", logo: "both", logoShape: "circle",
    photoShape: "auto", phoneCols: "2", buttons: "auto", look: "auto",
    heroArt: true,         // product photos beside the banner title (boutique and studio looks)
    trust: true,           // the strip of facts under the banner
    bannerPhoto: "",       // the seller's own banner photo; empty = use the first product photo
    announce: "",          // one short line at the very top, like "Free delivery this week"
    announcePin: true,     // keep that line on screen while scrolling (inside the floating bar)
    barItems: { logo: true, name: true, search: false, message: false, saved: true, cart: true }
  },
  designDefaults() { return JSON.parse(JSON.stringify(ShopConfig.DESIGN_DEFAULTS)); },

  // Ready-made colour sets the seller can pick with one tap (Look section).
  THEMES: [
    { name: "Forest", colors: { primary: "#1f3a34", background: "#faf7f2", text: "#232323" } },
    { name: "Ink", colors: { primary: "#151313", background: "#f6f1e7", text: "#1d1a17" } },
    { name: "Clay", colors: { primary: "#b4532a", background: "#fdf6ef", text: "#2a1d16" } },
    { name: "Ocean", colors: { primary: "#1d4e89", background: "#f7f9fc", text: "#1a1f29" } },
    { name: "Plum", colors: { primary: "#7a4b8c", background: "#fbf8fb", text: "#231f26" } },
    { name: "Night", colors: { primary: "#e0b354", background: "#16181d", text: "#f2efe8" } }
  ],

  // A small fixed list of free Google Fonts.
  FONTS: [
    { name: "Inter", css: "'Inter', sans-serif" },
    { name: "Poppins", css: "'Poppins', sans-serif" },
    { name: "Montserrat", css: "'Montserrat', sans-serif" },
    { name: "Playfair Display", css: "'Playfair Display', serif" },
    { name: "Lora", css: "'Lora', serif" },
    { name: "Space Mono", css: "'Space Mono', monospace" }
  ],

  // Most FAQ questions a shop can have (used by the editor and by import checks).
  MAX_FAQ: 8,

  CURRENCY: "$",

  // 12 -> "$12", 12.5 -> "$12.50"
  formatPrice(value) {
    const n = Number(value);
    if (!isFinite(n)) return "";
    return ShopConfig.CURRENCY + (Number.isInteger(n) ? n : n.toFixed(2));
  },

  // Photos are shrunk to this size (longest side) and quality before saving.
  PRODUCT_PHOTO_SIZE: 900,
  PRODUCT_PHOTO_QUALITY: 0.75,

  // Suggested price from the fields that have a "price" list (tattoos use this).
  // Returns null if the type has no price guide or a "base" field is still empty.
  // Example: Medium ($250) x Ribs (1.3) x Full colour (1.35) x Simple (1) = $438.75 -> $440.
  suggestPrice(type, values) {
    const priced = ShopConfig.PRODUCT_TYPES[type].fields.filter(f => f.price);
    if (!priced.length) return null;
    let total = null;
    const parts = [];
    for (const f of priced) {
      const i = f.options.indexOf(values[f.key]);
      if (f.price === "base") {
        if (i < 0) return null;
        total = (total || 0) + f.prices[i];
        parts.push({ label: f.label, option: values[f.key], text: ShopConfig.formatPrice(f.prices[i]) });
      }
    }
    for (const f of priced) {
      const i = f.options.indexOf(values[f.key]);
      if (f.price === "times" && i >= 0) {
        total *= f.prices[i];
        parts.push({ label: f.label, option: values[f.key], text: "x" + f.prices[i] });
      }
    }
    return { price: Math.round(total / 5) * 5, parts };
  },

  // Build a brand-new shop for a product type.
  createDefaultShop(type) {
    const t = ShopConfig.PRODUCT_TYPES[type];
    return {
      version: 1,
      type: type,
      name: "My Shop",
      logo: "",                       // photo as text (added in M2)
      // Each type starts with its own look (see "theme" above); the seller can change it.
      colors: Object.assign({ primary: "#1f6feb", background: "#ffffff", text: "#1a1a1a" }, t.theme && t.theme.colors),
      font: (t.theme && t.theme.font) || "Inter",
      bannerText: t.defaultBanner,
      aboutText: "Tell buyers who you are and how you find your items.",
      faq: [
        { q: "How do I buy?", a: "Tap the Message button and send me a message." }
      ],
      contact: { instagram: "", whatsapp: "" },
      sections: ShopConfig.SECTIONS.map(s => ({ id: s.id, enabled: true })),
      design: ShopConfig.designDefaults(),   // banner, floating bar, logo and layout choices
      products: []
    };
  }
};
