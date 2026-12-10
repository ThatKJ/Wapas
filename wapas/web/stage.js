// Small page motions for the landing screen: the header settles into a pill once you scroll,
// numbers count up the first time they come into view, the big वापस behind the closing
// call to action drifts slower than the page, the bank's letter leans toward the pointer,
// comparison rows and questions arrive in order, and phones get a quick-action bar.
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
  const sections = document.querySelectorAll("#screen-act .scene-heading, #screen-act .fact, #screen-act .lock-head, #screen-act .reply-copy, #screen-act .scam-copy, #how h2, #screen-act .cta-band h2, #screen-act .compare-head, #screen-act .faq-head");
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

// Rows of a list arrive one after another, so the eye reads them in order.
function stagger(listSelector, itemSelector) {
  const list = document.querySelector(listSelector);
  if (!list || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    if (still()) return;
    list.querySelectorAll(itemSelector).forEach((item, i) => item.animate([
      { translate: "0 18px", opacity: 0 },
      { translate: "0 0", opacity: 1 }
    ], { duration: 520, delay: 70 * i, easing: "cubic-bezier(.16,.74,.22,1)", fill: "backwards" }));
  }, { threshold: .12 });
  io.observe(list);
}

// A thin line under the header shows how far down the landing page you are.
function scrollLine() {
  const line = document.getElementById("scrollLine");
  if (!line) return;
  let raf = 0;
  const set = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : "0");
  };
  window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(set); }, { passive: true });
  window.addEventListener("resize", set, { passive: true });
  set();
}

// On phones, once the first screen has scrolled away, "Call 1930" and "Start recovery" stay one
// thumb away. The bar steps aside when the footer (which has the same actions) comes into view.
function quickBar() {
  const bar = document.getElementById("quickBar");
  const hero = document.querySelector("#screen-act .hero");
  const footer = document.querySelector(".site-footer");
  if (!bar || !hero) return;
  let raf = 0;
  const set = () => {
    raf = 0;
    const landing = document.body.dataset.view === "landing";
    const past = hero.getBoundingClientRect().bottom < 0;
    const footerIn = footer ? footer.getBoundingClientRect().top < innerHeight - 40 : false;
    const show = landing && past && !footerIn;
    if (show === !bar.hidden) return;
    bar.hidden = !show;
  };
  window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(set); }, { passive: true });
  new MutationObserver(set).observe(document.body, { attributes: true, attributeFilter: ["data-view"] });
  set();
}

export function initStage() {
  if (typeof window === "undefined") return;
  header();
  revealSections();
  countUp();
  drift();
  lean(".reply-letter", ".reply-demo");
  stagger(".cmp-table", ".cmp-row:not(.cmp-heads)");
  stagger(".faq-list", ".faq-item");
  scrollLine();
  quickBar();
}
