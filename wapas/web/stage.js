// Small page motions for the landing screen: the header settles into a pill once you scroll,
// numbers count up the first time they come into view, the big वापस behind the closing
// call to action drifts slower than the page, and the bank's letter leans toward the pointer.
// Everything here is decoration: with reduced motion it all stays still and fully readable.

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function header() {
  const bar = document.querySelector(".site-header");
  if (!bar) return;
  const set = () => bar.classList.toggle("is-scrolled", window.scrollY > 12);
  window.addEventListener("scroll", set, { passive: true });
  set();
}

function countUp() {
  const nums = [...document.querySelectorAll("[data-count]")];
  if (!nums.length || still() || !("IntersectionObserver" in window)) return;
  const fmt = new Intl.NumberFormat("en-IN");
  const run = (el) => {
    const to = Number(el.dataset.count);
    const t0 = performance.now();
    const dur = 1100;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt.format(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }, { threshold: 0.6 });
  nums.forEach((el) => io.observe(el));
}

function drift() {
  const mark = document.querySelector(".hero-mark");
  if (!mark || still()) return;
  let raf = 0;
  const move = () => {
    raf = 0;
    // Rises a little slower than the page as the closing set scrolls into view.
    const r = mark.parentElement.getBoundingClientRect();
    const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
    mark.style.setProperty("--drift", `${(p * 60).toFixed(1)}px`);
  };
  window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
  move();
}

function lean(selector, area) {
  const el = document.querySelector(selector);
  const zone = el?.closest(area);
  if (!el || !zone || still() || !fine()) return;
  zone.addEventListener("pointermove", (e) => {
    const r = zone.getBoundingClientRect();
    el.style.setProperty("--px", Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)).toFixed(3));
    el.style.setProperty("--py", Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)).toFixed(3));
  });
  zone.addEventListener("pointerleave", () => { el.style.setProperty("--px", "0"); el.style.setProperty("--py", "0"); });
}

// Sections arrive in reading order. Content stays visible before JS and during navigation.
function revealSections() {
  if (!("IntersectionObserver" in window)) return;
  const sections = document.querySelectorAll("#screen-act .scene-heading, #screen-act .fact, #screen-act .lock-head, #screen-act .reply-copy, #screen-act .scam-copy, #how h2, #screen-act .cta-band h2");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!still()) entry.target.animate([
        { translate: "0 22px", opacity: .7 },
        { translate: "0 0", opacity: 1 }
      ], { duration: 480, easing: "cubic-bezier(.16,.74,.22,1)" });
    }
  }, { threshold: .15 });
  sections.forEach((section) => observer.observe(section));
}

export function initStage() {
  if (typeof window === "undefined") return;
  header();
  revealSections();
  countUp();
  drift();
  lean(".reply-letter", ".reply-demo");
}
