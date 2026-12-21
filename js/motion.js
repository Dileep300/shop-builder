// motion.js
// Movement for the start screen: a word in the headline that changes, a moving
// strip of shop types, sections that slide in as you scroll, and cards that tilt
// toward the pointer. Plain JavaScript and CSS, no libraries.
// If the person asks their device for reduced motion, NONE of this runs, and the
// page shows the same content standing still.

(function () {
  const $ = id => document.getElementById(id);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  // "Others" is not a kind of product, so it stays out of the moving words.
  const labels = Object.values(ShopConfig.PRODUCT_TYPES).filter(t => !t.custom).map(t => t.label);

  // ---- moving strip of shop types (filled in either way; CSS stops it if motion is off) ----
  const track = $("marquee");
  if (track) {
    const words = labels.concat(["Vintage", "Sneakers", "Flash designs", "Candles", "Prints"]);
    // Two copies side by side, so when the first slides out the second is in its place.
    for (let copy = 0; copy < 2; copy++) {
      const group = document.createElement("div");
      group.className = "marquee-group";
      words.forEach(w => {
        const item = document.createElement("span");
        item.textContent = w;
        group.appendChild(item);
      });
      track.appendChild(group);
    }
  }

  if (calm.matches) return;
  document.documentElement.classList.add("motion");

  // ---- headline word that changes every 2.2 seconds ----
  const word = $("rot-word");
  if (word) {
    const list = labels.map(l => l.toLowerCase()).concat(["what you sell"]);
    // Screen readers hear the full sentence once, not a word that keeps changing.
    const h1 = word.closest("h1");
    h1.setAttribute("aria-label", "A simple shop page for what you sell");
    let i = list.length - 1;
    setInterval(() => {
      if (document.hidden || $("chooser").hidden) return;
      i = (i + 1) % list.length;
      word.classList.add("out");
      setTimeout(() => {
        word.textContent = list[i];
        word.classList.remove("out");
      }, 260);
    }, 2200);
  }

  // ---- sections slide in when they scroll into view ----
  if ("IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".chooser .marquee, .chooser .showcase, .chooser .how, .chooser .choose, .type-card, .chooser .alt-card");
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach((el, n) => {
      el.classList.add("reveal");
      // Cards in the same row arrive one after another.
      if (el.classList.contains("type-card")) {
        const tile = el.closest(".type-tile");
        el.style.setProperty("--delay", ((Array.from(tile.parentNode.children).indexOf(tile) % 3) * 70) + "ms");
      }
      io.observe(el);
    });
  }

  // ---- cards tilt toward the pointer, with a soft light where the pointer is ----
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover) {
    document.querySelectorAll(".type-card, .alt-card").forEach(card => {
      card.classList.add("tilt");
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;   // 0 (left) to 1 (right)
        const py = (e.clientY - r.top) / r.height;   // 0 (top) to 1 (bottom)
        card.style.setProperty("--mx", (px * 100) + "%");
        card.style.setProperty("--my", (py * 100) + "%");
        card.style.setProperty("--ry", ((px - 0.5) * 8) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 8) + "deg");
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }
})();
