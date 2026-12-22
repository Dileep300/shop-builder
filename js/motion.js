// motion.js
// Movement for the start screen: sections slide in as you scroll.
// Plain JavaScript and CSS, no libraries.
// If the person asks their device for reduced motion, NONE of this runs, and the
// page shows the same content standing still.

(function () {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (calm.matches) return;
  document.documentElement.classList.add("motion");

  // ---- sections slide in when they scroll into view ----
  if ("IntersectionObserver" in window) {
    const targets = document.querySelectorAll(".chooser > section:not(.open)");
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(el => {
      el.classList.add("reveal");
      io.observe(el);
    });
  }
})();
