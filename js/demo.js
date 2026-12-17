// demo.js
// Builds a made-up watch shop for the "Load demo shop" button.
// Everything here is invented: the shop, the brands, the people and the phone number
// (555 numbers are reserved for fiction). The watch pictures are DRAWN by this code
// with the canvas, so there are no photos and no licences to worry about.

const ShopDemo = (function () {
  const TAU = Math.PI * 2;

  function roundRect(x, px, py, w, h, r) {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r);
    x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  }

  // Point at "angle degrees clockwise from 12 o'clock", distance r from (cx, cy).
  function polar(cx, cy, deg, r) {
    const a = deg * Math.PI / 180;
    return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
  }

  // Draw one watch and return it as a small JPEG (text) the shop can store.
  function drawWatch(o) {
    const S = 600, cx = 300, cy = 300;
    const c = document.createElement("canvas");
    c.width = S; c.height = S;
    const x = c.getContext("2d");

    // background with a soft glow
    x.fillStyle = o.bg;
    x.fillRect(0, 0, S, S);
    const glow = x.createRadialGradient(cx, cy, 40, cx, cy, 420);
    glow.addColorStop(0, "rgba(255,255,255,.55)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = glow;
    x.fillRect(0, 0, S, S);

    // strap (top and bottom pieces run behind the case)
    x.fillStyle = o.strap;
    roundRect(x, cx - 85, 10, 170, 580, 34);
    x.fill();
    x.strokeStyle = o.stitch;
    x.lineWidth = 4;
    x.setLineDash([14, 12]);
    roundRect(x, cx - 70, 26, 140, 548, 24);
    x.stroke();
    x.setLineDash([]);
    x.fillStyle = "rgba(0,0,0,.35)";
    [440, 478, 516].forEach(y => { x.beginPath(); x.arc(cx, y, 7, 0, TAU); x.fill(); });

    // case
    x.save();
    x.shadowColor = "rgba(0,0,0,.35)";
    x.shadowBlur = 28;
    x.shadowOffsetY = 12;
    const metal = x.createLinearGradient(110, 110, 490, 490);
    metal.addColorStop(0, o.caseLight);
    metal.addColorStop(.5, o.caseDark);
    metal.addColorStop(1, o.caseLight);
    x.fillStyle = metal;
    if (o.square) roundRect(x, 118, 98, 364, 404, 46); else { x.beginPath(); x.arc(cx, cy, 192, 0, TAU); }
    x.fill();
    x.restore();

    // dial
    x.fillStyle = o.dial;
    if (o.square) roundRect(x, 146, 126, 308, 348, 30); else { x.beginPath(); x.arc(cx, cy, 164, 0, TAU); }
    x.fill();
    x.strokeStyle = "rgba(0,0,0,.25)";
    x.lineWidth = 3;
    x.stroke();

    // hour marks
    x.fillStyle = o.ink;
    x.strokeStyle = o.ink;
    const rOuter = o.square ? 148 : 150;
    for (let i = 0; i < 12; i++) {
      const deg = i * 30;
      const big = i % 3 === 0;
      if (o.marks === "dots") {
        const [px, py] = polar(cx, cy, deg, rOuter - 14);
        x.beginPath(); x.arc(px, py, big ? 9 : 5, 0, TAU); x.fill();
      } else if (o.marks === "roman" && big) {
        const [px, py] = polar(cx, cy, deg, rOuter - 30);
        x.font = "bold 34px Georgia, serif";
        x.textAlign = "center"; x.textBaseline = "middle";
        x.fillText(["XII", "III", "VI", "IX"][i / 3], px, py);
      } else {
        const [ax, ay] = polar(cx, cy, deg, rOuter - (big ? 36 : 22));
        const [bx, by] = polar(cx, cy, deg, rOuter - 6);
        x.lineWidth = big ? 8 : 4;
        x.lineCap = "round";
        x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
      }
    }

    // little sub-dials for a chronograph
    if (o.chrono) {
      [[cx - 72, cy], [cx + 72, cy], [cx, cy + 82]].forEach(([sx, sy]) => {
        x.lineWidth = 3;
        x.strokeStyle = o.ink;
        x.beginPath(); x.arc(sx, sy, 38, 0, TAU); x.stroke();
        for (let k = 0; k < 8; k++) {
          const [ax, ay] = polar(sx, sy, k * 45, 30);
          const [bx, by] = polar(sx, sy, k * 45, 37);
          x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
        }
        const [hx, hy] = polar(sx, sy, 40 + sx % 120, 28);
        x.beginPath(); x.moveTo(sx, sy); x.lineTo(hx, hy); x.stroke();
      });
    }

    // hands, set to ten past ten
    x.lineCap = "round";
    x.strokeStyle = o.hands;
    x.lineWidth = 14;
    let [hx, hy] = polar(cx, cy, 305, 92);
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(hx, hy); x.stroke();
    x.lineWidth = 9;
    [hx, hy] = polar(cx, cy, 60, 128);
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(hx, hy); x.stroke();
    x.strokeStyle = o.accent;
    x.lineWidth = 4;
    [hx, hy] = polar(cx, cy, 168, 140);
    const [tx, ty] = polar(cx, cy, 348, 34);
    x.beginPath(); x.moveTo(tx, ty); x.lineTo(hx, hy); x.stroke();
    x.fillStyle = o.accent;
    x.beginPath(); x.arc(cx, cy, 12, 0, TAU); x.fill();

    // glass shine
    const shine = x.createLinearGradient(150, 130, 330, 330);
    shine.addColorStop(0, "rgba(255,255,255,.28)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = shine;
    x.beginPath(); x.arc(cx - 40, cy - 50, 120, 0, TAU); x.fill();

    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawLogo() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#1f3a34";
    x.fillRect(0, 0, 256, 256);
    x.strokeStyle = "#e8d9a8";
    x.lineWidth = 8;
    x.beginPath(); x.arc(128, 128, 84, 0, TAU); x.stroke();
    x.lineWidth = 10;
    x.lineCap = "round";
    x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 74); x.stroke();
    x.beginPath(); x.moveTo(128, 128); x.lineTo(168, 148); x.stroke();
    return c.toDataURL("image/jpeg", 0.85);
  }

  const WATCHES = [
    { name: "Marlowe Field Watch", price: 240, brand: "Marlowe", year: "1968", condition: "Good", status: "available",
      details: "Hand-wound, 34 mm steel case. Keeps good time. Light wear on the case.",
      art: { bg: "#e9e2d3", strap: "#6b4a2f", stitch: "#c9a679", caseLight: "#e4e6e8", caseDark: "#8b9096", dial: "#f3ecd8", ink: "#2b2b2b", hands: "#1d1d1d", accent: "#b3261e", marks: "roman" } },
    { name: "Kestrel Diver", price: 320, brand: "Kestrel", year: "1974", condition: "Good", status: "available",
      details: "Automatic, 40 mm, screw-down crown. New rubber strap fitted.",
      art: { bg: "#cfe3e2", strap: "#1c1f24", stitch: "#4a4f57", caseLight: "#d9dde0", caseDark: "#6f767d", dial: "#143a5c", ink: "#f2f2f2", hands: "#f2f2f2", accent: "#f08a24", marks: "ticks" } },
    { name: "Aldine Dress Watch", price: 185, brand: "Aldine", year: "1959", condition: "Like new", status: "available",
      details: "Slim rectangular case, champagne dial, tan leather strap.",
      art: { bg: "#efe3e0", strap: "#b07a4a", stitch: "#e0c39a", caseLight: "#f1deb0", caseDark: "#a8832f", dial: "#f7efd9", ink: "#3a3128", hands: "#2a2018", accent: "#8c2f1b", marks: "roman", square: true } },
    { name: "Norvik Chronograph", price: 410, brand: "Norvik", year: "1981", condition: "Fair", status: "sold",
      details: "Three sub-dials, black dial, steel case. Sold, but more like it are coming.",
      art: { bg: "#d8d8dc", strap: "#4a4d52", stitch: "#8a8e94", caseLight: "#e3e5e8", caseDark: "#767c84", dial: "#1b1b1d", ink: "#e9e9e9", hands: "#f0f0f0", accent: "#e03b2e", marks: "ticks", chrono: true } },
    { name: "Calder Pilot", price: 150, brand: "Calder", year: "1992", condition: "Good", status: "available",
      details: "Quartz, 38 mm, green dial, olive canvas strap.",
      art: { bg: "#dfe6d3", strap: "#5b6446", stitch: "#a8b08a", caseLight: "#d4d8da", caseDark: "#757b81", dial: "#2f4a35", ink: "#f4f1e4", hands: "#f4f1e4", accent: "#e8b923", marks: "dots" } },
    { name: "Veyra Minimal", price: 95, brand: "Veyra", year: "2003", condition: "Like new", status: "available",
      details: "Quartz, clean white dial, black leather strap. Barely worn.",
      art: { bg: "#e7e3ec", strap: "#25232a", stitch: "#6a6672", caseLight: "#e8eaec", caseDark: "#8d9298", dial: "#fbfbfa", ink: "#202020", hands: "#202020", accent: "#d1342b", marks: "dots" } }
  ];

  // Returns a complete demo shop (already in the same shape the app saves).
  function create() {
    const shop = ShopConfig.createDefaultShop("watches");
    shop.name = "Lantern Hour Vintage";
    shop.logo = drawLogo();
    shop.colors = { primary: "#1f3a34", background: "#faf7f2", text: "#232323" };
    shop.font = "Playfair Display";
    shop.bannerText = "Hand-picked vintage watches, checked before they ship";
    shop.aboutText = "This is a made-up demo shop. Imagine a small seller who finds old watches at markets, " +
      "has each one checked, and sells it through Instagram. Add your own contact details to try the Message buttons.";
    shop.faq = [
      { q: "How do I buy a watch?", a: "Tap Message seller on the watch you like, and send me the message. I reply the same day." },
      { q: "Can I return a watch?", a: "Yes, within 7 days if it is not as described. You pay the return postage." },
      { q: "How do you ship?", a: "Tracked post, packed in a padded box. Usually 2 to 4 days." }
    ];
    // 555-01xx numbers are reserved for fiction, so this does not reach a real person.
    shop.contact = { instagram: "", whatsapp: "15555550142" };
    shop.products = WATCHES.map((w, i) => ({
      id: "demo" + (i + 1),
      name: w.name,
      price: w.price,
      status: w.status,
      photo: drawWatch(w.art),
      details: w.details,
      fields: { brand: w.brand, year: w.year, condition: w.condition }
    }));
    return ShopStore.sanitizeShop(shop);
  }

  return { create };
})();
