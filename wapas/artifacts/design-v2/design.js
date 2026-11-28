/* Wapas visual direction v2 — local preview behaviour.
   English is the default. Language choice is persisted locally.
   All primary copy is translated; technical details remain available on demand. */
(() => {
  const STORAGE_KEY = "wapas-v2-language";

  const I18N = {
    en: {
      "lang.switch": "हिन्दी",
      "lang.aria": "Switch to Hindi",
      "brand.tag": "recovery companion",

      "nav.how": "How it works",
      "nav.why": "Why Wapas",
      "nav.rights": "Your rights",
      "nav.tests": "Rule tests",
      "nav.start": "Start recovery",

      "landing.badge": "For UPI and card fraud",
      "landing.h1": "Scammed online? Take back control.",
      "landing.lede": "Know what to do next, understand your rights and build your recovery case with confidence.",
      "landing.cta.primary": "Start recovery",
      "landing.cta.secondary": "Explore a synthetic demo",
      "landing.micro": "Rule-based guidance. No refund promises. No legal advice.",

      "landing.emergency.title": "Report the fraud now — before anything else",
      "landing.emergency.desc": "These two steps protect your rights. Wapas is not a government service.",
      "landing.emergency.call": "Call 1930",
      "landing.emergency.report": "File online report",

      "console.title": "Your recovery case",
      "console.status": "Action needed",
      "console.kicker": "Today · synthetic case",
      "console.headline": "A clear path, even when the facts are incomplete.",
      "console.step0": "Transaction",
      "console.step1": "Discovered",
      "console.step2": "Reported",
      "console.step3": "Bank reply",
      "console.step4": "Plan",
      "console.amount": "Amount reported",
      "console.date": "Transaction date",
      "console.ref": "Reference",
      "console.bank": "Bank",
      "console.next": "Next best step: report to 1930 and notify your bank today.",

      "landing.s1.kicker": "Built for this moment",
      "landing.s1.title": "Clarity first. Confidence next.",
      "landing.s1.lede": "A fraud leaves you with questions, screenshots and deadlines. Wapas turns them into one calm, reviewable case.",
      "feature1.title": "Act in the right order",
      "feature1.desc": "See the emergency steps first, then move into evidence and assessment when you are ready.",
      "feature2.title": "Know what may apply",
      "feature2.desc": "Plain-language outcomes show what depends on timing, fault and evidence — without promising a refund.",
      "feature3.title": "Carry a complete case",
      "feature3.desc": "Build a readable packet with deadlines, supporting evidence and the reasons behind each result.",

      "landing.s2.kicker": "How it works",
      "landing.s2.title": "Five steps from panic to a plan",
      "landing.s2.lede": "You stay in control. Every fact is confirmable and every result is explainable.",
      "step1.title": "Report",
      "step1.desc": "Call 1930 and notify your bank. Record what you did.",
      "step2.title": "Evidence",
      "step2.desc": "Upload a screenshot, enter details, or paste a transaction message.",
      "step3.title": "Assessment",
      "step3.desc": "Move through the timeline to see how reporting dates change possibilities.",
      "step4.title": "Recovery plan",
      "step4.desc": "Get the next action and the evidence that supports it.",

      "landing.cta.title": "Start with what you know",
      "landing.cta.desc": "You can begin with a single screenshot. Try the synthetic demonstration first if you want to see how it works.",
      "footer.note": "Wapas is an independent prototype. It is not a government service and does not guarantee recovery of money.",
      "footer.privacy": "Privacy",
      "footer.rules": "Rules",
      "footer.demo": "Synthetic demo",

      "step.report": "Report",
      "step.evidence": "Evidence",
      "step.assessment": "Assessment",
      "step.plan": "Recovery Plan",
      "step.packet": "Case Packet",

      "intake.badge": "Step 2 · Evidence",
      "intake.h1": "Tell us what happened",
      "intake.lede": "Choose the easiest way to give the details. You can check and edit everything before continuing.",
      "intake.mode.upload": "Upload screenshot",
      "intake.mode.manual": "Enter manually",
      "intake.mode.paste": "Paste text",
      "intake.progress": "Evidence · 2 of 5",

      "intake.drop.title": "Drop a screenshot here",
      "intake.drop.desc": "PNG, JPG or WEBP · up to 2 MB · OCR runs in your browser",
      "intake.drop.choose": "Choose a file",
      "intake.stage.upload": "Uploaded",
      "intake.stage.reading": "Read in browser",
      "intake.stage.review": "Review details",
      "intake.preview.title": "Screenshot preview",
      "intake.preview.desc": "We read this image on your device. Nothing is sent to a model.",
      "intake.preview.change": "Replace",
      "intake.fields.title": "Check the details we found",
      "intake.fields.desc": "Confirm each one. These details drive the assessment.",
      "field.amount": "Amount",
      "field.date": "Transaction date",
      "field.ref": "Reference number",
      "field.bank": "Bank",
      "field.alert": "Bank alert time",
      "field.utr": "UTR / reference",
      "intake.looks": "Looks right",
      "intake.edit": "Edit",
      "intake.needs": "Needs a check",
      "intake.notice": "We could not find the bank alert time. Add it if you have it — older cases can depend on it.",
      "intake.confirm": "All details confirmed",
      "intake.back": "Back to report",
      "intake.save": "Save and continue",

      "intake.manual.title": "Enter the facts yourself",
      "intake.manual.desc": "Use the SMS or bank message as your source. You can switch methods at any time.",
      "intake.paste.title": "Paste the transaction message",
      "intake.paste.desc": "Paste the SMS or bank alert. We suggest fields; you confirm every one.",
      "intake.paste.label": "Message text",
      "intake.paste.placeholder": "Example: UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank",
      "intake.paste.parse": "Suggest fields",

      "timeline.badge": "Step 3 · Assessment",
      "timeline.h1": "What changes when you report",
      "timeline.lede": "Follow the real case, then explore a hypothetical reporting date. Every change shows its reason.",
      "timeline.view.current": "Current case",
      "timeline.view.sim": "What-if simulation",
      "timeline.current.title": "Reported 2 days after the transaction",
      "timeline.current.desc": "10 Jan 2027 → 12 Jan 2027 · synthetic case",
      "timeline.sim.title": "Move the reporting date",
      "timeline.sim.desc": "See exactly what changes, and why.",

      "milestone.txn": "Transaction",
      "milestone.discover": "Fraud noticed",
      "milestone.bank": "Bank notified",
      "milestone.deadline": "Report window",
      "milestone.response": "Bank response",
      "milestone.txn.sub": "10 Jan",
      "milestone.discover.sub": "11 Jan",
      "milestone.bank.sub": "12 Jan",
      "milestone.deadline.sub": "15 Jan",
      "milestone.response.sub": "26 Feb",

      "outcome.chip": "Current assessment",
      "outcome.title": "Conditional compensation may apply",
      "outcome.body": "If the bank was notified within 5 days and the loss was not caused by your own OTP or PIN, a compensation pathway may be available. It depends on the bank's response and the evidence you hold.",
      "outcome.next": "Recommended next action: keep the report acknowledgement and ask the bank for a written response.",
      "outcome.guarantee": "Conditional — this is not a refund guarantee.",

      "sim.day2": "Day 2",
      "sim.day5": "Day 5",
      "sim.day6": "Day 6",
      "sim.day8": "Day 8",
      "compare.before": "Reported on day 2",
      "compare.after": "Reported on day 6",
      "compare.zero": "Zero-liability protection",
      "compare.conditional": "Conditional compensation",
      "compare.tracing": "Fund tracing and restoration",
      "compare.escalation": "Ombudsman escalation",
      "compare.action": "Recommended next action",
      "compare.applies": "May apply",
      "compare.lost": "No longer available",
      "compare.evidence": "Needs bank-fault evidence",
      "compare.still": "Still available",
      "compare.file": "File the report now",
      "compare.collect": "Collect proof of bank fault, then escalate",

      "path.zero.title": "Zero-liability protection",
      "path.zero.desc": "Applies when the report and bank notice are within the required window.",
      "path.conditional.title": "Conditional compensation",
      "path.conditional.desc": "Depends on timing, account type and who was at fault.",
      "path.tracing.title": "Fund tracing and restoration",
      "path.tracing.desc": "The bank and wider network may trace the money even when compensation is not automatic.",
      "path.escalation.title": "Escalation to the Ombudsman",
      "path.escalation.desc": "Available when the bank does not respond or rejects the claim without reasons.",
      "status.available": "May apply",
      "status.conditional": "Conditional",
      "status.unavailable": "Not available",

      "technical.summary": "View rule details and source paragraphs",
      "technical.intro": "The primary interface uses plain language. The details below are kept for review and are not legal advice.",
      "technical.day": "Reporting day used:",
      "technical.source": "Source paragraphs and rule identifiers remain here for traceability.",

      "action.packet": "Build case packet",
      "action.back": "Back to evidence",
      "common.synthetic": "Synthetic demo"
    },

    hi: {
      "lang.switch": "English",
      "lang.aria": "Switch to English",
      "brand.tag": "रिकवरी साथी",

      "nav.how": "कैसे काम करता है",
      "nav.why": "वापस क्यों",
      "nav.rights": "आपके अधिकार",
      "nav.tests": "नियम-परीक्षण",
      "nav.start": "रिकवरी शुरू करें",

      "landing.badge": "UPI और कार्ड धोखाधड़ी के लिए",
      "landing.h1": "ऑनलाइन ठगा गए? नियंत्रण वापस लें।",
      "landing.lede": "आगे क्या करना है जानें, अपने अधिकार समझें और आत्मविश्वास के साथ रिकवरी केस तैयार करें।",
      "landing.cta.primary": "रिकवरी शुरू करें",
      "landing.cta.secondary": "नकली डेमो देखें",
      "landing.micro": "नियम-आधारित मार्गदर्शन। पैसे वापसी का वादा नहीं। कानूनी सलाह नहीं।",

      "landing.emergency.title": "धोखाधड़ी की अभी रिपोर्ट करें — सबसे पहले",
      "landing.emergency.desc": "ये दो कदम आपके अधिकार बचाते हैं। वापस सरकारी सेवा नहीं है।",
      "landing.emergency.call": "1930 पर कॉल करें",
      "landing.emergency.report": "ऑनलाइन रिपोर्ट करें",

      "console.title": "आपका रिकवरी केस",
      "console.status": "तुरंत कदम ज़रूरी",
      "console.kicker": "आज · नकली केस",
      "console.headline": "अधूरे तथ्यों के बावजूद एक स्पष्ट रास्ता।",
      "console.step0": "लेनदेन",
      "console.step1": "पता चला",
      "console.step2": "रिपोर्ट",
      "console.step3": "बैंक जवाब",
      "console.step4": "योजना",
      "console.amount": "बताई गई राशि",
      "console.date": "लेनदेन की तारीख",
      "console.ref": "संदर्भ",
      "console.bank": "बैंक",
      "console.next": "अगला कदम: 1930 पर रिपोर्ट करें और आज बैंक को सूचित करें।",

      "landing.s1.kicker": "इसी पल के लिए बना",
      "landing.s1.title": "पहले स्पष्टता, फिर भरोसा।",
      "landing.s1.lede": "धोखाधड़ी के बाद सवाल, स्क्रीनशॉट और डेडलाइन बचती हैं। वापस उन्हें एक शांत, जाँचने योग्य केस में बदलता है।",
      "feature1.title": "सही क्रम में काम करें",
      "feature1.desc": "पहले आपात कदम दिखें, फिर तैयार होने पर सबूत और मूल्यांकन।",
      "feature2.title": "जानें क्या लागू हो सकता है",
      "feature2.desc": "सरल भाषा में बताएं कि समय, गलती और सबूत पर क्या निर्भर है — बिना वापसी का वादा किए।",
      "feature3.title": "पूरा केस साथ रखें",
      "feature3.desc": "डेडलाइन, सबूत और हर नतीजे के कारणों के साथ पढ़ने योग्य पैकेट बनाएँ।",

      "landing.s2.kicker": "कैसे काम करता है",
      "landing.s2.title": "घबराहट से योजना तक पाँच कदम",
      "landing.s2.lede": "आप नियंत्रण में रहते हैं। हर तथ्य जाँचने योग्य और हर नतीजा समझाने योग्य है।",
      "step1.title": "रिपोर्ट",
      "step1.desc": "1930 पर कॉल करें और बैंक को सूचित करें। किए गए कदम दर्ज करें।",
      "step2.title": "सबूत",
      "step2.desc": "स्क्रीनशॉट अपलोड करें, विवरण भरें या लेनदेन संदेश चिपकाएँ।",
      "step3.title": "मूल्यांकन",
      "step3.desc": "समयरेखा पर बढ़ें और देखें कि रिपोर्ट की तारीख से क्या बदलता है।",
      "step4.title": "रिकवरी योजना",
      "step4.desc": "अगला कदम और उसका समर्थन करने वाला सबूत पाएँ।",

      "landing.cta.title": "जो जानते हैं उसी से शुरू करें",
      "landing.cta.desc": "एक स्क्रीनशॉट से शुरुआत कर सकते हैं। पहले नकली डेमो देखना चाहें तो वही चुनें।",
      "footer.note": "वापस एक स्वतंत्र प्रोटोटाइप है। यह सरकारी सेवा नहीं है और पैसे वापसी की गारंटी नहीं देता।",
      "footer.privacy": "गोपनीयता",
      "footer.rules": "नियम",
      "footer.demo": "नकली डेमो",

      "step.report": "रिपोर्ट",
      "step.evidence": "सबूत",
      "step.assessment": "मूल्यांकन",
      "step.plan": "रिकवरी योजना",
      "step.packet": "केस पैकेट",

      "intake.badge": "कदम 2 · सबूत",
      "intake.h1": "बताइए क्या हुआ",
      "intake.lede": "जिस तरीके से आसान हो वो चुनें। आगे बढ़ने से पहले हर बात जाँच और बदल सकते हैं।",
      "intake.mode.upload": "स्क्रीनशॉट अपलोड",
      "intake.mode.manual": "खुद भरें",
      "intake.mode.paste": "पाठ चिपकाएँ",
      "intake.progress": "सबूत · 5 में से 2",

      "intake.drop.title": "स्क्रीनशॉट यहाँ छोड़ें",
      "intake.drop.desc": "PNG, JPG या WEBP · 2 MB तक · OCR आपके ब्राउज़र में चलता है",
      "intake.drop.choose": "फ़ाइल चुनें",
      "intake.stage.upload": "अपलोड",
      "intake.stage.reading": "डिवाइस पर पढ़ा",
      "intake.stage.review": "विवरण जाँचें",
      "intake.preview.title": "स्क्रीनशॉट प्रीव्यू",
      "intake.preview.desc": "हमने यह छवि आपके डिवाइस पर पढ़ी। किसी मॉडल को नहीं भेजा गया।",
      "intake.preview.change": "बदलें",
      "intake.fields.title": "मिले विवरण जाँचें",
      "intake.fields.desc": "हर एक पुष्टि करें। इन्हीं विवरणों से मूल्यांकन होता है।",
      "field.amount": "राशि",
      "field.date": "लेनदेन की तारीख",
      "field.ref": "संदर्भ संख्या",
      "field.bank": "बैंक",
      "field.alert": "बैंक अलर्ट का समय",
      "field.utr": "UTR / संदर्भ",
      "intake.looks": "सही लगता है",
      "intake.edit": "बदलें",
      "intake.needs": "जाँच ज़रूरी",
      "intake.notice": "बैंक अलर्ट का समय नहीं मिला। यदि आपके पास हो तो जोड़ें — पुराने मामलों में यह महत्वपूर्ण हो सकता है।",
      "intake.confirm": "सभी विवरण पुष्ट",
      "intake.back": "रिपोर्ट पर वापस",
      "intake.save": "सहेजें और आगे बढ़ें",

      "intake.manual.title": "तथ्य खुद दर्ज करें",
      "intake.manual.desc": "SMS या बैंक संदेश का उपयोग करें। आप कभी भी तरीका बदल सकते हैं।",
      "intake.paste.title": "लेनदेन संदेश चिपकाएँ",
      "intake.paste.desc": "SMS या बैंक अलर्ट चिपकाएँ। हम क्षेत्र सुझाते हैं; आप उन्हें पुष्टि करते हैं।",
      "intake.paste.label": "संदेश पाठ",
      "intake.paste.placeholder": "उदाहरण: UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank",
      "intake.paste.parse": "क्षेत्र सुझाएँ",

      "timeline.badge": "कदम 3 · मूल्यांकन",
      "timeline.h1": "रिपोर्ट करने से क्या बदलता है",
      "timeline.lede": "पहले वास्तविक केस देखें, फिर काल्पनिक तारीख आज़माएँ। हर बदलाव के साथ कारण दिखता है।",
      "timeline.view.current": "वर्तमान केस",
      "timeline.view.sim": "क्या-अगर सिमुलेशन",
      "timeline.current.title": "लेनदेन के 2 दिन बाद रिपोर्ट",
      "timeline.current.desc": "10 Jan 2027 → 12 Jan 2027 · नकली केस",
      "timeline.sim.title": "रिपोर्ट की तारीख बदलें",
      "timeline.sim.desc": "देखें कि ठीक क्या बदलता है और क्यों।",

      "milestone.txn": "लेनदेन",
      "milestone.discover": "धोखा पता चला",
      "milestone.bank": "बैंक को सूचना",
      "milestone.deadline": "रिपोर्ट अवधि",
      "milestone.response": "बैंक जवाब",
      "milestone.txn.sub": "10 Jan",
      "milestone.discover.sub": "11 Jan",
      "milestone.bank.sub": "12 Jan",
      "milestone.deadline.sub": "15 Jan",
      "milestone.response.sub": "26 Feb",

      "outcome.chip": "वर्तमान मूल्यांकन",
      "outcome.title": "शर्त-आधारित मुआवज़ा लागू हो सकता है",
      "outcome.body": "यदि बैंक को 5 दिनों के भीतर सूचित किया गया और आपके OTP या PIN से नुकसान नहीं हुआ, तो मुआवज़ा मार्ग लागू हो सकता है। यह बैंक के जवाब और आपके सबूत पर निर्भर करता है।",
      "outcome.next": "अगला सुझाव: रिपोर्ट की पावती रखें और बैंक से लिखित जवाब माँगें।",
      "outcome.guarantee": "शर्त-आधारित — यह वापसी की गारंटी नहीं है।",

      "sim.day2": "दिन 2",
      "sim.day5": "दिन 5",
      "sim.day6": "दिन 6",
      "sim.day8": "दिन 8",
      "compare.before": "दिन 2 को रिपोर्ट",
      "compare.after": "दिन 6 को रिपोर्ट",
      "compare.zero": "शून्य-देयता सुरक्षा",
      "compare.conditional": "शर्त-आधारित मुआवज़ा",
      "compare.tracing": "फंड ट्रेसिंग और बहाली",
      "compare.escalation": "लोकपाल तक पहुँच",
      "compare.action": "अगला सुझाव",
      "compare.applies": "लागू हो सकता है",
      "compare.lost": "अब उपलब्ध नहीं",
      "compare.evidence": "बैंक गलती का सबूत चाहिए",
      "compare.still": "अभी उपलब्ध",
      "compare.file": "अभी रिपोर्ट करें",
      "compare.collect": "बैंक गलती का सबूत इकट्ठा करें, फिर आगे बढ़ें",

      "path.zero.title": "शून्य-देयता सुरक्षा",
      "path.zero.desc": "तब लागू जब रिपोर्ट और बैंक सूचना निर्धारित अवधि में हों।",
      "path.conditional.title": "शर्त-आधारित मुआवज़ा",
      "path.conditional.desc": "समय, खाते के प्रकार और गलती पर निर्भर।",
      "path.tracing.title": "फंड ट्रेसिंग और बहाली",
      "path.tracing.desc": "मुआवज़ा अपने आप न मिले पर भी बैंक और नेटवर्क पैसा खोज सकते हैं।",
      "path.escalation.title": "लोकपाल तक पहुँच",
      "path.escalation.desc": "जब बैंक जवाब न दे या बिना कारण खारिज करे।",
      "status.available": "लागू हो सकता है",
      "status.conditional": "शर्त-आधारित",
      "status.unavailable": "उपलब्ध नहीं",

      "technical.summary": "नियम विवरण और स्रोत देखें",
      "technical.intro": "मुख्य इंटरफ़ेस सरल भाषा में है। नीचे विवरण समीक्षा के लिए है और कानूनी सलाह नहीं है।",
      "technical.day": "उपयोग की गई रिपोर्ट तारीख:",
      "technical.source": "स्रोत पैराग्राफ और नियम पहचानकर्ता यहाँ सुरक्षित हैं।",

      "action.packet": "केस पैकेट बनाएँ",
      "action.back": "सबूत पर वापस",
      "common.synthetic": "नकली डेमो"
    }
  };

  let lang = "en";

  const t = (key) => (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;

  const state = {
    intakeMode: "upload",
    timelineView: "current",
    simDay: 6,
    milestone: 2
  };

  function applyStatic() {
    document.documentElement.lang = lang;
    document.body.classList.toggle("hi", lang === "hi");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    const toggle = document.querySelector("[data-lang-toggle]");
    if (toggle) {
      toggle.textContent = t("lang.switch");
      toggle.setAttribute("aria-label", t("lang.aria"));
    }

    renderDynamic();
  }

  function setLang(next) {
    lang = next === "hi" ? "hi" : "en";
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) { /* preview only */ }
    applyStatic();
  }

  function icon(name, cls = "") {
    const paths = {
      check: '<path d="M20 6 9 17l-5-5"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      upload: '<path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
      shield: '<path d="M12 3 5 6v5c0 4.6 3 8.2 7 10 4-1.8 7-5.4 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
      spark: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"/><circle cx="12" cy="12" r="3"/>',
      route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a5 5 0 0 0 5-5V8"/>',
      alert: '<path d="M12 9v4m0 4h.01"/><path d="M10.3 4.3 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z"/>',
      file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>'
    };
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.check}</svg>`;
  }

  function renderIntake() {
    const host = document.querySelector("[data-render='intake']");
    if (!host) return;

    document.querySelectorAll("[data-intake-mode]").forEach((btn) => {
      const active = btn.dataset.intakeMode === state.intakeMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const actions = `
      <div class="panel-actions">
        <p class="primary-note">${t("intake.confirm")}</p>
        <button class="btn btn-secondary" type="button">${t("intake.back")}</button>
        <button class="btn btn-primary" type="button">${t("intake.save")} ${icon("arrow", "icon-sm")}</button>
      </div>`;

    if (state.intakeMode === "upload") {
      host.innerHTML = `
        <div class="dropzone">
          <div class="drop-icon">${icon("upload", "icon-lg")}</div>
          <h3>${t("intake.drop.title")}</h3>
          <p>${t("intake.drop.desc")}</p>
          <button class="btn btn-secondary" type="button">${t("intake.drop.choose")}</button>
        </div>
        <div class="stage-row" aria-label="${t("intake.progress")}">
          <span class="stage done">${icon("check", "icon-sm")} ${t("intake.stage.upload")}</span>
          <span class="stage done">${icon("check", "icon-sm")} ${t("intake.stage.reading")}</span>
          <span class="stage active">${icon("clock", "icon-sm")} ${t("intake.stage.review")}</span>
        </div>
        <div class="preview-row">
          <div class="preview-thumb" aria-label="${t("intake.preview.title")}">
            <div class="sms-line short"></div><div class="sms-line"></div>
            <div class="sms-line mint"></div><div class="sms-line short"></div>
            <div class="sms-amount">₹18,500.00</div>
          </div>
          <div class="preview-meta">
            <h3>${t("intake.preview.title")}</h3>
            <p>${t("intake.preview.desc")}</p>
            <button class="edit-link" type="button">${t("intake.preview.change")}</button>
          </div>
        </div>
        <h3>${t("intake.fields.title")}</h3>
        <p class="muted tiny" style="margin-bottom:14px">${t("intake.fields.desc")}</p>
        <div class="field-grid">
          <div class="field-card"><span class="field-label">${t("field.amount")}</span><div class="field-value"><span>₹18,500.00</span>${icon("check", "icon-sm")}</div></div>
          <div class="field-card"><span class="field-label">${t("field.date")}</span><div class="field-value"><span>10 Jan 2027, 10:00</span>${icon("check", "icon-sm")}</div></div>
          <div class="field-card"><span class="field-label">${t("field.ref")}</span><div class="field-value"><span>UPIREF123456789</span>${icon("check", "icon-sm")}</div></div>
          <div class="field-card"><span class="field-label">${t("field.bank")}</span><div class="field-value"><span>HDFC Bank</span>${icon("check", "icon-sm")}</div></div>
          <div class="field-card attention"><span class="field-label">${t("field.alert")}</span><div class="field-value"><span>${t("intake.needs")}</span>${icon("alert", "icon-sm warn")}</div></div>
          <div class="field-card"><span class="field-label">${t("field.utr")}</span><div class="field-value"><span>UPIREF123456789</span>${icon("check", "icon-sm")}</div></div>
        </div>
        <div class="notice notice-amber" style="margin-top:18px">${icon("alert")}<span>${t("intake.notice")}</span></div>
        ${actions}`;
      return;
    }

    if (state.intakeMode === "manual") {
      host.innerHTML = `
        <h3>${t("intake.manual.title")}</h3>
        <p class="muted" style="font-size:.9rem">${t("intake.manual.desc")}</p>
        <div class="manual-grid" style="margin-top:20px">
          <label class="form-field"><span>${t("field.amount")}</span><input value="₹18,500.00"></label>
          <label class="form-field"><span>${t("field.date")}</span><input value="2027-01-10T10:00"></label>
          <label class="form-field"><span>${t("field.utr")}</span><input value="UPIREF123456789"></label>
          <label class="form-field"><span>${t("field.bank")}</span><input value="HDFC Bank"></label>
          <label class="form-field wide"><span>${t("field.alert")}</span><input placeholder="${t("field.alert")}"></label>
        </div>
        ${actions}`;
      return;
    }

    host.innerHTML = `
      <h3>${t("intake.paste.title")}</h3>
      <p class="muted" style="font-size:.9rem">${t("intake.paste.desc")}</p>
      <label class="form-field" style="margin-top:20px">
        <span>${t("intake.paste.label")}</span>
        <textarea placeholder="${t("intake.paste.placeholder")}">UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank</textarea>
      </label>
      <button class="btn btn-secondary" type="button" style="margin-top:12px">${t("intake.paste.parse")}</button>
      ${actions}`;
  }

  function renderTimeline() {
    const host = document.querySelector("[data-render='timeline']");
    if (!host) return;

    document.querySelectorAll("[data-timeline-view]").forEach((btn) => {
      const active = btn.dataset.timelineView === state.timelineView;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const milestones = [
      ["txn", "txn"], ["discover", "discover"], ["bank", "bank"], ["deadline", "deadline"], ["response", "response"]
    ];
    const journey = milestones.map(([key], i) => {
      const cls = i === state.milestone ? "current" : (i < state.milestone ? "done" : "");
      return `<button class="milestone ${cls}" type="button" data-milestone="${i}">
        <span class="milestone-dot">${i <= state.milestone ? icon("check", "icon-sm") : i + 1}</span>
        <strong>${t("milestone." + key)}</strong>
        <span>${t("milestone." + key + ".sub")}</span>
        <small>${i === state.milestone ? t("outcome.chip") : ""}</small>
      </button>`;
    }).join("");

    const dayKeys = { 2: "sim.day2", 5: "sim.day5", 6: "sim.day6", 8: "sim.day8" };
    const simPills = Object.entries(dayKeys).map(([day, key]) =>
      `<button type="button" data-sim-day="${day}" class="${state.simDay === Number(day) ? "active" : ""}" aria-pressed="${state.simDay === Number(day)}">${t(key)}</button>`
    ).join("");

    const afterDay = state.simDay;
    const late = afterDay > 5;
    const compare = late
      ? [
          ["compare.zero", "compare.applies", "compare.lost", "good", "bad"],
          ["compare.conditional", "compare.applies", "compare.evidence", "good", "bad"],
          ["compare.tracing", "compare.still", "compare.still", "good", "good"],
          ["compare.escalation", "compare.still", "compare.still", "good", "good"],
          ["compare.action", "compare.file", "compare.collect", "good", "bad"]
        ]
      : [
          ["compare.zero", "compare.applies", "compare.applies", "good", "good"],
          ["compare.conditional", "compare.applies", "compare.applies", "good", "good"],
          ["compare.tracing", "compare.still", "compare.still", "good", "good"],
          ["compare.escalation", "compare.still", "compare.still", "good", "good"],
          ["compare.action", "compare.file", "compare.file", "good", "good"]
        ];

    const compareRows = compare.map(([label, before, after, bc, ac]) => `
      <div class="compare-label">${t(label)}</div>
      <div class="compare-cell ${bc}">${t(before)}</div>
      <div class="compare-cell ${ac}">${t(after)}</div>`).join("");

    const simBlock = state.timelineView === "sim" ? `
      <div class="sim-box">
        <h3>${t("timeline.sim.title")}</h3>
        <p>${t("timeline.sim.desc")}</p>
        <div class="day-pills">${simPills}</div>
        <div class="compare">
          <div class="compare-head">${t("compare.before")}</div>
          <div class="compare-head">${t("compare.after").replace("day 6", `day ${afterDay}`).replace("दिन 6", `दिन ${afterDay}`)}</div>
          ${compareRows}
        </div>
      </div>` : `
      <div class="sim-box">
        <h3>${t("timeline.current.title")}</h3>
        <p>${t("timeline.current.desc")}</p>
        <div class="notice" style="margin-top:4px">${icon("route")}<span>${t("outcome.body")}</span></div>
      </div>`;

    const zeroStatus = late ? "unavailable" : "available";
    const pathways = [
      ["zero", zeroStatus],
      ["conditional", late ? "conditional" : "available"],
      ["tracing", "available"],
      ["escalation", "available"]
    ].map(([key, status]) => `
      <div class="pathway">
        <div><h4>${t("path." + key + ".title")}</h4><p>${t("path." + key + ".desc")}</p></div>
        <span class="status-pill ${status === "available" ? "" : status}">${t("status." + status)}</span>
      </div>`).join("");

    const outcomeTitle = late
      ? (lang === "hi" ? "शून्य-देयता सुरक्षा अब उपलब्ध नहीं" : "Zero-liability protection is no longer available")
      : t("outcome.title");

    host.innerHTML = `
      <div class="timeline-top">
        <div><h2>${state.timelineView === "current" ? t("timeline.current.title") : (lang === "hi" ? `काल्पनिक रिपोर्ट: दिन ${afterDay}` : `Hypothetical report: day ${afterDay}`)}</h2>
        <p>${state.timelineView === "current" ? t("timeline.current.desc") : t("timeline.sim.desc")}</p></div>
        <span class="chip chip-mint chip-dot">${t("common.synthetic")}</span>
      </div>

      <div class="journey" style="--journey-progress:${(state.milestone / 4) * 100}%">${journey}</div>

      <div class="timeline-columns">
        <div class="outcome-card">
          <span class="chip chip-mint">${t("outcome.chip")}</span>
          <h3>${outcomeTitle}</h3>
          <p>${t("outcome.body")}</p>
          <div class="next">${icon("spark", "icon-sm")} ${t("outcome.next")}</div>
          <div class="guarantee">${t("outcome.guarantee")}</div>
        </div>
        ${simBlock}
      </div>

      <div class="pathways">${pathways}</div>

      <details class="technical">
        <summary>${t("technical.summary")}</summary>
        <div class="technical-body">
          <p>${t("technical.intro")}</p>
          <p>${t("technical.day")} <code>report_day=${afterDay}</code> · <code>R2027</code> · <code>76M/76N/76T</code></p>
          <p>${t("technical.source")} <code>RBI 2027 Para 6(b), 7(ii), 9/10</code></p>
        </div>
      </details>

      <div class="panel-actions">
        <button class="btn btn-secondary" type="button">${t("action.back")}</button>
        <button class="btn btn-primary" type="button">${t("action.packet")} ${icon("arrow", "icon-sm")}</button>
      </div>`;
  }

  function renderDynamic() {
    renderIntake();
    renderTimeline();
  }

  document.addEventListener("click", (event) => {
    const langBtn = event.target.closest("[data-lang-toggle]");
    if (langBtn) { setLang(lang === "en" ? "hi" : "en"); return; }

    const intakeBtn = event.target.closest("[data-intake-mode]");
    if (intakeBtn) { state.intakeMode = intakeBtn.dataset.intakeMode; renderIntake(); return; }

    const viewBtn = event.target.closest("[data-timeline-view]");
    if (viewBtn) { state.timelineView = viewBtn.dataset.timelineView; renderTimeline(); return; }

    const dayBtn = event.target.closest("[data-sim-day]");
    if (dayBtn) {
      state.simDay = Number(dayBtn.dataset.simDay);
      state.timelineView = "sim";
      renderTimeline();
      return;
    }

    const milestoneBtn = event.target.closest("[data-milestone]");
    if (milestoneBtn) { state.milestone = Number(milestoneBtn.dataset.milestone); renderTimeline(); }
  });

  let stored = "en";
  try { stored = localStorage.getItem(STORAGE_KEY) || "en"; } catch (_) { stored = "en"; }
  lang = stored === "hi" ? "hi" : "en";
  applyStatic();
})();
