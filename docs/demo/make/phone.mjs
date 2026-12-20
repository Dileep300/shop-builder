import * as R from './rec.mjs';
import fs from 'node:fs';
const OUT = '/home/user/vid/clips';
const DRY = process.env.DRY === '1';
const which = process.argv[2] || 'all';
const marks = {};
let n = 0;
async function session() {
  const r = await R.open({ width: 390, height: 844, dpr: DRY ? 1 : 3, mobile: true, touch: true });
  await r.page.addInitScript(() => addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[target=_blank]'); if (a) { e.preventDefault(); window.__lastHref = a.href; } }, true));
  return r;
}
const start = async r => { r.marks = []; if (!DRY) await R.startRec(r); else { r.frames = []; r.t0 = Date.now()/1000; } };
const stop = async (r, name) => { marks[name] = r.marks; if (!DRY) await R.stopRec(r, `${OUT}/${name}.mp4`); };
const sh = async (r, name) => { if (DRY) await r.page.screenshot({ path: `/tmp/old/ph-${String(++n).padStart(2,'0')}-${name}.png` }); };
const tap = async (r, sel, ms = 650, o = {}) => { await R.click(r, sel, ms, { before: 220, ...o }); };

if (which === 'all' || which === 'buyer') {
  const r = await session(); const p = r.page; const W = ms => p.waitForTimeout(ms);
  await p.goto('http://localhost:8766/watches/index.html'); await W(300);
  await p.evaluate(() => localStorage.clear()); await p.goto('http://localhost:8766/watches/index.html'); await W(1800);
  await p.mouse.move(250, 620);
  await start(r);
  await W(1300); R.mark(r, 'hero'); await sh(r, 'hero');
  await p.evaluate(() => window.__curShow(true)); await W(250);
  // finger swipes up: move finger while page scrolls
  const swipeUp = async (dy, ms) => { await Promise.all([R.moveTo(r, 250, 300, ms), R.smoothScroll(r, dy, ms)]); await p.evaluate(() => window.__curShow(false)); await W(200); await p.mouse.move(250, 620); await p.evaluate(() => window.__curShow(true)); };
  await swipeUp(500, 900); await W(250);
  const y = await p.evaluate(() => document.querySelector('[data-slides]').getBoundingClientRect().top);
  await Promise.all([R.moveTo(r, 250, 280, 1000), R.smoothScroll(r, y - 150, 1000)]); await W(400);
  R.mark(r, 'grid'); await sh(r, 'grid');
  // swipe photos on the first card
  const sb = await R.box(r, '[data-slides]');
  await p.evaluate(() => window.__curShow(true));
  await R.moveTo(r, sb.x + sb.width * 0.8, sb.y + sb.height * 0.55, 450);
  await p.mouse.down();
  await Promise.all([R.moveTo(r, sb.x + sb.width * 0.15, sb.y + sb.height * 0.55, 550),
    p.evaluate(async () => { const s = document.querySelector('[data-slides]'); s.style.scrollSnapType = 'none'; const st = s.scrollLeft, d = s.clientWidth, t0 = performance.now();
      await new Promise(res => { const f = now => { const k = Math.min(1, (now - t0) / 550); s.scrollLeft = st + d * (1 - Math.pow(1 - k, 3)); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }); s.style.scrollSnapType = ''; })]);
  await p.mouse.up(); R.mark(r, 'swiped'); await W(700); await sh(r, 'swiped');
  // heart on the second card
  await tap(r, '[data-wish="demo2"]', 600); await W(900); R.mark(r, 'heart'); await sh(r, 'heart');
  // add to cart
  await tap(r, '[data-add="demo1"]', 650); await W(1300); R.mark(r, 'added'); await sh(r, 'added');
  // open cart from the bottom bar
  await tap(r, '[data-open-cart]:visible >> nth=-1', 700); await W(1100); R.mark(r, 'cart'); await sh(r, 'cart');
  await tap(r, '[data-send] a.mbtn', 700); await W(350); await p.evaluate(() => window.__curShow(false)); await W(1000); R.mark(r, 'sent'); await sh(r, 'sent');
  console.log('href', await p.evaluate(() => window.__lastHref));
  await stop(r, 'p1-buyer');
  await r.browser.close();
}

if (which === 'all' || which === 'montage') {
  for (const t of ['tattoos', 'jewelry', 'home-bakes', 'beauty', 'clothing', 'handmade', 'shoes', 'others']) {
    const r = await session(); const p = r.page;
    await p.goto(`http://localhost:8766/${t}/index.html`); await p.waitForTimeout(1800);
    await start(r);
    await p.waitForTimeout(1200);
    await R.smoothScroll(r, 1500, 3200); await p.waitForTimeout(600); await sh(r, t);
    await stop(r, 'm-' + t);
    await r.browser.close();
  }
}
fs.writeFileSync(`${OUT}/marks-phone-${which}.json`, JSON.stringify(marks, null, 1));
