import * as R from './rec.mjs';
import fs from 'node:fs';
const OUT = '/home/user/vid/clips';
const DRY = process.env.DRY === '1';
const r = await R.open({ width: 1440, height: 900, dpr: DRY ? 1 : 2 });
const p = r.page;
const PH = '/home/user/vid/sites/watches/photos/';
const allMarks = {};
let n = 0;
const sh = async name => { if (DRY) await p.screenshot({ path: `/tmp/old/dry-${String(++n).padStart(2,'0')}-${name}.png` }); };
const start = async () => { r.marks = []; if (!DRY) await R.startRec(r); else { r.frames = []; r.t0 = Date.now()/1000; } };
const stop = async name => { allMarks[name] = r.marks; if (!DRY) await R.stopRec(r, `${OUT}/${name}.mp4`); };
const W = ms => p.waitForTimeout(ms);
// Stop real tabs opening.
await p.addInitScript(() => addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[target=_blank]'); if (a) { e.preventDefault(); window.__lastHref = a.href; } }, true));

// ---------- D1: start screen -> pick Watches ----------
await p.goto('http://localhost:8765/'); await W(400);
await p.evaluate(() => localStorage.clear()); await p.goto('http://localhost:8765/'); await W(1500);
await p.mouse.move(980, 560);
await start();
await W(1400); R.mark(r, 'hero');
await R.moveTo(r, 720, 600, 700);
await R.smoothScroll(r, 1000, 1700);           // to "What do you sell?"
await W(200);
await R.scrollElTo(r, '#choose-title', 40, 700);
await W(700); R.mark(r, 'grid'); await sh('grid');
await R.moveToEl(r, '.type-tile:nth-child(4) .type-card', 650); await W(450);
await R.moveToEl(r, '.type-tile:nth-child(9) .type-card', 650); await W(450);
await R.markEl(r, 'watches', '.type-tile:nth-child(1) .type-card');
await R.click(r, '.type-tile:nth-child(1) .type-card', 800);
await W(1600); R.mark(r, 'editor'); await sh('editor');
await stop('d1-pick');

// ---------- D2: basics, live preview ----------
await p.evaluate(() => scrollTo(0, 0));
await start();
await W(500);
await R.markEl(r, 'name', '#f-name');
await R.click(r, '#f-name', 600); await W(250);
await R.typeText(r, 'Lantern Hour Vintage', 70);
R.mark(r, 'nameDone'); await W(700);
await R.click(r, '#f-city', 500); await W(200);
await R.typeText(r, 'New York', 70); await p.keyboard.press('Escape');
R.mark(r, 'cityDone'); await W(500);
await R.click(r, '#f-banner', 500); await W(200);
await R.typeText(r, 'Hand-picked vintage watches, checked before they ship', 38);
R.mark(r, 'bannerDone'); await W(1300); await sh('basics');
await R.markEl(r, 'device', '#device');
await stop('d2-basics');

// ---------- D3: add a product ----------
await start();
await R.scrollElTo(r, '#g-products', 30, 900); await W(400);
await R.click(r, '#product-add', 700); await W(700);
R.mark(r, 'editorOpen'); await sh('pe-open');
await R.click(r, '#product-editor .drop', 600); await W(300);
await p.setInputFiles('#pe-photo', [PH + 'marlowe-field-watch-1.jpg', PH + 'marlowe-field-watch-2.jpg']);
await W(1100); R.mark(r, 'photos');
await R.click(r, '#pe-name', 600); await R.typeText(r, 'Marlowe Field Watch', 55);
await R.click(r, '#pe-price', 500); await R.typeText(r, '240', 90);
await W(300); await R.markEl(r, 'code', '.code-row'); await sh('pe-code');
const f = p.locator('#pe-fields');
await R.scrollElTo(r, '#pe-fields', 260, 700); await W(250);
await R.click(r, f.getByLabel('Brand'), 600); await R.typeText(r, 'Marlowe', 55);
await R.click(r, f.getByLabel('Year'), 400); await R.typeText(r, '1968', 80);
await R.moveToEl(r, f.getByLabel('Condition'), 500); await W(150);
await f.getByLabel('Condition').selectOption('Good'); await W(500);
await R.click(r, '#pe-details', 500); await R.typeText(r, 'Hand-wound, keeps good time. New leather strap.', 30);
await W(300); await sh('pe-filled');
await R.scrollElTo(r, '#pe-save', 420, 600); await W(200);
await R.click(r, '#pe-save', 600); await W(900);
R.mark(r, 'saved');
await W(500);
await R.scrollElTo(r, '#shop-root [data-add]', 330, 1400, '#phone');
R.mark(r, 'card'); await W(2000); await sh('saved');
await R.markEl(r, 'device', '#device');
await stop('d3-product');

// ---------- D4: starter looks ----------
await p.evaluate(() => { document.querySelector('#phone').scrollTop = 0; });
await R.scrollElTo(r, '#g-look', 30, 1); await W(600);
await start();
await W(500);
await R.scrollElTo(r, '#looks-label', 60, 700); await W(300);
await R.markEl(r, 'looks', '#starter-looks');
for (const i of [1, 2, 0]) {
  await R.click(r, `#starter-looks [data-look="${i}"]`, 650); await W(1500); await sh('look' + i);
}
R.mark(r, 'looksDone');
await R.markEl(r, 'device', '#device');
await stop('d4-looks');

// ---------- D5: phone / laptop ----------
await R.scrollElTo(r, '.device-pick', 120, 1); await W(500);
await start();
await W(400);
await R.click(r, '[data-device="laptop"]', 700); await W(2200); R.mark(r, 'laptop'); await sh('laptop');
await R.markEl(r, 'device', '#device');
await R.click(r, '[data-device="phone"]', 600); await W(1500); R.mark(r, 'phone');
await stop('d5-device');

// ---------- D6: dashboard (demo shop) ----------
await p.evaluate(() => localStorage.clear()); await p.goto('http://localhost:8765/'); await W(1200);
await p.locator('[aria-label="See a demo shop: watches"]').click(); await W(1500);
await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(900, 300); await W(300);
await start();
await W(400);
await R.click(r, '#dash-btn', 700); await W(1400); R.mark(r, 'dash'); await sh('dash');
await R.moveToEl(r, '#dashboard .stat-btn', 700); await W(500);
const good = p.locator('#dashboard').getByText('Good', { exact: true }).first();
await R.click(r, good, 800); await W(1600); R.mark(r, 'filtered'); await sh('dash-filter');
await stop('d6-dash');

// ---------- D7: download my shop ----------
await p.click('#dash-btn').catch(()=>{}); await W(800);
await R.scrollElTo(r, '#g-online', 30, 1); await W(600);
await start();
await W(400);
await R.markEl(r, 'dl', '#dl-btn');
await R.click(r, '#dl-btn', 700); await W(1800); R.mark(r, 'done'); await sh('dl');
await R.smoothScroll(r, 260, 900); await W(1500);
await stop('d7-download');

fs.writeFileSync(`${OUT}/marks-desk.json`, JSON.stringify(allMarks, null, 1));
await r.browser.close();
