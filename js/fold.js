// fold.js
// Keeps the editor short: each step folds down to its heading, and one step is open at a
// time. "Show all" opens every step, like one long form, and the choice is remembered.
// Nothing is removed: every box is still there inside its step.
//
// Loaded last, after the other files have added their parts to the steps.

const ShopFold = (function () {
  const KEY = "shopbuilder.editorShowAll";
  const groups = Array.from(document.querySelectorAll(".panel .group"));
  let all = false;
  try { all = localStorage.getItem(KEY) === "1"; } catch (e) { /* fine: folded */ }
  let open = "";       // the id of the open step ("" = none)

  // Put everything under the heading in one box, and make the heading a button.
  groups.forEach(g => {
    const head = g.querySelector(".group-head");
    const body = document.createElement("div");
    body.className = "group-body";
    body.id = g.id + "-body";
    while (head.nextSibling) body.appendChild(head.nextSibling);
    g.appendChild(body);
    const h2 = head.querySelector("h2");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fold-btn";
    btn.setAttribute("aria-controls", body.id);
    // The words keep their own element (and id), because other files change them.
    const words = document.createElement("span");
    words.id = h2.id;
    h2.removeAttribute("id");
    while (h2.firstChild) words.appendChild(h2.firstChild);
    btn.appendChild(words);
    h2.appendChild(btn);
    const arrow = document.createElement("span");
    arrow.className = "fold-arrow";
    arrow.setAttribute("aria-hidden", "true");
    head.appendChild(arrow);
    // The whole heading row can be tapped, not only the words.
    head.addEventListener("click", () => {
      if (all) return;
      const was = open === g.id;
      open = was ? "" : g.id;
      draw();
      // Closing the step above can move this heading off screen: bring it back.
      if (!was && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: "start", behavior: "auto" });
    });
  });

  function draw() {
    groups.forEach(g => {
      const on = all || g.id === open;
      g.classList.toggle("folded", !on);
      g.querySelector(".group-body").hidden = !on;
      const btn = g.querySelector(".fold-btn");
      btn.setAttribute("aria-expanded", String(on));
      btn.disabled = all;
    });
    document.querySelector(".panel").classList.toggle("show-all", all);
    $("fold-all").setAttribute("aria-pressed", String(all));
    $("fold-all").textContent = all ? "One step at a time" : "Show all";
    $("fold-text").textContent = all ? "All steps are open." : "One step open at a time.";
    document.dispatchEvent(new Event("shop-fold"));
  }

  // Open the step with this id, or the step that holds this element.
  function show(target) {
    const el = typeof target === "string" ? document.getElementById(target) : target;
    const g = el && el.closest(".panel .group");
    if (!g || all || open === g.id) return;
    open = g.id;
    draw();
  }

  // When a shop opens: start at the first main step that is not done yet.
  function start() {
    const done = stepsDone();
    const next = Object.keys(done).find(k => !done[k]);
    open = "g-" + (next || "basics");
    if (draft) open = "g-products";       // an unsaved product is waiting there
    draw();
  }

  // Any link to a step or to something inside one ("Next: ...", the steps column, the
  // checklist) opens that step first, so the browser has somewhere to scroll to.
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length > 1) show(a.getAttribute("href").slice(1));
  }, true);

  $("fold-all").addEventListener("click", () => {
    all = !all;
    try { localStorage.setItem(KEY, all ? "1" : "0"); } catch (e) { /* not remembered: fine */ }
    if (!open) open = "g-basics";
    draw();
  });

  return { show, start, draw, current: () => (all ? "" : open) };
})();

// The builder may already be open (app.js opens it straight away for a saved shop).
if (shop) ShopFold.start(); else ShopFold.draw();
