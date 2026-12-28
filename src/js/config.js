/* =============================================================
   config.js · single source of truth for every external link
   ------------------------------------------------------------
   Replace the placeholder below with the real Google Forms URL.
   Every "Apply" button on the site reads this one variable.
   ============================================================= */

/* ⬇⬇⬇ INSERT ACTUAL GOOGLE FORM URL HERE ⬇⬇⬇ */
export const GOOGLE_FORM_URL = "[INSERT GOOGLE FORM URL]";
/* ⬆⬆⬆ Must look like: https://docs.google.com/forms/d/e/1FAIpQL.../viewform ⬆⬆⬆ */

export const WHATSAPP_NUMBER = "9066737888";
export const WHATSAPP_MESSAGE =
  "Hello Grow with Ifeoluwa. I would like to know more about the six-week Leadership and Personal Development Mentorship Programme.";
export const WHATSAPP_URL =
  "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(WHATSAPP_MESSAGE);

export const CONTACT = {
  email: "dadasundayife99@gmail.com",
  phoneDisplay: "0906 673 7888",
  phoneHref: "tel:+2349066737888",
};

export const PROGRAMME = {
  name: "Leadership and Personal Development Mentorship",
  conveners: "Dada Sunday Ifeoluwa",
  dates: "17 January – 28 February 2027",
  platform: "Google Meet",
  capacity: 20,
  fee: "Free",
};

/* -------------------------------------------------------------
   Social profiles — add the real profile URLs here when supplied.
   Handle across platforms: "Ifeoluwa - The Growth Strategist".
   Empty values are handled gracefully by the interface (never a
   broken or invented link).
   ------------------------------------------------------------- */
export const SOCIAL_HANDLE = "Ifeoluwa - The Growth Strategist";
export const SOCIALS = [
  { label: "Instagram", url: "", icon: "instagram" },
  { label: "LinkedIn", url: "", icon: "linkedin" },
  { label: "X", url: "", icon: "x" },
  { label: "YouTube", url: "", icon: "youtube" },
  { label: "TikTok", url: "", icon: "tiktok" },
];

export const SOCIAL_ICONS = {
  instagram:
    '<rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.4" cy="6.7" r="1.15" fill="currentColor"/>',
  linkedin:
    '<rect x="2.6" y="2.6" width="18.8" height="18.8" rx="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 10.4V17M7 7.4v.1M11.4 17v-3.7a2.6 2.6 0 0 1 5.2 0V17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  x: '<path d="M4.4 4.4h3.4l11.8 15.2h-3.4z" fill="currentColor"/><path d="M4.4 19.6 10.6 13M13.4 10.8 19.6 4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  youtube:
    '<rect x="2.4" y="5.4" width="19.2" height="13.2" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m10.4 9.4 5.2 2.6-5.2 2.6z" fill="currentColor"/>',
  tiktok:
    '<path d="M13.6 3.5v10.9a3.4 3.4 0 1 1-3.4-3.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M13.6 5.2c.7 2.1 2.3 3.3 4.6 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
};

/* Runtime helper used by the apply buttons */
export function isLiveFormUrl(value) {
  return typeof value === "string" && /^https?:\/\/(www\.)?\S+$/i.test(value.trim());
}
export const formUrl = GOOGLE_FORM_URL.trim();
