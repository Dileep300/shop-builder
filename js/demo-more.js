// demo-more.js
// Made-up demo shops for the other shop types: clothing, shoes, jewelry, beauty,
// handmade, home bakes and general. Like demo.js, every picture is DRAWN here with
// the canvas (simple flat shapes), so there are no photos to license.
// Every shop, brand, person and phone number is invented (555-01xx numbers are
// reserved for fiction).
//
// Each product gets two pictures: the item itself and a second one (a close-up or
// another colour), so buyers can swipe between photos on the card.

const ShopDemoMore = (function () {
  const TAU = Math.PI * 2;
  const S = 600;   // pictures are 600 x 600

  // ---------- drawing helpers ----------
  // A fresh square canvas with a soft background, a glow and a floor shadow.
  function stage(bg) {
    const c = document.createElement("canvas");
    c.width = S; c.height = S;
    const x = c.getContext("2d");
    x.fillStyle = bg;
    x.fillRect(0, 0, S, S);
    const glow = x.createRadialGradient(300, 250, 30, 300, 260, 430);
    glow.addColorStop(0, "rgba(255,255,255,.5)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = glow;
    x.fillRect(0, 0, S, S);
    x.fillStyle = "rgba(0,0,0,.08)";
    x.beginPath(); x.ellipse(300, 530, 190, 22, 0, 0, TAU); x.fill();
    x.lineJoin = "round"; x.lineCap = "round";
    return [c, x];
  }

  // Fill (and optionally outline) a path drawn by draw().
  function shape(x, fill, draw, stroke, width) {
    x.beginPath(); draw();
    if (fill) { x.fillStyle = fill; x.fill(); }
    if (stroke) { x.strokeStyle = stroke; x.lineWidth = width || 3; x.stroke(); }
  }

  function poly(x, pts) {
    x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
    x.closePath();
  }

  function rrect(x, px, py, w, h, r) {
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r);
    x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  }

  // A darker or lighter version of a colour: amount -1 (black) to 1 (white).
  function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount);
    const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function out(c) { return c.toDataURL("image/jpeg", 0.8); }

  // The second photo: the middle of the first picture, enlarged (a "detail" shot).
  function closeUp(c, cx, cy, size) {
    const z = document.createElement("canvas");
    z.width = S; z.height = S;
    z.getContext("2d").drawImage(c, cx - size / 2, cy - size / 2, size, size, 0, 0, S, S);
    return out(z);
  }

  // Draw one product twice: the main picture, then either a close-up of it or the
  // same drawing in a second colour (o.alt).
  function twoPhotos(draw, o) {
    const first = draw(o);
    const second = o.alt ? out(draw(Object.assign({}, o, o.alt))) : closeUp(first, o.zx || 300, o.zy || 300, o.zs || 330);
    return [out(first), second];
  }

  // A round logo with one or two letters.
  function monogram(letters, bg, fg, serif) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = bg; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = fg; x.lineWidth = 5;
    x.beginPath(); x.arc(128, 128, 92, 0, TAU); x.stroke();
    x.fillStyle = fg;
    x.font = (serif ? "italic 400 92px Georgia, serif" : "700 84px Arial, sans-serif");
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(letters, 128, 136);
    return c.toDataURL("image/jpeg", 0.85);
  }

  // ---------- clothing ----------
  function drawTop(o) {
    const [c, x] = stage(o.bg);
    const col = o.color, dark = shade(o.color, -0.25);
    const long = o.kind !== "tee";
    // sleeves
    [-1, 1].forEach(side => {
      x.save(); x.translate(300, 0); x.scale(side, 1);
      shape(x, dark, () => poly(x, long
        ? [[110, 135], [165, 150], [205, 430], [175, 445], [140, 440]]
        : [[110, 135], [190, 150], [215, 255], [160, 280]]));
      x.restore();
    });
    // body
    shape(x, col, () => poly(x, [[190, 120], [255, 105], [345, 105], [410, 120], [420, 500], [180, 500]]));
    // neckline or hood
    if (o.kind === "hoodie") {
      shape(x, dark, () => { x.ellipse(300, 115, 70, 48, 0, 0, TAU); });
      shape(x, shade(o.color, -0.45), () => { x.ellipse(300, 125, 42, 28, 0, 0, TAU); });
      shape(x, dark, () => rrect(x, 225, 350, 150, 80, 18));
      x.strokeStyle = "#f4f1ea"; x.lineWidth = 4;
      [-18, 18].forEach(dx => { x.beginPath(); x.moveTo(300 + dx, 150); x.lineTo(300 + dx, 220); x.stroke(); });
    } else if (o.kind === "jacket") {
      shape(x, dark, () => poly(x, [[255, 105], [300, 190], [345, 105], [370, 112], [310, 230], [290, 230], [230, 112]]));
      x.strokeStyle = shade(o.color, -0.5); x.lineWidth = 4;
      x.beginPath(); x.moveTo(300, 190); x.lineTo(300, 500); x.stroke();
      x.fillStyle = "#d9c9a3";
      [250, 320, 390, 460].forEach(y => { x.beginPath(); x.arc(316, y, 6, 0, TAU); x.fill(); });
      shape(x, dark, () => rrect(x, 205, 300, 60, 46, 6));
      shape(x, dark, () => rrect(x, 335, 300, 60, 46, 6));
    } else {
      shape(x, o.bg, () => { x.ellipse(300, 110, 46, 24, 0, 0, Math.PI); });
      x.strokeStyle = dark; x.lineWidth = 8;
      x.beginPath(); x.ellipse(300, 110, 50, 28, 0, 0, Math.PI); x.stroke();
      if (o.print) {
        x.fillStyle = o.print;
        x.font = "700 44px Arial, sans-serif"; x.textAlign = "center";
        x.fillText(o.word || "", 300, 280);
      }
    }
    // hem line
    x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 3;
    x.beginPath(); x.moveTo(182, 478); x.lineTo(418, 478); x.stroke();
    return c;
  }

  function drawDress(o) {
    const [c, x] = stage(o.bg);
    const dark = shade(o.color, -0.2);
    // straps and bodice
    x.strokeStyle = dark; x.lineWidth = 10;
    [[255, 90, 245, 150], [345, 90, 355, 150]].forEach(([a, b, cc, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(cc, d); x.stroke(); });
    shape(x, o.color, () => poly(x, [[240, 150], [360, 150], [350, 250], [250, 250]]));
    // skirt
    shape(x, o.color, () => { x.moveTo(250, 245); x.lineTo(350, 245); x.quadraticCurveTo(420, 380, 455, 505); x.quadraticCurveTo(300, 535, 145, 505); x.quadraticCurveTo(180, 380, 250, 245); });
    shape(x, dark, () => rrect(x, 246, 238, 108, 16, 6));
    // pattern dots
    x.fillStyle = o.dots || "rgba(255,255,255,.55)";
    for (let i = 0; i < 40; i++) {
      const px = 190 + (i * 53) % 230, py = 275 + (i * 37) % 220;
      if (Math.abs(px - 300) < 40 + (py - 250) * 0.55) { x.beginPath(); x.arc(px, py, 5, 0, TAU); x.fill(); }
    }
    return c;
  }

  function drawJeans(o) {
    const [c, x] = stage(o.bg);
    const dark = shade(o.color, -0.3);
    shape(x, o.color, () => poly(x, [[205, 90], [395, 90], [420, 510], [320, 510], [300, 230], [280, 510], [180, 510]]));
    shape(x, dark, () => rrect(x, 200, 80, 200, 34, 4));
    x.strokeStyle = "#d8a35a"; x.lineWidth = 3; x.setLineDash([8, 7]);
    x.beginPath(); x.moveTo(215, 125); x.quadraticCurveTo(250, 180, 290, 150); x.stroke();
    x.beginPath(); x.moveTo(385, 125); x.quadraticCurveTo(350, 180, 310, 150); x.stroke();
    x.beginPath(); x.moveTo(300, 114); x.lineTo(300, 215); x.stroke();
    x.setLineDash([]);
    x.fillStyle = "#d8a35a"; x.beginPath(); x.arc(300, 97, 7, 0, TAU); x.fill();
    return c;
  }

  // ---------- shoes ----------
  function drawShoe(o) {
    const [c, x] = stage(o.bg);
    const boot = o.kind === "boot";
    x.save(); x.translate(0, 40);
    // sole
    shape(x, o.sole, () => { x.moveTo(90, 400); x.lineTo(520, 400); x.quadraticCurveTo(540, 400, 535, 425); x.lineTo(530, 440); x.lineTo(95, 440); x.quadraticCurveTo(75, 440, 80, 420); x.closePath(); });
    x.strokeStyle = "rgba(0,0,0,.15)"; x.lineWidth = 3;
    x.beginPath(); x.moveTo(90, 422); x.lineTo(530, 422); x.stroke();
    // upper
    shape(x, o.color, () => {
      if (boot) { x.moveTo(110, 400); x.lineTo(130, 150); x.lineTo(285, 150); x.lineTo(300, 290); x.quadraticCurveTo(470, 300, 520, 400); x.closePath(); }
      else { x.moveTo(95, 400); x.quadraticCurveTo(95, 280, 150, 255); x.lineTo(250, 240); x.quadraticCurveTo(330, 300, 430, 320); x.quadraticCurveTo(520, 340, 525, 400); x.closePath(); }
    }, "rgba(0,0,0,.22)", 4);
    // toe cap and heel tab
    shape(x, o.trim, () => {
      if (boot) { x.moveTo(420, 335); x.quadraticCurveTo(505, 350, 520, 400); x.lineTo(410, 400); x.closePath(); }
      else { x.moveTo(440, 323); x.quadraticCurveTo(520, 340, 525, 400); x.lineTo(430, 400); x.quadraticCurveTo(420, 360, 440, 323); }
    });
    shape(x, o.trim, () => boot ? rrect(x, 122, 150, 30, 120, 8) : poly(x, [[95, 330], [140, 258], [160, 262], [118, 400], [95, 400]]));
    // side panel
    if (!boot) shape(x, o.trim, () => { x.moveTo(200, 370); x.quadraticCurveTo(290, 290, 390, 330); x.quadraticCurveTo(300, 330, 230, 385); x.closePath(); });
    // laces
    x.strokeStyle = o.lace; x.lineWidth = 7;
    const laces = boot ? [[290, 175], [292, 205], [294, 235], [296, 265], [310, 292]] : [[262, 252], [290, 270], [318, 286], [346, 300]];
    laces.forEach(([lx, ly]) => { x.beginPath(); x.moveTo(lx - 18, ly + 6); x.lineTo(lx + 18, ly - 6); x.stroke(); });
    x.restore();
    return c;
  }

  // ---------- jewelry ----------
  function metal(x, tone, x0, y0, x1, y1) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    const base = { gold: "#d4a84b", silver: "#c9ccd1", rose: "#d9a08b" }[tone];
    g.addColorStop(0, shade(base, 0.45)); g.addColorStop(.5, base); g.addColorStop(1, shade(base, -0.3));
    return g;
  }
  function gem(x, gx, gy, r, color) {
    shape(x, color, () => poly(x, [[gx, gy - r], [gx + r * .9, gy - r * .2], [gx + r * .55, gy + r], [gx - r * .55, gy + r], [gx - r * .9, gy - r * .2]]));
    shape(x, "rgba(255,255,255,.55)", () => poly(x, [[gx, gy - r], [gx + r * .35, gy - r * .2], [gx - r * .35, gy - r * .2]]));
  }
  function pearl(x, px, py, r) {
    const g = x.createRadialGradient(px - r * .35, py - r * .35, r * .1, px, py, r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(.6, "#efe6d8"); g.addColorStop(1, "#c9bba6");
    shape(x, g, () => { x.arc(px, py, r, 0, TAU); }, "rgba(0,0,0,.12)", 2);
  }
  function drawJewel(o) {
    const [c, x] = stage(o.bg);
    if (o.kind === "ring") {
      x.lineWidth = 34; x.strokeStyle = metal(x, o.tone, 180, 220, 420, 480);
      x.beginPath(); x.ellipse(300, 340, 120, 140, 0, 0, TAU); x.stroke();
      shape(x, metal(x, o.tone, 260, 170, 340, 220), () => rrect(x, 262, 180, 76, 40, 10));
      gem(x, 300, 160, 46, o.stone);
    } else if (o.kind === "necklace") {
      x.fillStyle = metal(x, o.tone, 100, 80, 500, 400);
      for (let i = 0; i <= 40; i++) {
        const t = i / 40, px = 110 + t * 380, py = 90 + Math.sin(t * Math.PI) * 250;
        x.beginPath(); x.ellipse(px, py, 7, 5, t * 3, 0, TAU); x.fill();
      }
      x.strokeStyle = metal(x, o.tone, 280, 340, 320, 380); x.lineWidth = 6;
      x.beginPath(); x.arc(300, 352, 12, 0, TAU); x.stroke();
      if (o.pearl) pearl(x, 300, 400, 36);
      else gem(x, 300, 400, 40, o.stone);
    } else if (o.kind === "earrings") {
      [-1, 1].forEach(side => {
        const ex = 300 + side * 90;
        x.strokeStyle = metal(x, o.tone, ex - 30, 120, ex + 30, 200); x.lineWidth = 7;
        x.beginPath(); x.arc(ex, 160, 30, Math.PI * 1.1, Math.PI * 2.1); x.stroke();
        x.beginPath(); x.moveTo(ex + 30, 165); x.lineTo(ex + 6, 230); x.stroke();
        if (o.pearl) pearl(x, ex + 6, 290, 46);
        else gem(x, ex + 6, 285, 44, o.stone);
      });
    } else {   // bracelet of beads
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * TAU, px = 300 + Math.cos(a) * 160, py = 320 + Math.sin(a) * 120;
        shape(x, i % 5 === 0 ? metal(x, o.tone, px - 20, py - 20, px + 20, py + 20) : o.stone, () => { x.arc(px, py, 22, 0, TAU); });
        shape(x, "rgba(255,255,255,.35)", () => { x.arc(px - 7, py - 7, 6, 0, TAU); });
      }
    }
    return c;
  }

  // ---------- beauty ----------
  function label(x, lx, ly, w, h, text, ink) {
    shape(x, "rgba(255,255,255,.85)", () => rrect(x, lx, ly, w, h, 6));
    x.fillStyle = ink; x.font = "600 22px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(text, lx + w / 2, ly + h / 2);
  }
  function drawBeauty(o) {
    const [c, x] = stage(o.bg);
    if (o.kind === "dropper") {
      shape(x, o.color, () => { x.moveTo(220, 250); x.quadraticCurveTo(220, 210, 260, 205); x.lineTo(340, 205); x.quadraticCurveTo(380, 210, 380, 250); x.lineTo(380, 500); x.quadraticCurveTo(380, 520, 360, 520); x.lineTo(240, 520); x.quadraticCurveTo(220, 520, 220, 500); x.closePath(); });
      shape(x, "#2b2b2b", () => rrect(x, 262, 150, 76, 58, 8));
      shape(x, o.cap, () => { x.moveTo(275, 150); x.quadraticCurveTo(275, 70, 300, 70); x.quadraticCurveTo(325, 70, 325, 150); x.closePath(); });
      label(x, 236, 320, 128, 110, o.word, o.ink);
    } else if (o.kind === "jar") {
      shape(x, o.color, () => rrect(x, 165, 300, 270, 210, 30));
      shape(x, o.cap, () => rrect(x, 155, 240, 290, 80, 18));
      shape(x, "rgba(255,255,255,.25)", () => rrect(x, 175, 255, 120, 14, 7));
      label(x, 200, 370, 200, 90, o.word, o.ink);
    } else if (o.kind === "tube") {
      shape(x, o.color, () => { x.moveTo(225, 120); x.lineTo(375, 120); x.lineTo(350, 440); x.lineTo(250, 440); x.closePath(); });
      shape(x, shade(o.color, -0.15), () => rrect(x, 218, 104, 164, 26, 4));
      shape(x, o.cap, () => rrect(x, 250, 440, 100, 80, 10));
      label(x, 250, 220, 100, 120, o.word, o.ink);
    } else {   // lipstick
      shape(x, o.cap, () => rrect(x, 240, 330, 120, 190, 10));
      shape(x, shade(o.cap, 0.35), () => rrect(x, 252, 270, 96, 70, 6));
      shape(x, o.color, () => { x.moveTo(262, 272); x.lineTo(262, 170); x.quadraticCurveTo(300, 120, 338, 150); x.lineTo(338, 272); x.closePath(); });
      shape(x, "rgba(255,255,255,.3)", () => rrect(x, 272, 175, 12, 90, 6));
    }
    return c;
  }

  // ---------- handmade ----------
  function drawHandmade(o) {
    const [c, x] = stage(o.bg);
    const dark = shade(o.color, -0.25);
    if (o.kind === "vase") {
      shape(x, o.color, () => { x.moveTo(255, 110); x.lineTo(345, 110); x.quadraticCurveTo(340, 190, 390, 260); x.quadraticCurveTo(460, 380, 380, 510); x.lineTo(220, 510); x.quadraticCurveTo(140, 380, 210, 260); x.quadraticCurveTo(260, 190, 255, 110); });
      shape(x, dark, () => { x.ellipse(300, 110, 46, 12, 0, 0, TAU); });
      x.fillStyle = "rgba(60,40,30,.35)";
      for (let i = 0; i < 70; i++) { const px = 200 + (i * 71) % 200, py = 220 + (i * 43) % 280; x.beginPath(); x.arc(px, py, 2.4, 0, TAU); x.fill(); }
    } else if (o.kind === "bowl") {
      shape(x, o.color, () => { x.moveTo(110, 300); x.lineTo(490, 300); x.quadraticCurveTo(480, 500, 300, 505); x.quadraticCurveTo(120, 500, 110, 300); });
      shape(x, dark, () => { x.ellipse(300, 300, 190, 36, 0, 0, TAU); });
      x.strokeStyle = "rgba(0,0,0,.15)"; x.lineWidth = 3;
      [340, 380, 420, 460].forEach((y, i) => { x.beginPath(); x.moveTo(140 + i * 18, y); x.quadraticCurveTo(300, y + 25, 460 - i * 18, y); x.stroke(); });
    } else if (o.kind === "candle") {
      shape(x, "rgba(255,255,255,.4)", () => rrect(x, 195, 230, 210, 280, 26), "rgba(0,0,0,.12)", 3);
      shape(x, o.color, () => rrect(x, 205, 300, 190, 200, 20));
      x.strokeStyle = "#2b2b2b"; x.lineWidth = 5; x.beginPath(); x.moveTo(300, 300); x.lineTo(300, 260); x.stroke();
      shape(x, "#f6b93b", () => { x.moveTo(300, 175); x.quadraticCurveTo(330, 230, 300, 262); x.quadraticCurveTo(270, 230, 300, 175); });
      shape(x, "#fff3c4", () => { x.ellipse(300, 240, 8, 16, 0, 0, TAU); });
      label(x, 230, 370, 140, 60, o.word, "#2b2b2b");
    } else {   // knitted beanie
      shape(x, o.color, () => { x.moveTo(150, 400); x.quadraticCurveTo(150, 170, 300, 165); x.quadraticCurveTo(450, 170, 450, 400); x.closePath(); });
      shape(x, dark, () => rrect(x, 135, 380, 330, 100, 22));
      x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 4;
      for (let k = 0; k < 14; k++) { const px = 155 + k * 22; x.beginPath(); x.moveTo(px, 390); x.lineTo(px, 470); x.stroke(); }
      for (let k = 0; k < 7; k++) { const px = 190 + k * 37; x.beginPath(); x.moveTo(px, 200 + Math.abs(px - 300) * 0.5); x.lineTo(px, 375); x.stroke(); }
      shape(x, o.pom || "#f1ebe1", () => { x.arc(300, 150, 48, 0, TAU); });
    }
    return c;
  }

  // ---------- home bakes ----------
  function drawBake(o) {
    const [c, x] = stage(o.bg);
    if (o.kind === "cake") {
      shape(x, "#e8e2d6", () => { x.ellipse(300, 495, 220, 30, 0, 0, TAU); });
      shape(x, o.color, () => rrect(x, 130, 250, 340, 240, 18));
      shape(x, o.filling, () => rrect(x, 130, 360, 340, 22, 4));
      shape(x, o.icing, () => { x.moveTo(130, 268); x.quadraticCurveTo(130, 240, 160, 240); x.lineTo(440, 240); x.quadraticCurveTo(470, 240, 470, 268); for (let k = 0; k <= 8; k++) { const px = 470 - k * 42.5; x.quadraticCurveTo(px - 10, 300 + (k % 2) * 25, px - 21, 268); } x.closePath(); });
      [190, 245, 300, 355, 410].forEach(px => shape(x, o.top, () => { x.arc(px, 228, 16, 0, TAU); }));
    } else if (o.kind === "cookies") {
      [[220, 260, 95], [390, 300, 90], [290, 420, 100]].forEach(([cx, cy, r]) => {
        shape(x, o.color, () => { x.arc(cx, cy, r, 0, TAU); });
        shape(x, shade(o.color, 0.15), () => { x.arc(cx - 15, cy - 15, r * 0.6, 0, TAU); });
        x.fillStyle = o.top;
        for (let k = 0; k < 7; k++) { const a = k * 2.4, d = (k * 13) % (r - 25) + 15; x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 10, 8, a, 0, TAU); x.fill(); }
      });
    } else if (o.kind === "cupcake") {
      shape(x, o.filling, () => poly(x, [[200, 330], [400, 330], [370, 500], [230, 500]]));
      x.strokeStyle = "rgba(0,0,0,.12)"; x.lineWidth = 4;
      for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(215 + k * 28, 335); x.lineTo(240 + k * 20, 495); x.stroke(); }
      [[300, 300, 120, 50], [300, 245, 95, 45], [300, 195, 62, 40]].forEach(([cx, cy, rx, ry]) => shape(x, o.icing, () => { x.ellipse(cx, cy, rx, ry, 0, 0, TAU); }, "rgba(0,0,0,.06)", 3));
      shape(x, o.top, () => { x.arc(300, 150, 22, 0, TAU); });
      x.fillStyle = "#ffffff";
      for (let k = 0; k < 14; k++) { const px = 210 + (k * 37) % 180, py = 220 + (k * 23) % 90; x.fillRect(px, py, 10, 4); }
    } else if (o.kind === "bread") {
      shape(x, o.color, () => { x.ellipse(300, 380, 210, 120, 0, 0, TAU); });
      shape(x, shade(o.color, 0.2), () => { x.ellipse(290, 350, 160, 70, 0, 0, TAU); });
      x.strokeStyle = shade(o.color, 0.5); x.lineWidth = 10;
      [-80, 0, 80].forEach(dx => { x.beginPath(); x.moveTo(250 + dx, 300); x.quadraticCurveTo(300 + dx, 360, 340 + dx, 440); x.stroke(); });
    } else {   // brownies
      [[150, 190], [310, 190], [150, 350], [310, 350]].forEach(([bx, by]) => {
        shape(x, o.color, () => rrect(x, bx, by, 140, 140, 10));
        shape(x, shade(o.color, 0.18), () => rrect(x, bx, by, 140, 30, 10));
        x.fillStyle = o.top;
        for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(bx + 25 + (k * 41) % 95, by + 60 + (k * 29) % 60, 7, 0, TAU); x.fill(); }
      });
    }
    return c;
  }

  // ---------- general ----------
  function drawGoods(o) {
    const [c, x] = stage(o.bg);
    if (o.kind === "mug") {
      x.strokeStyle = "rgba(0,0,0,.2)"; x.lineWidth = 38;
      x.beginPath(); x.arc(410, 330, 62, -Math.PI / 2, Math.PI / 2); x.stroke();
      x.strokeStyle = o.color; x.lineWidth = 30;
      x.beginPath(); x.arc(410, 330, 62, -Math.PI / 2, Math.PI / 2); x.stroke();
      shape(x, o.color, () => rrect(x, 170, 200, 240, 300, 26), "rgba(0,0,0,.2)", 4);
      shape(x, shade(o.color, -0.25), () => { x.ellipse(290, 205, 120, 20, 0, 0, TAU); });
      shape(x, o.trim, () => rrect(x, 170, 300, 240, 40, 0));
    } else if (o.kind === "tote") {
      x.strokeStyle = shade(o.color, -0.2); x.lineWidth = 16;
      x.beginPath(); x.moveTo(220, 230); x.quadraticCurveTo(230, 90, 285, 230); x.stroke();
      x.beginPath(); x.moveTo(315, 230); x.quadraticCurveTo(370, 90, 380, 230); x.stroke();
      shape(x, o.color, () => poly(x, [[160, 220], [440, 220], [460, 510], [140, 510]]));
      shape(x, o.trim, () => { x.arc(300, 360, 70, 0, TAU); });
      shape(x, o.color, () => { x.arc(300, 360, 38, 0, TAU); });
    } else if (o.kind === "notebook") {
      shape(x, shade(o.color, -0.3), () => rrect(x, 180, 120, 260, 380, 14));
      shape(x, o.color, () => rrect(x, 165, 110, 260, 380, 14));
      shape(x, o.trim, () => rrect(x, 365, 110, 16, 380, 0));
      label(x, 200, 200, 150, 60, o.word, "#2b2b2b");
    } else {   // plant in a pot
      x.fillStyle = "#3f7d4e";
      [[-0.9, 150], [-0.4, 200], [0, 230], [0.4, 200], [0.9, 150]].forEach(([a, len]) => {
        x.save(); x.translate(300, 330); x.rotate(a);
        x.beginPath(); x.ellipse(0, -len / 2, 34, len / 2, 0, 0, TAU); x.fill();
        x.restore();
      });
      shape(x, o.color, () => poly(x, [[190, 320], [410, 320], [380, 510], [220, 510]]));
      shape(x, shade(o.color, -0.15), () => rrect(x, 180, 305, 240, 40, 6));
    }
    return c;
  }

  // ---------- the shops ----------
  // Build a whole shop from a short description. Each product: [name, price, art, fields, details, status].
  function build(type, d) {
    const shop = ShopConfig.createDefaultShop(type);
    shop.name = d.name;
    shop.city = d.city || "";
    if (d.info) shop.info = d.info;                       // delivery, payment and returns badges
    shop.logo = d.logo;
    shop.bannerText = d.banner;
    shop.aboutText = "This is a made-up demo shop. " + d.about;
    shop.faq = d.faq.map(([q, a]) => ({ q, a }));
    shop.contact = { instagram: "", whatsapp: d.phone };
    if (d.sellWhat) shop.sellWhat = d.sellWhat;           // "Others" shops only
    if (d.customFields) shop.customFields = d.customFields;
    shop.products = d.items.map((it, i) => {
      const photos = twoPhotos(it.draw, it.art);
      return {
        id: type.slice(0, 3) + "demo" + (i + 1),
        name: it.name, price: it.price, status: it.sold ? "sold" : "available",
        photos: photos, photo: photos[0],
        details: it.details || "", fields: it.fields || {}
      };
    });
    return ShopStore.sanitizeShop(shop);
  }

  const SHOPS = {
    clothing: () => build("clothing", {
      name: "Second Bloom Thrift", info: { ships: "Ships across the US", pay: "Zelle or Venmo", returns: "All sales final" }, city: "Brooklyn", logo: monogram("SB", "#7a4b8c", "#f7eefa"),
      banner: "Thrifted and pre-loved clothing, washed and ready to wear",
      about: "Imagine a student who thrifts good-quality clothes, washes and photographs them, and sells them on Instagram.",
      faq: [["Are the clothes washed?", "Yes, every piece is washed and checked before it is listed."], ["Do you ship?", "Yes, tracked post in 2 to 4 days, or pick up nearby."]],
      phone: "15555550144",
      items: [
        { name: "Faded denim jacket", price: 38, draw: drawTop, art: { kind: "jacket", bg: "#e6edf5", color: "#5b7fa6", zx: 300, zy: 260 }, fields: { size: "M", condition: "Like new" }, details: "Classic fit, soft from years of wear." },
        { name: "Cloud hoodie", price: 26, draw: drawTop, art: { kind: "hoodie", bg: "#f3eef8", color: "#b9a3d6", alt: { color: "#8fb8a3", bg: "#eaf3ee" } }, fields: { size: "L", condition: "Good" }, details: "Thick cotton, kangaroo pocket. Also came in sage." },
        { name: "Polka dot sundress", price: 32, draw: drawDress, art: { bg: "#fbefe9", color: "#d9735b", zx: 300, zy: 360 }, fields: { size: "S", condition: "Like new" }, details: "Light cotton, ties at the back." },
        { name: "Graphic tee", price: 14, draw: drawTop, art: { kind: "tee", bg: "#f2f2ee", color: "#2e3440", print: "#f4d35e", word: "SUNNY", alt: { color: "#f4f1ea", print: "#2e3440" } }, fields: { size: "M", condition: "Good" }, details: "Boxy fit. Two colours available." },
        { name: "Straight-leg jeans", price: 29, draw: drawJeans, art: { bg: "#eef1f5", color: "#3d5a80", zx: 300, zy: 200 }, fields: { size: "M", condition: "Good" }, details: "Mid-rise, 30 inch leg." },
        { name: "Wool overshirt", price: 34, sold: true, draw: drawTop, art: { kind: "jacket", bg: "#f1ece4", color: "#8c6a4f" }, fields: { size: "XL", condition: "Good" }, details: "Sold, but more like it are coming." }
      ]
    }),
    shoes: () => build("shoes", {
      name: "Laced Up Resale", info: { ships: "Ships across the US, or pickup in Jersey City", pay: "Zelle or Cash App", returns: "Exchange within 7 days" }, city: "Jersey City", logo: monogram("LU", "#1d4e89", "#eef4fb"),
      banner: "Clean sneakers and boots, checked and fairly priced",
      about: "Imagine a reseller who buys sneakers, deep-cleans them and sells them through TikTok and WhatsApp.",
      faq: [["Are they real?", "Every pair is checked by hand before it is listed."], ["Can I try them on?", "Pick-up is possible in town, so you can try before paying."]],
      phone: "15555550145",
      items: [
        { name: "Court classic low", price: 55, draw: drawShoe, art: { bg: "#eef2f7", color: "#f7f7f5", trim: "#1d4e89", sole: "#e9e4da", lace: "#ffffff", alt: { trim: "#2e7d4f", bg: "#edf5ef" } }, fields: { size: "9", brand: "Northpeak", condition: "Like new" }, details: "Leather upper, barely worn. Also came in green." },
        { name: "Runner mesh", price: 48, draw: drawShoe, art: { bg: "#fdf0ea", color: "#ef8354", trim: "#2d3142", sole: "#ffffff", lace: "#2d3142", zx: 330, zy: 370 }, fields: { size: "10", brand: "Swiftline", condition: "Good" }, details: "Light running shoe, new insoles." },
        { name: "Suede chelsea boot", price: 72, draw: drawShoe, art: { kind: "boot", bg: "#f3ede6", color: "#8a6748", trim: "#6e513a", sole: "#2b2b2b", lace: "#6e513a" }, fields: { size: "8.5", brand: "Fernwood", condition: "Good" }, details: "Soft suede, resoled last year." },
        { name: "Skate low black", price: 40, draw: drawShoe, art: { bg: "#eceff1", color: "#2b2d31", trim: "#f7f7f5", sole: "#f7f7f5", lace: "#f7f7f5" }, fields: { size: "9.5", brand: "Northpeak", condition: "Good" }, details: "Canvas, light wear on the toe." },
        { name: "Retro trainer", price: 60, sold: true, draw: drawShoe, art: { bg: "#f6f2e7", color: "#f2e8cf", trim: "#bc4b51", sole: "#e0c9a6", lace: "#ffffff" }, fields: { size: "7", brand: "Swiftline", condition: "Like new" }, details: "Sold. Message me to hear when the next pair comes in." }
      ]
    }),
    jewelry: () => build("jewelry", {
      name: "Little Lune Studio", info: { ships: "Ships across the US", pay: "Venmo or PayPal", returns: "Exchange within 14 days" }, city: "Hoboken", logo: monogram("L", "#3d2f4f", "#e9d8b4", true),
      banner: "Everyday jewelry, finished by hand in small batches",
      about: "Imagine a maker who sets stones and threads pearls at their kitchen table, and sells through Instagram.",
      faq: [["Will it tarnish?", "Sterling silver can darken; a soft cloth brings it back. Plated pieces last longest kept dry."], ["Do you do gift wrap?", "Yes, every order comes in a small gift box."]],
      phone: "15555550146",
      items: [
        { name: "Amethyst solitaire ring", price: 64, draw: drawJewel, art: { kind: "ring", tone: "silver", stone: "#8e5bb5", bg: "#efe9f3", zx: 300, zy: 200 }, fields: { piece: "Ring", material: "Sterling silver", stone: "Amethyst", fit: "Sizes 5 to 9" }, details: "A single cut stone on a slim band." },
        { name: "Pearl drop earrings", price: 38, draw: drawJewel, art: { kind: "earrings", tone: "gold", pearl: true, bg: "#f6efe4", zx: 210, zy: 260 }, fields: { piece: "Earrings", material: "Gold plated", stone: "Freshwater pearl", fit: "3 cm drop" }, details: "Light enough to wear all day." },
        { name: "Emerald pendant", price: 85, draw: drawJewel, art: { kind: "necklace", tone: "gold", stone: "#2e8b6a", bg: "#edf3ef", zx: 300, zy: 380 }, fields: { piece: "Necklace", material: "Solid gold", stone: "Lab emerald", fit: "45 cm chain" }, details: "Comes with a matching chain." },
        { name: "Rose quartz bracelet", price: 29, draw: drawJewel, art: { kind: "bracelet", tone: "rose", stone: "#f2b8c6", bg: "#fbf0f2", alt: { stone: "#9ec5e8", bg: "#eef4fa" } }, fields: { piece: "Bracelet", material: "Beads", stone: "Rose quartz", fit: "Stretch fit" }, details: "Also made in blue lace agate." },
        { name: "Sapphire studs", price: 58, sold: true, draw: drawJewel, art: { kind: "earrings", tone: "silver", stone: "#2f5aa8", bg: "#ecf0f7" }, fields: { piece: "Earrings", material: "Sterling silver", stone: "Lab sapphire", fit: "Studs" }, details: "Sold out. A new batch is being made." }
      ]
    }),
    beauty: () => build("beauty", {
      name: "Petal and Pine", info: { ships: "Ships across the US", pay: "Zelle or Venmo", returns: "Unopened items within 14 days" }, city: "Princeton", logo: monogram("P", "#b04a6a", "#fff0f4", true),
      banner: "Small-batch skincare and lip colour, sold by message",
      about: "Imagine a maker who blends face oils and balms in small batches and sells them on Instagram and WhatsApp.",
      faq: [["Is it safe for sensitive skin?", "Each product says who it suits. Patch test first if your skin is sensitive."], ["How long does it last?", "Every product lists a use-by time after opening."]],
      phone: "15555550147",
      items: [
        { name: "Rose face oil", price: 24, draw: drawBeauty, art: { kind: "dropper", bg: "#fbeef1", color: "#e9a3b5", cap: "#2b2b2b", word: "ROSE", ink: "#7a2e45", zx: 300, zy: 300 }, fields: { category: "Skincare", skin: "Dry skin", volume: "30 ml", expiry: "12 months after opening" }, details: "Rosehip and jojoba oil. 3 drops at night." },
        { name: "Whipped body butter", price: 18, draw: drawBeauty, art: { kind: "jar", bg: "#f3efe7", color: "#efe1c6", cap: "#8a6748", word: "SHEA", ink: "#5a4330", alt: { color: "#d9ecd9", cap: "#4f7d5b", bg: "#eef5ee", word: "MINT" } }, fields: { category: "Body", skin: "All skin types", volume: "200 ml", expiry: "6 months after opening" }, details: "Shea and cocoa butter. Comes in vanilla or mint." },
        { name: "Gentle gel cleanser", price: 15, draw: drawBeauty, art: { kind: "tube", bg: "#eef4f7", color: "#bfe0ea", cap: "#ffffff", word: "GEL", ink: "#25606f" }, fields: { category: "Skincare", skin: "Sensitive skin", volume: "120 ml", expiry: "9 months after opening" }, details: "No fragrance. Morning and night." },
        { name: "Velvet lipstick", price: 16, draw: drawBeauty, art: { kind: "lipstick", bg: "#f8ecec", color: "#b0303f", cap: "#d4a84b", alt: { color: "#c9736d", bg: "#f8efea" } }, fields: { category: "Makeup", skin: "All skin types", volume: "3.5 g", expiry: "18 months" }, details: "Soft matte. Shades: berry and nude." },
        { name: "Night repair balm", price: 26, sold: true, draw: drawBeauty, art: { kind: "jar", bg: "#ecebf3", color: "#cfc6e8", cap: "#3d2f4f", word: "NIGHT", ink: "#3d2f4f" }, fields: { category: "Skincare", skin: "Dry skin", volume: "50 ml", expiry: "6 months after opening" }, details: "Sold out until the next batch." }
      ]
    }),
    handmade: () => build("handmade", {
      name: "Kiln and Loom", info: { ships: "Ships across the US", pay: "PayPal or Zelle", returns: "Custom orders are final" }, city: "Philadelphia", logo: monogram("K", "#b4532a", "#fdf1e6", true),
      banner: "Handmade pottery, candles and knits for slow homes",
      about: "Imagine a maker with a small studio who throws pots, pours candles and knits in winter, and sells by message.",
      faq: [["Is every piece the same?", "No, each is made by hand, so glaze and size vary a little."], ["What does made to order mean?", "It is made after you order. It takes about 2 weeks."]],
      phone: "15555550148",
      items: [
        { name: "Speckled bud vase", price: 42, draw: drawHandmade, art: { kind: "vase", bg: "#f4ede4", color: "#e6d8c3", zx: 300, zy: 320 }, fields: { material: "Ceramic", made: "Ready to ship", dimensions: "18 cm tall", colour: "Oat" }, details: "Wheel-thrown stoneware, glazed inside so it holds water." },
        { name: "Olive wood bowl", price: 36, draw: drawHandmade, art: { kind: "bowl", bg: "#f1ece2", color: "#b98b5e", zx: 300, zy: 380 }, fields: { material: "Wood", made: "Ready to ship", dimensions: "24 cm wide", colour: "Natural" }, details: "Finished with food-safe oil." },
        { name: "Fig and cedar candle", price: 22, draw: drawHandmade, art: { kind: "candle", bg: "#efeae4", color: "#e9dcc9", word: "FIG", alt: { color: "#d8e3d2", word: "PINE", bg: "#ebf0e8" } }, fields: { material: "Wax", made: "Ready to ship", dimensions: "200 g", colour: "Cream" }, details: "Soy wax, cotton wick, about 40 hours." },
        { name: "Chunky knit beanie", price: 28, draw: drawHandmade, art: { kind: "beanie", bg: "#f2ece8", color: "#c0583b", alt: { color: "#4f6d7a", bg: "#eaeff1", pom: "#e9e2d6" } }, fields: { material: "Yarn", made: "Made to order", dimensions: "One size", colour: "Rust or slate" }, details: "Merino blend. Knitted after you order." },
        { name: "Glazed serving bowl", price: 55, sold: true, draw: drawHandmade, art: { kind: "bowl", bg: "#e9eef0", color: "#5f8ea0" }, fields: { material: "Ceramic", made: "Made to order", dimensions: "30 cm wide", colour: "Ocean" }, details: "This one is sold. Order a new one, made in about 2 weeks." }
      ]
    }),
    bakes: () => build("bakes", {
      name: "Sunday Crumb", info: { ships: "Pickup in Edison, or local delivery", pay: "Cash or Zelle", returns: "Fresh bakes are final" }, city: "Edison", logo: monogram("SC", "#8a4b2c", "#fff3e3"),
      banner: "Cakes, cookies and bread from a home kitchen, made to order",
      about: "Imagine a home baker who takes orders through WhatsApp for birthdays and weekends.",
      faq: [["How far ahead should I order?", "Each bake says how much notice it needs. Cakes need 2 days."], ["Pick-up or delivery?", "Pick-up, or delivery within 5 km for a small fee."], ["Allergies?", "Each bake lists its dietary info. Ask if you need anything left out."]],
      phone: "15555550149",
      items: [
        { name: "Chocolate fudge cake", price: 35, draw: drawBake, art: { kind: "cake", bg: "#fbf1e6", color: "#5a3826", filling: "#f2d7b6", icing: "#3b2418", top: "#c0392b", zx: 300, zy: 300 }, fields: { kind: "Cake", serves: "8 to 10", dietary: "Eggless", notice: "2 days" }, details: "Dark chocolate sponge, fudge icing, cherries on top." },
        { name: "Chunky choc chip cookies", price: 12, draw: drawBake, art: { kind: "cookies", bg: "#f7efe4", color: "#c98d4f", top: "#4a2c1d" }, fields: { kind: "Cookies", serves: "6 cookies", dietary: "Regular", notice: "Same day" }, details: "Crisp edges, soft middle." },
        { name: "Strawberry cupcakes", price: 18, draw: drawBake, art: { kind: "cupcake", bg: "#fdf0f2", filling: "#f4c06b", icing: "#f7b6c2", top: "#d7263d", alt: { icing: "#bde0c8", top: "#5b8c5a", bg: "#eef6f0" } }, fields: { kind: "Cupcakes", serves: "6 pieces", dietary: "Regular", notice: "1 day" }, details: "Vanilla sponge, strawberry icing. Pistachio on request." },
        { name: "Sourdough loaf", price: 8, draw: drawBake, art: { kind: "bread", bg: "#f3ede3", color: "#b9773e", zx: 300, zy: 360 }, fields: { kind: "Bread", serves: "1 loaf", dietary: "Vegan", notice: "1 day" }, details: "48-hour slow ferment. Baked Friday and Saturday." },
        { name: "Walnut brownies", price: 14, sold: true, draw: drawBake, art: { kind: "brownies", bg: "#f5ece2", color: "#4a2c1d", top: "#c9a36b" }, fields: { kind: "Brownies", serves: "9 squares", dietary: "Regular", notice: "1 day" }, details: "Sold out this week." }
      ]
    }),
    general: () => build("general", {
      name: "Corner Finds", info: { ships: "Local pickup in Newark", pay: "Cash on pickup, or Zelle", returns: "Exchange within 7 days" }, city: "Newark", logo: monogram("CF", "#1f6feb", "#eef4ff"),
      banner: "Useful little things for home and desk",
      about: "Imagine a small shop that sells a mix of homeware and stationery through Instagram.",
      faq: [["How do I order?", "Add things to your cart and send the order by WhatsApp."], ["Do you restock?", "Most things, yes. Message me to be told when."]],
      phone: "15555550150",
      // An "Others" shop names its own details.
      sellWhat: "Home and desk goods",
      customFields: ["Material", "Size", ""],
      items: [
        { name: "Stripe mug", price: 12, draw: drawGoods, art: { kind: "mug", bg: "#eef3fb", color: "#f6f4ee", trim: "#1f6feb", alt: { trim: "#e4572e", bg: "#fbefeb" } }, fields: { c1: "Stoneware", c2: "350 ml" }, details: "Holds 350 ml. Blue or red stripe." },
        { name: "Canvas tote", price: 16, draw: drawGoods, art: { kind: "tote", bg: "#f2efe8", color: "#e8dcc4", trim: "#2b2b2b" }, fields: { c1: "Cotton canvas", c2: "38 x 42 cm" }, details: "Heavy cotton with an inside pocket." },
        { name: "Linen notebook", price: 9, draw: drawGoods, art: { kind: "notebook", bg: "#eef1ec", color: "#7d9b76", trim: "#e9c46a", word: "NOTES", zx: 280, zy: 250 }, fields: { c1: "Linen cover", c2: "A5" }, details: "A5, 120 dotted pages." },
        { name: "Little pothos plant", price: 14, draw: drawGoods, art: { kind: "plant", bg: "#eef4ee", color: "#d98c5f", zx: 300, zy: 220 }, fields: { c1: "Terracotta pot", c2: "12 cm pot" }, details: "Easy-care plant in a terracotta pot." },
        { name: "Desk mug, matte black", price: 13, sold: true, draw: drawGoods, art: { kind: "mug", bg: "#ecedef", color: "#2b2d31", trim: "#8a8f98" }, fields: { c1: "Stoneware", c2: "300 ml" }, details: "Sold out." }
      ]
    })
  };

  // Returns a finished demo shop for this type, or null if there is none here.
  function forType(type) { return SHOPS[type] ? SHOPS[type]() : null; }

  return { forType };
})();
