import { assess, simulate, packs } from "./engine/index.js";

const I18N = {
  "act.eyebrow": ["सबसे पहले ये दो काम करें", "Do these two things first"],
  "act.title": ["पैसे रुकवाइए, फिर समझिए", "Act first, then understand"],
  "act.lede": ["घबराइए मत। ये ऐप सरकारी सेवा नहीं है और पैसे वापसी की गारंटी नहीं देता। पहले इन दो कदमों से आपके अधिकार बचते हैं।", "Do not panic. This is not a government service and it does not promise money back. These two steps protect your rights."],
  "act.call": ["1930 पर कॉल करें", "Call 1930"],
  "act.report": ["ऑनलाइन रिपोर्ट दर्ज करें", "File online report"],
  "act.block": ["अपने बैंक ऐप में UPI / कार्ड ब्लॉक करें", "Block UPI / card in your bank app"],
  "act.block1": ["ऐप खोलें → सुरक्षा / Security", "Open the app → Security"],
  "act.block2": ["UPI या कार्ड को ब्लॉक / लॉक करें", "Block or lock UPI / card"],
  "act.block3": ["स्क्रीनशॉट और SMS रखें — मिटाएँ नहीं", "Keep screenshots and SMS — do not delete them"],
  "act.didCall": ["✓ मैंने 1930 पर कॉल किया", "✓ I called 1930"],
  "act.didBlock": ["✓ मैंने बैंक को सूचित किया", "✓ I told the bank"],
  "act.next": ["आगे बढ़ें", "Continue"],
  "intake.eyebrow": ["क्या हुआ?", "What happened?"],
  "intake.title": ["जानकारी डालें, फिर जाँच लें", "Enter the details, then check them"],
  "intake.lede": ["स्क्रीनशॉट अपलोड करें या नीचे मैन्युअल रूप से भरें। हर फ़ील्ड आप ही कन्फ़र्म करते हैं।", "Upload a screenshot or type the details. You confirm every field."],
  "intake.amount": ["राशि (₹)", "Amount (₹)"],
  "intake.date": ["लेनदेन की तारीख और समय", "Transaction date and time"],
  "intake.alert": ["बैंक का alert कब आया? (2017 नियमों में ज़रूरी)", "When did the bank alert arrive? (needed for 2017 rules)"],
  "intake.confirm": ["AI स्क्रीनशॉट पढ़ सकता है, परंतु निर्णय नियम करते हैं — AI नहीं।", "AI can read a screenshot, but rules make the decision — not AI."],
  "intake.sample": ["नमूना केस भरें", "Fill a sample case"],
  "intake.next": ["जानकारी कन्फ़र्म करें", "Confirm details"],
  "q.eyebrow": ["कुछ और सवाल", "A few more questions"],
  "q.title": ["आपके अधिकार किन नियमों से चलेंगे?", "Which rules apply to you?"],
  "q.bank": ["बैंक का प्रकार", "Bank type"],
  "q.account": ["खाते का प्रकार", "Account type"],
  "q.unsure": ["पता नहीं", "Not sure"],
  "q.fault": ["गलती किसकी लगी?", "Who was at fault?"],
  "q.customer": ["मैंने OTP / PIN बताया", "I shared an OTP / PIN"],
  "q.third": ["तीसरा पक्ष / बैंक की गलती", "Third party / bank failure"],
  "q.bankFault": ["बैंक की गलती", "Bank failure"],
  "q.unsure2": ["निश्चित नहीं — सभी रास्ते दिखाएँ", "Not sure — show all branches"],
  "q.holder": ["खाता धारक", "Account holder"],
  "q.used": ["क्या 76T की compensation पहले ले चुके हैं?", "Claimed 76T compensation before?"],
  "q.next": ["अधिकार देखें", "See my rights"],
  "t.eyebrow": ["आपकी रिकवरी टाइमलाइन", "Your recovery timeline"],
  "t.title": ["तारीख बदलिए, result बदलिए", "Move a date, watch the result change"],
  "t.reportDay": ["मैंने रिपोर्ट किया: दिन", "I reported on day"],
  "t.switch": ["2017 नियमों में देखें", "View under 2017 rules"],
  "t.why": ["क्यों? (RBI पैराग्राफ)", "Why? (RBI paragraph)"],
  "t.trace": ["निर्णय का हिसाब", "Decision trace"],
  "t.next": ["अगला: सबूत", "Next: evidence"],
  "g.eyebrow": ["फ़ाइल तैयार करने से पहले", "Before filing"],
  "g.title": ["क्या-क्या गायब है?", "What is missing?"],
  "g.next": ["केस पैकेट बनाएँ", "Build the case packet"],
  "p.eyebrow": ["एक क्लिक में तैयार", "Ready in one tap"],
  "p.title": ["केस पैकेट", "Case packet"],
  "p.lede": ["बैंक शिकायत, 1930/NCRP फ़ॉर्म शीट, समयरेखा और सबूतों की hash सूची। डाउनलोड या प्रिंट करके PDF बनाएँ।", "Bank complaint, 1930/NCRP field sheet, timeline and hashes. Print or save as PDF."],
  "p.pdf": ["PDF बनाएँ / प्रिंट करें", "Save as PDF / print"],
  "p.ics": ["कैलेंडर फ़ाइल (.ics)", "Calendar file (.ics)"],
  "pr.eyebrow": ["गोपनीयता", "Privacy"],
  "pr.title": ["आपका डेटा, आपका नियंत्रण", "Your data, your control"],
  "pr.lede": ["यह डेमो ब्राउज़र में चलता है; कोई सूचना भेजी नहीं जाती। स्क्रीनशॉट को AI पढ़ने के बाद मूल फ़ाइल हटा दी जाती है। हर निर्णय नियमों से आता है, AI से नहीं।", "This demo runs in your browser; nothing is sent. Every decision comes from rules, not AI."],
  "pr.reset": ["केस हटाएँ / रीसेट करें", "Delete case / reset"],
  "pr.tests": ["नियम-परीक्षण देखें", "View rule tests"],
  "pr.helper": ["सहायक दृश्य (केवल पढ़ें)", "Helper view (read-only)"],
  "helper.banner": ["केवल-पढ़ने की सहायक पहुँच — आप तथ्य बदल नहीं सकते।", "Read-only helper access — you cannot change facts."],
  "nav.act": ["शुरू", "Start"],
  "nav.rights": ["अधिकार", "Rights"],
  "nav.gaps": ["सबूत", "Evidence"],
  "nav.packet": ["पैकेट", "Packet"],
  "nav.privacy": ["गोपनीयता", "Privacy"],
};

const state = {
  lang: "hi", regime: "R2027", day: 2, baseDay: 2,
  helper: new URLSearchParams(location.search).has("helper"),
  amountPaise: 1850000, utr: "UPIREF123456789",
  txnDate: "2027-01-10T10:00", alertDate: "",
  bankCategory: "commercial", accountType: "savings", fault: "customer",
  holderType: "individual", usedBefore: false,
  events: { ncrp: null, bank: null },
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const txnIso = (d = state.day) => localIso(addDays(state.txnDate.slice(0, 10), d), state.txnDate.slice(11));
const localIso = (date, time) => `${date}T${time}:00+05:30`;
function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
function factsFor(day) {
  const occurredAt = localIso(state.txnDate.slice(0, 10), state.txnDate.slice(11));
  const alertBase = state.alertDate || (state.regime === "R2017" ? addDays(state.txnDate.slice(0, 10), 1) : "");
  const alertIso = alertBase ? localIso(alertBase.slice(0, 10), alertBase.slice(11) || "10:00") : null;
  const report = txnIso(day);
  return {
    transactions: [{ id: state.utr || "TXN1", occurredAt, amountPaise: state.amountPaise, bankAlertAt: alertIso }],
    bankCategory: state.bankCategory, accountType: state.accountType, holderType: state.holderType,
    fault: state.fault, reportedToBankAt: report, reportedToNcrpAt: report,
    ncrpAckNumber: "12345678901234", compensationUsedBefore: state.usedBefore,
  };
}
const asOf = () => localIso(addDays(state.txnDate.slice(0, 10), 12), "09:00");
const rupees = (p) => p === undefined || p === null ? "—" : `₹${(p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const t = (key) => (I18N[key] ?? [key, key])[state.lang === "hi" ? 0 : 1];

function renderI18n() {
  document.documentElement.lang = state.lang;
  document.body.classList.toggle("hi", state.lang === "hi");
  $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  $("#langToggle").textContent = state.lang === "hi" ? "English" : "हिन्दी";
  renderTimeline();
}
function applyHelperMode() {
  if (!state.helper) return;
  $("#helperBanner").hidden = false;
  for (const id of ["inAmount", "inDate", "inUtr", "inAlert", "inBank", "inAccount", "inHolder", "inUsed", "daySlider"]) {
    const el = $(`#${id}`);
    if (el) el.disabled = true;
  }
  $$('input[name="fault"], #toIntake, #toQuestions, #useSample').forEach(el => { el.disabled = true; });
}
function show(name) {
  $$(".screen").forEach(s => { s.hidden = s.id !== `screen-${name}`; });
  $$(".bottomnav button").forEach(b => b.classList.toggle("active", b.dataset.go === name));
  window.scrollTo(0, 0);
  if (name === "timeline") renderTimeline();
  if (name === "gaps") renderGaps();
  if (name === "packet") renderPacket();
}

function primaryPathway(result) {
  const ids = ["R2027.compensation", "R2017.limited_liability", "R2027.zero_liability.third_party",
    "R2017.zero_liability.third_party", "R2027.zero_liability.bank", "R2017.zero_liability.bank",
    "R2027.bank_policy", "R2017.bank_policy", "R2027.customer_liable", "R2017.customer_liable"];
  for (const id of ids) {
    const p = result.pathways.find(x => x.id === id);
    if (p && p.status !== "not_applicable") return p;
  }
  return result.pathways.find(x => x.status !== "guidance");
}
function verdictText(p, hi) {
  const eligible = p.status === "likely" || p.status === "conditional";
  if (state.lang === "hi") {
    if (p.kind === "compensation" && !eligible) return ["अस्वीकृत", "76T(1) — 5 दिन की दोनों शर्तें पूरी नहीं हुईं"];
    if (p.kind === "limited_liability") return [eligible ? `सीमित देय: ${rupees(p.amountPaise)}` : "स्थिति अनिश्चित", p.cite];
    if (p.kind === "customer_liable") return ["आप ज़िम्मेदार हैं", p.cite];
    return [eligible ? `संभवतः वापसी: ${rupees(p.amountPaise)}` : "अधिकार समाप्त", p.cite];
  }
  if (p.kind === "compensation" && !eligible) return ["Not eligible", "76T(1) — both 5-day reports required"];
  if (eligible) return [`Likely recovery: ${rupees(p.amountPaise)}`, p.cite];
  return ["Window closed", p.cite];
}
function renderTimeline() {
  const current = factsFor(state.day);
  const base = factsFor(state.baseDay);
  const result = assess(current, asOf());
  const baseResult = assess(base, asOf());
  const p = primaryPathway(result);
  const old = baseResult.pathways.find(x => x.id === p?.id);
  if (!p) return;
  const [headline, sub] = verdictText(p);
  const v = $("#verdict");
  v.className = `verdict${["window_closed", "not_applicable", "unsupported"].includes(p.status) ? " closed" : ""}`;
  v.innerHTML = `<span class="amount">${headline}</span><span class="state">${sub} · ${p.status === "conditional" ? "बैंक तय करता है / bank decides" : p.status}</span>`;
  const diff = $("#diff");
  if (old && (old.status !== p.status || old.amountPaise !== p.amountPaise)) {
    const [oldHead] = verdictText(old);
    diff.textContent = `${state.lang === "hi" ? "दिन 2 → दिन" : "Day 2 → day"} ${state.day}: ${oldHead} → ${headline} · ${p.cite.split(", ").pop()}`;
  } else diff.textContent = "";
  $("#dayLabel").textContent = state.day;
  $("#regimePill").textContent = state.regime === "R2027" ? "2027 नियम / 2027 rules" : "2017 नियम / 2017 rules";
  $("#regimeToggle").textContent = state.regime === "R2027" ? t("t.switch") : "2027 नियमों में देखें / View 2027 rules";

  const txnDay = 0, span = 10;
  const pos = (day) => `${Math.max(0, Math.min(100, ((day - txnDay) / span) * 100))}%`;
  const windows = result.deadlines.filter(d => /report|limited/.test(d.id) && d.dueDate);
  $("#band").innerHTML = windows.map(d => {
    const offset = (Date.parse(d.dueDate + "T00:00:00Z") - Date.parse(state.txnDate.slice(0, 10) + "T00:00:00Z")) / 86400000;
    return `<span class="window ${d.id.includes("limited") ? "amber" : ""}" style="left:${pos(0)};width:${Math.max(4, Math.min(100, (offset / span) * 100))}%" title="${d.label}">${d.id.split(".")[1]} → ${d.dueDate}</span>`;
  }).join("");
  const pins = [
    { day: 0, label: state.lang === "hi" ? "लेनदेन" : "Fraud" },
    { day: state.day, label: state.lang === "hi" ? "1930 + बैंक" : "1930 + bank" },
    { day: 12, label: state.lang === "hi" ? "आज" : "Today" },
  ];
  $("#events").innerHTML = pins.map(pin => `<span class="pin" style="left:${pos(pin.day)}"><b>${addDays(state.txnDate.slice(0, 10), pin.day)}</b>${pin.label}</span>`).join("");
  $("#trace").innerHTML = result.trace.map(x => `<div class="trace-row"><code>${x.ruleId} · ${x.cite}</code><br>${x.result}</div>`).join("") +
    p.conditions.map(c => `<div class="trace-row">${c.met === true ? "✓" : c.met === false ? "✗" : "?"} ${c.text}${c.cite ? ` <code>${c.cite}</code>` : ""}</div>`).join("");
  $("#allPaths").innerHTML = `<div class="card"><h2>${state.lang === "hi" ? "सभी रास्ते" : "All remaining paths"}</h2>` +
    result.pathways.map(x => `<div class="path-row"><span><b>${x.id}</b><br><small>${x.cite}</small></span><span class="status ${x.status}">${x.status.replace(/_/g, " ")}${x.amountPaise !== undefined ? ` · ${rupees(x.amountPaise)}` : ""}</span></div>`).join("") + "</div>";
}
function renderGaps() {
  const result = assess(factsFor(state.day), asOf());
  $("#gapList").innerHTML = result.gaps.map(g =>
    `<li class="${g.severity === "blocker" ? "" : "ok"}"><b>${g.message}</b><span>${g.id} · ${g.severity === "blocker" ? (state.lang === "hi" ? "आपकी जानकारी मेल नहीं खाती — सुधारें" : "Fix this before filing") : (state.lang === "hi" ? "जोड़ें, तो केस मज़बूत होगा" : "Add this to strengthen the case")}</span></li>`).join("") || `<li class="ok"><b>${state.lang === "hi" ? "सब कुछ मौजूद है" : "All set"}</b></li>`;
}
async function renderPacket() {
  const facts = factsFor(state.day);
  const result = assess(facts, asOf());
  const p = primaryPathway(result);
  const [headline, sub] = verdictText(p);
  const deadlines = result.deadlines.filter(d => d.dueDate).map(d => `- ${d.label}: ${d.dueDate} (${d.cite})`).join("\n");
  const hi = state.lang === "hi";
  const text = `${hi ? "बैंक शिकायत" : "BANK COMPLAINT"}\n${"=".repeat(40)}\n` +
    `${hi ? "प्राप्तकर्ता" : "To"}: ${hi ? "बैंक ग्राहक सेवा / शिकायत अधिकारी" : "Bank customer service / grievance officer"}\n` +
    `${hi ? "विषय" : "Subject"}: ${hi ? "अनधिकृत लेनदेन — क्षतिपूर्ति / शून्य देयता के लिए आवेदन" : "Unauthorised transaction — claim under RBI rules"}\n\n` +
    `${hi ? "मेरे पास निम्नलिखित अधिकार हैं" : "My position under the applicable RBI rules"}: ${headline}\n${sub}\n\n` +
    `${hi ? "तथ्य" : "Facts"}: ${facts.transactions[0].occurredAt} · ${rupees(facts.transactions[0].amountPaise)} · UTR ${facts.utr || facts.transactions[0].id}\n` +
    `${hi ? "बैंक को सूचना" : "Reported to bank"}: ${facts.reportedToBankAt}\n${hi ? "1930 / NCRP" : "1930 / NCRP"}: ${facts.reportedToNcrpAt} · ACK ${facts.ncrpAckNumber}\n\n` +
    `${hi ? "समय सीमा" : "Deadlines"}:\n${deadlines}\n\n` +
    `${hi ? "अनुरोध" : "Request"}: ${hi ? "उपरोक्त RBI पैराग्राफ के अनुसार निर्णय दें; अस्वीकार का कारण लिखें।" : "Decide under the cited RBI paragraphs and give written reasons for any rejection."}\n\n` +
    `${hi ? "यह दस्तावेज़ वापस ऐप ने बनाया है; यह कानूनी सलाह नहीं है।" : "Prepared with Wapas; not legal advice."}\n`;
  $("#packetPreview").innerHTML = `<pre class="packet" id="packetText"></pre>`;
  $("#packetText").textContent = text;
  const bytes = new TextEncoder().encode(JSON.stringify(facts));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
  $("#hashInfo").textContent = `SHA-256 (evidence index): ${hex.slice(0, 32)}…`;
  $("#printPacket").onclick = () => window.print();
  $("#downloadIcs").onclick = () => {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wapas//Case//EN"];
    result.deadlines.filter(d => d.dueDate).forEach((d, i) => {
      lines.push("BEGIN:VEVENT", `UID:wapas-${i}@local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
        `DTSTART;VALUE=DATE:${d.dueDate.replace(/-/g, "")}`, `SUMMARY:${d.label.replace(/,/g, "\\,")}`, "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = "wapas-reminders.ics";
    a.click();
    URL.revokeObjectURL(a.href);
  };
}

/* wiring */
$$("[data-go]").forEach(b => b.onclick = () => show(b.dataset.go));
$("#toIntake").onclick = () => show("intake");
$("#toQuestions").onclick = () => {
  const amt = Number($("#inAmount").value.replace(/[^\d]/g, ""));
  state.amountPaise = Number.isFinite(amt) ? amt * 100 : state.amountPaise;
  const dt = $("#inDate").value;
  if (dt) state.txnDate = dt;
  const alert = $("#inAlert").value;
  if (alert) state.alertDate = alert;
  state.utr = $("#inUtr").value || state.utr;
  show("questions");
};
$("#useSample").onclick = () => {
  $("#inAmount").value = "18500";
  $("#inDate").value = "2027-01-10T10:00";
  $("#inUtr").value = "UPIREF123456789";
  $("#inAlert").value = "";
};
$("#toTimeline").onclick = () => {
  state.bankCategory = $("#inBank").value;
  state.accountType = $("#inAccount").value;
  state.holderType = $("#inHolder").value;
  const used = $("#inUsed").value;
  state.usedBefore = used === "null" ? null : used === "true";
  state.fault = $("input[name=fault]:checked").value;
  show("timeline");
};
$("#daySlider").oninput = (e) => { state.day = Number(e.target.value); renderTimeline(); };
$("#regimeToggle").onclick = () => {
  state.regime = state.regime === "R2027" ? "R2017" : "R2027";
  state.txnDate = state.regime === "R2027" ? "2027-01-10T10:00" : "2026-12-31T10:00";
  state.alertDate = state.regime === "R2017" ? "2027-01-01T10:00" : "";
  renderTimeline();
};
$("#showTrace").onclick = () => { const d = $("#traceBox"); d.open = !d.open; };
$("#toGaps").onclick = () => show("gaps");
$("#toPacket").onclick = () => show("packet");
$("#resetCase").onclick = () => location.reload();
$("#langToggle").onclick = () => { state.lang = state.lang === "hi" ? "en" : "hi"; renderI18n(); };
$$(".tick").forEach(b => b.onclick = () => {
  const key = b.dataset.event;
  state.events[key] = new Date().toISOString();
  b.classList.add("done");
  $("#eventStamps").textContent = Object.entries(state.events).map(([k, v]) => `${k}: ${v.slice(11, 19)} UTC`).join(" · ");
});

applyHelperMode();
renderI18n();
show(state.helper ? "timeline" : "act");
