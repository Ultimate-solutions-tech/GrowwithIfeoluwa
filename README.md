# GROW WITH IFEOLUWA — Raising Global Leaders

Luxury single-page experience for the **six-week Leadership and Personal Development Mentorship**
(17 January – 28 February 2027 · free registration · 20 selected participants · Google Meet).

Built as a **pure HTML5 + CSS3 + vanilla JavaScript** site. No React, no Tailwind, no CSS framework,
no jQuery, no animation library, no backend. All motion is hand-written CSS + `IntersectionObserver`
+ `requestAnimationFrame`.

---

## 1 · File structure

```
index.html                  ← the entire page (semantic, single scroll experience)
src/
  css/
    style.css               ← design tokens, layout, every component (mobile-first)
    animations.css          ← reveal choreography, keyframes, no-JS + reduced-motion fallbacks
    responsive.css          ← shared geometry, no-JS fallbacks, 560 / 760 / 980 / 1200 / 1440 breakpoints
  js/
    config.js               ← ⚙ SINGLE source of truth for all external links
    main.js                 ← boot sequence (imports the CSS, wires everything up)
    animations.js           ← reveals, counters, hero canvas, parallax, progress rails
    interactions.js         ← nav, accordions, swipe deck, apply routing, modals, tilt, magnetic
```

`src/js/main.js` is referenced from `index.html` as a module. If you prefer a zero-tooling setup,
copy the three CSS files into `/css`, the four JS files into `/js`, replace the module imports in
`main.js` with plain `<script>` tags and the page still works — nothing in the code depends on a
framework.

**Build / preview**

```
npm install
npm run build      → dist/index.html (one self-contained file, ~160 KB, ~36 KB gzipped)
npm run dev        → local preview
```

---

## 2 · Launch checklist (replace these placeholders)

Everything below is defined in **`src/js/config.js`** — one file, no scattered links.

| Item | Current value | What to do |
| --- | --- | --- |
| Google Form URL | `"[INSERT GOOGLE FORM URL]"` | Paste the real `https://docs.google.com/forms/d/e/…/viewform` link. Every Apply button picks it up automatically, opens in a new tab with `rel="noopener noreferrer"`. |
| Canonical URL | `[INSERT_CANONICAL_URL]` in `index.html` | Replace once the site is hosted. |
| Convener portrait | Placeholder photograph inside **Card 01** of the swipe deck | Swap the `src` of `img[data-placeholder-portrait]` (and optionally the hero image) for Dada Sunday Ifeoluwa's approved photo. The alt text and HTML comment flag it clearly so a stand-in never ships as the real person. |
| Social links | `SOCIALS[]` with empty `url` values | Add each profile URL for *Ifeoluwa - The Growth Strategist*. While empty, the icons show an honest "not published yet" toast instead of a broken link. |
| Open Graph image | Pexels placeholder URL in `<head>` | Host a 1200×630 brand card and point `og:image` at it. |

Already live and correct: WhatsApp `https://wa.me/9066737888` with the pre-populated enquiry message,
`mailto:dadasundayife99@gmail.com`, `tel:+2349066737888`.

Until the form URL is inserted, Apply buttons open a short, truthful notice dialog pointing to
WhatsApp/email. No fake success screens, no simulated submissions, no invented deadlines or
application counters.

---

## 3 · Section map

1. **Hero** — cinematic navy field, particle canvas, light beams, line-mask headline, programme brief panel
2. **Philosophy ticker** — brand beliefs, infinite marquee (pauses on hover)
3. **The Opportunity** (`#about`) — four numbered development dimensions
4. **Value proposition** — challenge vs. opportunity, two contrasting panels
5. **Four Pillars** (`#mentorship`) — 2×2 tilt-reactive cards (Clarity · Mindset · Leadership · Finance)
6. **Six-week Curriculum** (`#curriculum`) — scroll-filled rail, week chips, accessible accordion
7. **What makes it different** — sticky editorial aside + eight principles
8. **Who should apply** (`#who`) — photo collage, rotating seal, eight audiences
9. **Limited selection** — 20 · ₦0 · 6 weeks · Google Meet counters
10. **How to participate** — four steps + "registration is free, selection is not automatic"
11. **The Convener** (`#convener`) — draggable / swipeable / arrow-navigable editorial card deck
12. **Final CTA** — ripple motion field, apply + WhatsApp
13. **FAQ** (`#faq`) — 14 accessible accordion items
14. **Brand statement** + **Footer** — nav, contact, socials, privacy notice, back-to-top

---

## 4 · Accessibility & performance notes

- One `<h1>`; logical `h2`/`h3` hierarchy; landmark `<header>/<main>/<footer>`; skip link.
- Accordions use `aria-expanded` + `aria-controls` + labelled regions; the card deck is a
  labelled carousel with `aria-live` status, arrow-key support and `inert` on off-screen cards.
- Visible `:focus-visible` rings everywhere; contrast tuned for silver-on-navy text.
- `prefers-reduced-motion` disables particles, parallax, marquee, ripples and reveal transitions.
- No-JS fallback: all content, all accordion panels and all deck cards render in flow.
- Below-the-fold images are `loading="lazy"` with explicit `width`/`height` to limit layout shift.
- No webfont icon library, no external JS: one font request, one HTML file, ~36 KB gzipped.

**Optional DOM smoke test** (45 assertions covering nav, accordions, week chips, deck, modals,
external-link wiring, content integrity):

```
npm install jsdom --no-save && node smoke-test.cjs
```
