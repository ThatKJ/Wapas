// Guided recovery screen. All decisions come from engine/guide.ts (deterministic) and the
// engine itself; this file only renders the current question, the facts and the live plan.
import * as G from "./engine/guide.js";
import { openCase, go, actionTitle, actionDesc, wsText } from "./workspace.js";

const KEY = "wapas-guide";          // sessionStorage: this tab only
let ctx = null;                     // { t, lang, show }
let state = null;
let sub = null;                     // "yes" while the date field of a yes/no question is open
let error = null;

const S = {
  "g.lede": ["Write it the way you would tell a friend. Wapas reads a few things from it — amount, date, reference — and asks the rest one question at a time.", "जैसे किसी दोस्त को बताते, वैसे लिखें। Wapas इसमें से कुछ बातें पढ़ता है — रकम, तारीख, रेफ़रेंस — और बाकी एक-एक सवाल करके पूछता है।"],
  "g.placeholder": ["For example: I paid ₹10,000 to a fake KYC agent yesterday", "उदाहरण: कल मैंने नकली KYC एजेंट को ₹10,000 भेजे"],
  "g.label": ["What happened?", "क्या हुआ?"],
  "g.examples": ["Or start from one of these", "या इनमें से किसी से शुरू करें"],
  "g.start": ["Continue", "आगे बढ़ें"],
  "g.form": ["Prefer a form? Enter the details yourself", "फ़ॉर्म पसंद है? ख़ुद विवरण भरें"],
  "g.limits": ["Wapas matches fixed patterns, not free conversation. Everything it reads is shown for you to confirm.", "Wapas तय पैटर्न पहचानता है, खुली बातचीत नहीं। जो भी पढ़ता है, आपकी पुष्टि के लिए दिखाता है।"],
  "g.you": ["You wrote", "आपने लिखा"],
  "g.intent.lost_money": ["We understood: you lost money in a scam.", "हमने समझा: ठगी में आपके पैसे गए।"],
  "g.intent.unauthorised_debit": ["We understood: money left your account without your permission.", "हमने समझा: आपकी अनुमति के बिना खाते से पैसे गए।"],
  "g.intent.bank_rejected": ["We understood: your bank rejected your complaint. We will open the bank-reply step at the end.", "हमने समझा: बैंक ने शिकायत अस्वीकार की। अंत में बैंक-जवाब वाला चरण खुलेगा।"],
  "g.intent.paid_scammer": ["We understood: you sent money to a scammer.", "हमने समझा: आपने ठग को पैसे भेजे।"],
  "g.intent.partial_recovery": ["We understood: only part of your money came back.", "हमने समझा: पैसे का कुछ ही हिस्सा वापस आया।"],
  "g.intent.unknown": ["We could not match this to a situation we know, so we will simply ask.", "हम इसे किसी जानी-पहचानी स्थिति से नहीं मिला पाए, इसलिए सीधे पूछेंगे।"],
  "g.known": ["What we know so far", "अब तक हम क्या जानते हैं"],
  "g.src.text": ["From your words · confirmed", "आपके शब्दों से · पुष्टि की"],
  "g.src.manual": ["You entered", "आपने भरा"],
  "g.src.disputed": ["Differs from what you wrote — check in evidence", "आपके लिखे से अलग — सबूत में जाँचें"],
  "g.src.proposed": ["Read from your words · not confirmed", "आपके शब्दों से पढ़ा · पुष्टि नहीं"],
  "g.progress": ["Question {n} of {m}", "सवाल {n} / {m}"],
  "g.back": ["Back", "पीछे"],
  "g.save": ["Save answer", "जवाब सहेजें"],
  "g.right": ["Yes, that's right", "हाँ, सही है"],
  "g.or": ["Or enter it yourself", "या ख़ुद भरें"],
  "g.read": ["From what you wrote: {v}", "आपके लिखे से: {v}"],
  "g.addTime": ["You wrote the date {v}. Add the time too — deadlines count from it.", "आपने तारीख {v} लिखी। समय भी जोड़ें — समय-सीमा उसी से गिनी जाती है।"],
  "g.suggested": ["Matches what you wrote", "आपके लिखे से मेल खाता है"],
  "g.yes": ["Yes", "हाँ"], "g.notYet": ["Not yet", "अभी नहीं"], "g.no": ["No", "नहीं"], "g.unsure": ["Not sure", "पता नहीं"],
  "g.q.amount": ["How much money was taken?", "कितने पैसे गए?"],
  "g.w.amount": ["Liability limits and which steps apply depend on the amount.", "देनदारी की सीमा और लागू कदम रकम पर निर्भर हैं।"],
  "g.q.when": ["When was the money taken?", "पैसे कब गए?"],
  "g.w.when": ["Every deadline counts from this moment, so the time matters.", "हर समय-सीमा इसी पल से गिनी जाती है, इसलिए समय ज़रूरी है।"],
  "g.q.fault": ["Which is closest to what happened?", "जो हुआ, उसके सबसे क़रीब क्या है?"],
  "g.w.fault": ["This only chooses which rules to show you. It is not an admission — the bank decides.", "इससे सिर्फ़ यह तय होता है कि कौन-से नियम दिखाएँ। यह कोई स्वीकारोक्ति नहीं — फ़ैसला बैंक करता है।"],
  "g.q.ncrp": ["Have you reported it to 1930 or cybercrime.gov.in?", "क्या आपने 1930 या cybercrime.gov.in पर रिपोर्ट की?"],
  "g.w.ncrp": ["A quick report can freeze the money before it moves on. If not, do it now — you can continue here afterwards.", "जल्दी रिपोर्ट से पैसा आगे जाने से पहले फ्रीज़ हो सकता है। नहीं की, तो अभी करें — फिर यहाँ जारी रखें।"],
  "g.q.bank": ["Have you told your bank?", "क्या आपने बैंक को बताया?"],
  "g.w.bank": ["Your share of the loss can depend on how fast the bank was told.", "आपका नुकसान इस पर निर्भर हो सकता है कि बैंक को कितनी जल्दी बताया।"],
  "g.q.recovered": ["How much has come back so far?", "अब तक कितना वापस आया?"],
  "g.w.recovered": ["We plan the next step for the money still missing.", "बचे हुए पैसे के लिए अगला कदम तय करते हैं।"],
  "g.q.bankCategory": ["What kind of bank is it?", "यह किस तरह का बैंक है?"],
  "g.w.bankCategory": ["Rule references are verified for commercial banks; others are marked.", "नियम-संदर्भ वाणिज्यिक बैंकों के लिए जाँचे गए हैं; बाकी पर निशान है।"],
  "g.q.accountType": ["Which account was it?", "कौन-सा खाता था?"],
  "g.w.accountType": ["The account type sets the cap on your share of the loss.", "खाते के प्रकार से आपके नुकसान की सीमा तय होती है।"],
  "g.q.holderType": ["Who holds the account?", "खाता किसके नाम है?"],
  "g.w.holderType": ["The 2027 compensation is for individuals.", "2027 का मुआवज़ा व्यक्तियों के लिए है।"],
  "g.q.compensationUsedBefore": ["Have you claimed the 2027 compensation before?", "क्या आपने पहले 2027 का मुआवज़ा लिया है?"],
  "g.w.compensationUsedBefore": ["It can be claimed once in a lifetime.", "यह जीवन में एक बार ही मिलता है।"],
  "g.when": ["Date and time", "तारीख और समय"],
  "g.ack": ["Acknowledgement number (14 digits, optional)", "पावती संख्या (14 अंक, वैकल्पिक)"],
  "g.amountLabel": ["Amount (₹)", "रकम (₹)"],
  "g.err.invalid": ["Please check this answer.", "कृपया यह जवाब जाँचें।"],
  "g.err.future": ["That time is in the future.", "यह समय भविष्य में है।"],
  "g.err.before_txn": ["That is before the money was taken.", "यह पैसे जाने से पहले का समय है।"],
  "g.err.ack_format": ["The acknowledgement number has 14 digits.", "पावती संख्या 14 अंकों की होती है।"],
  "g.err.needs_time": ["Please add the time.", "कृपया समय जोड़ें।"],
  "g.err.too_large": ["That amount is larger than we can take here.", "यह रकम यहाँ स्वीकार सीमा से बड़ी है।"],
  "g.plan": ["Your plan right now", "अभी आपकी योजना"],
  "g.next": ["Do this next", "अब यह करें"],
  "g.provisional": ["Provisional — it may change as you answer.", "अस्थायी — जवाबों के साथ बदल सकती है।"],
  "g.final": ["Based on your confirmed answers. The bank decides.", "आपके पुष्ट जवाबों पर आधारित। फ़ैसला बैंक करता है।"],
  "g.routes": ["Routes the rules show", "नियमों के अनुसार रास्ते"],
  "g.disputed": ["{n} detail(s) disagree with what you wrote. Resolve them before any complaint goes out.", "{n} विवरण आपके लिखे से मेल नहीं खाते। शिकायत भेजने से पहले इन्हें हल करें।"],
  "g.open": ["Open my recovery plan", "मेरी रिकवरी योजना खोलें"],
  "g.openEarly": ["Open the full workspace now", "पूरा वर्कस्पेस अभी खोलें"],
  "g.done": ["That's everything we need. Nothing is sent anywhere until you choose to.", "बस इतना ही चाहिए। आपकी मर्ज़ी के बिना कुछ भी कहीं नहीं भेजा जाता।"],
  "g.restart": ["Start again", "फिर से शुरू करें"],
  "g.call": ["Call 1930 now", "अभी 1930 पर कॉल करें"],
  "g.report": ["Report at cybercrime.gov.in", "cybercrime.gov.in पर रिपोर्ट करें"],
  "g.urgent": ["Do this first if you have not: report the fraud. Every hour counts.", "अगर नहीं किया है तो पहले यह करें: धोखाधड़ी की रिपोर्ट करें। हर घंटा मायने रखता है।"],
  "g.status.likely": ["Likely", "संभावित"], "g.status.conditional": ["Depends on facts", "तथ्यों पर निर्भर"],
  "g.status.window_closed": ["Time limit passed", "समय-सीमा बीत गई"], "g.status.guidance": ["Guidance", "मार्गदर्शन"],
  "g.status.unsupported": ["Not covered", "शामिल नहीं"], "g.status.not_applicable": ["Does not apply", "लागू नहीं"],
};
const EXAMPLES = [
  ["I lost ₹10,000 in a UPI scam.", "UPI ठगी में मेरे ₹10,000 गए।"],
  ["Someone took money from my bank account.", "किसी ने मेरे बैंक खाते से पैसे निकाल लिए।"],
  ["My bank rejected my complaint.", "बैंक ने मेरी शिकायत अस्वीकार कर दी।"],
  ["I paid a scammer yesterday.", "कल मैंने एक ठग को पैसे भेजे।"],
  ["I received only part of my money back.", "मुझे पैसे का कुछ ही हिस्सा वापस मिला।"],
];
const OPTION_KEY = {
  fault: { customer: "q.customer", third_party: "q.third", bank: "q.bankFault", unknown: "q.unsure2" },
  bankCategory: { commercial: "bank.commercial", small_finance: "bank.small_finance", payments: "bank.payments", regional_rural: "bank.regional_rural", urban_coop: "bank.urban_coop", unknown: "q.unsure" },
  accountType: { unknown: "q.unsure", savings: "account.savings", bsbd: "account.bsbd", current_msme: "account.current_msme", current_individual_le25l: "account.current_individual_le25l", credit_card_le5l: "account.credit_card_le5l", credit_card_gt5l: "account.credit_card_gt5l", current_other: "account.current_other", ppi: "account.ppi" },
  holderType: { individual: "holder.individual", sole_proprietor: "holder.sole_proprietor", other: "holder.other", unknown: "q.unsure" },
};

const hi = () => ctx.lang() === "hi";
function s(key, params = {}) {
  let text = (S[key] ?? [key, key])[hi() ? 1 : 0];
  for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
}
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const nowIso = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 19) + "+05:30";
const nowLocal = () => nowIso().slice(0, 16);
const toIso = (local) => (local ? `${local.slice(0, 16)}:00+05:30` : null);
const money = (p) => `₹${(p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const paise = (v) => { const n = Number(String(v ?? "").replace(/[^\d.]/g, "")); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : NaN; };
const fmtWhen = (v) => (typeof v === "string" ? (v.length > 10 ? `${v.slice(0, 10)} ${v.slice(11, 16)}` : v) : "");
const optionLabel = (q, v) => ctx.t(OPTION_KEY[q]?.[v] ?? v);

function persist() {
  try { state ? sessionStorage.setItem(KEY, JSON.stringify(state)) : sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
}
export function initGuide(helpers) {
  ctx = helpers;
  try { state = G.restoreGuide(JSON.parse(sessionStorage.getItem(KEY) || "null"), nowIso()); } catch { state = null; }
}

function submit(id, value) {
  const out = G.answer(state, id, value, nowIso());
  if (out.error) {
    // Keep what the user typed; only the error message is new.
    const typed = $$("#guideRoot input[id]").map((el) => [el.id, el.value]);
    error = out.error; renderGuide();
    for (const [id, v] of typed) { const el = document.getElementById(id); if (el) el.value = v; }
    return;
  }
  state = out.state; error = null; sub = null;
  persist();
  renderGuide(true);
}

/* ───────────── rendering ───────────── */

function emergencyHtml() {
  if (!G.showEmergency(state)) return "";
  return `<aside class="guide-urgent" role="note"><p>${esc(s("g.urgent"))}</p>
    <div class="emergency-links"><a href="tel:1930">${esc(s("g.call"))}</a><a href="https://cybercrime.gov.in" target="_blank" rel="noopener">${esc(s("g.report"))}</a></div></aside>`;
}

function startHtml() {
  return `<div class="panel panel-pad guide-start">
    <label class="form-field"><span>${esc(s("g.label"))}</span>
      <textarea id="guideText" maxlength="${G.MAX_TEXT}" rows="4" placeholder="${esc(s("g.placeholder"))}"></textarea></label>
    <p class="hint">${esc(s("g.limits"))}</p>
    <p class="guide-examples-label">${esc(s("g.examples"))}</p>
    <div class="guide-replies">${EXAMPLES.map((e, i) => `<button type="button" class="guide-reply" data-example="${i}">${esc(e[hi() ? 1 : 0])}</button>`).join("")}</div>
    <div class="guide-actions"><button type="button" class="btn btn-primary" id="guideStart">${esc(s("g.start"))}</button>
      <button type="button" class="btn btn-quiet" id="guideForm">${esc(s("g.form"))}</button></div>
  </div>`;
}

function factsHtml() {
  const a = state.answers, p = state.proposals;
  const row = (label, value, src) => `<li><span class="guide-fact-label">${esc(label)}</span><b>${esc(value)}</b><span class="chip ${src === "disputed" ? "chip-amber" : src === "proposed" ? "" : "chip-mint"}">${esc(s(`g.src.${src}`))}</span></li>`;
  const rows = [];
  if (a.amount !== undefined) rows.push(row(s("g.amountLabel"), money(a.amount), G.factSource(state, "amount")));
  else if (p.amount !== undefined) rows.push(row(s("g.amountLabel"), money(p.amount), "proposed"));
  if (a.when !== undefined) rows.push(row(s("g.when"), fmtWhen(a.when), G.factSource(state, "when")));
  else if (p.when !== undefined) rows.push(row(s("g.when"), fmtWhen(p.when), "proposed"));
  if (a.fault !== undefined) rows.push(row(s("g.q.fault"), optionLabel("fault", a.fault), "manual"));
  if (a.ncrp) rows.push(row("1930", a.ncrp.done ? `${fmtWhen(a.ncrp.at)}${a.ncrp.ack ? ` · ${a.ncrp.ack}` : ""}` : s("g.notYet"), a.ncrp.ack && G.factSource(state, "ack") === "disputed" ? "disputed" : "manual"));
  if (a.bank) rows.push(row(s("g.q.bank"), a.bank.done ? fmtWhen(a.bank.at) : s("g.notYet"), "manual"));
  if (a.recovered !== undefined) rows.push(row(s("g.q.recovered"), money(a.recovered), "manual"));
  for (const q of ["bankCategory", "accountType", "holderType"]) if (a[q] !== undefined) rows.push(row(s(`g.q.${q}`), optionLabel(q, a[q]), "manual"));
  if (p.reference) rows.push(row("UTR", p.reference, "proposed"));
  if (!rows.length) return "";
  return `<section class="guide-known" aria-labelledby="guideKnown"><h2 id="guideKnown">${esc(s("g.known"))}</h2><ul>${rows.join("")}</ul></section>`;
}

function yesNoHtml(q) {
  if (sub !== "yes") {
    return `<div class="guide-replies">
      <button type="button" class="guide-reply${q.suggested === "yes" ? " suggested" : ""}" data-yes>${esc(s("g.yes"))}</button>
      <button type="button" class="guide-reply" data-no>${esc(s("g.notYet"))}</button></div>`;
  }
  const ack = q.id === "ncrp" ? `<label class="form-field"><span>${esc(s("g.ack"))}</span><input id="guideAck" inputmode="numeric" autocomplete="off" value="${esc(q.proposal ?? "")}"></label>` : "";
  return `<label class="form-field"><span>${esc(s("g.when"))}</span><input id="guideWhen" type="datetime-local" step="60" max="${nowLocal()}"></label>${ack}
    <div class="guide-actions"><button type="button" class="btn btn-primary" id="guideSave">${esc(s("g.save"))}</button></div>`;
}

function questionHtml(q) {
  const { answered, total } = G.progress(state);
  let body = "";
  if (q.id === "amount" || q.id === "recovered") {
    const confirm = q.proposal !== undefined ? `<p class="guide-read">${esc(s("g.read", { v: money(q.proposal) }))}</p>
      <div class="guide-replies"><button type="button" class="guide-reply suggested" data-accept>${esc(s("g.right"))}</button></div><p class="guide-or">${esc(s("g.or"))}</p>` : "";
    body = `${confirm}<label class="form-field"><span>${esc(s("g.amountLabel"))}</span><input id="guideAmount" inputmode="decimal" autocomplete="off"></label>
      <div class="guide-actions"><button type="button" class="btn btn-${q.proposal !== undefined ? "secondary" : "primary"}" id="guideSave">${esc(s("g.save"))}</button></div>`;
  } else if (q.id === "when") {
    const full = typeof q.proposal === "string" && q.proposal.length > 10;
    const confirm = full ? `<p class="guide-read">${esc(s("g.read", { v: fmtWhen(q.proposal) }))}</p>
      <div class="guide-replies"><button type="button" class="guide-reply suggested" data-accept>${esc(s("g.right"))}</button></div><p class="guide-or">${esc(s("g.or"))}</p>`
      : q.proposal ? `<p class="guide-read">${esc(s("g.addTime", { v: q.proposal }))}</p>` : "";
    body = `${confirm}<label class="form-field"><span>${esc(s("g.when"))}</span><input id="guideWhen" type="datetime-local" step="60" max="${nowLocal()}" value=""></label>
      <div class="guide-actions"><button type="button" class="btn btn-${full ? "secondary" : "primary"}" id="guideSave">${esc(s("g.save"))}</button></div>`;
  } else if (q.id === "ncrp" || q.id === "bank") {
    body = yesNoHtml(q);
  } else if (q.id === "compensationUsedBefore") {
    body = `<div class="guide-replies">${[["false", "g.no"], ["true", "g.yes"], ["null", "g.unsure"]].map(([v, k]) => `<button type="button" class="guide-reply" data-option="${v}">${esc(s(k))}</button>`).join("")}</div>`;
  } else {
    body = `<div class="guide-replies">${q.options.map((v) => `<button type="button" class="guide-reply${q.suggested === v ? " suggested" : ""}" data-option="${esc(v)}">${esc(optionLabel(q.id, v))}${q.suggested === v ? `<small>${esc(s("g.suggested"))}</small>` : ""}</button>`).join("")}</div>`;
  }
  return `<section class="panel panel-pad guide-question" aria-labelledby="guideQ">
    <div class="guide-qhead"><span class="eyebrow">${esc(s("g.progress", { n: answered + 1, m: total }))}</span>
      ${answered ? `<button type="button" class="btn btn-quiet ws-mini" id="guideBack">${esc(s("g.back"))}</button>` : ""}</div>
    <h2 id="guideQ" tabindex="-1">${esc(s(`g.q.${q.id}`))}</h2>
    <p class="guide-why">${esc(s(`g.w.${q.id}`))}</p>
    ${body}
    ${error ? `<p class="notice notice-red" role="alert">${esc(s(`g.err.${error}`))}</p>` : ""}
  </section>`;
}

function planHtml(p) {
  if (!p) return "";
  const routes = p.assessment.pathways.filter((x) => x.status !== "not_applicable");
  const disputed = p.contradictions.length;
  return `<section class="panel panel-pad guide-plan" aria-labelledby="guidePlan" aria-live="polite">
    <h2 id="guidePlan">${esc(s("g.plan"))}</h2>
    ${p.next ? `<div class="guide-next"><span class="ws-kicker">${esc(s("g.next"))}</span><b>${esc(actionTitle(p.next))}</b><p>${esc(actionDesc(p.next))}</p></div>` : ""}
    ${disputed ? `<p class="notice">${esc(s("g.disputed", { n: disputed }))}</p>` : ""}
    <h3>${esc(s("g.routes"))}</h3>
    <ul class="guide-routes">${routes.map((r) => `<li><span>${esc(wsText(`kind.${r.kind}`))}</span><span class="chip">${esc(s(`g.status.${r.status}`))}</span></li>`).join("")}</ul>
    <p class="hint">${esc(s(p.provisional ? "g.provisional" : "g.final"))}</p>
    ${p.provisional ? `<button type="button" class="btn btn-quiet" id="guideOpenEarly">${esc(s("g.openEarly"))}</button>` : ""}
  </section>`;
}

function finishHtml() {
  return `<section class="panel panel-pad guide-question guide-done" aria-labelledby="guideQ">
    <h2 id="guideQ" tabindex="-1">${esc(s("g.done"))}</h2>
    <div class="guide-actions"><button type="button" class="btn btn-primary" id="guideOpen">${esc(s("g.open"))}</button>
      <button type="button" class="btn btn-quiet" id="guideBack">${esc(s("g.back"))}</button></div>
  </section>`;
}

function openWorkspace() {
  const model = G.toCase(state, nowIso());
  if (!model) return;
  const module = G.landingModule(state);
  openCase(model);
  if (module !== "overview") go(module);
}

export function renderGuide(moveFocus = false) {
  const root = $("#guideRoot");
  if (!root || !ctx) return;
  if (!state) {
    root.innerHTML = emergencyHtml() + startHtml();
    $$("[data-example]", root).forEach((b) => { b.onclick = () => { $("#guideText").value = EXAMPLES[Number(b.dataset.example)][hi() ? 1 : 0]; $("#guideText").focus(); }; });
    $("#guideStart").onclick = () => {
      const text = $("#guideText").value.trim();
      if (!text) { $("#guideText").focus(); return; }
      state = G.startGuide(text, nowIso()); error = null; sub = null;
      persist(); renderGuide(true);
    };
    $("#guideForm").onclick = () => ctx.show("intake");
    return;
  }
  const q = G.nextQuestion(state);
  const p = G.plan(state, nowIso());
  root.innerHTML = `${emergencyHtml()}
    <div class="guide-said"><span class="guide-fact-label">${esc(s("g.you"))}</span><q>${esc(state.text)}</q><p>${esc(s(`g.intent.${state.intent}`))}</p>
      <button type="button" class="btn btn-quiet ws-mini" id="guideRestart">${esc(s("g.restart"))}</button></div>
    <div class="guide-layout"><div>${q ? questionHtml(q) : finishHtml()}${factsHtml()}</div>${planHtml(p)}</div>`;
  $("#guideRestart").onclick = () => { state = null; error = null; sub = null; persist(); renderGuide(); };
  $("#guideBack", root)?.addEventListener("click", () => { state = G.undo(state); error = null; sub = null; persist(); renderGuide(true); });
  $("#guideOpen", root)?.addEventListener("click", openWorkspace);
  $("#guideOpenEarly", root)?.addEventListener("click", openWorkspace);
  if (q) {
    $("[data-accept]", root)?.addEventListener("click", () => submit(q.id, q.proposal));
    $$("[data-option]", root).forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.option;
      submit(q.id, q.id === "compensationUsedBefore" ? JSON.parse(v) : v);
    }));
    $("[data-yes]", root)?.addEventListener("click", () => { sub = "yes"; error = null; renderGuide(); $("#guideWhen")?.focus(); });
    $("[data-no]", root)?.addEventListener("click", () => submit(q.id, { done: false }));
    $("#guideSave", root)?.addEventListener("click", () => {
      if (q.id === "amount" || q.id === "recovered") submit(q.id, paise($("#guideAmount").value));
      else if (q.id === "when") submit(q.id, toIso($("#guideWhen").value) ?? "");
      else submit(q.id, { done: true, at: toIso($("#guideWhen").value), ack: $("#guideAck")?.value ?? null });
    });
  }
  if (moveFocus) $("#guideQ", root)?.focus();
}
