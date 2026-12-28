const fs = require("fs");
const { JSDOM, VirtualConsole } = require("jsdom");

const html = fs.readFileSync("dist/index.html", "utf8");
const bundle = fs.readFileSync("/tmp/bundle.js", "utf8");

const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.message || e)));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));

const dom = new JSDOM(html, {
  runScripts: "outside-only",
  pretendToBeVisual: true,
  url: "https://example.test/",
  virtualConsole: vc,
});
const { window } = dom;

/* IO stub: fire immediately so reveal/observer code paths run */
window.IntersectionObserver = class {
  constructor(cb) {
    this.cb = cb;
  }
  observe(el) {
    this.cb([{ target: el, isIntersecting: true, intersectionRatio: 1 }], this);
  }
  unobserve() {}
  disconnect() {}
};
window.scrollTo = (o) => { if (o && typeof o.top === "number") Object.defineProperty(window, "scrollY", { value: o.top, configurable: true }); };
/* jsdom has no matchMedia — stub it (all real target browsers provide it) */
window.matchMedia = (media) => ({
  media,
  matches: /min-width:\s*(\d+)/.test(media) ? Number(media.match(/min-width:\s*(\d+)/)[1]) <= 1280 : false,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  onchange: null,
});

window.addEventListener("error", (e) => errors.push("window.onerror: " + e.message));

try {
  window.eval(bundle);
} catch (e) {
  errors.push("boot threw: " + e.stack);
}

run();

async function run() {
await new Promise((r) => setTimeout(r, 120));
const d = window.document;
const q = (s) => d.querySelector(s);
const qa = (s) => Array.from(d.querySelectorAll(s));
const report = [];
const check = (name, cond, extra = "") =>
  report.push((cond ? "PASS  " : "FAIL  ") + name + (extra ? " -> " + extra : ""));

check("no-js class removed", !d.documentElement.classList.contains("no-js"));
check("site-ready class added", d.documentElement.classList.contains("site-ready"));
check("social buttons built", qa("#socials li").length === 5, "count=" + qa("#socials li").length);
check("apply anchors converted to buttons (placeholder state)", qa("button.js-apply").length >= 6, "buttons=" + qa("button.js-apply").length);
check("no anchor left with placeholder href", qa('a[href="[INSERT GOOGLE FORM URL]"]').length === 0);
check("whatsapp links wired with message", qa(".js-whatsapp").every((a) => a.href.startsWith("https://wa.me/9066737888?text=")), qa(".js-whatsapp")[0] && qa(".js-whatsapp")[0].href.slice(0, 60));
check("deck dots built", qa("#deck-dots .deck__dot").length === 4);
check("deck card transforms set", qa(".deck__card").every((c) => /translate\(calc\(-50%/.test(c.style.transform)), qa(".deck__card")[1].style.transform);
check("deck status text", q("#deck-status").textContent.trim() === "Card 1 of 4", q("#deck-status").textContent);
check("deck inert on inactive cards", qa(".deck__card").filter((c) => c.hasAttribute("inert")).length === 3);
check("week 1 open by default", q('.week[data-week="1"]').classList.contains("is-open") && q("#week-1-btn").getAttribute("aria-expanded") === "true");
check("other weeks inert", qa(".week__panel").filter((p) => p.hasAttribute("inert")).length === 5);

/* interactions */
q("#week-3-btn").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("week 3 opens + week 1 closes", q('.week[data-week="3"]').classList.contains("is-open") && !q('.week[data-week="1"]').classList.contains("is-open"));
check("week 3 aria-expanded", q("#week-3-btn").getAttribute("aria-expanded") === "true");

check("week chips rendered", qa(".week-chip").length === 6);
q('.week-chip[data-goto="4"]').dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("chip 4 opens week 4 + sets active", q('.week[data-week="4"]').classList.contains("is-open") && q('.week-chip[data-goto="4"]').classList.contains("is-active"));
check("chips 1-3 marked past", q('.week-chip[data-goto="3"]').classList.contains("is-past") && !q('.week-chip[data-goto="5"]').classList.contains("is-past"));

q(".qa__q").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("faq item opens", q(".qa").classList.contains("is-open") && q(".qa__q").getAttribute("aria-expanded") === "true");

q("#deck-next").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("deck next advances", q("#deck-status").textContent.trim() === "Card 2 of 4", q("#deck-status").textContent);
q("#deck-prev").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("deck prev returns", q("#deck-status").textContent.trim() === "Card 1 of 4");
q("#deck-dots").children[3].dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("deck dot jump", q("#deck-status").textContent.trim() === "Card 4 of 4" && q("#deck-prev").disabled === false && q("#deck-next").disabled === true);

q("button.js-apply").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("apply opens notice modal (form not live)", q("#link-modal").hidden === false);
q("#link-modal .modal__close").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("modal closes", q("#link-modal").hidden === true && !d.body.classList.contains("is-locked"));

q("#privacy-open").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("privacy modal opens", q("#privacy-modal").hidden === false);
d.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
check("escape closes privacy modal", q("#privacy-modal").hidden === true);

q("#socials button").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("placeholder social shows toast (no dead link)", !!q(".toast") && q(".toast").classList.contains("is-visible"));

q("#nav-burger").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("mobile menu opens", q("#mobile-menu").classList.contains("is-open") && q("#nav-burger").getAttribute("aria-expanded") === "true");
q('#mobile-menu a[href="#curriculum"]').dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("menu closes after nav click", !q("#mobile-menu").classList.contains("is-open"));

q(".to-top").dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check("back-to-top runs without error", true);

window.dispatchEvent(new window.Event("scroll"));
window.dispatchEvent(new window.Event("resize"));
check("timeline fill set", /%$/.test(q("#timeline-fill").style.height), q("#timeline-fill").style.height);
check("scroll progress set", /%$/.test(q("#scroll-progress span").style.width), q("#scroll-progress span").style.width);
check("chapter markers", qa(".chapter").length === 11, "n=" + qa(".chapter").length);
check("reveals activated", qa(".reveal.is-in").length > 20, "revealed=" + qa(".reveal.is-in").length);
check("hero ready + title lines", q(".hero").classList.contains("is-ready") && q(".hero__title").classList.contains("is-in"));

/* content integrity */
const text = d.body.textContent.replace(/\s+/g, " ");
["17 Jan", "28 February 2027", "20 participants", "Google Meet", "dadasundayife99@gmail.com", "0906 673 7888"].forEach(
  (needle) => check("content contains '" + needle + "'", text.includes(needle))
);
check("exactly one H1", qa("h1").length === 1, "h1=" + qa("h1").length);
check("6 curriculum weeks", qa(".week").length === 6);
check("14 FAQ items", qa(".qa").length === 14);
check("4 deck cards", qa(".deck__card").length === 4);
check("lazy images below hero", qa('img[loading="lazy"]').length >= 4);
check("all imgs have alt", qa("img").every((i) => i.getAttribute("alt") !== null));

console.log(report.join("\n"));
console.log("\nERRORS (" + errors.length + "):");
console.log(errors.slice(0, 12).join("\n") || "  none");
const fails = report.filter((r) => r.startsWith("FAIL")).length;
console.log("\nSUMMARY: " + (report.length - fails) + "/" + report.length + " checks passed");
process.exit(fails || errors.length ? 1 : 0);
}
