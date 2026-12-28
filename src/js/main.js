/* =============================================================
   main.js · application boot
   Imports the stylesheet bundle (processed + inlined by Vite so the
   finished site ships as ONE static index.html) and starts the
   vanilla interaction layer. No frameworks, no runtime dependencies.
   ============================================================= */
import "../css/style.css";
import "../css/animations.css";
import "../css/responsive.css";

import {
  initReveals,
  initCounters,
  initHero,
  initHeroCanvas,
  initScrollProgress,
  initTimelineFill,
  initParallax,
  initHeroPointer,
} from "./animations.js";

import {
  initNav,
  initAccordions,
  initApplyLinks,
  initWhatsAppLinks,
  initSocials,
  initModals,
  initDeck,
  initTilt,
  initMagnetic,
  initPressFeedback,
  initToTop,
  initChapters,
} from "./interactions.js";

document.documentElement.classList.remove("no-js");

function boot() {
  /* content first — everything works even if motion is skipped */
  initNav();
  initApplyLinks();
  initWhatsAppLinks();
  initSocials();
  initAccordions();
  initModals();
  initDeck();
  initToTop();
  initPressFeedback();
  initChapters();

  /* then motion */
  initHero();
  initReveals();
  initCounters();
  initScrollProgress();
  initTimelineFill();
  initHeroCanvas();
  initParallax();
  initHeroPointer();
  initTilt();
  initMagnetic();

  document.documentElement.classList.add("site-ready");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
