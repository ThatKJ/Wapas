import { assess, simulate, packs } from "./engine/index.js";
import { classifyBankReply } from "./engine/bank_reply.js";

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
  "intake.confirm": ["यह ऑफ़लाइन डेमो है: नकली नमूने से सुझाव मिलते हैं; कोई AI मॉडल नहीं चलता और कुछ भेजा नहीं जाता। निर्णय नियम करते हैं।", "This is an offline demo: a labelled synthetic fixture supplies suggestions; no AI model runs and nothing is sent. Rules make the decision."],
  "intake.referenceOnly": ["पेयी VPA, बैंक और ऐप केवल संदर्भ के लिए हैं; निर्णय इनसे नहीं होता।", "Payee VPA, bank and app are reference-only; rules do not decide from them."],
  "intake.sample": ["नमूना केस भरें", "Fill a sample case"],
  "intake.next": ["जानकारी कन्फ़र्म करें", "Confirm details"],
  "intake.uploadTitle": ["स्क्रीनशॉट से फ़ील्ड निकालें (वैकल्पिक)", "Suggest fields from a screenshot (optional)"],
  "intake.uploadLede": ["छवि आपके डिवाइस पर रहती है। OCR ब्राउज़र में चलता है; नमूना चुनने पर भी सुझाव मिलते हैं। हर फ़ील्ड आप ही कन्फ़र्म करते हैं।", "The image stays on your device. OCR runs in the browser; the labelled sample also gives suggestions. You confirm every field."],
  "intake.file": ["स्क्रीनशॉट / SMS छवि (.png, .jpg, .webp)", "Screenshot / SMS image (.png, .jpg, .webp)"],
  "intake.synthetic": ["नकली (synthetic) नमूना लोड करें", "Load synthetic sample"],
  "intake.extract": ["फ़ील्ड सुझाव दें", "Suggest fields"],
  "intake.ocr": ["छवि से OCR (डिवाइस पर)", "OCR the image (on device)"],
  "intake.typedTitle": ["या हिंदी/अंग्रेज़ी पाठ चिपकाएँ", "Or paste Hindi / English text"],
  "intake.typedLede": ["SMS या बैंक मैसेज का पाठ यहाँ चिपकाएँ। पाठ सर्वर पर केवल फ़ील्ड निकालने के लिए भेजा जाता है; हर फ़ील्ड आप ही पुष्टि करते हैं। ऑडियो अपलोड नहीं होता।", "Paste an SMS or bank message. Text is sent only to propose fields; you confirm each one. No audio is uploaded."],
  "intake.typedLabel": ["लेनदेन का पाठ", "Transaction text"],
  "intake.typedPlaceholder": ["जैसे: UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, test@upi, HDFC Bank", "e.g. UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, test@upi, HDFC Bank"],
  "intake.parse": ["पाठ से फ़ील्ड सुझाव दें", "Suggest fields from text"],
  "intake.noFile": ["पहले एक छवि चुनें या नकली नमूना लोड करें।", "Choose an image or load the synthetic sample first."],
  "intake.working": ["स्थानीय रूप से जाँच रहे हैं…", "Checking locally…"],
  "intake.noModel": ["कोई मॉडल कॉन्फ़िगर नहीं है; कोई फ़ील्ड स्वतः नहीं पढ़ा गया। नीचे मैन्युअल रूप से भरें।", "No model is configured; no field was read automatically. Fill in the fields below."],
  "intake.syntheticResult": ["ये सुझाव एक नकली नमूने से हैं — OCR/AI नहीं। कन्फ़र्म करने पर ही निर्णय इनका उपयोग करेगा।", "These suggestions come from a synthetic fixture — not OCR/AI. Rules use them only after you confirm."],
  "intake.confirmFields": ["मैं इन फ़ील्डों की पुष्टि करता/करती हूँ", "I confirm these fields"],
  "intake.confirmed": ["पुष्टि हुई। सुझाव अब नियम-इनपुट हैं; आप इन्हें बदल सकते हैं।", "Confirmed. The suggestions are now rule inputs; you can still change them."],
  "b.eyebrow": ["बैंक का जवाब", "Bank reply"],
  "b.title": ["जवाब पढ़ें, निर्णय बैंक का", "Read the reply; the bank decides"],
  "b.lede": ["यह केवल नियम-आधारित मार्गदर्शिका है। यह निश्चित नहीं करती कि पैसे मिलेंगे या नहीं; कोई मॉडल नहीं चलता।", "Rule-based routing only. It does not promise money; no model runs."],
  "b.text": ["बैंक ने क्या लिखा? (पाठ)", "What did the bank write? (text)"],
  "b.placeholder": ["उदाहरण: We reject the claim because the OTP was shared.", "Example: We reject the claim because the OTP was shared."],
  "b.sample": ["नमूना जवाब भरें", "Fill sample reply"],
  "b.analyse": ["जवाब वर्गीकृत करें", "Classify reply"],
  "b.next": ["अगला: सबूत", "Next: evidence"],
  "b.empty": ["पहले बैंक का जवाब लिखें या नमूना भरें।", "Enter the bank reply or fill the sample first."],
  "b.bankDecides": ["अंतिम निर्णय बैंक का है; यह केवल अगला कदम दिखाता है।", "The bank makes the final decision; this only shows a next step."],
  "b.deadline": ["निर्धारित तारीख़", "deadline"],
  "b.noDeadline": ["कोई सत्यापित निर्धारित तारीख़ नहीं", "no verified deadline"],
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
  "t.bank": ["बैंक ने जवाब दिया?", "Bank replied?"],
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
  "pr.lede": ["यह डेमो ब्राउज़र में चलता है; कोई सूचना भेजी नहीं जाती। चुनी गई फ़ाइल केवल इसी टैब में रहती है और रीफ़्रेश पर हट जाती है। हर निर्णय नियमों से आता है, AI से नहीं।", "This demo runs in your browser; nothing is sent. A chosen file stays only in this tab and is cleared on refresh. Every decision comes from rules, not AI."],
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

// Rule outputs stay canonical in the engine; only the presentation is translated.
// The raw class is kept in data-class so tests and traces are unaffected.
const BANK_CLASS_I18N = {
  NO_REPLY_YET: ["अभी कोई जवाब नहीं", "No reply yet"],
  SILENT_PAST_DEADLINE: ["निर्धारित समय बीत गया — कोई जवाब नहीं", "Past deadline — no reply"],
  REJECTED_NEGLIGENCE: ["खारिज — ग्राहक-दोष का दावा", "Rejected — customer-fault allegation"],
  REJECTED_NO_REASON: ["खारिज — कारण नहीं बताया", "Rejected — no reason given"],
  REJECTED_WITH_REASON: ["खारिज — कारण बताया गया", "Rejected — reason given"],
  PARTIAL: ["आंशिक भुगतान", "Partial payment"],
  RESOLVED: ["पूरी राशि वापस", "Fully resolved"],
  UNCLASSIFIED_RULE_ONLY: ["अस्पष्ट — केवल नियम-मार्गदर्शन", "Unclassified — rule guidance only"],
};
const BANK_STEP_I18N = {
  "Send a written reminder to the bank quoting the deadline and ask for a reasoned decision.":
    "निर्धारित तारीख़ का उल्लेख करके बैंक को लिखित अनुस्मारक भेजें और कारणसहित निर्णय माँगें।",
  "Keep the delivery proof. Escalate to the RBI Ombudsman after the applicable waiting period.":
    "डिलीवरी का प्रमाण रखें। लागू प्रतीक्षा अवधि के बाद RBI लोकपाल के पास जाएँ।",
  "Keep the credit and record the exact amount and date.":
    "जमा राशि रखें और सही राशि व तारीख़ दर्ज करें।",
  "Ask in writing for the balance under the cited paragraph and for reasons for the short payment.":
    "उद्धृत पैराग्राफ के अंतर्गत शेष राशि और कम भुगतान के कारण लिखित रूप में माँगें।",
  "Confirm the full amount in your account statement and keep the bank message.":
    "खाते के स्टेटमेंट में पूरी राशि जाँचें और बैंक का संदेश रखें।",
  "Cancel unused reminders, but keep the case packet until the statement arrives.":
    "अनावश्यक अनुस्मारक रद्द करें, पर स्टेटमेंट आने तक केस पैकेट रखें।",
  "Ask the bank to state the specific paragraph and evidence for its customer-fault finding.":
    "बैंक से वह विशिष्ट पैराग्राफ और सबूत माँगें जिसके आधार पर उसने ग्राहक-दोष माना है।",
  "Reply with your timeline and 1930 acknowledgement; the bank decides, but must give reasons.":
    "अपनी समयरेखा और 1930 की पावती के साथ जवाब दें; निर्णय बैंक का है, पर कारण देने होंगे।",
  "Ask for the missing written reasons and the paragraph the bank relied on.":
    "गायब लिखित कारण और बैंक द्वारा अवलंबित पैराग्राफ माँगें।",
  "If the reply is late or unreasoned, escalate to the RBI Ombudsman with the case packet.":
    "यदि जवाब देर से आया या बिना कारण का है, तो केस पैकेट के साथ RBI लोकपाल के पास जाएँ।",
  "Do not send this reply to a language model for a decision; treat it as evidence.":
    "इस जवाब को निर्णय के लिए किसी भाषा मॉडल को न भेजें; इसे सबूत मानें।",
  "Enter the bank's date and reasons manually, then re-run the timeline.":
    "बैंक की तारीख़ और कारण मैन्युअली दर्ज करें, फिर समयरेखा दोबारा चलाएँ।",
};
const bankLabel = (c) => (BANK_CLASS_I18N[c] ?? [c, c])[state.lang === "hi" ? 0 : 1];
const bankStep = (s) => state.lang === "hi" ? (BANK_STEP_I18N[s] ?? s) : s;

const state = {
  lang: "hi", regime: "R2027", day: 2, baseDay: 2,
  helper: false, helperToken: null, helperScope: null,
  amountPaise: 1850000, utr: "UPIREF123456789",
  txnDate: "2027-01-10T10:00", alertDate: "",
  bankCategory: "commercial", accountType: "savings", fault: "customer",
  holderType: "individual", usedBefore: false,
  events: { ncrp: null, bank: null },
  upload: null, extraction: null, extractionConfirmed: false,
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
  $$("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  $("#langToggle").textContent = state.lang === "hi" ? "English" : "हिन्दी";
  renderTimeline();
}
function applyHelperMode() {
  if (!state.helper) return;
  $("#helperBanner").hidden = false;
  for (const id of ["inAmount", "inDate", "inUtr", "inAlert", "inBank", "inAccount", "inHolder", "inUsed",
    "daySlider", "regimeToggle", "screenshotFile", "loadSynthetic", "extractFields", "ocrFields",
    "hindiText", "parseHindi", "bankReplyText", "bankSample", "analyseReply"]) {
    const el = $(`#${id}`);
    if (el) el.disabled = true;
  }
  $$('input[name="fault"], #toIntake, #toQuestions, #useSample, .tick').forEach(el => { el.disabled = true; });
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
  $("#events").innerHTML = pins.map(pin => `<span class="pin ${pin.day <= 0 ? "edge-left" : pin.day >= 12 ? "edge-right" : ""}" style="left:${pos(pin.day)}"><b>${addDays(state.txnDate.slice(0, 10), pin.day)}</b>${pin.label}</span>`).join("");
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
    `${hi ? "फ़ील्ड स्रोत" : "Field source"}: ${state.extractionConfirmed ? (hi ? "उपयोगकर्ता ने सुझाव कन्फ़र्म किए" : "user-confirmed suggestions") : (hi ? "मैन्युअल प्रविष्टि" : "manual entry")}\n` +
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

/* local-only extraction and bank-reply helpers (no model, no AWS) */
const EXTRACT_FIELDS = ["utr", "amount_paise", "txn_at", "payee_vpa", "bank", "app"];
const SYNTHETIC_PROPOSALS = {
  fields: { utr: "UPIREF123456789", amount_paise: 1850000, txn_at: "2027-01-10T10:00",
    payee_vpa: "synthetic-payee@upi", bank: "commercial", app: "UPI" },
  confidence: { utr: 0.95, amount_paise: 0.92, txn_at: 0.9, payee_vpa: 0.75, bank: 0.7, app: 0.8 },
  warnings: ["synthetic.fixture", "check.payee_vpa", "check.bank"],
};

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function setStatus(message) { $("#uploadStatus").textContent = message; }

async function setUpload(file, synthetic = false) {
  if (!file) return;
  if (!file.type.startsWith("image/")) { setStatus(t("intake.noFile")); return; }
  if (file.size > 2 * 1024 * 1024) { setStatus(t("intake.noFile")); return; }
  const bytes = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
  const preview = $("#uploadPreview");
  if (preview.dataset.url) URL.revokeObjectURL(preview.dataset.url);
  const url = URL.createObjectURL(file);
  preview.src = url;
  preview.dataset.url = url;
  preview.hidden = false;
  state.upload = { name: file.name, type: file.type, size: file.size, sha256: hex, file, synthetic };
  state.extraction = null;
  state.extractionConfirmed = false;
  $("#extractResult").replaceChildren();
  setStatus(`${file.name} · ${file.size} bytes · SHA-256 ${hex.slice(0, 24)}…`);
}

function loadSyntheticSample() {
  const canvas = document.createElement("canvas");
  canvas.width = 560; canvas.height = 240;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0F5E5A"; ctx.font = "bold 26px sans-serif";
  ctx.fillText("SYNTHETIC SAMPLE — NOT A REAL PAYMENT", 20, 38);
  ctx.fillStyle = "#1D1B16"; ctx.font = "22px sans-serif";
  ctx.fillText("UTR: UPIREF123456789", 20, 90);
  ctx.fillText("Amount: Rs 18,500", 20, 130);
  ctx.fillText("Date: 2027-01-10 10:00", 20, 170);
  ctx.fillText("Payee: synthetic-payee@upi", 20, 210);
  canvas.toBlob(blob => {
    const file = new File([blob], "synthetic-sample.png", { type: "image/png" });
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      $("#screenshotFile").files = transfer.files;
    } catch { /* state.upload is enough for this offline demo */ }
    void setUpload(file, true);
  }, "image/png");
}

function emptyProposal() {
  return {
    fields: Object.fromEntries(EXTRACT_FIELDS.map(k => [k, null])),
    confidence: Object.fromEntries(EXTRACT_FIELDS.map(k => [k, 0])),
    warnings: EXTRACT_FIELDS.map(k => `manual.${k}`),
  };
}

// Browser-only OCR. The image is never uploaded; Tesseract reads it in this tab.
let ocrLoad = null;
async function browserOcr(file) {
  if (!window.Tesseract) {
    ocrLoad ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    await ocrLoad;
  }
  const result = await window.Tesseract.recognize(file, "eng");
  return result.data.text || "";
}

function proposalsFromOcr(text) {
  const proposal = emptyProposal();
  const f = proposal.fields, c = proposal.confidence;
  const utr = text.match(/(?:UPI\s*(?:Ref(?:erence)?\.?)?|UTR)\s*[:#]?\s*([A-Z0-9]{8,24})/i);
  if (utr) { f.utr = utr[1]; c.utr = 0.8; }
  const amount = text.match(/(?:₹|Rs\.?|रुपये|रुपए)\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (amount) {
    const rupees = Number(amount[1].replaceAll(",", ""));
    if (Number.isFinite(rupees) && rupees > 0 && rupees <= 10000000) {
      f.amount_paise = Math.round(rupees * 100); c.amount_paise = 0.85;
    }
  }
  const vpa = text.match(/[\w.\-]+@[\w.\-]+/);
  if (vpa) { f.payee_vpa = vpa[0].replace(/[.\-]+$/, ""); c.payee_vpa = 0.8; }
  const iso = text.match(/\b(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})\b/);
  const date = iso || text.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})(?:[,\s]+(\d{1,2}:\d{2}))?/);
  if (iso) {
    f.txn_at = `${iso[1]}T${iso[2]}`;
    c.txn_at = 0.75;
  } else if (date) {
    const months = {Jan:"01",Feb:"02",Mar:"03",Apr:"04",May:"05",Jun:"06",Jul:"07",Aug:"08",Sep:"09",Oct:"10",Nov:"11",Dec:"12"};
    const month = months[date[2].slice(0, 3).replace(/^./, x => x.toUpperCase())];
    if (month) {
      f.txn_at = `${date[3]}-${month}-${date[1].padStart(2, "0")}T${date[4] ?? "00:00"}`;
      c.txn_at = 0.7;
    }
  }
  const bank = text.match(/\b(HDFC|ICICI|SBI|Axis|Kotak|Yes\s+Bank|IndusInd)\b/i);
  if (bank) { f.bank = "commercial"; c.bank = 0.6; }
  const app = text.match(/\b(GPay|PhonePe|Paytm|BHIM)\b/i);
  if (app) { f.app = app[1]; c.app = 0.7; }
  proposal.warnings = [...EXTRACT_FIELDS.map(k => `ocr.check.${k}`), "ocr.untrusted.proposals"];
  return proposal;
}

function renderProposal(proposal) {
  state.extraction = proposal;
  state.extractionConfirmed = false;
  const box = $("#extractResult");
  box.replaceChildren();
  const card = makeEl("div", "card");
  card.append(makeEl("h2", "", state.lang === "hi" ? "सुझाव — पुष्टि करें" : "Suggestions — confirm each field"));
  for (const key of EXTRACT_FIELDS) {
    const wrap = makeEl("div", "extract-field");
    const head = makeEl("span", "extract-field-head");
    head.append(makeEl("b", "", key), document.createTextNode(" "),
      makeEl("span", "confidence", `confidence ${Number(proposal.confidence[key] ?? 0).toFixed(2)}`));
    wrap.append(head);
    const label = makeEl("label", "field");
    label.append(makeEl("span", "", key));
    const input = makeEl("input");
    input.dataset.extractField = key;
    input.type = key === "amount_paise" ? "number" : key === "txn_at" ? "datetime-local" : "text";
    input.value = proposal.fields[key] ?? "";
    input.min = key === "amount_paise" ? "1" : "";
    if (state.helper) input.disabled = true;
    label.append(input);
    wrap.append(label);
    card.append(wrap);
  }
  const warnings = makeEl("ul", "warning-list");
  for (const warning of proposal.warnings) warnings.append(makeEl("li", "", warning));
  card.append(warnings);
  card.append(makeEl("p", "hint", t("intake.referenceOnly")));
  const confirm = makeEl("button", "button primary", t("intake.confirmFields"));
  confirm.id = "confirmFields";
  confirm.type = "button";
  const nothingSuggested = EXTRACT_FIELDS.every(key => !proposal.fields[key]);
  confirm.disabled = state.helper || nothingSuggested;
  if (nothingSuggested) confirm.textContent = state.lang === "hi" ? "मैन्युअल रूप से भरें" : "Fill in manually";
  confirm.onclick = confirmFields;
  card.append(confirm);
  box.append(card);
}

async function suggestFields(useOcr = false) {
  if (!state.upload) { setStatus(t("intake.noFile")); return; }
  if (useOcr) {
    setStatus("OCR…");
    try {
      renderProposal(proposalsFromOcr(await browserOcr(state.upload.file)));
      setStatus(state.lang === "hi" ? "OCR पाठ — हर फ़ील्ड पुष्टि करें" : "OCR text — confirm every field");
    } catch {
      renderProposal(emptyProposal());
      setStatus(state.lang === "hi" ? "OCR उपलब्ध नहीं — मैन्युअल रूप से भरें" : "OCR unavailable — enter manually");
    }
    return;
  }
  setStatus(t("intake.working"));
  await new Promise(resolve => setTimeout(resolve, 30));
  // Offline demo: only the labelled synthetic fixture yields proposals. Real
  // uploads are never sent to a model; use the OCR button for local OCR.
  const proposal = state.upload.synthetic ? SYNTHETIC_PROPOSALS : emptyProposal();
  renderProposal(proposal);
  setStatus(state.upload.synthetic ? t("intake.syntheticResult") : t("intake.noModel"));
}

async function parseHindiText() {
  const text = $("#hindiText").value;
  if (!text.trim()) { setStatus(t("intake.noFile")); return; }
  setStatus("intake…");
  try {
    const res = await fetch("intake", {
      method: "POST", headers: {"content-type": "application/json"},
      body: JSON.stringify({text}),
    });
    if (!res.ok) throw new Error(`intake ${res.status}`);
    renderProposal(await res.json());
    setStatus(state.lang === "hi" ? "पाठ पढ़ा गया — हर फ़ील्ड पुष्टि करें" : "Text parsed — confirm every field");
  } catch {
    renderProposal(emptyProposal());
    setStatus(state.lang === "hi" ? "पाठ पढ़ा नहीं जा सका — मैन्युअल रूप से भरें" : "Text parsing unavailable — enter manually");
  }
}

function confirmFields() {
  const values = Object.fromEntries(EXTRACT_FIELDS.map(key =>
    [key, $(`[data-extract-field="${key}"]`)?.value?.trim() ?? ""]));
  const amount = Number(values.amount_paise);
  if (Number.isFinite(amount) && amount > 0) $("#inAmount").value = String(Math.round(amount / 100));
  if (values.txn_at) $("#inDate").value = values.txn_at;
  if (values.utr) $("#inUtr").value = values.utr;
  const bankSelect = $("#inBank");
  if (values.bank && [...bankSelect.options].some(o => o.value === values.bank)) bankSelect.value = values.bank;
  state.extractionConfirmed = true;
  state.extraction = { ...state.extraction, fields: values, user_confirmed: true };
  setStatus(t("intake.confirmed"));
}

function analyseReply() {
  const text = $("#bankReplyText").value;
  const out = $("#bankReplyOut");
  out.replaceChildren();
  if (!text.trim()) { out.append(makeEl("p", "", t("b.empty"))); return; }
  const result = classifyBankReply(text, factsFor(state.day), asOf());
  const card = makeEl("div", "bank-result");
  const label = makeEl("div", "class", bankLabel(result.class));
  label.dataset.class = result.class;
  card.append(label);
  card.append(makeEl("p", "", `${t("b.bankDecides")} ${result.deadline ? `${t("b.deadline")} ${result.deadline}` : t("b.noDeadline")} · ${result.cite}`));
  const steps = makeEl("ol");
  for (const step of result.next_steps) steps.append(makeEl("li", "", bankStep(step)));
  card.append(steps);
  out.append(card);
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
$("#toBank").onclick = () => show("bank");
$("#bankSample").onclick = () => { $("#bankReplyText").value = "We reject the claim because the OTP was shared."; };
$("#analyseReply").onclick = analyseReply;
$("#bankToGaps").onclick = () => show("gaps");
$("#loadSynthetic").onclick = loadSyntheticSample;
$("#extractFields").onclick = () => { void suggestFields(); };
$("#ocrFields").onclick = () => { void suggestFields(true); };
$("#parseHindi").onclick = () => { void parseHindiText(); };
$("#screenshotFile").onchange = (e) => { void setUpload(e.target.files?.[0]); };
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

async function initHelper() {
  const inviteParams = new URLSearchParams(location.hash.slice(1));
  const invite = inviteParams.get("helper");
  const caseId = inviteParams.get("case");
  if (!invite) return;
  if (invite === "demo-read") {
    state.helper = true;
    state.helperScope = "read";
  } else if (caseId) {
    try {
      const res = await fetch(`cases/${encodeURIComponent(caseId)}/helper-exchange`, {
        method: "POST", headers: {"content-type": "application/json"},
        body: JSON.stringify({invite}),
      });
      if (!res.ok) throw new Error(`exchange failed (${res.status})`);
      const session = await res.json();
      state.helper = true;
      state.helperToken = session.token;
      state.helperScope = session.scope;
    } catch (err) {
      const banner = $("#helperBanner");
      banner.textContent = state.lang === "hi"
        ? "सहायक लिंक अमान्य या समाप्त हो गया है। Owner से नया लिंक माँगें।"
        : "Helper link is invalid or expired. Ask the owner for a new link.";
      banner.hidden = false;
    }
  }
  // Fragments are not sent to servers, but clear them so the token is not
  // retained in browser history or copied from the address bar.
  history.replaceState(null, "", location.pathname + location.search);
}

void initHelper().finally(() => {
  applyHelperMode();
  renderI18n();
  show(state.helper ? "timeline" : "act");
});
