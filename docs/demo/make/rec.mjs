// Small screen recorder on top of Playwright + CDP screencast.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

export const CURSOR_JS = `
(() => {
  if (window.__curInit) return; window.__curInit = 1;
  const add = () => {
    if (!document.body) return requestAnimationFrame(add);
    const touch = window.__touchCursor;
    const st = document.createElement('style');
    st.textContent = \`
      #__cur{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;transition:opacity .25s}
      #__cur.touch{width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(20,20,20,.22);border:2.5px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.25);opacity:0}
      #__cur.touch.on{opacity:1}
      #__cur svg{display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
      .__rip{position:fixed;z-index:2147483646;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid rgba(35,79,58,.85);animation:__rip .6s ease-out forwards}
      @keyframes __rip{from{transform:scale(.3);opacity:1}to{transform:scale(1.5);opacity:0}}
      #__cur.press{transform-origin:0 0}
    \`;
    document.head.appendChild(st);
    const c = document.createElement('div'); c.id='__cur';
    if (touch) c.className='touch';
    else c.innerHTML = '<svg width="26" height="30" viewBox="0 0 26 30"><path d="M2 2 L2 24 L8 18.5 L12 28 L16 26.3 L12 17 L20 17 Z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
    document.body.appendChild(c);
    const p = window.__curPos || {x: -60, y: -60};
    const set = (x,y) => { window.__curPos={x,y}; c.style.transform = 'translate('+x+'px,'+y+'px)'; };
    set(p.x,p.y);
    addEventListener('mousemove', e => set(e.clientX, e.clientY), true);
    addEventListener('mousedown', e => {
      const r = document.createElement('div'); r.className='__rip';
      r.style.left=e.clientX+'px'; r.style.top=e.clientY+'px'; document.body.appendChild(r);
      setTimeout(()=>r.remove(),700);
      if (touch) c.style.background='rgba(20,20,20,.38)';
    }, true);
    addEventListener('mouseup', () => { if (touch) c.style.background=''; }, true);
    window.__curShow = (on) => c.classList.toggle('on', on);
  };
  add();
})();`;

export async function open({ width, height, dpr = 2, mobile = false, touch = false, storage }) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--hide-scrollbars', '--font-render-hinting=none'] });
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile,
    userAgent: mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : undefined });
  await ctx.addInitScript(`window.__touchCursor=${touch};`);
  await ctx.addInitScript(CURSOR_JS);
  // Block real WhatsApp/Instagram navigation; keep the URL for the video.
  await ctx.route(/wa\.me|whatsapp|instagram\.com/, r => { r.abort(); });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') console.log('PAGE ERR', m.text()); });
  page.on('pageerror', e => console.log('PAGE EXC', e.message));
  return { browser, ctx, page, width, height, dpr };
}

export async function startRec(r) {
  const cdp = await r.page.context().newCDPSession(r.page);
  r.frames = []; r.cdp = cdp;
  cdp.on('Page.screencastFrame', async f => {
    r.frames.push({ t: f.metadata.timestamp, data: f.data });
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: r.width * r.dpr, maxHeight: r.height * r.dpr, everyNthFrame: 1 });
  r.t0 = Date.now() / 1000;
}

export async function stopRec(r, out) {
  await r.page.waitForTimeout(300);
  await r.cdp.send('Page.stopScreencast');
  const end = Date.now() / 1000;
  const dir = out + '.frames'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const fr = r.frames;
  let list = '';
  fr.forEach((f, i) => {
    const name = `f${String(i).padStart(5, '0')}.jpg`;
    fs.writeFileSync(`${dir}/${name}`, Buffer.from(f.data, 'base64'));
    const next = i + 1 < fr.length ? fr[i + 1].t : end;
    list += `file '${name}'\nduration ${Math.max(0.001, next - f.t).toFixed(4)}\n`;
  });
  list += `file 'f${String(fr.length - 1).padStart(5, '0')}.jpg'\n`;
  fs.writeFileSync(`${dir}/list.txt`, list);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`,
    '-vf', `fps=30,scale=${r.width * r.dpr}:${r.height * r.dpr}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', out]);
  const dur = end - fr[0].t;
  console.log(`${out}: ${fr.length} frames over ${dur.toFixed(1)}s (${(fr.length / dur).toFixed(1)} fps captured)`);
  fs.rmSync(dir, { recursive: true, force: true });
}

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export async function moveTo(r, x, y, ms = 700) {
  const p = r.page;
  const from = await p.evaluate(() => window.__curPos || { x: -60, y: -60 });
  const steps = Math.max(8, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const k = ease(i / steps);
    await p.mouse.move(from.x + (x - from.x) * k, from.y + (y - from.y) * k);
    await p.waitForTimeout(ms / steps);
  }
}
export async function box(r, sel) {
  const l = typeof sel === 'string' ? r.page.locator(sel).first() : sel;
  const b = await l.boundingBox(); if (!b) throw new Error('no box ' + sel);
  return b;
}
export async function moveToEl(r, sel, ms = 700, dx = 0.5, dy = 0.5) {
  const b = await box(r, sel);
  await moveTo(r, b.x + b.width * dx, b.y + b.height * dy, ms);
}
export async function click(r, sel, ms = 700, opts = {}) {
  await moveToEl(r, sel, ms, opts.dx ?? .5, opts.dy ?? .5);
  await r.page.waitForTimeout(opts.before ?? 150);
  await r.page.mouse.down(); await r.page.waitForTimeout(90); await r.page.mouse.up();
}
export async function typeText(r, text, delay = 55) {
  for (const ch of text) { await r.page.keyboard.type(ch); await r.page.waitForTimeout(delay + ((ch.charCodeAt(0) * 7) % 30)); }
}
export async function smoothScroll(r, dy, ms = 900, target = 'window') {
  await r.page.evaluate(async ([dy, ms, target]) => {
    const el = target === 'window' ? document.scrollingElement : document.querySelector(target);
    const start = el.scrollTop; const t0 = performance.now();
    const e = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    await new Promise(res => { const f = now => { const k = Math.min(1, (now - t0) / ms); el.scrollTop = start + dy * e(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  }, [dy, ms, target]);
}
export async function scrollElTo(r, sel, offset = 80, ms = 900, target = 'window') {
  const y = await r.page.evaluate(([sel, target]) => {
    const el = document.querySelector(sel); const sc = target === 'window' ? null : document.querySelector(target);
    const top = el.getBoundingClientRect().top - (sc ? sc.getBoundingClientRect().top : 0);
    return top;
  }, [sel, target]);
  await smoothScroll(r, y - offset, ms, target);
}

export function mark(r, name, extra = {}) {
  r.marks = r.marks || [];
  const t = Date.now() / 1000 - (r.frames && r.frames.length ? r.frames[0].t : r.t0);
  r.marks.push({ name, t: +t.toFixed(2), ...extra });
}
export async function markEl(r, name, sel) {
  const b = await box(r, sel);
  mark(r, name, { box: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } });
}
