// One script for every example site. It shows one page at a time (?home, ?product ...; a # would make the page around it jump). The page that holds it
// can send a business name, which goes in as plain text, and say which pages to walk through.
const $ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const defaults = new Map($("[data-name]").map((el) => [el, el.textContent]));

function show(id) {
  document.body.dataset.p = id;
  $("main").forEach((m) => (m.style.display = m.id === id ? "block" : "none"));
  scrollTo(0, 0);
  fit();
}

// The big name in a footer fills its line, and a long name in a logo gets smaller and takes two lines.
function fit() {
  $("[data-fit]").forEach((el) => {
    const box = el.parentElement;
    el.style.display = "inline-block";
    el.style.fontSize = "100px";
    const room = box.clientWidth - parseFloat(getComputedStyle(box).paddingLeft) * 2;
    el.style.fontSize = Math.min(+el.dataset.fit, Math.max(20, (99 * room) / (el.offsetWidth || 1))) + "px";
  });
}
function setName(name) {
  const clean = String(name).replace(/\s+/g, " ").trim().slice(0, 40);
  defaults.forEach((was, el) => {
    el.textContent = clean || was;
    el.style.fontSize = "";
    el.parentElement.classList.toggle("two", clean.length > 20);
    if (!el.dataset.fit && clean.length > 20) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * Math.max(0.62, 20 / clean.length) + "px";
  });
  fit();
}

const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
let playing = false;
let run = 0;
async function until(id) {
  while (!playing && id === run) await wait(0.2);
  return id === run;
}
function glide(top) {
  const from = scrollY, started = performance.now();
  return new Promise((done) => {
    (function step(now) {
      const t = Math.min(1, (now - started) / 1100);
      scrollTo(0, from + (top - from) * (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2));
      t < 1 ? requestAnimationFrame(step) : done();
    })(started);
  });
}
// Each stop is [page, part of it, seconds]. It rests with that part's top at the top of the screen, so no line is cut.
async function tour(stops) {
  const id = ++run;
  while (stops.length > 1 && (await until(id)))
    for (const [page, part, seconds] of stops) {
      if (!(await until(id))) return;
      if (page !== document.body.dataset.p) {
        document.body.style.opacity = 0;
        await wait(0.2);
        show(page);
        parent.postMessage({ at: page }, location.origin);
        document.body.style.opacity = 1;
      }
      const el = part && document.querySelector(`#${page} ${part}`);
      await glide(el ? el.getBoundingClientRect().top + scrollY : 0);
      await wait(seconds);
    }
}
addEventListener("message", (e) => {
  if (e.origin !== location.origin || e.source !== parent) return;
  if ("name" in e.data) setName(e.data.name);
  if ("play" in e.data) document.body.classList.toggle("play", (playing = e.data.play && !still));
  if (e.data.stops) tour(e.data.stops);
});
document.body.style.transition = "opacity .2s";
const asked = location.search.slice(1).split("&");
document.body.classList.toggle("big", asked.includes("big"));
show($("main").some((m) => m.id === asked[0]) ? asked[0] : "home");
document.fonts.ready.then(() => { fit(); if (parent !== window) parent.postMessage({ ready: true }, location.origin); });
// Being pulled wider and narrower: above a phone's width (560), the whole layout shrinks with the window.
const pulled = asked.includes("pull");
function resized() {
  // On a phone the opening section fills the screen, so no heading is cut at the bottom.
  if (pulled) $(".hero").forEach((el) => (el.style.height = innerWidth > 560 ? "" : "100vh"));
  if (asked.includes("big")) document.body.classList.toggle("big", innerWidth > 560);
  if (pulled) document.documentElement.style.zoom = innerWidth > 560 ? innerWidth / 1200 : 1;
  fit();
}
resized();
addEventListener("resize", resized);
