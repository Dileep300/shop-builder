// demo-extras.js
// Extra items for every demo shop: the related things a seller sells beside their
// main products (a strap and a cleaning kit for watches, aftercare balm for tattoos...).
// Like the other demo files, every picture is DRAWN here with the canvas, so there
// are no photos to license. All names and prices are made up.

const ShopDemoExtras = (function () {
  const TAU = Math.PI * 2;
  const S = 400;   // pictures are 400 x 400 (extras are shown small)

  function stage(bg) {
    const c = document.createElement("canvas");
    c.width = S; c.height = S;
    const x = c.getContext("2d");
    x.fillStyle = bg;
    x.fillRect(0, 0, S, S);
    x.fillStyle = "rgba(0,0,0,.07)";
    x.beginPath(); x.ellipse(200, 350, 130, 16, 0, 0, TAU); x.fill();
    x.lineJoin = "round"; x.lineCap = "round";
    return [c, x];
  }
  function rrect(x, px, py, w, h, r) {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r);
    x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  }
  function fill(x, colour) { x.fillStyle = colour; x.fill(); }
  // A darker or lighter version of a colour: amount -1 (black) to 1 (white).
  function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount);
    return "#" + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, "0")).join("");
  }
  function word(x, text, cx, cy, colour, size) {
    x.fillStyle = colour;
    x.font = "700 " + (size || 22) + "px sans-serif";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(text, cx, cy);
  }

  // ---------- the pictures ----------
  const DRAW = {
    // A gift box with a ribbon and bow.
    box(x, o) {
      rrect(x, 95, 175, 210, 165, 10); fill(x, o.color);
      rrect(x, 82, 140, 236, 50, 8); fill(x, shade(o.color, -0.12));
      x.fillStyle = o.trim; x.fillRect(188, 140, 24, 200);
      x.strokeStyle = o.trim; x.lineWidth = 14;
      x.beginPath(); x.ellipse(170, 122, 30, 16, -0.4, 0, TAU); x.stroke();
      x.beginPath(); x.ellipse(230, 122, 30, 16, 0.4, 0, TAU); x.stroke();
    },
    // A jar or tin of balm / cream with a label.
    jar(x, o) {
      rrect(x, 115, 175, 170, 165, 18); fill(x, o.color);
      rrect(x, 105, 140, 190, 50, 12); fill(x, o.trim);
      rrect(x, 135, 220, 130, 70, 8); fill(x, "rgba(255,255,255,.85)");
      word(x, o.word || "", 200, 255, shade(o.trim, -0.2), 24);
    },
    // A tall spray bottle.
    spray(x, o) {
      rrect(x, 145, 150, 110, 190, 16); fill(x, o.color);
      rrect(x, 170, 105, 60, 50, 8); fill(x, o.trim);
      rrect(x, 225, 112, 40, 16, 6); fill(x, o.trim);
      rrect(x, 158, 210, 84, 70, 6); fill(x, "rgba(255,255,255,.85)");
      word(x, o.word || "", 200, 245, shade(o.trim, -0.2), 18);
    },
    // A strap or belt in a loop, with a buckle.
    strap(x, o) {
      x.strokeStyle = o.color; x.lineWidth = o.thin ? 14 : 46;
      x.beginPath(); x.ellipse(200, 230, 120, 95, 0, 0.15 * Math.PI, 1.95 * Math.PI); x.stroke();
      if (!o.thin) {
        x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 2; x.setLineDash([6, 8]);
        x.beginPath(); x.ellipse(200, 230, 120, 95, 0, 0.2 * Math.PI, 1.9 * Math.PI); x.stroke();
        x.setLineDash([]);
        x.strokeStyle = o.trim; x.lineWidth = 9;
        rrect(x, 295, 195, 50, 70, 10); x.stroke();
      } else {
        x.fillStyle = o.trim;
        x.beginPath(); x.arc(312, 270, 9, 0, TAU); x.fill();
        x.beginPath(); x.arc(320, 200, 9, 0, TAU); x.fill();
      }
    },
    // A folded soft cloth or pad stack.
    cloth(x, o) {
      for (let i = 0; i < 3; i++) {
        rrect(x, 100 + i * 8, 270 - i * 42, 200, 52, 14);
        fill(x, i % 2 ? shade(o.color, 0.18) : o.color);
        // A thin edge so pale cloths (film, cotton) still show on a pale background.
        x.strokeStyle = shade(o.color, -0.28); x.lineWidth = 2; x.stroke();
      }
      x.strokeStyle = shade(o.color, -0.2); x.lineWidth = 3; x.setLineDash([5, 7]);
      rrect(x, 124, 196, 168, 32, 10); x.stroke(); x.setLineDash([]);
    },
    // A card or voucher in an envelope.
    card(x, o) {
      x.save(); x.translate(200, 225); x.rotate(-0.08);
      rrect(x, -130, -60, 260, 160, 8); fill(x, o.trim);
      x.restore();
      x.save(); x.translate(200, 210); x.rotate(0.06);
      rrect(x, -120, -85, 240, 150, 8); fill(x, o.color);
      word(x, o.word || "", 0, -12, "#ffffff", 30);
      x.restore();
    },
    // A small kit: a pouch with a bottle and a brush.
    kit(x, o) {
      rrect(x, 85, 200, 230, 140, 22); fill(x, o.color);
      rrect(x, 85, 200, 230, 36, 18); fill(x, shade(o.color, -0.15));
      rrect(x, 135, 120, 50, 95, 10); fill(x, o.trim);
      rrect(x, 145, 100, 30, 26, 6); fill(x, shade(o.trim, -0.3));
      x.save(); x.translate(250, 160); x.rotate(0.3);
      rrect(x, -10, -50, 20, 90, 8); fill(x, "#a77a52");
      rrect(x, -18, -78, 36, 34, 6); fill(x, "#3a3a3a");
      x.restore();
    },
    // Birthday candles in a row.
    candles(x, o) {
      [-90, -45, 0, 45, 90].forEach((dx, i) => {
        const cx = 200 + dx, h = 150 + (i % 2) * 20;
        rrect(x, cx - 12, 330 - h, 24, h, 6); fill(x, i % 2 ? o.color : o.trim);
        x.fillStyle = "#f4b740";
        x.beginPath(); x.ellipse(cx, 330 - h - 22, 9, 16, 0, 0, TAU); x.fill();
      });
    }
  };

  function picture(kind, o) {
    const [c, x] = stage(o.bg);
    DRAW[kind](x, o);
    return c.toDataURL("image/jpeg", 0.8);
  }

  // [name, price, kind, art, note, soldOut]
  const EXTRAS = {
    watches: [
      ["Leather strap, 20 mm", 35, "strap", { bg: "#efe7dc", color: "#7a4a2a", trim: "#c9a45c" }, "Fits most 20 mm lugs. Comes with quick-release pins."],
      ["Watch cleaning kit", 18, "kit", { bg: "#e8eeec", color: "#1f3a34", trim: "#d8d2c4" }, "Cloth, soft brush and a gentle cleaner for steel and glass."],
      ["Wooden watch box", 45, "box", { bg: "#f1ebe2", color: "#8a6748", trim: "#1f3a34" }, "Holds one watch on a soft pillow."]
    ],
    clothing: [
      ["Woven belt", 12, "strap", { bg: "#f3eef8", color: "#7a4b8c", trim: "#c9a45c" }, "One size, adjustable."],
      ["Silk-feel scarf", 15, "cloth", { bg: "#fbefe9", color: "#d9735b" }, "Light and soft, 70 x 70 cm."],
      ["Gift wrap", 4, "box", { bg: "#f3eef8", color: "#f7f3fa", trim: "#7a4b8c" }, "Tissue paper and a ribbon."]
    ],
    shoes: [
      ["Shoe cleaning kit", 16, "kit", { bg: "#eef2f7", color: "#1d4e89", trim: "#f2f2ee" }, "Brush, cloth and foam cleaner. Safe on leather and canvas."],
      ["Spare laces", 5, "strap", { bg: "#f6f6f3", color: "#ffffff", trim: "#1d4e89", thin: true }, "Flat white laces, 120 cm."],
      ["Protector spray", 12, "spray", { bg: "#eef2f7", color: "#dfe8f3", trim: "#1d4e89", word: "PROTECT" }, "Keeps rain and stains off.", true]
    ],
    tattoos: [
      ["Aftercare balm", 15, "jar", { bg: "#efe9dd", color: "#e8e2d4", trim: "#151313", word: "HEAL" }, "Plant-based balm for the first two weeks."],
      ["Healing film", 10, "cloth", { bg: "#f6f1e7", color: "#dcd8cf" }, "Breathable film, enough for one medium piece."],
      ["Gift voucher", 50, "card", { bg: "#efe9dd", color: "#151313", trim: "#c9a45c", word: "GIFT" }, "Any amount from $50. Message me for other amounts."]
    ],
    jewelry: [
      ["Gift box", 6, "box", { bg: "#efe9f3", color: "#3d2f4f", trim: "#e9d8b4" }, "Velvet inside, fits any piece."],
      ["Polishing cloth", 5, "cloth", { bg: "#f6efe4", color: "#e9d8b4" }, "Brings silver and gold back to a shine."],
      ["Chain extender", 8, "strap", { bg: "#f6efe4", color: "#d4b26a", trim: "#d4b26a", thin: true }, "Adds 5 cm to any necklace."]
    ],
    beauty: [
      ["Reusable cotton pads", 9, "cloth", { bg: "#fbeef1", color: "#f7f1ea" }, "Pack of 8, with a wash bag."],
      ["Makeup bag", 14, "kit", { bg: "#f8ecec", color: "#b04a6a", trim: "#f2d7b6" }, "Wipe-clean lining."],
      ["Travel minis", 20, "jar", { bg: "#eef4f7", color: "#bfe0ea", trim: "#25606f", word: "MINI" }, "Three 15 ml sizes of my best sellers."]
    ],
    handmade: [
      ["Gift wrap", 4, "box", { bg: "#f4ede4", color: "#e6d8c3", trim: "#b4532a" }, "Brown paper, twine and a dried flower."],
      ["Greeting card", 3, "card", { bg: "#f1ece2", color: "#b4532a", trim: "#e6d8c3", word: "HELLO" }, "Blank inside, I can write your message."],
      ["Ceramic care kit", 9, "kit", { bg: "#e9eef0", color: "#5f8ea0", trim: "#f2efe8" }, "Soft brush and a felt pad to keep pieces like new."]
    ],
    bakes: [
      ["Birthday candles", 3, "candles", { bg: "#fdf0f2", color: "#f7b6c2", trim: "#bde0c8" }, "Pack of 10."],
      ["Cake topper", 6, "card", { bg: "#fbf1e6", color: "#8a4b2c", trim: "#f2d7b6", word: "YAY!" }, "Tell me the name or word you want."],
      ["Gift box", 4, "box", { bg: "#f7efe4", color: "#fff7ec", trim: "#8a4b2c" }, "For cookies or 4 cupcakes."]
    ],
    general: [
      ["Gift wrap", 3, "box", { bg: "#eef3fb", color: "#f6f4ee", trim: "#1f6feb" }, "Paper and ribbon."],
      ["Greeting card", 3, "card", { bg: "#f2efe8", color: "#1f6feb", trim: "#e8dcc4", word: "THANKS" }, "Blank inside."]
    ]
  };

  // Add this type's extra items to a demo shop (after its main products).
  function add(shop) {
    if (!shop) return shop;
    const list = EXTRAS[shop.type] || [];
    list.forEach(([name, price, kind, art, note, soldOut], i) => {
      const photo = picture(kind, art);
      shop.products.push({
        id: shop.type.slice(0, 3) + "extra" + (i + 1),
        code: ShopConfig.nextCode(shop),
        name, price, status: soldOut ? "sold" : "available",
        photos: [photo], photo, details: note, fields: {}, extra: true
      });
    });
    return shop;
  }

  return { add };
})();
