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
      page: { ornament: "ring", look: "boutique", eyebrow: "Fine watches", collection: "The collection", about: "Our story",
              cardFields: ["brand", "year"], filterField: "condition" },
      label: "Watches",
      // The design a new watches shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "watch shops",            // used in "We picked a look that suits ..."
      design: { banner: "gradient", align: "center", height: "tall", bar: "glass", logoShape: "circle", photoShape: "square", buttons: "square", menu: "top-right", barItems: { search: true } },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Heritage", "note": "Deep green and cream, classic and calm", "suggested": true},
        {"name": "Night dial", "note": "Dark and warm, like a watch box at night", "colors": {"primary": "#c9a45c", "background": "#12161c", "text": "#ece6da"}, "font": "Inter", "headFont": "DM Serif Display", "design": {"banner": "light", "align": "center", "height": "tall", "bar": "plain", "buttons": "square", "look": "boutique"}},
        {"name": "Clean steel", "note": "Cool, sharp and modern, for sports and tool watches", "colors": {"primary": "#3c4a57", "background": "#f4f5f6", "text": "#15181b"}, "font": "Inter", "headFont": "Space Grotesk", "design": {"cards": "open", "banner": "light", "align": "left", "height": "normal", "bar": "glass", "buttons": "square", "photoShape": "square", "look": "modern"}}
      ],
      faqIdeas: ["Are the watches authentic?", "Do you service them before selling?", "Do you ship, and how long does it take?", "Can I return a watch?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and how you find your watches. For example: how long you have collected, and what you check before you sell.",
      itemName: "watch",              // one product, in the editor ("Add a watch")
      // Extra items the seller can sell beside the main products (straps, care kits, gift wrap...).
      // "ideas" are one-tap name suggestions in the editor; the seller can type anything.
      extras: { heading: "Straps and care", kicker: "Add-ons for your watch", ideas: ["Leather strap", "Steel bracelet", "Watch cleaning kit", "Watch box", "Strap change tool", "Battery replacement"] },
      theme: { colors: { primary: "#1f3a34", background: "#faf7f2", text: "#232323" }, font: "Playfair Display", headFont: "Playfair Display" },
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
      page: { ornament: "stitch", look: "modern", eyebrow: "Clothing", collection: "New in", about: "About us",
              cardFields: ["size", "condition"], filterField: "size" },
      label: "Clothing",
      // The design a new clothing shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "clothing shops",            // used in "We picked a look that suits ..."
      design: { cards: "open", banner: "photo", align: "left", height: "tall", bar: "glass", logoShape: "circle", photoShape: "portrait", buttons: "pill", menu: "bottom-right", barItems: { search: true } },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Thrift rack", "note": "Plum and soft white, friendly and fresh", "suggested": true},
        {"name": "Denim and paper", "note": "Bold and graphic, for streetwear and vintage", "colors": {"primary": "#2e4a7d", "background": "#f3efe6", "text": "#1e2a3a"}, "font": "Inter", "headFont": "Archivo Black", "design": {"banner": "photo", "align": "left", "height": "tall", "bar": "plain", "buttons": "square", "look": "studio"}},
        {"name": "Soft linen", "note": "Quiet and calm, for slow fashion and basics", "colors": {"primary": "#a1694f", "background": "#f7f3ee", "text": "#3a3330"}, "font": "Inter", "headFont": "Instrument Serif", "design": {"cards": "open", "banner": "light", "align": "center", "height": "normal", "bar": "glass", "buttons": "rounded", "photoShape": "portrait", "look": "boutique"}}
      ],
      faqIdeas: ["Are the clothes washed?", "How do I know my size?", "Do you ship, and how much is it?", "Can I return or swap?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and where your clothes come from. For example: thrifted, pre-loved or made by you, and how you pick them.",
      itemName: "item",
      extras: { heading: "Finish the look", kicker: "Add-ons", ideas: ["Belt", "Scarf", "Tote bag", "Fabric shaver", "Gift wrap"] },
      theme: { colors: { primary: "#7a4b8c", background: "#fbf8fb", text: "#231f26" }, font: "Poppins", headFont: "Bricolage Grotesque" },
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
      page: { ornament: "rule", look: "modern", eyebrow: "Shoes", collection: "Fresh pairs", about: "About us",
              cardFields: ["brand", "size"], filterField: "brand" },
      label: "Shoes",
      // The design a new shoes shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "shoe shops",            // used in "We picked a look that suits ..."
      design: { cards: "open", banner: "gradient", align: "left", height: "normal", bar: "solid", logoShape: "rounded", photoShape: "square", buttons: "pill", menu: "bottom-right", barItems: { search: true } },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Court", "note": "Clean blue, sporty and easy", "suggested": true},
        {"name": "Concrete", "note": "Loud orange on grey, for sneaker drops", "colors": {"primary": "#e0531f", "background": "#e9e8e4", "text": "#111111"}, "font": "Space Grotesk", "headFont": "Archivo Black", "design": {"banner": "solid", "align": "left", "height": "tall", "bar": "plain", "buttons": "square", "look": "studio"}},
        {"name": "Clean white", "note": "White and black, lets the shoes do the talking", "colors": {"primary": "#111111", "background": "#ffffff", "text": "#111111"}, "font": "Inter", "headFont": "Space Grotesk", "design": {"cards": "open", "banner": "light", "align": "left", "height": "compact", "bar": "plain", "buttons": "pill", "photoShape": "square", "look": "modern"}}
      ],
      faqIdeas: ["Are the shoes real?", "Are they cleaned before you sell them?", "Do you ship, and how fast?", "Can I try them on before I pay?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and how you find your pairs. For example: what you check, and how you clean them.",
      itemName: "pair",
      extras: { heading: "Shoe care", kicker: "Keep them clean", ideas: ["Shoe cleaning kit", "Spare laces", "Insoles", "Protector spray", "Shoe bag"] },
      theme: { colors: { primary: "#1d4e89", background: "#f7f9fc", text: "#1a1f29" }, font: "Montserrat", headFont: "Archivo Black" },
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
      page: { ornament: "rule", look: "studio", eyebrow: "Tattoo studio", collection: "Flash sheet", about: "The artist",
              cardFields: ["style", "placement"], filterField: "style",
              cart: { title: "Booking list", add: "Add to booking", added: "Added",
                      send: "Send booking request", verb: "book" } },
      label: "Tattoos",
      // The design a new tattoos shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "tattoo studios",            // used in "We picked a look that suits ..."
      design: { banner: "solid", align: "left", height: "tall", bar: "plain", logoShape: "square", photoShape: "portrait", buttons: "square", menu: "top-left", barItems: { message: true, saved: false } },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Flash sheet", "note": "Black on paper, like a flash wall", "suggested": true},
        {"name": "Red ink", "note": "Old-school flash: cream paper and red", "colors": {"primary": "#b3261e", "background": "#f3ead8", "text": "#1b1512"}, "font": "Space Mono", "headFont": "DM Serif Display", "design": {"banner": "solid", "align": "left", "height": "tall", "bar": "plain", "buttons": "square", "look": "studio"}},
        {"name": "Black room", "note": "Dark and fine, for fine line and realism", "colors": {"primary": "#e8e2d4", "background": "#0f0f0f", "text": "#ebe6dc"}, "font": "Inter", "headFont": "Instrument Serif", "design": {"cards": "open", "banner": "light", "align": "center", "height": "tall", "bar": "plain", "buttons": "square", "look": "boutique"}}
      ],
      faqIdeas: ["How is the price set?", "Do you take a deposit?", "Can you change a design for me?", "How should I prepare and look after it?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are as an artist. For example: your style, how long you have tattooed, and where your studio is.",
      itemName: "design",
      extras: { heading: "Aftercare and extras", kicker: "Add to your booking", ideas: ["Aftercare balm", "Healing film", "Gift voucher", "Signed flash print", "Touch-up session"] },
      theme: { colors: { primary: "#151313", background: "#f6f1e7", text: "#1d1a17" }, font: "Space Mono", headFont: "DM Serif Display" },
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
    jewelry: {
      page: { ornament: "ring", look: "boutique", eyebrow: "Handpicked jewelry", collection: "The pieces", about: "Our story",
              cardFields: ["material", "stone"], filterField: "piece" },
      label: "Jewelry",
      // The design a new jewelry shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "jewelry shops",            // used in "We picked a look that suits ..."
      design: { banner: "light", align: "center", height: "tall", bar: "glass", logoShape: "circle", photoShape: "square", buttons: "pill", menu: "top-right" },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Velvet", "note": "Deep plum, like a ring box", "suggested": true},
        {"name": "Gold leaf", "note": "Warm gold on cream, for fine and gold pieces", "colors": {"primary": "#9a7b3c", "background": "#fbf7ef", "text": "#2a2420"}, "font": "Inter", "headFont": "Playfair Display", "design": {"cards": "open", "banner": "light", "align": "center", "height": "tall", "bar": "glass", "buttons": "pill", "look": "boutique"}},
        {"name": "Silver studio", "note": "Cool grey and clean lines, for silver and steel", "colors": {"primary": "#4c5964", "background": "#eef0f1", "text": "#1c2024"}, "font": "Inter", "headFont": "Space Grotesk", "design": {"cards": "open", "banner": "light", "align": "left", "height": "normal", "bar": "plain", "buttons": "square", "photoShape": "square", "look": "modern"}}
      ],
      faqIdeas: ["What is it made of?", "Will it tarnish or turn my skin green?", "Do you gift wrap?", "How long does shipping take?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and how your pieces are made or chosen. For example: the metals you use and why.",
      itemName: "piece",
      extras: { heading: "Care and gifting", kicker: "Add-ons", ideas: ["Gift box", "Polishing cloth", "Chain extender", "Travel pouch", "Gift wrap"] },
      productsHeading: "Jewelry",
      theme: { colors: { primary: "#3d2f4f", background: "#fbf8f4", text: "#231d29" }, font: "Lora", headFont: "Instrument Serif" },
      fields: [
        { key: "piece", label: "Piece", input: "select",
          options: ["Ring", "Necklace", "Earrings", "Bracelet", "Anklet", "Set"] },
        { key: "material", label: "Metal", input: "select",
          options: ["Sterling silver", "Gold plated", "Solid gold", "Rose gold", "Stainless steel", "Brass", "Beads"] },
        { key: "stone", label: "Stone", input: "text" },
        { key: "fit", label: "Size or length", input: "text" }
      ],
      defaultBanner: "Small-batch jewelry, made to be worn every day",
      sample: { name: "Pearl drop earrings", price: 38,
                fields: { piece: "Earrings", material: "Gold plated", stone: "Freshwater pearl", fit: "3 cm drop" } }
    },
    beauty: {
      qty: true,        // buyers can order more than one of the same thing
      page: { ornament: "drop", look: "modern", eyebrow: "Beauty and skincare", collection: "Shop the shelf", about: "About us",
              cardFields: ["category", "volume"], filterField: "category" },
      label: "Beauty",
      // The design a new beauty shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "beauty shops",            // used in "We picked a look that suits ..."
      design: { cards: "open", banner: "gradient", align: "center", height: "normal", bar: "glass", logoShape: "rounded", photoShape: "portrait", buttons: "pill", menu: "bottom-right", barItems: { search: true } },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Rose", "note": "Soft pink, gentle and warm", "suggested": true},
        {"name": "Clinic", "note": "Fresh green and white, for skincare with ingredients", "colors": {"primary": "#2f6b5e", "background": "#f6f8f7", "text": "#1d2523"}, "font": "Inter", "headFont": "Space Grotesk", "design": {"cards": "open", "banner": "light", "align": "left", "height": "normal", "bar": "plain", "buttons": "rounded", "look": "modern"}},
        {"name": "Glow", "note": "Warm peach, for makeup and body care", "colors": {"primary": "#d9653b", "background": "#fff3ea", "text": "#3b2418"}, "font": "Poppins", "headFont": "Bricolage Grotesque", "design": {"banner": "gradient", "align": "center", "height": "tall", "bar": "glass", "buttons": "pill", "look": "modern"}}
      ],
      faqIdeas: ["Is it safe for sensitive skin?", "How long does it last after opening?", "Are the products sealed and new?", "How fast do you ship?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and why you sell these products. For example: your skin story, or how you test what you sell.",
      itemName: "product",
      extras: { heading: "Tools and extras", kicker: "Add-ons", ideas: ["Face roller", "Reusable cotton pads", "Travel minis", "Makeup bag", "Gift box"] },
      theme: { colors: { primary: "#b04a6a", background: "#fff7f8", text: "#2b1d22" }, font: "Poppins", headFont: "Fraunces" },
      fields: [
        { key: "category", label: "Category", input: "select",
          options: ["Skincare", "Makeup", "Hair", "Body", "Fragrance"] },
        { key: "skin", label: "Best for", input: "select",
          options: ["All skin types", "Dry skin", "Oily skin", "Combination skin", "Sensitive skin"] },
        { key: "volume", label: "Size", input: "text" },
        { key: "expiry", label: "Use by", input: "text" }
      ],
      detailsLabel: "Ingredients and how to use",
      defaultBanner: "Gentle skincare and makeup, sold by message",
      sample: { name: "Rose face oil", price: 24,
                fields: { category: "Skincare", skin: "Dry skin", volume: "30 ml", expiry: "12 months after opening" } }
    },
    handmade: {
      qty: true,        // buyers can order more than one of the same thing
      page: { ornament: "stitch", look: "modern", eyebrow: "Handmade", collection: "From the workshop", about: "The maker",
              cardFields: ["material", "made"], filterField: "material" },
      label: "Handmade",
      // The design a new handmade shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "handmade shops",            // used in "We picked a look that suits ..."
      design: { cards: "open", banner: "photo", align: "left", height: "tall", bar: "plain", logoShape: "rounded", photoShape: "portrait", buttons: "rounded", menu: "bottom-left" },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Clay", "note": "Terracotta and cream, warm and earthy", "suggested": true},
        {"name": "Workshop", "note": "Olive and kraft paper, for wood and ceramics", "colors": {"primary": "#4f5d3a", "background": "#efe9df", "text": "#2b2621"}, "font": "Inter", "headFont": "Bricolage Grotesque", "design": {"banner": "photo", "align": "left", "height": "tall", "bar": "plain", "buttons": "square", "look": "studio"}},
        {"name": "Paper and thread", "note": "Soft and gentle, for textiles and paper goods", "colors": {"primary": "#6b4f8a", "background": "#fbfaf6", "text": "#2d2a26"}, "font": "Lora", "headFont": "Instrument Serif", "design": {"cards": "open", "banner": "light", "align": "center", "height": "normal", "bar": "glass", "buttons": "rounded", "look": "boutique"}}
      ],
      faqIdeas: ["Is every piece the same?", "How long does made to order take?", "How do I look after it?", "Do you ship, and is it packed safely?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and how you make your pieces. For example: your materials, your workshop, and how long one piece takes.",
      itemName: "piece",
      extras: { heading: "Little extras", kicker: "Add-ons", ideas: ["Gift wrap", "Greeting card", "Care kit", "Matching coaster", "Gift box"] },
      productsHeading: "Pieces",
      theme: { colors: { primary: "#b4532a", background: "#fdf6ef", text: "#2a1d16" }, font: "Lora", headFont: "Fraunces" },
      fields: [
        { key: "material", label: "Material", input: "select",
          options: ["Ceramic", "Wood", "Textile", "Yarn", "Paper", "Glass", "Wax", "Mixed"] },
        { key: "made", label: "Availability", input: "select",
          options: ["Ready to ship", "Made to order"] },
        { key: "dimensions", label: "Size", input: "text" },
        { key: "colour", label: "Colour", input: "text" }
      ],
      defaultBanner: "Handmade home goods, one batch at a time",
      sample: { name: "Speckled vase", price: 42,
                fields: { material: "Ceramic", made: "Ready to ship", dimensions: "18 cm tall", colour: "Oat" } }
    },
    bakes: {
      qty: true,        // buyers can order more than one of the same thing
      page: { ornament: "wave", look: "modern", eyebrow: "Home bakery", collection: "This week's bakes", about: "The baker",
              cardFields: ["serves", "dietary"], filterField: "kind",
              cart: { title: "Your order", add: "Add to order", added: "Added", send: "Send order", verb: "order" } },
      label: "Home bakes",
      // The design a new bakes shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "home bakeries",            // used in "We picked a look that suits ..."
      design: { banner: "photo", align: "center", height: "tall", bar: "solid", logoShape: "circle", photoShape: "square", phoneCols: "1", buttons: "pill", menu: "bottom-right", barItems: { message: true } },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Brown butter", "note": "Warm brown and cream, cosy and homely", "suggested": true},
        {"name": "Strawberry", "note": "Pink and playful, for cupcakes and party cakes", "colors": {"primary": "#d0475d", "background": "#fff5f6", "text": "#3a1d22"}, "font": "Poppins", "headFont": "Bricolage Grotesque", "design": {"banner": "gradient", "align": "center", "height": "tall", "bar": "solid", "buttons": "pill", "look": "modern"}},
        {"name": "Bakery board", "note": "Chalkboard menu feel, for bread and pastries", "colors": {"primary": "#2b2118", "background": "#f5efe3", "text": "#2b2118"}, "font": "Inter", "headFont": "DM Serif Display", "design": {"cards": "open", "banner": "light", "align": "left", "height": "normal", "bar": "plain", "buttons": "square", "look": "boutique"}}
      ],
      faqIdeas: ["How far ahead should I order?", "Do you deliver, or is it pick-up?", "Can you make it eggless, vegan or nut-free?", "How should I store it?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and what you bake. For example: your kitchen, your favourite recipe, and what makes your bakes different.",
      itemName: "bake",
      extras: { heading: "Add to your order", kicker: "Party extras", ideas: ["Birthday candles", "Cake topper", "Message plaque", "Gift box", "Extra cupcakes"] },
      productsHeading: "Bakes",
      theme: { colors: { primary: "#8a4b2c", background: "#fff9f0", text: "#2b2018" }, font: "Poppins", headFont: "Fraunces" },
      fields: [
        { key: "kind", label: "Kind", input: "select",
          options: ["Cake", "Cupcakes", "Cookies", "Brownies", "Bread", "Pastries", "Other"] },
        { key: "serves", label: "Serves or pieces", input: "text" },
        { key: "dietary", label: "Dietary", input: "select",
          options: ["Regular", "Eggless", "Vegan", "Gluten-free", "Nut-free"] },
        { key: "notice", label: "Order ahead", input: "select",
          options: ["Same day", "1 day", "2 days", "3 or more days"] }
      ],
      detailsLabel: "Flavour and ingredients",
      defaultBanner: "Fresh home bakes, made to order",
      sample: { name: "Chocolate fudge cake", price: 35,
                fields: { kind: "Cake", serves: "8 to 10", dietary: "Eggless", notice: "2 days" } }
    },
    general: {
      qty: true,        // buyers can order more than one of the same thing
      page: { ornament: "rule", look: "modern", eyebrow: "Shop", collection: "Shop", about: "About us",
              cardFields: [], filterField: "" },
      // "Others": for anything not in the list above (candles, plants, phone cases...).
      // The seller says what they sell and names up to 3 details of their own
      // ("Scent", "Size"...). See fieldsFor() and pageFor() below. The key stays
      // "general" so shops saved before M26 keep working.
      label: "Others",
      custom: true,
      theme: { colors: { primary: "#2f4858", background: "#f8f7f4", text: "#1f2428" }, font: "Inter", headFont: "Bricolage Grotesque" },
      // The design a new general shop starts with (only what differs from DESIGN_DEFAULTS).
      // The seller can change all of it; the editor marks these as "Suggested".
      shopKind: "small shops",            // used in "We picked a look that suits ..."
      design: { cards: "open" },
      // Starter looks: complete looks (colours, fonts and layout) the seller can try with one tap.
      // The first one is the suggested look above.
      looks: [
        {"name": "Simple", "note": "Calm slate and off-white", "suggested": true},
        {"name": "Market stall", "note": "Green and cream, friendly and bold", "colors": {"primary": "#2f6b4f", "background": "#fdf3df", "text": "#2a2016"}, "font": "Inter", "headFont": "Archivo Black", "design": {"banner": "solid", "align": "left", "height": "normal", "bar": "plain", "buttons": "square", "look": "studio"}},
        {"name": "Gallery", "note": "Black and white, quiet and clean", "colors": {"primary": "#161616", "background": "#ffffff", "text": "#161616"}, "font": "Inter", "headFont": "Instrument Serif", "design": {"cards": "open", "banner": "light", "align": "center", "height": "normal", "bar": "plain", "buttons": "square", "look": "boutique"}}
      ],
      faqIdeas: ["How do I order?", "Do you ship, and how much is it?", "Can I return something?"],     // questions a new shop starts with; the answers are left for the seller
      aboutHint: "Who you are and what you sell. Two or three sentences is plenty.",
      tileText: "Anything not listed here. You choose the details to ask for",
      itemName: "product",
      extras: { heading: "Extras", kicker: "Add-ons", ideas: ["Gift wrap", "Greeting card", "Gift box"] },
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
    { key: "cards", label: "Product cards", visual: true, options: [["framed", "Framed"], ["open", "Open"]] },
    { key: "photoShape", label: "Product photo shape", options: [
      ["auto", "Auto"], ["square", "Square"], ["portrait", "Tall"], ["landscape", "Wide"]] },
    { key: "phoneCols", label: "Products per row on phones", options: [["2", "Two"], ["1", "One, bigger"]] },
    { key: "buttons", label: "Button shape", options: [["auto", "Auto"], ["pill", "Pill"], ["rounded", "Rounded"], ["square", "Square"]] },
    { key: "menu", label: "Menu button position", visual: true, options: [
      ["off", "Off"], ["top-left", "Top left"], ["top-right", "Top right"], ["bottom-left", "Bottom left"], ["bottom-right", "Bottom right"]] },
    { key: "look", label: "Page style", options: [
      ["auto", "Auto (by shop type)"], ["boutique", "Boutique"], ["studio", "Studio"], ["modern", "Modern"]] }
  ],
  // What the floating bar at the top of the page can show (on/off each).
  BAR_ITEMS: [
    { key: "logo", label: "Logo" }, { key: "name", label: "Shop name" }, { key: "search", label: "Search button" },
    { key: "message", label: "Message button" }, { key: "saved", label: "Saved items" }, { key: "cart", label: "Cart" }
  ],
  // What can move off the page into the corner menu (the ⋯ button).
  MENU_ITEMS: [
    { key: "about", label: "About", title: "About us" },
    { key: "faq", label: "FAQ", title: "Help and questions" },
    { key: "contact", label: "How to buy and contact", title: "How to buy and contact" }
  ],
  // A brand-new shop starts with these (the page looks exactly as it did before).
  DESIGN_DEFAULTS: {
    banner: "solid", align: "center", height: "normal", bar: "glass", logo: "both", logoShape: "circle",
    cards: "framed",       // "open" = no box: photo, then name and price on one line
    photoShape: "auto", phoneCols: "2", buttons: "auto", look: "auto",
    heroArt: true,         // product photos beside the banner title (boutique and studio looks)
    trust: true,           // the strip of facts under the banner
    bannerPhoto: "",       // the seller's own banner photo; empty = use the first product photo
    announce: "",          // one short line at the very top, like "Free delivery this week"
    announcePin: true,     // keep that line on screen while scrolling (inside the floating bar)
    barItems: { logo: true, name: true, search: false, message: false, saved: true, cart: true },
    // The ⋯ menu: About, FAQ and Contact live in a corner menu instead of the page.
    menu: "bottom-right",
    menuItems: { about: true, faq: true, contact: true }
  },
  designDefaults() { return JSON.parse(JSON.stringify(ShopConfig.DESIGN_DEFAULTS)); },
  // The suggested design for one shop type: the defaults above plus that type's "design".
  designFor(type) {
    const d = ShopConfig.designDefaults();
    const t = ShopConfig.PRODUCT_TYPES[type];
    const extra = (t && t.design) || {};
    Object.keys(extra).forEach(k => {
      if (k === "barItems" || k === "menuItems") Object.assign(d[k], extra[k]);
      else d[k] = extra[k];
    });
    return d;
  },
  // The suggested colours and font for one shop type.
  themeFor(type) {
    const t = ShopConfig.PRODUCT_TYPES[type];
    return {
      colors: Object.assign({ primary: "#1f6feb", background: "#ffffff", text: "#1a1a1a" }, t.theme && t.theme.colors),
      font: (t.theme && t.theme.font) || "Inter",
      headFont: (t.theme && (t.theme.headFont || t.theme.font)) || "Inter"
    };
  },

  // Ready-made colour sets the seller can pick with one tap (Look section).
  THEMES: [
    { name: "Forest", colors: { primary: "#1f3a34", background: "#faf7f2", text: "#232323" } },
    { name: "Ink", colors: { primary: "#151313", background: "#f6f1e7", text: "#1d1a17" } },
    { name: "Clay", colors: { primary: "#b4532a", background: "#fdf6ef", text: "#2a1d16" } },
    { name: "Ocean", colors: { primary: "#1d4e89", background: "#f7f9fc", text: "#1a1f29" } },
    { name: "Plum", colors: { primary: "#7a4b8c", background: "#fbf8fb", text: "#231f26" } },
    { name: "Night", colors: { primary: "#e0b354", background: "#16181d", text: "#f2efe8" } }
  ],

  // ---- "Others" shops: the seller's own product details ----
  // Up to 3 details, named by the seller. Saved on products as fields c1, c2, c3.
  CUSTOM_KEYS: ["c1", "c2", "c3"],
  // The product fields for this shop: the type's own list, or the seller's own
  // details for an "Others" shop (only the ones that have a name).
  fieldsFor(shop) {
    const t = ShopConfig.PRODUCT_TYPES[shop.type];
    if (!t.custom) return t.fields;
    const names = Array.isArray(shop.customFields) ? shop.customFields : [];
    return ShopConfig.CUSTOM_KEYS
      .map((key, i) => ({ key, label: String(names[i] || "").trim(), input: "text" }))
      .filter(f => f.label);
  },
  // How the buyer page talks for this shop. "Others" shops use what the seller
  // sells as the small line above the name, and show their first two details on cards.
  pageFor(shop) {
    const t = ShopConfig.PRODUCT_TYPES[shop.type];
    const pg = Object.assign({}, t.page);
    if (t.custom) {
      const what = String(shop.sellWhat || "").trim();
      if (what) pg.eyebrow = what;
      pg.cardFields = ShopConfig.fieldsFor(shop).slice(0, 2).map(f => f.key);
    }
    return pg;
  },

  // A small fixed list of free Google Fonts.
  FONTS: [
    { name: "Inter", css: "'Inter', sans-serif" },
    { name: "Poppins", css: "'Poppins', sans-serif" },
    { name: "Montserrat", css: "'Montserrat', sans-serif" },
    { name: "Space Grotesk", css: "'Space Grotesk', sans-serif" },
    { name: "Playfair Display", css: "'Playfair Display', serif" },
    { name: "Lora", css: "'Lora', serif" },
    { name: "Space Mono", css: "'Space Mono', monospace" },
    // Heading-only fonts (too loud for long text). "single" = it has one weight, so
    // headings are not faked bold.
    { name: "Fraunces", css: "'Fraunces', serif", headOnly: true },
    { name: "Instrument Serif", css: "'Instrument Serif', serif", headOnly: true, single: true },
    { name: "DM Serif Display", css: "'DM Serif Display', serif", headOnly: true, single: true },
    { name: "Bricolage Grotesque", css: "'Bricolage Grotesque', sans-serif", headOnly: true },
    { name: "Archivo Black", css: "'Archivo Black', sans-serif", headOnly: true, single: true }
  ],
  bodyFonts() { return ShopConfig.FONTS.filter(f => !f.headOnly); },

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
  // Most photos one product can have. The first one is the cover (shown first on the card).
  MAX_PHOTOS: 5,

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
  // DESIGN is filled in with suggestions for the type (colours, font, banner, layout,
  // corner menu...). CONTENT is left empty for the seller: shop name, banner line,
  // About, and the answers to the suggested FAQ questions.
  createDefaultShop(type) {
    const t = ShopConfig.PRODUCT_TYPES[type];
    const theme = ShopConfig.themeFor(type);
    return {
      version: 1,
      type: type,
      name: "",
      logo: "",                       // photo as text (added in M2)
      colors: theme.colors,
      font: theme.font,
      headFont: theme.headFont,       // headings (shop name, section titles, product names)
      bannerText: "",                 // the editor shows t.defaultBanner as an example
      aboutText: "",
      faq: (t.faqIdeas || []).map(q => ({ q: q, a: "" })),   // shown to buyers only once answered
      contact: { instagram: "", whatsapp: "" },
      sections: ShopConfig.SECTIONS.map(s => ({ id: s.id, enabled: true })),
      design: ShopConfig.designFor(type),    // banner, floating bar, logo and layout choices
      lookKept: false,                // true once the seller taps "Keep this look"
      sellWhat: "",                   // "Others" shops: what they sell, in their words
      customFields: ["", "", ""],     // "Others" shops: names of their own product details
      sheetUrl: "",                   // optional Google Sheet with products and prices (sheet.js)
      tapsForm: "",                   // optional Google Form that counts order taps (order-taps.js)
      city: "",                       // shown under the shop name in the banner
      sizes: {},                      // banner parts made bigger or smaller on the page (RESIZE_PARTS)
      info: { ships: "", pay: "", returns: "" },   // optional delivery, payment and returns badges
      shareChecks: { tested: false, phone: false, prices: false },   // "Ready to share?" ticks
      products: []
    };
  },

  // One starter look, filled in: the suggested one uses the type's theme and design.
  lookFor(type, i) {
    const l = ShopConfig.PRODUCT_TYPES[type].looks[i];
    const base = ShopConfig.themeFor(type);
    if (l.suggested) return Object.assign({ name: l.name, note: l.note }, base, { design: ShopConfig.designFor(type) });
    const design = Object.assign(ShopConfig.designFor(type), l.design);
    return { name: l.name, note: l.note, colors: Object.assign({}, l.colors), font: l.font, headFont: l.headFont, design };
  },

  // ---- Extra items ----
  // A product with extra: true is an "extra item": something related the seller also
  // sells (a strap for a watch shop, aftercare balm for a tattoo studio). Extras have a
  // name, price, photos, a short note and a status, but none of the type's details.
  // They live in shop.products like everything else, so the cart, the Google Sheet and
  // the download all work the same; the page just shows them in their own row.
  extrasFor(type) {
    const t = ShopConfig.PRODUCT_TYPES[type];
    return Object.assign({ heading: "Extras", kicker: "Add-ons", ideas: [] }, t && t.extras);
  },
  // ---------- product codes ----------
  // Every product (extras too) has a short code like "WAT-003" that no other product
  // in the shop uses. Buyers' WhatsApp orders use the code instead of the name, so the
  // seller knows exactly which piece they mean, even if two names look alike.
  // A new product gets the next number; the seller can type their own code instead.
  CODE_PREFIX: { watches: "WAT", clothing: "CLO", shoes: "SHO", tattoos: "TAT", jewelry: "JWL",
    beauty: "BTY", handmade: "HND", bakes: "BAK", general: "ITM" },
  CODE_MAX: 12,
  codePrefix(type) { return ShopConfig.CODE_PREFIX[type] || "ITM"; },
  // " wat 7 " -> "WAT-7". Letters, numbers and dashes only, 2 to 12 long. "" if not a code.
  cleanCode(value) {
    const c = String(value == null ? "" : value).trim().toUpperCase().replace(/\s+/g, "-");
    return /^[A-Z0-9](?:[A-Z0-9-]{0,10}[A-Z0-9])$/.test(c) ? c : "";
  },
  // The next free code for this shop: its prefix and one more than the highest number.
  // taken: extra codes to avoid (upper case), on top of the ones already in the shop.
  nextCode(shop, taken) {
    const prefix = ShopConfig.codePrefix(shop.type);
    const used = new Set((taken || []).map(c => String(c).toUpperCase()));
    let top = 0;
    shop.products.forEach(p => {
      const c = String(p.code || "").toUpperCase();
      used.add(c);
      const m = /-(\d+)$/.exec(c);
      if (m) top = Math.max(top, Number(m[1]));
    });
    let n = top + 1, code;
    do { code = prefix + "-" + String(n++).padStart(3, "0"); } while (used.has(code));
    return code;
  },
  // Who already uses this code (not counting the product with id `exceptId`)? null if free.
  codeOwner(shop, code, exceptId) {
    const c = String(code || "").toUpperCase();
    return shop.products.find(p => p.id !== exceptId && String(p.code || "").toUpperCase() === c) || null;
  },
  // Gives every product a valid code and makes sure no two are the same.
  // Older shops (saved before codes) get WAT-001, WAT-002... in list order.
  fillCodes(shop) {
    const seen = new Set();
    const missing = [];
    shop.products.forEach(p => {
      const c = ShopConfig.cleanCode(p.code);
      if (c && !seen.has(c)) { p.code = c; seen.add(c); } else { p.code = ""; missing.push(p); }
    });
    missing.forEach(p => { p.code = ShopConfig.nextCode(shop); });
    return shop;
  },

  // ---------- sizes set on the page ----------
  // Parts of the banner a seller can make bigger or smaller in "Edit on the page"
  // (edit-on-page.js). Stored in shop.sizes as a factor: 1 is the size the look gives it.
  RESIZE_PARTS: [
    { key: "name", label: "Shop name" },
    { key: "city", label: "City" },
    { key: "tagline", label: "Banner line" },
    { key: "badges", label: "Delivery and payment badges" },
    { key: "buttons", label: "Buttons" }
  ],
  SIZE_MIN: 0.6,
  SIZE_MAX: 1.8,
  SIZE_STEP: 0.1,
  // A size factor kept to 2 decimals and inside the limits, or null if it is not a number.
  cleanSize(v) {
    const n = Number(v);
    if (!isFinite(n)) return null;
    return Math.round(Math.min(ShopConfig.SIZE_MAX, Math.max(ShopConfig.SIZE_MIN, n)) * 100) / 100;
  },

  // ---------- city ----------
  // Shown under the shop name in the banner. The seller picks one from this list or
  // types their own (the box suggests these as they type).
  CITY_MAX: 40,
  CITIES: [
    "New York", "Brooklyn", "Queens", "Jersey City", "Newark", "Hoboken", "Edison", "Princeton",
    "Philadelphia", "Boston", "Washington, DC", "Baltimore", "Chicago", "Detroit", "Atlanta", "Miami",
    "Orlando", "Tampa", "Charlotte", "Nashville", "Dallas", "Houston", "Austin", "San Antonio",
    "Denver", "Phoenix", "Las Vegas", "Los Angeles", "San Diego", "San Francisco", "San Jose",
    "Seattle", "Portland", "Minneapolis", "Toronto", "Vancouver", "London", "Dubai", "Singapore", "Sydney",
    "Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur",
    "Kochi", "Tirupati", "Visakhapatnam", "Vijayawada", "Coimbatore", "Lucknow", "Chandigarh", "Goa"
  ],

  // ---------- delivery, payment and returns (all optional) ----------
  // Buyers ask "do you ship to me?" and "how do I pay?" before they message. Each line
  // the seller fills in shows as a small badge on the shop and in the cart; empty ones
  // are hidden. There is no online payment: buyers still pay after the chat.
  INFO_MAX: 60,
  INFO_FIELDS: [
    { key: "ships", label: "Delivery", badge: "Delivery", icon: "truck",
      placeholder: "For example: Ships across the US, or Pickup in Jersey City",
      ideas: ["Ships nationwide", "Local pickup", "Local delivery", "Ships worldwide"] },
    { key: "pay", label: "Payment", badge: "Pay by", icon: "wallet",
      placeholder: "For example: Zelle, Venmo or cash on pickup",
      ideas: ["Zelle", "Venmo", "Cash App", "PayPal", "UPI", "Cash on delivery", "Bank transfer"] },
    { key: "returns", label: "Returns", badge: "Returns", icon: "back",
      placeholder: "For example: Exchange within 7 days, or All sales final",
      ideas: ["Exchange within 7 days", "Returns within 14 days", "All sales final", "Custom orders are final"] }
  ],
  // The filled-in lines, in order: [{ key, badge, icon, value }].
  infoLines(shop) {
    const info = shop.info || {};
    return ShopConfig.INFO_FIELDS.map(f => Object.assign({ value: String(info[f.key] || "").trim() }, f)).filter(f => f.value);
  },

  mainItems(shop) { return shop.products.filter(p => !p.extra); },
  extraItems(shop) { return shop.products.filter(p => p.extra); },

  // The name to show while the seller has not typed one yet.
  displayName(shop) { return (shop.name || "").trim() || "Your shop name"; },
  // FAQ entries a buyer should see: only questions that have an answer.
  answeredFaq(shop) { return shop.faq.filter(f => f.q.trim() && f.a.trim()); }
};
