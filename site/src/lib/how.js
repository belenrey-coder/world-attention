// "Methodology of the article" at the end of the article (docs/SPEC.md, v2): one button, collapsed by default; it opens the full
// text in the 720 px column. Any link to #how-we-made-this or to one of its parts (#how-data, #how-topics, #how-kinds,
// #how-map, #how-color, #how-charts, #how-interaction), from a Methodology panel or the address bar, opens the section
// and scrolls to that part.
import { reducedMotion } from "./a11y.js";

export function howWeMadeThis() {
  const section = document.getElementById("how-we-made-this");
  if (!section) return;
  const btn = section.querySelector(".how-toggle");
  const body = section.querySelector(".how-body");
  const set = (open) => {
    body.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".how-arrow").textContent = open ? "▾" : "▸";
  };
  btn.addEventListener("click", () => set(body.hidden));
  const target = (hash) => (hash === "#how-we-made-this" ? section : hash.startsWith("#how-") ? section.querySelector(hash) : null);
  function go(hash, smooth) {
    const el = target(hash);
    if (!el) return false;
    set(true);
    // a long trip jumps (charts that render as they are passed would move the page under a smooth scroll); a short
    // one scrolls smoothly
    requestAnimationFrame(() => {
      const far = Math.abs(el.getBoundingClientRect().top) > 2 * window.innerHeight;
      el.scrollIntoView({ block: "start", behavior: smooth && !far && !reducedMotion() ? "smooth" : "auto" });
    });
    return true;
  }
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest('a[href^="#how-"]');
    if (!a) return;
    if (go(a.getAttribute("href"), true)) { ev.preventDefault(); history.replaceState(null, "", a.getAttribute("href")); }
  });
  window.addEventListener("hashchange", () => go(location.hash, true));
  if (location.hash) go(location.hash, false);
}
