// The recovery shelf on the landing page: every document Wapas writes, standing on a shelf.
// Hover or focus one to pull it forward; open it to see what it is and start it for your case.
// Nothing here is sent or saved.

let ctx = null;
let bound = false;
let step = "all";
let lastFocus = null;
let onKey = null;
const hi = () => ctx?.lang() === "hi";
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (pair) => (hi() ? pair[1] : pair[0]);
const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const STEPS = ["report", "evidence", "assessment", "plan", "packet"];
const STEP_KEYS = { report: "step1", evidence: "step2", assessment: "step3", plan: "step4", packet: "step5" };

const L = {
  all: ["All", "सभी"],
  for: ["For", "किसके लिए"],
  when: ["When", "कब"],
  from: ["Made from", "किससे बनता है"],
  step: ["Step", "कदम"],
  make: ["Make this for my case", "मेरे केस के लिए बनाएं"],
  demo: ["See a filled example", "भरा हुआ उदाहरण देखें"],
  close: ["Close", "बंद करें"],
  drag: ["Drag to turn it", "घुमाने के लिए खींचें"],
  hint: ["Pick one to see what Wapas writes for you.", "कोई एक चुनें और देखें कि Wapas आपके लिए क्या लिखता है।"],
  open: ["Open", "खोलें"],
  draft: ["Draft from your case", "आपके केस से तैयार"],
};

// Eight documents, in the order a recovery needs them. Copy stays in plain words.
const DOCS = [
  { id: "call", step: "report", art: "call",
    title: ["1930 call sheet", "1930 कॉल शीट"], sub: ["What to say on the helpline call", "हेल्पलाइन पर क्या कहना है"],
    for: ["The 1930 helpline", "1930 हेल्पलाइन"], when: ["In the first hour", "पहले घंटे में"], from: ["Your own words", "आपके अपने शब्द"],
    desc: ["Your own words turned into a short script: the amount, the day, the bank and what happened. Write down the acknowledgement number before you hang up.",
      "आपके अपने शब्दों से बनी छोटी स्क्रिप्ट: रकम, दिन, बैंक और क्या हुआ। फ़ोन रखने से पहले पावती नंबर लिख लें।"] },
  { id: "bank", step: "report", art: "bank",
    title: ["Complaint to your bank", "बैंक को शिकायत"], sub: ["Tell your bank in writing", "बैंक को लिखकर बताएं"],
    for: ["Your bank", "आपका बैंक"], when: ["Today", "आज"], from: ["Facts you confirmed", "आपके पक्के किए तथ्य"],
    desc: ["A dated complaint built only from facts you confirmed. If someone else took the money and you report quickly, the loss can be fully the bank's.",
      "सिर्फ़ आपके पक्के किए तथ्यों से बनी, तारीख़ वाली शिकायत। अगर पैसे किसी और ने लिए और आपने जल्दी रिपोर्ट की, तो नुकसान पूरा बैंक का हो सकता है।"] },
  { id: "evidence", step: "evidence", art: "evidence",
    title: ["Evidence list", "सबूतों की सूची"], sub: ["Every SMS and screenshot, in order", "हर SMS और स्क्रीनशॉट, क्रम से"],
    for: ["You and your bank", "आप और आपका बैंक"], when: ["As you collect it", "जैसे-जैसे जुटाएं"], from: ["Your screenshots", "आपके स्क्रीनशॉट"],
    desc: ["Screenshots are read on your phone and sorted into one timeline. Where two pieces disagree, Wapas shows both and lets you decide.",
      "स्क्रीनशॉट आपके फ़ोन पर ही पढ़े जाते हैं और एक समयरेखा में लगते हैं। जहाँ दो सबूत अलग बात कहें, Wapas दोनों दिखाता है और फ़ैसला आप करते हैं।"] },
  { id: "cost", step: "assessment", art: "cost",
    title: ["What waiting costs", "देर की कीमत"], sub: ["Your money, day by day", "आपका पैसा, दिन-ब-दिन"],
    for: ["You", "आप"], when: ["Before you decide", "फ़ैसले से पहले"], from: ["The RBI rules", "RBI नियम"],
    desc: ["The same facts, checked against the RBI rules for every day you might report. You see the exact day the amount you can get back drops.",
      "वही तथ्य, हर उस दिन के लिए RBI नियमों पर जाँचे गए जिस दिन आप रिपोर्ट कर सकते हैं। आप देखते हैं कि किस दिन वापस मिलने वाली रकम घटती है।"] },
  { id: "reply", step: "plan", art: "reply",
    title: ["Bank reply check", "बैंक के जवाब की जाँच"], sub: ["What the bank's reply left out", "बैंक के जवाब में क्या छूटा"],
    for: ["You", "आप"], when: ["When the bank replies", "जब बैंक जवाब दे"], from: ["The bank's reply", "बैंक का जवाब"],
    desc: ["Paste the bank's answer. Wapas checks it against what the rules say a reply must contain: a reason, proof that you approved the payment, and the compensation you can still claim.",
      "बैंक का जवाब चिपकाएं। Wapas जाँचता है कि नियमों के हिसाब से जवाब में क्या होना ज़रूरी है: कारण, आपकी मंज़ूरी का सबूत, और वह मुआवज़ा जो आप अब भी माँग सकते हैं।"] },
  { id: "reasons", step: "plan", art: "reasons",
    title: ["Ask for the reasons", "कारण माँगने का पत्र"], sub: ["When the bank says no without explaining", "जब बैंक बिना वजह बताए मना करे"],
    for: ["Your bank", "आपका बैंक"], when: ["After a rejection", "मना होने के बाद"], from: ["The bank's reply", "बैंक का जवाब"],
    desc: ["A letter asking the bank to send, in writing, the reasons for its decision and the details it relied on. Anything its reply left out goes into the letter.",
      "एक पत्र जो बैंक से उसके फ़ैसले के कारण और जिन बातों पर उसने भरोसा किया, लिखित में माँगता है। उसके जवाब में जो छूटा, वह सब इस पत्र में जाता है।"] },
  { id: "comp", step: "packet", art: "comp",
    title: ["Compensation claim", "मुआवज़े का दावा"], sub: ["Filled in from your case", "आपके केस से भरा हुआ"],
    for: ["Your bank", "आपका बैंक"], when: ["From 1 January 2027", "1 जनवरी 2027 से"], from: ["Your case", "आपका केस"],
    desc: ["From 1 January 2027, a loss up to ₹50,000 reported within five days can get 85% back, up to ₹25,000. The claim comes filled in from your case, with the amount in words.",
      "1 जनवरी 2027 से, ₹50,000 तक का नुकसान पाँच दिन में रिपोर्ट करने पर 85% तक, अधिकतम ₹25,000, वापस मिल सकता है। दावा आपके केस से भरा आता है, रकम शब्दों में भी।"] },
  { id: "escalate", step: "packet", art: "escalate",
    title: ["Letter to the Ombudsman", "लोकपाल को पत्र"], sub: ["Take it to the RBI Ombudsman", "RBI लोकपाल तक ले जाएं"],
    for: ["RBI Ombudsman", "RBI लोकपाल"], when: ["After a rejection or no reply", "मना होने या जवाब न आने पर"], from: ["Your whole case", "आपका पूरा केस"],
    desc: ["If the bank rejects your complaint, pays only part, or misses its deadline, this draft takes your case to the RBI Ombudsman, with every date attached. Check the scheme's waiting period before you file.",
      "अगर बैंक शिकायत ठुकरा दे, आधा ही दे, या समय-सीमा चूक जाए, तो यह मसौदा हर तारीख़ के साथ आपका केस RBI लोकपाल तक ले जाता है। दाखिल करने से पहले योजना की प्रतीक्षा अवधि जाँच लें।"] },
];

// Poster artwork for each sleeve: flat shapes in the Wapas palette.
const INK = "#1D1D1F", PAPER = "#F1ECE2", GOLD = "#C8962E", GREEN = "#1F7A55", CORAL = "#B4473E", COBALT = "#2D4A9E", MIST = "#D9D3C7";
const ART = {
  call: `<rect width="160" height="224" fill="${CORAL}"/>${[78, 62, 46, 30].map((r, i) => `<circle cx="80" cy="96" r="${r}" fill="none" stroke="${PAPER}" stroke-width="7" opacity="${1 - i * 0.18}"/>`).join("")}<circle cx="80" cy="96" r="14" fill="${PAPER}"/>`,
  bank: `<rect width="160" height="224" fill="${PAPER}"/><rect x="22" y="44" width="116" height="84" rx="4" fill="${INK}"/><path d="M22 48 80 100 138 48" fill="none" stroke="${PAPER}" stroke-width="6"/><circle cx="118" cy="128" r="18" fill="${GOLD}"/>`,
  evidence: `<rect width="160" height="224" fill="${INK}"/>${[0, 1, 2, 3].map((i) => `<rect x="${30 + i * 10}" y="${34 + i * 22}" width="74" height="100" rx="6" fill="${i === 3 ? GOLD : PAPER}" opacity="${0.35 + i * 0.2}"/>`).join("")}`,
  cost: `<rect width="160" height="224" fill="${PAPER}"/><rect x="24" y="40" width="30" height="128" fill="${GREEN}"/><rect x="65" y="100" width="30" height="68" fill="${GOLD}"/><rect x="106" y="150" width="30" height="18" fill="${CORAL}"/><rect x="18" y="168" width="124" height="4" fill="${INK}"/>`,
  reply: `<rect width="160" height="224" fill="${COBALT}"/>${[0, 1, 2].map((i) => `<circle cx="80" cy="${52 + i * 44}" r="16" fill="${i ? CORAL : PAPER}"/><rect x="104" y="${48 + i * 44}" width="34" height="8" rx="4" fill="${PAPER}" opacity=".7"/><rect x="22" y="${48 + i * 44}" width="34" height="8" rx="4" fill="${PAPER}" opacity=".7"/>`).join("")}`,
  reasons: `<rect width="160" height="224" fill="${GOLD}"/><path d="M26 44h108a10 10 0 0 1 10 10v70a10 10 0 0 1-10 10H70l-26 24v-24H26a10 10 0 0 1-10-10V54a10 10 0 0 1 10-10Z" fill="${INK}"/><path d="M68 76a12 12 0 1 1 18 10c-4 2.5-6 5-6 10" fill="none" stroke="${PAPER}" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="114" r="5" fill="${PAPER}"/>`,
  comp: `<rect width="160" height="224" fill="${GREEN}"/><circle cx="80" cy="96" r="58" fill="${PAPER}"/><circle cx="80" cy="96" r="46" fill="none" stroke="${GREEN}" stroke-width="3" stroke-dasharray="3 5"/><text x="80" y="118" text-anchor="middle" font-size="62" font-weight="700" fill="${GREEN}" font-family="system-ui, sans-serif">₹</text>`,
  escalate: `<rect width="160" height="224" fill="${PAPER}"/>${[62, 48, 34, 20].map((r, i) => `<path d="M${80 - r} 168V${120 - r * 0.2}a${r} ${r} 0 0 1 ${r * 2} 0V168" fill="none" stroke="${i % 2 ? COBALT : INK}" stroke-width="11"/>`).join("")}`,
};
const art = (id) => `<svg viewBox="0 0 160 224" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${ART[id]}</svg>`;
// Label colours chosen per ground for contrast.
const LABEL_DARK = new Set(["bank", "cost", "reasons", "escalate"]);

function counts() {
  const c = { all: DOCS.length };
  for (const d of DOCS) c[d.step] = (c[d.step] ?? 0) + 1;
  return c;
}

function caption(doc) {
  const el = document.getElementById("shelfCaption");
  if (!el) return;
  if (doc) { el.innerHTML = `<b>${esc(t(doc.title))}</b><span>${esc(t(doc.sub))}</span>`; return; }
  if (step === "all") { el.innerHTML = `<span>${esc(t(L.hint))}</span>`; return; }
  el.innerHTML = `<b>${esc(ctx.t(`${STEP_KEYS[step]}.title`))}</b><span>${esc(ctx.t(`${STEP_KEYS[step]}.desc`))}</span>`;
}

export function renderShelf() {
  const root = typeof document !== "undefined" && document.getElementById("shelf");
  if (!root || !ctx) return;
  const c = counts();
  const tabs = ["all", ...STEPS].map((k) => {
    const label = k === "all" ? t(L.all) : ctx.t(`${STEP_KEYS[k]}.title`);
    return `<button type="button" role="tab" class="shelf-tab" data-shelf-step="${k}" aria-selected="${step === k}"><span>${esc(label)}</span><small>${c[k]}</small></button>`;
  }).join("");
  const sleeves = DOCS.map((d, i) => `<button type="button" class="sleeve" style="--i:${i}" data-doc="${d.id}" data-step="${d.step}"
      aria-label="${esc(`${t(d.title)}. ${t(d.sub)}. ${t(L.open)}`)}">
      <span class="sleeve-disc" aria-hidden="true"><i></i></span>
      <span class="sleeve-face">${art(d.art)}<span class="sleeve-label${LABEL_DARK.has(d.art) ? " dark" : ""}">${esc(t(d.title))}</span></span>
    </button>`).join("");
  const wasIn = root.querySelector(".shelf-row")?.classList.contains("in");
  root.dataset.step = step;
  root.innerHTML = `<div class="shelf-tabs" role="tablist" aria-label="${esc(ctx.t("landing.s2.title"))}">${tabs}</div>
    <div class="shelf-stage"><div class="shelf-row${wasIn || still() ? " in" : ""}" id="shelfRow">${sleeves}</div><div class="shelf-plank" aria-hidden="true"></div></div>
    <p class="shelf-caption" id="shelfCaption"></p>`;
  caption(null);
  bind(root);
}

function setStep(k) {
  step = k;
  const root = document.getElementById("shelf");
  root.dataset.step = k;
  root.querySelectorAll("[data-shelf-step]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.shelfStep === k)));
  caption(null);
}

function bind(root) {
  root.querySelectorAll("[data-shelf-step]").forEach((b) => b.addEventListener("click", () => setStep(b.dataset.shelfStep)));
  root.querySelectorAll(".sleeve").forEach((s) => {
    const doc = DOCS.find((d) => d.id === s.dataset.doc);
    s.addEventListener("pointerenter", () => caption(doc));
    s.addEventListener("focus", () => caption(doc));
    s.addEventListener("pointerleave", () => caption(null));
    s.addEventListener("blur", () => caption(null));
    s.addEventListener("click", () => openDoc(doc, s));
  });
  if (bound) return;
  bound = true;
  // The sleeves stand up one by one the first time the shelf comes into view.
  const row = () => document.getElementById("shelfRow");
  if (!still() && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { row()?.classList.add("in"); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(root);
  } else row()?.classList.add("in");
  // A slow pan as the page scrolls past, like walking along the shelf.
  if (!still()) {
    let raf = 0;
    const pan = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      root.style.setProperty("--pan", `${(p * 36).toFixed(1)}px`);
    };
    window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(pan); }, { passive: true });
    pan();
  }
}

/* ───────────── the open document ───────────── */
function paper(doc) {
  const lines = [92, 78, 86, 64, 90, 72, 58].map((w) => `<i style="width:${w}%"></i>`).join("");
  return `<div class="doc-paper" id="docPaper" style="--ry:-18deg">
      <div class="doc-paper-face">
        <div class="doc-paper-band">${art(doc.art)}</div>
        <p class="doc-paper-kicker">${esc(t(L.draft))}</p>
        <p class="doc-paper-title">${esc(t(doc.title))}</p>
        <div class="doc-paper-lines" aria-hidden="true">${lines}</div>
        <span class="doc-paper-seal" aria-hidden="true">W</span>
      </div>
    </div>`;
}

function openDoc(doc, from) {
  closeDoc(true);
  lastFocus = from;
  const stepLabel = ctx.t(`${STEP_KEYS[doc.step]}.title`);
  const el = document.createElement("div");
  el.className = "doc-sheet";
  el.id = "docSheet";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "docTitle");
  el.innerHTML = `<div class="doc-scrim" data-doc-close></div>
    <div class="doc-panel" tabindex="-1">
      <section class="doc-info">
        <p class="doc-for"><span>${esc(t(L.for))}</span> ${esc(t(doc.for))}</p>
        <h3 id="docTitle">${esc(t(doc.title))}</h3>
        <p class="doc-sub">${esc(t(doc.sub))}</p>
        <p class="doc-desc">${esc(t(doc.desc))}</p>
        <dl class="doc-facts">
          <div><dt>${esc(t(L.when))}</dt><dd>${esc(t(doc.when))}</dd></div>
          <div><dt>${esc(t(L.from))}</dt><dd>${esc(t(doc.from))}</dd></div>
          <div><dt>${esc(t(L.step))}</dt><dd>${esc(stepLabel)}</dd></div>
        </dl>
        <div class="doc-actions">
          <button type="button" class="btn btn-primary" id="docMake">${esc(t(L.make))}</button>
          <button type="button" class="btn btn-secondary" id="docDemo">${esc(t(L.demo))}</button>
        </div>
      </section>
      <section class="doc-view" aria-hidden="true">${paper(doc)}<p class="doc-hint">${esc(t(L.drag))}</p></section>
      <button type="button" class="doc-close" data-doc-close aria-label="${esc(t(L.close))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>`;
  document.body.append(el);
  document.body.classList.add("doc-open");
  requestAnimationFrame(() => el.classList.add("on"));
  el.querySelectorAll("[data-doc-close]").forEach((b) => b.addEventListener("click", () => closeDoc()));
  el.querySelector("#docMake").addEventListener("click", () => { closeDoc(true); document.getElementById("toGuide")?.click(); });
  el.querySelector("#docDemo").addEventListener("click", () => { closeDoc(true); ctx.show("demo"); });
  onKey = (e) => {
    if (e.key === "Escape") { e.preventDefault(); closeDoc(); return; }
    if (e.key !== "Tab") return;
    // Keep focus inside the open document.
    const f = [...el.querySelectorAll("button")];
    const first = f[0], last = f[f.length - 1];
    if (!el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener("keydown", onKey);
  el.querySelector("#docMake").focus({ preventScroll: true });
  turnable(el.querySelector("#docPaper"));
}

// Drag the page to turn it; let go and it settles back with a small sway.
function turnable(p) {
  if (!p) return;
  let x0 = null, ry = -18;
  p.addEventListener("pointerdown", (e) => { x0 = e.clientX; p.setPointerCapture(e.pointerId); p.classList.add("held"); });
  p.addEventListener("pointermove", (e) => {
    if (x0 === null) return;
    ry = Math.max(-70, Math.min(70, -18 + (e.clientX - x0) * 0.45));
    p.style.setProperty("--ry", `${ry.toFixed(1)}deg`);
  });
  const end = () => { if (x0 === null) return; x0 = null; p.classList.remove("held"); p.style.setProperty("--ry", "-18deg"); };
  p.addEventListener("pointerup", end);
  p.addEventListener("pointercancel", end);
}

function closeDoc(instant = false) {
  const el = document.getElementById("docSheet");
  if (!el) return;
  document.body.classList.remove("doc-open");
  if (onKey) { document.removeEventListener("keydown", onKey); onKey = null; }
  const back = lastFocus;
  if (instant || still()) el.remove();
  else { el.classList.remove("on"); setTimeout(() => el.remove(), 320); }
  if (!instant && back?.isConnected) back.focus({ preventScroll: true });
}

export function initShelf(c) {
  ctx = c;
  renderShelf();
}
