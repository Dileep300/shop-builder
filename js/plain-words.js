// plain-words.js
// A gentle check on the seller's own text (banner line, About, product details,
// FAQ answers). Some words are on every generated or template shop, so buyers skim
// past them: "curated", "elevate", "premium quality"... When the seller types one,
// a short tip under the box suggests saying the real thing instead.
// It never blocks or changes the text. Words are matched as whole words.

const ShopPlain = (function () {
  // [words, tip]. The tip should give a plain example a real seller could use.
  const LIST = [
    [["curated", "curate", "curation"], "Say how you pick: \u201cI choose each piece at weekend markets.\u201d"],
    [["elevate", "elevated", "elevates"], "Say what it really does: \u201ckeeps your skin soft all day.\u201d"],
    [["seamless", "seamlessly"], "Say what is easy: \u201cOrder in one WhatsApp message.\u201d"],
    [["premium", "high-quality", "high quality", "top-notch", "world-class", "best-in-class", "finest"],
      "Say what makes it good: the material, the brand, or the check you do before selling."],
    [["passion", "passionate"], "Show it instead: how long you have done this, or what you learned."],
    [["journey"], "Say what happened, in plain words: \u201cI started baking for friends in 2023.\u201d"],
    [["unleash", "unlock", "game-changer", "game changer", "revolutionary", "next level", "next-level"],
      "This sounds like an ad. Say what the buyer gets."],
    [["one-stop", "look no further", "something for everyone", "wide range", "wide variety"],
      "Say what you actually sell, and for whom."],
    [["timeless elegance", "effortless", "effortlessly"], "Describe it: the colour, the fit, how it feels to wear."],
    [["vibrant", "nestled", "tapestry", "testament", "delve", "embark", "meticulously", "meticulous", "realm"],
      "Words like this make text sound generated. A shorter, plainer word works better."],
    [["made with love", "crafted with love", "handcrafted with love"],
      "Say who makes it and how: \u201cI glaze every mug by hand, one batch a week.\u201d"]
  ];
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Returns { word, tip, more } for the first tired word in the text, or null.
  function check(text) {
    const t = String(text || "");
    const found = [];
    LIST.forEach(([words, tip]) => {
      words.forEach(w => {
        const m = new RegExp("(^|[^a-z])(" + escapeRe(w) + ")(?![a-z])", "i").exec(t);
        if (m) found.push({ at: m.index, word: m[2], tip });
      });
    });
    if (/!{2,}/.test(t)) found.push({ at: t.search(/!{2,}/), word: "!!", tip: "One exclamation mark is plenty." });
    if (!found.length) return null;
    found.sort((a, b) => a.at - b.at);
    return { word: found[0].word, tip: found[0].tip, more: found.length - 1 };
  }

  // Put a tip line right after a text box and keep it up to date as the seller types.
  function attach(box) {
    if (!box || box.dataset.plain) return;
    box.dataset.plain = "1";
    const tip = document.createElement("p");
    tip.className = "plain-tip";
    tip.setAttribute("aria-live", "polite");
    tip.hidden = true;
    box.insertAdjacentElement("afterend", tip);
    const update = () => {
      const r = check(box.value);
      tip.hidden = !r;
      if (!r) return;
      tip.textContent = "";
      const b = document.createElement("b");
      const more = r.more ? " (" + r.more + " more like this)" : "";
      if (r.word === "!!") {
        b.textContent = "Lots of exclamation marks.";
        tip.append(b, " " + r.tip + more);
      } else {
        b.textContent = "\u201c" + r.word + "\u201d";
        tip.append(b, " is a word buyers skim past. " + r.tip + more);
      }
    };
    box.addEventListener("input", update);
    box.plainUpdate = update;
    update();
  }

  // Re-check a box after its value was set from code (loading a shop, opening a product).
  function refresh(box) { if (box && box.plainUpdate) box.plainUpdate(); }

  return { check, attach, refresh };
})();
