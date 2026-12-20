const tl = gsap.timeline({ paused: true });
document.querySelectorAll("[data-show]").forEach(el => {
  const [a, b] = el.dataset.show.split(",").map(Number);
  tl.set(el, { visibility: "visible" }, a); tl.set(el, { visibility: "hidden" }, b);
});
const S = n => T[n][0], E = n => T[n][0] + T[n][1];
// ---- intro ----
tl.from("#intro .in-eb", { opacity: 0, y: 14, duration: .5, ease: "power2.out" }, .15);
tl.from("#in1", { yPercent: 110, duration: .8, ease: "power3.out" }, .3);
tl.from("#in2", { yPercent: 110, duration: .8, ease: "power3.out" }, 1.25);
tl.to("#intro", { yPercent: -100, duration: .75, ease: "power3.inOut" }, S("s01") - .25);
// ---- top brand + progress ----
tl.from("#brandtop", { opacity: 0, duration: .5 }, S("s01") + .2);
tl.fromTo("#progfill", { scaleX: 0 }, { scaleX: 1, duration: S("outro") - S("s01"), ease: "none" }, S("s01"));
// ---- captions in/out ----
Object.keys(T).filter(k => /^s\d\d$/.test(k)).forEach(k => {
  const c = "#cap-" + k, s = S(k), e = E(k);
  const first = k === "s01" ? .35 : 0;
  tl.from(c + " .eb", { opacity: 0, y: 18, duration: .45, ease: "power2.out" }, s + .05 + first);
  tl.from(c + " h2", { opacity: 0, y: 26, duration: .55, ease: "power3.out" }, s + .12 + first);
  tl.from(c + " .sub", { opacity: 0, y: 18, duration: .5, ease: "power2.out" }, s + .24 + first);
  tl.to(c, { opacity: 0, y: -14, duration: .3, ease: "power2.in" }, e - .32);
});
// ---- browser windows ----
tl.from("#w1", { y: 70, opacity: 0, duration: .8, ease: "power3.out" }, S("s01") - .05);
tl.to("#w1", { y: 30, opacity: 0, scale: .97, duration: .35, ease: "power2.in" }, E("s05") - .35);
tl.from("#w2", { y: 50, opacity: 0, duration: .6, ease: "power3.out" }, S("s09"));
tl.to("#w2", { opacity: 0, scale: .98, duration: .35, ease: "power2.in" }, E("s10") - .35);
// soft cut between unrelated recordings
["s04", "s10"].forEach(k => tl.from("#v-" + k, { opacity: 0, duration: .3 }, S(k)));
// ---- camera ----
const W = 1328, H = 830, K = W / 1440;
function cam(id, t, dur, s, cx, cy, ease = "power2.inOut") {
  let x = W / 2 - cx * K * s, y = H / 2 - cy * K * s;
  x = Math.min(0, Math.max(W - W * s, x)); y = Math.min(0, Math.max(H - H * s, y));
  tl.to(id, { x, y, scale: s, duration: dur, ease }, t);
}
const c1 = "#cam-w1", c2 = "#cam-w2";
tl.set(c1, { x: 0, y: 0, scale: 1 }, 0);
cam(c1, S("s01") + 2.7, 1.6, 1.06, 720, 450);           // gentle push on the type grid
cam(c1, E("s01") - .05, .01, 1, 720, 450);              // reset at the cut
cam(c1, S("s02") + .35, .8, 1.36, 850, 520);            // name field + preview
cam(c1, S("s02") + 5.15, .7, 1, 720, 450);
cam(c1, S("s03") + 2.2, .8, 1.3, 600, 440);             // product form
cam(c1, S("s03") + 6.5, .9, 1.22, 1144, 560);           // preview card
cam(c1, E("s03") - .05, .01, 1, 720, 450);
cam(c1, S("s04") + .3, .8, 1.2, 850, 420);              // looks + preview
cam(c1, E("s04") - .05, .01, 1, 720, 450);
cam(c1, S("s05") + 1.9, .7, 1.4, 1057, 300);            // laptop preview
tl.set(c2, { x: 0, y: 0, scale: 1 }, 0);
cam(c2, S("s09") + 1.9, .8, 1.14, 720, 470);
cam(c2, E("s09") - .05, .01, 1, 720, 450);
cam(c2, S("s10") + .3, .8, 1.28, 620, 470);
// ---- phone ----
tl.from("#ph", { y: 90, opacity: 0, duration: .7, ease: "power3.out" }, S("s06"));
tl.to("#ph", { x: -330, duration: .7, ease: "power3.inOut" }, S("s07") + .15);
tl.to("#ph", { opacity: 0, y: 30, duration: .3, ease: "power2.in" }, E("s07") - .3);
// ---- chat ----
tl.from("#chat", { opacity: 0, y: 40, scale: .96, duration: .55, ease: "power3.out" }, S("s07") + 1.9);
tl.from("#bubble", { opacity: 0, y: 24, scale: .9, transformOrigin: "100% 0", duration: .45, ease: "back.out(1.6)" }, S("s07") + 2.3);
tl.to("#code", { backgroundColor: "#a8e6a0", duration: .3 }, S("s07") + 3.2);
tl.from("#tag", { opacity: 0, y: 16, duration: .45, ease: "power3.out" }, S("s07") + 3.4);
tl.to("#chat", { opacity: 0, duration: .3 }, E("s07") - .3);
// ---- montage ----
[0, 1, 2, 3, 4].forEach(i => {
  tl.set("#mp" + i, { left: i * 274 }, 0);
  tl.from("#mp" + i, { y: 120, opacity: 0, duration: .7, ease: "power3.out" }, S("s08") + .1 + i * .09);
});
tl.to("#mont", { opacity: 0, duration: .3 }, E("s08") - .3);
// ---- outro ----
tl.from("#outro", { opacity: 0, duration: .45 }, S("outro"));
tl.from("#ob", { opacity: 0, y: 16, duration: .5, ease: "power2.out" }, S("outro") + .2);
tl.from("#ot", { opacity: 0, y: 26, duration: .6, ease: "power3.out" }, S("outro") + .35);
tl.from("#oc span", { opacity: 0, y: 14, duration: .4, stagger: .08, ease: "power2.out" }, S("outro") + .7);
tl.from("#ou", { opacity: 0, scale: .94, duration: .5, ease: "back.out(1.5)" }, S("outro") + 1.1);
window.__timelines = window.__timelines || {};
window.__timelines["main"] = tl;
tl.seek(0);
