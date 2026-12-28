/* =============================================================
   animations.js · vanilla motion system
   Reveal choreography · counters · hero canvas · parallax ·
   scroll progress · curriculum rail
   ============================================================= */

export const prefersReduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/* ---------- Reveal on scroll ---------- */
export function initReveals() {
  const items = document.querySelectorAll(".reveal, .statement__list, .mask-line");
  if (!items.length) return;

  if (prefersReduced() || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || "0", 10);
        el.style.setProperty("--reveal-delay", String(delay));
        // Stagger siblings inside grids that share a data-delay rhythm
        requestAnimationFrame(() => el.classList.add("is-in"));
        io.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
  );

  items.forEach((el) => io.observe(el));
}

/* ---------- Animated number counters ---------- */
export function initCounters() {
  const counters = document.querySelectorAll(".js-count");
  if (!counters.length) return;

  const run = (el) => {
    const target = parseFloat(el.dataset.count || "0");
    if (prefersReduced() || target === 0) {
      el.textContent = String(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.round(easeOutCubic(p) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(run);
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        run(e.target);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => io.observe(el));
}

/* ---------- Hero entrance choreography ---------- */
export function initHero() {
  const hero = document.querySelector(".hero");
  const title = document.querySelector(".hero__title");
  if (!hero) return;
  requestAnimationFrame(() => {
    hero.classList.add("is-ready");
    if (title) title.classList.add("is-in");
  });
}

/* ---------- Hero particle field (light, throttled, pausable) ---------- */
export function initHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || prefersReduced()) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let raf = null;
  let w = 0;
  let h = 0;
  let dots = [];
  const reduce = window.matchMedia("(max-width: 760px)").matches;
  const COUNT = reduce ? 26 : 54;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = Array.from({ length: COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.35,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(Math.random() * 0.18 + 0.04),
      a: Math.random() * 0.5 + 0.15,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -12) {
        d.y = h + 10;
        d.x = Math.random() * w;
      }
      if (d.x < -12) d.x = w + 10;
      if (d.x > w + 12) d.x = -10;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(120, 180, 255, " + d.a + ")";
      ctx.fill();
    }
    // faint connective geometry
    ctx.strokeStyle = "rgba(74, 142, 240, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 0; i < dots.length; i += 3) {
      const a = dots[i];
      const b = dots[(i + 4) % dots.length];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 150) {
        ctx.globalAlpha = (1 - dist / 150) * 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    raf = requestAnimationFrame(draw);
  };

  const start = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  };

  resize();
  start();
  window.addEventListener("resize", () => {
    resize();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => (entries[0].isIntersecting ? start() : stop()),
      { threshold: 0.02 }
    );
    io.observe(document.querySelector(".hero"));
  }
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start()
  );
}

/* ---------- Top scroll progress ---------- */
export function initScrollProgress() {
  const bar = document.querySelector("#scroll-progress span");
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    bar.style.width = (p * 100).toFixed(2) + "%";
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

/* ---------- Curriculum rail fill ---------- */
export function initTimelineFill() {
  const timeline = document.getElementById("timeline");
  const fill = document.getElementById("timeline-fill");
  if (!timeline || !fill) return;
  let ticking = false;

  const update = () => {
    const rect = timeline.getBoundingClientRect();
    const anchor = window.innerHeight * 0.62;
    const p = (anchor - rect.top) / rect.height;
    fill.style.height = Math.max(0, Math.min(1, p)) * 100 + "%";
    ticking = false;
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

/* ---------- Subtle parallax ---------- */
export function initParallax() {
  if (prefersReduced()) return;
  const layers = Array.from(document.querySelectorAll("[data-parallax]"));
  if (!layers.length) return;
  let ticking = false;

  const update = () => {
    const vh = window.innerHeight;
    for (const el of layers) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) continue;
      const speed = parseFloat(el.dataset.parallax) || -10;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      el.style.transform = "translate3d(0," + (progress * speed).toFixed(2) + "px,0)";
    }
    ticking = false;
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

/* ---------- Hero pointer-follow (desktop only) ---------- */
export function initHeroPointer() {
  const hero = document.querySelector(".hero");
  const visual = document.querySelector(".hero__visual");
  if (!hero || !visual || prefersReduced()) return;
  if (!window.matchMedia("(hover: hover) and (min-width: 980px)").matches) return;

  let raf = null;
  hero.addEventListener("mousemove", (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      visual.style.transform =
        "translate3d(" + (x * 14).toFixed(2) + "px," + (y * 12).toFixed(2) + "px,0)";
      raf = null;
    });
  });
  hero.addEventListener("mouseleave", () => {
    visual.style.transition = "transform .8s cubic-bezier(.16,1,.3,1)";
    visual.style.transform = "translate3d(0,0,0)";
    setTimeout(() => (visual.style.transition = ""), 800);
  });
}
