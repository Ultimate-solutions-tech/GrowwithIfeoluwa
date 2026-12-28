/* =============================================================
   interactions.js · navigation, accordions, swipe deck, buttons,
   external-link routing, modals, tilt & magnetic micro-motion
   ============================================================= */
import {
  GOOGLE_FORM_URL,
  formUrl,
  isLiveFormUrl,
  WHATSAPP_URL,
  SOCIALS,
  SOCIAL_ICONS,
  SOCIAL_HANDLE,
} from "./config.js";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* =============================================================
   1 · Panels (accordion + curriculum)
   ============================================================= */
function openPanel(panel) {
  panel.style.height = panel.scrollHeight + "px";
  panel.removeAttribute("inert");
  const done = (e) => {
    if (e.propertyName !== "height") return;
    panel.style.height = "auto";
    panel.removeEventListener("transitionend", done);
  };
  panel.addEventListener("transitionend", done);
}
function closePanel(panel) {
  panel.style.height = panel.scrollHeight + "px";
  requestAnimationFrame(() => {
    panel.style.height = "0px";
    panel.setAttribute("inert", "");
  });
}

function initWeekChips() {
  const chips = Array.from(document.querySelectorAll(".week-chip"));
  const weeks = Array.from(document.querySelectorAll(".week"));
  if (!chips.length || !weeks.length) return;

  const setActive = (n) => {
    const num = Number(n);
    chips.forEach((c) => {
      const v = Number(c.dataset.goto);
      c.classList.toggle("is-active", v === num);
      c.classList.toggle("is-past", v < num);
    });
    weeks.forEach((w) => w.classList.toggle("is-current", Number(w.dataset.week) === num));
  };

  weeks.forEach((w) => {
    const btn = w.querySelector(".week__head");
    btn?.addEventListener("click", () => setActive(w.dataset.week));
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const week = weeks.find((w) => w.dataset.week === chip.dataset.goto);
      if (!week) return;
      const btn = week.querySelector(".week__head");
      if (btn && btn.getAttribute("aria-expanded") !== "true") btn.click();
      setActive(chip.dataset.goto);
      const top = week.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top, behavior: reduced() ? "auto" : "smooth" });
    });
  });

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const anchor = window.innerHeight * 0.42;
      let best = weeks[0];
      weeks.forEach((w) => {
        if (w.getBoundingClientRect().top - anchor <= 0) best = w;
      });
      if (best) setActive(best.dataset.week);
      ticking = false;
    });
  };
  setActive(1);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

function bindPanelGroup(root, { itemSelector, btnSelector, panelSelector, openClass }) {
  const items = Array.from(root.querySelectorAll(itemSelector));
  items.forEach((item) => {
    const btn = item.querySelector(btnSelector);
    const panel = item.querySelector(panelSelector);
    if (!btn || !panel) return;

    if (!btn.getAttribute("aria-expanded") || btn.getAttribute("aria-expanded") === "false") {
      panel.setAttribute("inert", "");
    } else {
      item.classList.add(openClass);
      panel.style.height = "auto";
      panel.removeAttribute("inert");
    }

    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      items.forEach((other) => {
        if (other === item) return;
        const ob = other.querySelector(btnSelector);
        const op = other.querySelector(panelSelector);
        if (ob && op && ob.getAttribute("aria-expanded") === "true") {
          ob.setAttribute("aria-expanded", "false");
          other.classList.remove(openClass);
          closePanel(op);
        }
      });

      btn.setAttribute("aria-expanded", String(!isOpen));
      item.classList.toggle(openClass, !isOpen);
      isOpen ? closePanel(panel) : openPanel(panel);
    });
  });
}

export function initAccordions() {
  initWeekChips();
  const faq = document.getElementById("faq-accordion");
  if (faq) bindPanelGroup(faq, { itemSelector: ".qa", btnSelector: ".qa__q", panelSelector: ".qa__a", openClass: "is-open" });

  const timeline = document.getElementById("timeline");
  if (timeline)
    bindPanelGroup(timeline, {
      itemSelector: ".week",
      btnSelector: ".week__head",
      panelSelector: ".week__panel",
      openClass: "is-open",
    });
}

/* =============================================================
   2 · Navigation
   ============================================================= */
export function initNav() {
  const nav = document.getElementById("nav");
  const burger = document.getElementById("nav-burger");
  const menu = document.getElementById("mobile-menu");
  const links = Array.from(document.querySelectorAll(".nav__link"));
  if (!nav) return;

  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* smooth scroll with header offset */
  const scrollToId = (id) => {
    const target = document.querySelector(id);
    if (!target) return;
    const offset = id === "#home" ? 0 : 84;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduced() ? "auto" : "smooth" });
  };

  document.querySelectorAll('a[data-scroll], .mobile-menu a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      closeMenu();
      scrollToId(href);
      if (history.replaceState) history.replaceState(null, "", href);
    });
  });

  /* active section indicator */
  const sectionIds = links.map((l) => l.getAttribute("href").slice(1));
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  if (sections.length && "IntersectionObserver" in window) {
    const visible = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        let best = null;
        let bestVal = 0;
        visible.forEach((val, key) => {
          if (val > bestVal) {
            bestVal = val;
            best = key;
          }
        });
        links.forEach((l) => {
          const on = l.getAttribute("href") === "#" + best;
          l.classList.toggle("is-active", on);
          if (on) l.setAttribute("aria-current", "true");
          else l.removeAttribute("aria-current");
        });
      },
      { threshold: [0, 0.15, 0.4, 0.75], rootMargin: "-70px 0px -40% 0px" }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* mobile menu */
  let open = false;
  function closeMenu() {
    if (!menu || !burger) return;
    open = false;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("is-locked");
  }
  function toggleMenu() {
    if (!menu || !burger) return;
    open = !open;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
  }
  if (burger) burger.addEventListener("click", toggleMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 980 && open) closeMenu();
  });
}

/* =============================================================
   3 · Apply buttons + WhatsApp + socials
   ============================================================= */
export function initApplyLinks() {
  const live = isLiveFormUrl(formUrl);
  const anchors = Array.from(document.querySelectorAll(".js-apply"));

  anchors.forEach((a) => {
    const label = a.textContent.trim();
    if (live) {
      a.setAttribute("href", formUrl);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
      a.setAttribute("aria-label", label + " — opens the official Google Form in a new tab");
      a.addEventListener("click", () => pressFeedback(a));
      return;
    }
    /* Not live yet: turn the anchor into a truthful, focusable button */
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = a.className;
    btn.innerHTML = a.innerHTML;
    btn.setAttribute("aria-label", label);
    btn.dataset.applyPending = "true";
    btn.addEventListener("click", () => {
      pressFeedback(btn);
      openModalById("link-modal", btn);
    });
    a.replaceWith(btn);
  });

  /* safety net for any hard-coded placeholder href left in the markup */
  document.addEventListener("click", (e) => {
    const stray = e.target.closest(`a[href="${GOOGLE_FORM_URL}"]`);
    if (stray && !isLiveFormUrl(formUrl)) {
      e.preventDefault();
      openModalById("link-modal", stray);
    }
  });
}

export function initWhatsAppLinks() {
  document.querySelectorAll(".js-whatsapp").forEach((a) => {
    a.setAttribute("href", WHATSAPP_URL);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    a.setAttribute("aria-label", "Chat with Grow with Ifeoluwa on WhatsApp");
  });
}

export function initSocials() {
  const list = document.getElementById("socials");
  if (!list) return;
  list.innerHTML = "";
  SOCIALS.forEach((s) => {
    const li = document.createElement("li");
    const glyph = `<svg viewBox="0 0 24 24" aria-hidden="true">${SOCIAL_ICONS[s.icon] || ""}</svg>`;
    if (isLiveFormUrl(s.url)) {
      li.innerHTML = `<a href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="${s.label} — ${SOCIAL_HANDLE}">${glyph}</a>`;
    } else {
      li.innerHTML = `<button type="button" aria-label="${s.label} — profile link to be announced" data-social="${s.label}">${glyph}</button>`;
      li.querySelector("button").addEventListener("click", () =>
        toast(`${s.label} profile link (${SOCIAL_HANDLE}) has not been published yet. Reach the team on WhatsApp or email in the meantime.`)
      );
    }
    list.appendChild(li);
  });
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.innerHTML =
    '<span class="toast__dot" aria-hidden="true"></span><p>' + message + '</p><button aria-label="Dismiss">' +
    '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
  el.classList.add("is-visible");
  el.querySelector("button").addEventListener("click", () => el.classList.remove("is-visible"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 6000);
}

/* =============================================================
   4 · Modals
   ============================================================= */
let lastTrigger = null;
export function openModalById(id, trigger) {
  const modal = document.getElementById(id);
  if (!modal) return;
  lastTrigger = trigger || document.activeElement;
  modal.hidden = false;
  document.body.classList.add("is-locked");
  const focusable = modal.querySelector("a[href], button:not(.modal__close)");
  const closeBtn = modal.querySelector(".modal__close");
  (focusable || closeBtn)?.focus?.();
  modal.addEventListener("keydown", trapTab(modal));
}
function closeModal(modal) {
  modal.hidden = true;
  document.body.classList.remove("is-locked");
  modal.removeEventListener("keydown", trapTab(modal));
  if (lastTrigger) lastTrigger.focus?.();
}
function trapTab(modal) {
  return (e) => {
    if (e.key !== "Tab") return;
    const nodes = Array.from(modal.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])'))
      .filter((n) => !n.hidden);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
}
export function initModals() {
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.querySelectorAll("[data-modal-close]").forEach((el) =>
      el.addEventListener("click", () => closeModal(modal))
    );
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal(modal);
    });
  });
  const privacy = document.getElementById("privacy-open");
  if (privacy) privacy.addEventListener("click", () => openModalById("privacy-modal", privacy));
}

/* =============================================================
   5 · Convener swipe deck
   ============================================================= */
export function initDeck() {
  const stage = document.getElementById("deck-stage");
  const deck = document.getElementById("deck");
  if (!stage || !deck) return;
  const cards = Array.from(stage.querySelectorAll(".deck__card"));
  const dotsWrap = document.getElementById("deck-dots");
  const prev = document.getElementById("deck-prev");
  const next = document.getElementById("deck-next");
  const status = document.getElementById("deck-status");
  let active = 0;

  const geometry = (offset) => {
    const w = stage.clientWidth;
    const isNarrow = w < 820;
    const step = isNarrow ? w * 0.13 : w * 0.075;
    if (offset === 0) return { x: 0, y: 0, s: 1, r: 0, o: 1, z: 6 };
    if (offset === 1) return { x: step * 1.15, y: 16, s: 0.93, r: -6, o: 0.8, z: 5 };
    if (offset === 2) return { x: step * 2.1, y: 32, s: 0.86, r: -10, o: 0.5, z: 4 };
    if (offset === 3) return { x: step * 2.8, y: 46, s: 0.8, r: -13, o: 0.28, z: 3 };
    return { x: -step * 1.1, y: 6, s: 0.82, r: 8, o: 0, z: 1 };
  };

  const render = () => {
    cards.forEach((card, i) => {
      const g = geometry(i - active);
      card.style.transform = `translate(calc(-50% + ${g.x.toFixed(1)}px), ${g.y}px) scale(${g.s}) rotateY(${g.r}deg)`;
      card.style.opacity = g.o;
      card.style.zIndex = g.z;
      card.style.filter = g.o < 0.6 ? "brightness(0.72)" : "none";
      const isActive = i === active;
      card.classList.toggle("is-active", isActive);
      if (isActive) card.removeAttribute("inert");
      else card.setAttribute("inert", "");
    });
    cards.forEach((_, i) => {
      const d = dotsWrap.children[i];
      if (d) {
        d.classList.toggle("is-active", i === active);
        d.setAttribute("aria-selected", String(i === active));
      }
    });
    if (prev) prev.disabled = active === 0;
    if (next) next.disabled = active === cards.length - 1;
    if (status) status.textContent = `Card ${active + 1} of ${cards.length}`;
  };

  /* dots */
  if (dotsWrap) {
    cards.forEach((_, i) => {
      const b = document.createElement("button");
      b.className = "deck__dot";
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", `Show card ${i + 1}`);
      b.addEventListener("click", () => {
        active = i;
        render();
      });
      dotsWrap.appendChild(b);
    });
  }

  const go = (dir) => {
    const target = Math.min(Math.max(active + dir, 0), cards.length - 1);
    if (target === active) return;
    active = target;
    render();
  };
  prev?.addEventListener("click", () => go(-1));
  next?.addEventListener("click", () => go(1));

  stage.setAttribute("tabindex", "0");
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  });

  /* pointer drag + touch swipe */
  let dragging = false;
  let startX = 0;
  let deltaX = 0;
  let pointerId = null;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    dragging = true;
    startX = e.clientX;
    deltaX = 0;
    pointerId = e.pointerId;
    stage.classList.add("is-dragging");
    stage.setPointerCapture?.(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    deltaX = e.clientX - startX;
    const g = geometry(0);
    const w = stage.clientWidth;
    const pull = Math.max(-w * 0.45, Math.min(w * 0.45, deltaX));
    cards[active].style.transform =
      `translate(calc(-50% + ${(g.x + pull).toFixed(1)}px), ${(Math.abs(pull) * 0.05).toFixed(1)}px) scale(${1 - Math.abs(pull) / (w * 9)}) rotateY(${(pull / w) * -6}deg)`;
    cards[active].style.transition = "none";
    const lead = cards[active + 1];
    if (lead && deltaX < 0) {
      const lg = geometry(1);
      const k = Math.min(1, Math.abs(deltaX) / (w * 0.5));
      lead.style.transition = "none";
      lead.style.transform = `translate(calc(-50% + ${(lg.x - step_back(lg.x) * k).toFixed(1)}px), ${lg.y * (1 - k * 0.5)}px) scale(${lg.s + (1 - lg.s) * k * 0.6}) rotateY(${lg.r * (1 - k)}deg)`;
      lead.style.opacity = String(lg.o + (1 - lg.o) * k);
    }
  });

  function step_back(x) {
    return Math.abs(x) * 0.85;
  }

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    const threshold = stage.clientWidth * 0.14;
    if (deltaX < -threshold) go(1);
    else if (deltaX > threshold) go(-1);
    cards.forEach((c) => (c.style.transition = ""));
    render();
    if (pointerId !== null && typeof stage.releasePointerCapture === "function") {
      try {
        stage.releasePointerCapture(pointerId);
      } catch (err) {
        /* pointer capture already released */
      }
      pointerId = null;
    }
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerleave", endDrag);
  document.addEventListener("click", (e) => {
    if (stage.contains(e.target) && Math.abs(deltaX) > 8) e.stopPropagation();
  }, true);

  window.addEventListener("resize", render);

  /* pause hover-lift while dragging */
  render();
}

/* =============================================================
   6 · Tilt cards + magnetic buttons + press feedback
   ============================================================= */
export function initTilt() {
  if (!canHover() || reduced()) return;
  document.querySelectorAll(".tilt").forEach((card) => {
    let raf = null;
    card.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-6px)`;
        card.style.transition = "transform .12s linear, box-shadow .5s cubic-bezier(.22,.61,.36,1)";
        raf = null;
      });
    });
    card.addEventListener("pointerleave", () => {
      card.style.transition = "transform .7s cubic-bezier(.16,1,.3,1), box-shadow .5s";
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0) translateY(0)";
    });
  });
}

export function initMagnetic() {
  if (!canHover() || reduced()) return;
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${(x * 0.14).toFixed(2)}px, ${(y * 0.2).toFixed(2)}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "translate(0,0)";
    });
  });
}

export function pressFeedback(el) {
  el.classList.add("is-pressed");
  setTimeout(() => el.classList.remove("is-pressed"), 260);
}
export function initPressFeedback() {
  document.querySelectorAll(".btn").forEach((b) => {
    b.addEventListener("pointerdown", () => b.classList.add("is-pressed"));
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
      b.addEventListener(ev, () => b.classList.remove("is-pressed"))
    );
  });
}

/* =============================================================
   7 · Chapter markers (editorial wayfinding, decorative only)
   ============================================================= */
const CHAPTERS = {
  about: "The opportunity",
  value: "The contrast",
  mentorship: "The four pillars",
  curriculum: "The roadmap",
  difference: "The difference",
  who: "The people",
  selection: "The selection",
  process: "The pathway",
  convener: "The convener",
  faq: "The questions",
  closing: "The belief",
};

export function initChapters() {
  let n = 0;
  Object.keys(CHAPTERS).forEach((id) => {
    const section = document.getElementById(id);
    if (!section) return;
    n += 1;
    const el = document.createElement("span");
    el.className = "chapter";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML =
      '<i>' + String(n).padStart(2, "0") + "</i>" + CHAPTERS[id];
    section.appendChild(el);
  });
}

/* =============================================================
   8 · Back to top
   ============================================================= */
export function initToTop() {
  const btn = document.getElementById("to-top");
  if (!btn) return;
  const onScroll = () => btn.classList.toggle("is-visible", window.scrollY > 700);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  btn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" })
  );
}
