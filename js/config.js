// config.js
// ALL the differences between product types live here, as data.
// The rest of the code never says "if watches ...": it just reads this file.
// To add a new product type, add one entry to PRODUCT_TYPES. Nothing else changes.

const ShopConfig = {
  // The fields each product type asks for.
  // input: "text" | "number" | "select"
  PRODUCT_TYPES: {
    watches: {
      label: "Watches",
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
      label: "Clothing",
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
      label: "Shoes",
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
    general: {
      label: "General",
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

  // Build a brand-new shop for a product type.
  createDefaultShop(type) {
    const t = ShopConfig.PRODUCT_TYPES[type];
    return {
      version: 1,
      type: type,
      name: "My Shop",
      logo: "",                       // photo as text (added in M2)
      colors: { primary: "#1f6feb", background: "#ffffff", text: "#1a1a1a" },
      font: "Inter",
      bannerText: t.defaultBanner,
      aboutText: "Tell buyers who you are and how you find your items.",
      faq: [
        { q: "How do I buy?", a: "Tap the Message button and send me a message." }
      ],
      contact: { instagram: "", whatsapp: "" },
      sections: ShopConfig.SECTIONS.map(s => ({ id: s.id, enabled: true })),
      products: []
    };
  }
};
