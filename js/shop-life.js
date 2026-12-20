// shop-life.js
// Makes the buyer's shop page feel alive (M34). Plain JavaScript, no libraries.
// buyer.js calls in here; if this file is missing the shop still works, just stiller.
//
//  - Banner: the shop name rises in word by word the first time the page shows,
//    the hero art follows the mouse a little, and a photo banner slowly drifts.
//  - Top bar: a thin line fills up as the buyer scrolls down the page.
//  - Products, extras and sections slide in as they scroll into view (once each).
//  - Search, filters and sort: cards glide to their new places instead of jumping.
//  - Add to cart: the product photo flies into the bag, and the count bumps.
//  - "Pick one for me": a quick spin over the cards that lands on one and opens it.
//  - Product pop-up: tap or click the photo to zoom in where you pointed.
//
// If the device asks for reduced motion, nothing moves: Pick one opens a product
// straight away, and zoom still works, without the animation.

const ShopLife = (function () {
  const calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  function calm() { return calmQuery.matches; }

  let introPending = true;          // the banner's entrance plays once per page visit
  const revealed = new Set();       // things that already slid in: they stay in place on redraws
  let observer = null;

  // ---------- helpers ----------
  // The box the page scrolls in: the phone frame in the editor, or the window.
  function scrollBox(root) {
    for (let el = root.parentElement; el && el !== document.body; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) return el;
    }
    return null;
  }
  function scrollInfo(root) {
    const box = scrollBox(root);
    if (box) return { top: box.scrollTop, max: box.scrollHeight - box.clientHeight };
    const doc = document.documentElement;
    return { top: window.scrollY, max: doc.scrollHeight - window.innerHeight };
  }

  // ---------- after every redraw ----------
  function after(root, shop) {
    const page = root.querySelector(".shop");
    if (!page) return;
    if (calm()) { page.classList.remove("life"); return; }
    page.classList.add("life");
    if (introPending) {
      introPending = false;
      page.classList.add("intro");
      countUp(page);
      // Remove the class once it has played, so typing in the editor never replays it.
      setTimeout(() => { const now = root.querySelector(".shop"); if (now) now.classList.remove("intro"); }, 2200);
    }
    watchReveals(root);
    onScroll(root);
  }

  // Play the entrance again (the editor calls this when a shop is opened).
  function replay() { introPending = true; }

  // "5 watches available": the number counts up from 0.
  function countUp(page) {
    const num = page.querySelector(".trust li:first-child strong");
    if (!num) return;
    const end = Number(num.textContent) || 0;
    if (end < 2) return;
    const start = performance.now(), ms = 900;
    const tick = now => {
      const t = Math.min(1, (now - start) / ms);
      num.textContent = String(Math.round(end * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    num.textContent = "0";
    requestAnimationFrame(tick);
  }

  // ---------- slide in on scroll ----------
  // Each thing has a key (a product id, or a section) so a redraw does not replay it.
  function keyOf(el, i) {
    if (el.dataset.id) return (el.classList.contains("xcard") ? "x:" : "p:") + el.dataset.id;
    const sec = el.closest("[data-section]");
    return (sec ? sec.dataset.section : "page") + ":" + el.className.split(" ")[0] + ":" + i;
  }
  function watchReveals(root) {
    if (observer) observer.disconnect();
    if (!("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver(entries => {
      // Things arriving together come in one after another.
      let n = 0;
      entries.filter(en => en.isIntersecting).forEach(en => {
        const el = en.target;
        el.style.setProperty("--rv-delay", Math.min(n++, 5) * 70 + "ms");
        el.classList.add("in");
        revealed.add(el.dataset.rvKey);
        observer.unobserve(el);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    const targets = root.querySelectorAll(".sec-head, .tools, .card, .shop-extras .ex-head, .xcard, .about-card, .faq-list details, .contact-card, .shop-foot");
    targets.forEach((el, i) => {
      const key = keyOf(el, i);
      el.dataset.rvKey = key;
      el.classList.add("rv");
      if (revealed.has(key)) el.classList.add("in");
      else observer.observe(el);
    });
  }

  // ---------- top bar progress line + photo banner drift ----------
  let scrollFrame = 0;
  function onScroll(root) {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      const page = root.querySelector(".shop");
      if (!page) return;
      const s = scrollInfo(root);
      const p = s.max > 0 ? Math.min(1, Math.max(0, s.top / s.max)) : 0;
      page.style.setProperty("--progress", p.toFixed(4));
      page.classList.toggle("scrolled", s.top > 12);
      page.style.setProperty("--hy", Math.min(s.top, 900).toFixed(0));
    });
  }

  // ---------- cards glide when the list changes ----------
  // FLIP: note where each card is, change the list, then slide each card from its old
  // place to the new one. Cards that just appeared fade in.
  function flip(grid, change) {
    if (calm() || !grid.animate) { change(); return; }
    const before = new Map();
    grid.querySelectorAll(".card:not([hidden])").forEach(c => before.set(c, c.getBoundingClientRect()));
    change();
    grid.querySelectorAll(".card:not([hidden])").forEach(c => {
      const was = before.get(c), now = c.getBoundingClientRect();
      if (!now.width) return;
      if (!was) {
        c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }],
          { duration: 320, easing: "cubic-bezier(.23,1,.32,1)" });
        return;
      }
      // The laptop preview is scaled down: screen pixels into the card's own pixels.
      const k = c.offsetWidth / now.width || 1;
      const dx = (was.left - now.left) * k, dy = (was.top - now.top) * k;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
        { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
    });
  }

  // ---------- add to cart: the photo flies into the bag ----------
  function flyToCart(root, btn) {
    const holder = btn.closest(".card, .xcard, .ex-mini li, .pd");
    const pic = holder && (holder.querySelector(".pd-photo .slide img, .photo img, .x-photo img, .xm-pic img"));
    // Where it lands: the bag in the top bar, or the cart bar at the bottom.
    const bag = root.querySelector(".sbar [data-open-cart]");
    const dock = root.querySelector(".dock-btn .dock-count");
    const target = [bag, dock].find(el => el && el.getBoundingClientRect().width > 0);
    const bump = () => {
      root.querySelectorAll("[data-cart-count], .dock-count").forEach(b => {
        b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
      });
    };
    if (calm() || !pic || !target || !document.body.animate) { if (!calm()) bump(); return; }
    // Inside a pop-up the bag sits behind the dark layer; the photo still flies there,
    // so the buyer sees where it went, and the count is waiting when the panel closes.
    const a = pic.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width) { bump(); return; }
    const size = Math.max(36, Math.min(84, a.width * 0.5));
    const ghost = document.createElement("img");
    ghost.src = pic.currentSrc || pic.src;
    ghost.alt = "";
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, {
      position: "fixed", left: "0", top: "0", width: size + "px", height: size + "px", objectFit: "cover",
      borderRadius: "50%", boxShadow: "0 10px 24px rgba(0,0,0,.25)", zIndex: "2147483000", pointerEvents: "none"
    });
    document.body.appendChild(ghost);
    const x0 = a.left + a.width / 2 - size / 2, y0 = a.top + a.height / 2 - size / 2;
    const x1 = b.left + b.width / 2 - size / 2, y1 = b.top + b.height / 2 - size / 2;
    // An arc: up first, then down into the bag.
    const midX = (x0 + x1) / 2, midY = Math.min(y0, y1) - 80;
    const run = ghost.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)`, opacity: 1 },
      { transform: `translate(${midX}px, ${midY}px) scale(.8)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) scale(.18)`, opacity: .6 }
    ], { duration: 720, easing: "cubic-bezier(.45,0,.2,1)" });
    const done = () => { ghost.remove(); bump(); };
    run.onfinish = done;
    run.oncancel = done;
  }

  // ---------- Pick one for me ----------
  let picking = false;
  function pickOne(root, getShop, openProduct, btn) {
    const shop = getShop();
    if (!shop || picking) return;
    const cards = Array.from(root.querySelectorAll(".grid .card:not([hidden]):not(.is-sold)"));
    if (!cards.length) return;
    const chosen = cards[Math.floor(Math.random() * cards.length)];
    const openIt = () => {
      cards.forEach(c => c.classList.remove("pick-hi"));
      const nameBtn = chosen.querySelector(".name-btn");
      openProduct(shop, chosen.dataset.id, nameBtn);
    };
    if (calm() || cards.length < 2) { openIt(); return; }
    picking = true;
    btn.disabled = true;
    // Bring the list into view, then a light hops from card to card, slowing down.
    const sec = root.querySelector('[data-section="products"] .grid');
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "nearest" });
    const order = [];
    const hops = 10 + Math.floor(Math.random() * 4);
    let at = Math.floor(Math.random() * cards.length);
    for (let i = 0; i < hops; i++) { at = (at + 1 + Math.floor(Math.random() * Math.max(1, cards.length - 1))) % cards.length; order.push(cards[at]); }
    order.push(chosen);
    let step = 0;
    const hop = () => {
      cards.forEach(c => c.classList.remove("pick-hi"));
      const card = order[step];
      card.classList.add("pick-hi");
      step++;
      if (step < order.length) {
        setTimeout(hop, 60 + step * step * 2.2);
      } else {
        chosen.classList.add("pick-win");
        chosen.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          chosen.classList.remove("pick-win");
          picking = false;
          const live = root.querySelector("[data-pick]");
          if (live) live.disabled = false;
          openIt();
        }, 650);
      }
    };
    hop();
  }

  // ---------- zoom in the product pop-up ----------
  function zoomAt(slide, e) {
    const r = slide.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    slide.style.setProperty("--zx", Math.max(0, Math.min(100, x)) + "%");
    slide.style.setProperty("--zy", Math.max(0, Math.min(100, y)) + "%");
  }

  // ---------- listeners (once) ----------
  function bind(root, getShop, openProduct) {
    // Scroll: the progress line. Capture catches the phone frame's scroll too.
    document.addEventListener("scroll", () => onScroll(root), { capture: true, passive: true });
    window.addEventListener("resize", () => onScroll(root), { passive: true });

    root.addEventListener("click", e => {
      const pick = e.target.closest("[data-pick]");
      if (pick) { pickOne(root, getShop, openProduct, pick); return; }
      // Tap the photo in the pop-up to zoom in where you tapped; tap again to zoom out.
      const img = e.target.closest(".pd-photo .slide img");
      if (img) {
        const slide = img.closest(".slide");
        zoomAt(slide, e);
        slide.classList.toggle("zoomed");
      }
    });

    // Mouse only: the hero art leans toward the pointer, and the zoomed photo pans.
    root.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const zoomed = e.target.closest(".pd-photo .slide.zoomed");
      if (zoomed) { zoomAt(zoomed, e); return; }
      if (calm() || !finePointer.matches) return;
      const banner = e.target.closest(".banner");
      if (!banner) return;
      const r = banner.getBoundingClientRect();
      banner.style.setProperty("--px", (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
      banner.style.setProperty("--py", (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
    });
    root.addEventListener("pointerout", e => {
      const banner = e.target.closest(".banner");
      if (banner && !banner.contains(e.relatedTarget)) { banner.style.setProperty("--px", "0"); banner.style.setProperty("--py", "0"); }
      const zoomed = e.target.closest(".pd-photo .slide.zoomed");
      if (zoomed && e.pointerType === "mouse" && !zoomed.contains(e.relatedTarget)) zoomed.classList.remove("zoomed");
    });
    // Swiping to another photo zooms back out.
    root.addEventListener("scroll", e => {
      if (e.target.matches && e.target.matches(".pd-photo [data-slides]")) {
        e.target.querySelectorAll(".slide.zoomed").forEach(s => s.classList.remove("zoomed"));
      }
    }, true);
  }

  return { after, bind, replay, flip, flyToCart };
})();
