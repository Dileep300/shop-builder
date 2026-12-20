// demo.js
// Builds made-up demo shops (watches, and a tattoo artist) for the demo buttons.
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
  function drawWatch(o) { return watchCanvas(o).toDataURL("image/jpeg", 0.82); }

  function watchCanvas(o) {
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

    return c;
  }

  // A close-up of the dial: draw the whole watch, then enlarge its middle.
  // Gives each demo watch a second photo to swipe to.
  function drawCloseUp(o) {
    const full = watchCanvas(o);
    const c = document.createElement("canvas");
    c.width = 600; c.height = 600;
    c.getContext("2d").drawImage(full, 120, 120, 360, 360, 0, 0, 600, 600);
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
    shop.city = "New York";
    shop.info = { ships: "Tracked shipping across the US", pay: "Zelle or PayPal", returns: "Within 7 days if not as described" };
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
      photos: [drawWatch(w.art), drawCloseUp(w.art)],
      details: w.details,
      fields: { brand: w.brand, year: w.year, condition: w.condition }
    }));
    return ShopStore.sanitizeShop(shop);
  }

  // ---------- Tattoo demo ----------
  // Simple "flash sheet" drawings: bold outlines on warm paper, all drawn here.
  const INK = "#151313";

  function flashCanvas(paper) {
    const c = document.createElement("canvas");
    c.width = 600; c.height = 600;
    const x = c.getContext("2d");
    x.fillStyle = paper;
    x.fillRect(0, 0, 600, 600);
    // paper grain: faint speckles in a fixed pattern (no randomness, so it looks the same every time)
    x.fillStyle = "rgba(90,60,20,.06)";
    for (let i = 0; i < 260; i++) {
      const px = (i * 137) % 600, py = (i * 251) % 600;
      x.fillRect(px, py, 2 + (i % 3), 2);
    }
    x.lineJoin = "round"; x.lineCap = "round";
    x.strokeStyle = INK;
    return [c, x];
  }

  function shape(x, fill, width, draw) {
    x.beginPath(); draw();
    if (fill) { x.fillStyle = fill; x.fill(); }
    if (width) { x.lineWidth = width; x.stroke(); }
  }

  function drawMoth() {
    const [c, x] = flashCanvas("#efe6d4");
    [-1, 1].forEach(side => {
      x.save(); x.translate(300, 290); x.scale(side, 1);
      shape(x, INK, 10, () => { x.moveTo(8, -20); x.bezierCurveTo(90, -170, 250, -150, 230, -40); x.bezierCurveTo(215, 10, 110, 30, 8, 10); x.closePath(); });
      shape(x, "#efe6d4", 0, () => { x.moveTo(30, -25); x.bezierCurveTo(95, -125, 205, -120, 200, -50); x.bezierCurveTo(190, -15, 110, 0, 30, -5); x.closePath(); });
      shape(x, INK, 0, () => { x.arc(120, -60, 26, 0, TAU); });
      shape(x, "#efe6d4", 0, () => { x.arc(120, -60, 10, 0, TAU); });
      shape(x, INK, 10, () => { x.moveTo(8, 20); x.bezierCurveTo(120, 30, 190, 90, 150, 170); x.bezierCurveTo(110, 200, 40, 130, 8, 70); x.closePath(); });
      for (let k = 0; k < 5; k++) shape(x, "#efe6d4", 0, () => { x.arc(70 + k * 16, 70 + k * 14, 5, 0, TAU); });
      x.lineWidth = 6; x.beginPath(); x.moveTo(6, -80); x.quadraticCurveTo(30, -150, 70, -165); x.stroke();
      x.restore();
    });
    shape(x, INK, 0, () => { x.ellipse(300, 300, 18, 95, 0, 0, TAU); });
    for (let k = 0; k < 4; k++) { x.strokeStyle = "#efe6d4"; x.lineWidth = 3; x.beginPath(); x.moveTo(286, 320 + k * 18); x.lineTo(314, 320 + k * 18); x.stroke(); }
    x.strokeStyle = INK;
    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawRose() {
    const [c, x] = flashCanvas("#f1e7d2");
    // leaves
    [[-1, 0.5], [1, -0.4]].forEach(([side, tilt]) => {
      x.save(); x.translate(300 + side * 120, 380); x.rotate(tilt);
      shape(x, "#3f7d4a", 8, () => { x.moveTo(-90, 0); x.quadraticCurveTo(0, -70, 90, 0); x.quadraticCurveTo(0, 70, -90, 0); });
      x.lineWidth = 4; x.beginPath(); x.moveTo(-70, 0); x.lineTo(70, 0); x.stroke();
      x.restore();
    });
    // petals: overlapping circles in two reds
    const petals = [[300, 300, 140, "#b3261e"], [240, 270, 80, "#cf3a2e"], [360, 270, 80, "#cf3a2e"], [300, 345, 85, "#cf3a2e"], [300, 270, 70, "#b3261e"], [300, 285, 40, "#8e1c16"]];
    petals.forEach(([px, py, r, col]) => shape(x, col, 9, () => { x.arc(px, py, r, 0, TAU); }));
    x.lineWidth = 7; x.beginPath(); x.arc(300, 285, 22, 0.3, 5); x.stroke();
    // white shine strokes (classic flash look)
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 7;
    x.beginPath(); x.arc(300, 300, 115, 3.6, 4.3); x.stroke();
    x.beginPath(); x.arc(240, 270, 58, 3.5, 4.2); x.stroke();
    x.strokeStyle = INK;
    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawDagger() {
    const [c, x] = flashCanvas("#ece3d0");
    x.save(); x.translate(300, 300); x.rotate(-0.35);
    shape(x, "#d9dde2", 9, () => { x.moveTo(-34, -40); x.lineTo(34, -40); x.lineTo(0, 240); x.closePath(); });
    x.lineWidth = 5; x.beginPath(); x.moveTo(0, -30); x.lineTo(0, 200); x.stroke();
    shape(x, "#d4a017", 9, () => { x.moveTo(-95, -60); x.lineTo(95, -60); x.lineTo(80, -38); x.lineTo(-80, -38); x.closePath(); });
    shape(x, "#5a2d1a", 9, () => { x.rect(-20, -170, 40, 110); });
    for (let k = 0; k < 4; k++) { x.lineWidth = 5; x.beginPath(); x.moveTo(-20, -150 + k * 25); x.lineTo(20, -140 + k * 25); x.stroke(); }
    shape(x, "#d4a017", 9, () => { x.arc(0, -192, 26, 0, TAU); });
    x.restore();
    // a banner ribbon across the blade
    shape(x, "#f4efe3", 8, () => { x.moveTo(140, 400); x.quadraticCurveTo(300, 350, 460, 400); x.lineTo(460, 450); x.quadraticCurveTo(300, 400, 140, 450); x.closePath(); });
    x.fillStyle = INK; x.font = "bold 34px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText("BRAVE", 300, 408);
    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawMoon() {
    const [c, x] = flashCanvas("#f3ede2");
    // fine line crescent with soft grey shading
    const g = x.createRadialGradient(270, 300, 20, 270, 300, 170);
    g.addColorStop(0, "rgba(40,40,40,.25)"); g.addColorStop(1, "rgba(40,40,40,0)");
    shape(x, g, 0, () => { x.arc(280, 300, 160, 0, TAU); });
    x.save();
    x.beginPath(); x.arc(280, 300, 150, 0, TAU); x.clip();
    shape(x, "#3b3b3b", 0, () => { x.arc(280, 300, 150, 0, TAU); });
    shape(x, "#f3ede2", 0, () => { x.arc(345, 270, 135, 0, TAU); });
    x.restore();
    x.lineWidth = 3; x.beginPath(); x.arc(280, 300, 150, 0, TAU); x.stroke();
    // stars and dots
    function star(sx, sy, r) {
      x.beginPath();
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 ? r * 0.25 : r;
        const a = k * Math.PI / 4;
        x.lineTo(sx + Math.sin(a) * rr, sy - Math.cos(a) * rr);
      }
      x.closePath(); x.fillStyle = INK; x.fill();
    }
    star(430, 180, 34); star(470, 330, 20); star(395, 440, 26); star(160, 120, 16);
    [[440, 250], [500, 210], [360, 150], [450, 400], [120, 460]].forEach(([dx, dy]) => shape(x, INK, 0, () => { x.arc(dx, dy, 4, 0, TAU); }));
    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawMandala() {
    const [c, x] = flashCanvas("#ede6da");
    x.save(); x.translate(300, 300);
    for (let ring = 0; ring < 3; ring++) {
      const n = [8, 12, 16][ring], r = [70, 140, 210][ring];
      for (let k = 0; k < n; k++) {
        x.save(); x.rotate(k * TAU / n);
        shape(x, ring === 1 ? INK : null, 5, () => {
          x.moveTo(0, -r + 50); x.quadraticCurveTo(22, -r + 10, 0, -r - 20); x.quadraticCurveTo(-22, -r + 10, 0, -r + 50);
        });
        if (ring === 2) shape(x, INK, 0, () => { x.arc(0, -r - 38, 6, 0, TAU); });
        x.restore();
      }
    }
    x.lineWidth = 5;
    [40, 105, 175].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); });
    shape(x, INK, 0, () => { x.arc(0, 0, 22, 0, TAU); });
    x.restore();
    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawWave() {
    const [c, x] = flashCanvas("#f2ece0");
    // watercolour splashes behind the line work
    [[250, 330, 170, "rgba(64,140,200,.35)"], [360, 280, 130, "rgba(90,190,190,.32)"], [300, 400, 110, "rgba(120,90,200,.22)"]]
      .forEach(([bx, by, r, col]) => shape(x, col, 0, () => { x.ellipse(bx, by, r, r * 0.75, 0.4, 0, TAU); }));
    // the wave: one big curl with smaller curls along it
    x.lineWidth = 9;
    x.beginPath(); x.moveTo(90, 430); x.bezierCurveTo(140, 250, 330, 140, 450, 220); x.bezierCurveTo(520, 270, 470, 360, 400, 330);
    x.bezierCurveTo(350, 305, 380, 250, 420, 265); x.stroke();
    x.lineWidth = 6;
    for (let k = 0; k < 5; k++) {
      const bx = 130 + k * 60, by = 420 - k * 35;
      x.beginPath(); x.arc(bx, by, 26, Math.PI, Math.PI * 1.9); x.stroke();
    }
    x.lineWidth = 8; x.beginPath(); x.moveTo(70, 470); x.quadraticCurveTo(300, 420, 530, 470); x.stroke();
    [[470, 180], [500, 230], [520, 190]].forEach(([dx, dy]) => shape(x, "#fff", 4, () => { x.arc(dx, dy, 9, 0, TAU); }));
    return c.toDataURL("image/jpeg", 0.82);
  }

  function drawTattooLogo() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#151313"; x.fillRect(0, 0, 256, 256);
    x.fillStyle = "#e9d8b4";
    [-1, 1].forEach(side => {
      x.beginPath(); x.moveTo(128, 120);
      x.bezierCurveTo(128 + side * 40, 50, 128 + side * 110, 60, 128 + side * 100, 110);
      x.bezierCurveTo(128 + side * 95, 140, 128 + side * 50, 140, 128, 135); x.fill();
      x.beginPath(); x.moveTo(128, 140);
      x.bezierCurveTo(128 + side * 70, 145, 128 + side * 80, 190, 128 + side * 55, 200);
      x.bezierCurveTo(128 + side * 30, 205, 128 + side * 10, 170, 128, 150); x.fill();
    });
    x.fillStyle = "#151313"; x.beginPath(); x.ellipse(128, 140, 8, 45, 0, 0, TAU); x.fill();
    return c.toDataURL("image/jpeg", 0.85);
  }

  const TATTOOS = [
    { name: "Night Moth", art: drawMoth, status: "available",
      fields: { style: "Blackwork", tsize: "Medium (4 to 6 in)", placement: "Upper arm", ink: "Black only", detail: "Medium", hours: "3" },
      details: "Bold blackwork moth. Can be sized up for the back or sternum." },
    { name: "Classic Rose", art: drawRose, status: "available",
      fields: { style: "Traditional", tsize: "Small (2 to 4 in)", placement: "Forearm", ink: "Full colour", detail: "Simple", hours: "2" },
      details: "Old-school rose with solid colour. Heals bright and lasts." },
    { name: "Brave Dagger", art: drawDagger, status: "available",
      fields: { style: "Neo-traditional", tsize: "Medium (4 to 6 in)", placement: "Calf", ink: "One accent colour", detail: "Medium", hours: "3" },
      details: "The banner word can be changed to any short word you like." },
    { name: "Fine Line Moon", art: drawMoon, status: "available",
      fields: { style: "Fine line", tsize: "Tiny (under 2 in)", placement: "Wrist", ink: "Black and grey", detail: "Simple", hours: "1" },
      details: "Small and delicate. A good first tattoo." },
    { name: "Sacred Mandala", art: drawMandala, status: "sold",
      fields: { style: "Geometric", tsize: "Large (6 to 10 in)", placement: "Back", ink: "Black only", detail: "Highly detailed", hours: "6" },
      details: "One-off design, already claimed. Ask about a custom mandala." },
    { name: "Watercolour Wave", art: drawWave, status: "available",
      fields: { style: "Watercolour", tsize: "Medium (4 to 6 in)", placement: "Ribs", ink: "Full colour", detail: "Medium", hours: "4" },
      details: "Soft colour wash behind black line work." }
  ];

  // A made-up tattoo artist's shop. Prices come from the same price guide sellers see.
  function createTattoo() {
    const shop = ShopConfig.createDefaultShop("tattoos");
    shop.name = "Night Moth Tattoo";
    shop.city = "Queens";
    // No delivery line: a tattoo is done in the studio, so that badge stays hidden.
    shop.info = { ships: "", pay: "Deposit by Zelle, the rest in cash", returns: "Deposits hold your date" };
    shop.logo = drawTattooLogo();
    shop.colors = { primary: "#151313", background: "#f6f1e7", text: "#1d1a17" };
    shop.font = "Space Mono";
    shop.bannerText = "Flash and custom tattoos. Pick a design, message to book.";
    shop.aboutText = "This is a made-up demo shop. Imagine a tattoo artist who posts flash designs on Instagram " +
      "and takes bookings by message. Each design lists its size, body area, ink and detail level, " +
      "because those are what set the price.";
    shop.faq = [
      { q: "How is the price set?", a: "Size gives the starting price. Body area, ink colour and detail level can raise it. Each design shows all four." },
      { q: "Do I need a deposit?", a: "Yes, a small deposit holds your date. It comes off the final price." },
      { q: "Can you change a design?", a: "Yes. Message me with your idea, size and body area, and I will send a quote." }
    ];
    shop.contact = { instagram: "", whatsapp: "15555550143" };
    shop.products = TATTOOS.map((t, i) => ({
      id: "tdemo" + (i + 1),
      name: t.name,
      price: ShopConfig.suggestPrice("tattoos", t.fields).price,
      status: t.status,
      photo: t.art(),
      details: t.details,
      fields: t.fields
    }));
    return ShopStore.sanitizeShop(shop);
  }

  return { create, createTattoo };
})();
