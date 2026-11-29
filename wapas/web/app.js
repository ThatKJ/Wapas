import { assess, simulate, packs } from "./engine/index.js";
import { classifyBankReply } from "./engine/bank_reply.js";

/* English first. The language choice is persisted in this browser only.
   Engine outputs stay canonical; only their presentation is translated. */
const STORAGE_KEY = "wapas-language";

const I18N = {
  en: {
    "common.skip": "Skip to content",
    "common.synthetic": "Synthetic demo",
    "brand.tag": "recovery companion",
    "header.privacy": "Rule-based guidance",
    "lang.switch": "हिन्दी",
    "lang.aria": "Switch to Hindi",

    "nav.how": "How it works",
    "nav.why": "Why Wapas",
    "nav.rights": "Your rights",
    "nav.tests": "Rule tests",
    "nav.start": "Start recovery",
    "nav.act": "Start",
    "nav.gaps": "Evidence",
    "nav.packet": "Packet",
    "nav.privacy": "Privacy",

    "footer.desc": "A rule-based recovery companion for unauthorised UPI and card transactions. Guidance only — no refund promises and no legal advice.",
    "footer.how": "How it works",
    "footer.tests": "Rule tests",
    "footer.privacy": "Privacy",
    "footer.helpline": "Call 1930",
    "footer.note": "Not a government service. For emergencies, contact your bank and the national helpline first.",

    "step.report": "Report",
    "step.evidence": "Evidence",
    "step.assessment": "Assessment",
    "step.plan": "Recovery plan",
    "step.packet": "Case packet",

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
    "act.didCall": "✓ I called 1930",
    "act.didBlock": "✓ I told the bank",

    "console.title": "Your recovery case",
    "console.status": "Action needed",
    "console.kicker": "Example case · not your data",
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
    "console.action.report": "Review report steps",
    "console.action.assessment": "Open assessment",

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
    "step5.title": "Case packet",
    "step5.desc": "Download or print a clear packet with deadlines and citations.",
    "landing.cta.title": "Start with what you know",
    "landing.cta.desc": "You can begin with a single screenshot. Try the synthetic demonstration first if you want to see how it works.",
    "technical.summary": "How the rules are checked",
    "technical.intro": "The main journey stays in plain language. Rule identifiers and source paragraphs remain available here for review; this is not legal advice.",
    "technical.ruleTests": "Open the browser rule tests",

    "intake.badge": "Step 2 · Evidence",
    "intake.h1": "Tell us what happened",
    "intake.lede": "Choose the easiest way to give the details. You can check and edit everything before continuing.",
    "intake.mode.upload": "Upload screenshot",
    "intake.mode.manual": "Enter manually",
    "intake.mode.paste": "Paste text",
    "intake.progressLabel": "Evidence · 0 of 4 checked",
    "intake.manual.title": "Enter the facts yourself",
    "intake.manual.desc": "Use the SMS or bank message as your source. You can switch methods at any time.",
    "intake.evidenceKicker": "A / evidence",
    "intake.uploadTitle": "Suggest fields from a screenshot (optional)",
    "intake.uploadLede": "The image stays on your device. Browser OCR loads Tesseract.js and reads it locally; a labelled synthetic sample also gives suggestions. You confirm every field.",
    "intake.drop.title": "Drop a screenshot here",
    "intake.drop.desc": "PNG, JPG or WEBP · up to 2 MB · OCR runs in your browser",
    "intake.synthetic": "Load synthetic sample",
    "intake.extract": "Suggest fields",
    "intake.ocr": "OCR the image (on device)",
    "intake.previewTitle": "Actual screenshot preview",
    "intake.notice": "We could not find the bank alert time. Add it if you have it — older cases can depend on it.",
    "intake.pasteKicker": "C / message text",
    "intake.typedTitle": "Or paste Hindi / English text",
    "intake.typedLede": "Paste an SMS or bank message. Typed text is sent to the public API only to propose fields; no model or AI decides. You confirm each field. No audio is uploaded.",
    "intake.typedLabel": "Transaction text",
    "intake.typedPlaceholder": "e.g. UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank",
    "intake.parse": "Suggest fields from text",
    "intake.confirmLabel": "I have checked these facts",
    "intake.footnote": "Rules make the decision. A screenshot stays in this browser; typed text is sent only to the deterministic field parser.",
    "intake.next": "Confirm details and continue",
    "intake.useSample": "Fill a sample case",
    "field.amount": "Amount (₹)",
    "field.date": "Transaction date and time",
    "field.utr": "UTR / reference number",
    "field.alert": "Bank alert time",

    "q.badge": "Step 3 · Your situation",
    "q.title": "Which rules apply to you?",
    "q.lede": "Three short sections. Choose “not sure” and every route stays visible.",
    "q.institution": "1 / institution",
    "q.circumstance": "2 / circumstance",
    "q.history": "3 / history and holder",
    "q.bank": "Bank type",
    "q.account": "Account type",
    "q.unsure": "Not sure",
    "q.fault": "Who was at fault?",
    "q.customer": "I shared an OTP / PIN",
    "q.third": "Third party / bank failure",
    "q.bankFault": "Bank failure",
    "q.unsure2": "Not sure — show all branches",
    "q.holder": "Account holder",
    "q.used": "Claimed 76T compensation before?",
    "q.no": "No",
    "q.yes": "Yes",
    "q.next": "See my rights",
    "bank.commercial": "Commercial bank",
    "bank.small_finance": "Small Finance Bank",
    "bank.payments": "Payments Bank",
    "bank.regional_rural": "Regional Rural Bank",
    "bank.urban_coop": "Urban Co-operative Bank",
    "account.savings": "Savings account",
    "account.bsbd": "BSBD / Jan Dhan",
    "account.current_msme": "Current — MSME",
    "account.current_individual_le25l": "Current — individual ≤ ₹25 lakh",
    "account.credit_card_le5l": "Credit card ≤ ₹5 lakh",
    "account.credit_card_gt5l": "Credit card > ₹5 lakh",
    "account.current_other": "Current — other",
    "account.ppi": "Prepaid / wallet",
    "holder.individual": "Individual",
    "holder.sole_proprietor": "Sole proprietor",
    "holder.other": "Other",

    "t.badge": "Step 4 · Assessment",
    "t.title": "What changes when you report",
    "t.lede": "Follow the current case, then explore a hypothetical reporting date. Every change shows its reason.",
    "t.view.current": "Current case",
    "t.view.sim": "What-if simulation",
    "t.ribbonLabel": "Recovery atlas",
    "t.ribbonCue": "The report date is the decisive fact.",
    "t.ribbonCue.sub": "Move it to see the rule result change.",
    "t.reportDay": "I reported on day",
    "t.axisEnd": "limit",
    "t.switch": "View under 2017 rules",
    "t.switchBack": "View under 2027 rules",
    "t.why": "Why? (RBI paragraphs)",
    "t.trace": "Decision trace",
    "t.bank": "Did the bank reply?",
    "t.next": "Next: evidence",
    "milestone.txn": "Transaction",
    "milestone.alert": "Bank alert",
    "milestone.report": "Report",
    "milestone.reply": "Bank reply",
    "milestone.plan": "Plan",
    "t.currentChip": "Current assessment",
    "t.hypotheticalChip": "Hypothetical",
    "t.guarantee": "Based on the facts entered. Not a prediction or a refund guarantee.",
    "t.sim.title": "Before and after",
    "t.sim.desc": "Both results come from the same deterministic engine. Only the report date changes.",
    "t.sim.none": "No rule outcome changes between these two dates.",
    "t.deadlines": "Deadlines",
    "t.actions": "Relevant next actions",
    "t.noActions": "Add the missing facts above to refine the next action.",
    "t.paths": "All remaining paths",
    "t.dayPrefix": "Day",

    "b.badge": "Bank reply",
    "b.title": "Read the reply; the bank decides",
    "b.lede": "Rule-based routing only. It does not promise money; no model runs.",
    "b.incoming": "A / incoming letter",
    "b.text": "What did the bank write?",
    "b.placeholder": "Example: We reject the claim because the OTP was shared.",
    "b.sample": "Fill sample reply",
    "b.analyse": "Classify reply",
    "b.reading": "B / reading",
    "b.next": "Next: evidence",
    "b.empty": "Enter the bank reply or fill the sample first.",
    "b.bankDecides": "The bank makes the final decision; this only shows a next step.",
    "b.deadline": "deadline",
    "b.noDeadline": "no verified deadline",

    "g.badge": "Before filing",
    "g.title": "What is missing?",
    "g.lede": "A blocker must be fixed. A green item strengthens the file.",
    "g.check": "Completeness check",
    "g.blocker": "Fix this before filing",
    "g.important": "Add this to strengthen the case",
    "g.info": "Useful context",
    "g.allSet": "All set — no gaps reported for these facts.",
    "g.next": "Build the case packet",

    "p.badge": "Ready in one tap",
    "p.title": "Case packet",
    "p.lede": "Bank complaint, 1930/NCRP field sheet, timeline and evidence hashes. Download or print to save as PDF.",
    "p.file": "File it",
    "p.notice": "This document is not legal advice.",
    "p.pdf": "Save as PDF / print",
    "p.ics": "Calendar file (.ics)",

    "pr.badge": "Privacy",
    "pr.title": "Your data, your control",
    "pr.lede": "We keep the boundary explicit: screenshots stay in this browser, typed text goes only to the deterministic field parser, and helper links may create a short-lived server session.",
    "pr.statementLabel": "What happens to your data",
    "pr.1": "Screenshot images are never uploaded. Browser OCR loads Tesseract.js from a CDN and reads the image on your device.",
    "pr.2": "Typed Hindi/English text is sent to the public API only to propose fields. No AI model makes the decision; you confirm each field.",
    "pr.3": "A helper link may create a short-lived server session so a trusted person can read the case. Facts stay read-only for them.",
    "pr.4": "The public API can store cases in DynamoDB when configured. This app does not send your screenshot there.",
    "pr.reset": "Delete case / reset",
    "pr.tests": "View rule tests",
    "pr.helper": "Helper view (read-only)",
    "helper.banner": "Read-only helper access — you cannot change facts.",

    // Dynamic presentation helpers (not static markup).
    "intake.working": "Checking locally…",
    "intake.noFile": "Choose an image or enter text first.",
    "intake.noModel": "No model is configured; no field was read automatically. Enter the fields below, or use OCR on your device.",
    "intake.syntheticResult": "These suggestions come from a labelled synthetic sample — not OCR/AI. Rules use them only after you confirm.",
    "intake.read": "Text parsed — confirm every field",
    "intake.readFail": "Text parsing unavailable — enter manually",
    "intake.ocrWorking": "OCR is reading the image on this device…",
    "intake.ocrDone": "OCR text — confirm every field",
    "intake.ocrFail": "OCR unavailable — enter manually",
    "intake.suggestions": "Suggestions — confirm each field",
    "intake.confirmFields": "I confirm these fields",
    "intake.fillManually": "Fill in manually",
    "intake.confirmed": "Confirmed. The suggestions are now rule inputs; you can still change them.",
    "intake.referenceOnly": "Payee VPA, bank and app are reference-only; rules do not decide from them.",
    "intake.imageReady": "Image ready on this device. Use Suggest fields or OCR.",
    "intake.previewAlt": "Uploaded screenshot preview",
    "intake.dropHint": "Replace the screenshot",
  },
  hi: {
    "common.skip": "मुख्य सामग्री पर जाएँ",
    "common.synthetic": "नकली डेमो",
    "brand.tag": "रिकवरी साथी",
    "header.privacy": "नियम-आधारित मार्गदर्शन",
    "lang.switch": "English",
    "lang.aria": "Switch to English",

    "nav.how": "कैसे काम करता है",
    "nav.why": "वापस क्यों",
    "nav.rights": "आपके अधिकार",
    "nav.tests": "नियम-परीक्षण",
    "nav.start": "रिकवरी शुरू करें",
    "nav.act": "शुरू",
    "nav.gaps": "सबूत",
    "nav.packet": "पैकेट",
    "nav.privacy": "गोपनीयता",

    "footer.desc": "अनधिकृत UPI और कार्ड लेनदेन के लिए नियम-आधारित रिकवरी साथी। केवल मार्गदर्शन — पैसे वापसी का वादा या कानूनी सलाह नहीं।",
    "footer.how": "कैसे काम करता है",
    "footer.tests": "नियम-परीक्षण",
    "footer.privacy": "गोपनीयता",
    "footer.helpline": "1930 पर कॉल करें",
    "footer.note": "यह सरकारी सेवा नहीं है। आपात स्थिति में पहले अपने बैंक और राष्ट्रीय हेल्पलाइन से संपर्क करें।",

    "step.report": "रिपोर्ट",
    "step.evidence": "सबूत",
    "step.assessment": "मूल्यांकन",
    "step.plan": "रिकवरी योजना",
    "step.packet": "केस पैकेट",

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
    "act.didCall": "✓ मैंने 1930 पर कॉल किया",
    "act.didBlock": "✓ मैंने बैंक को सूचित किया",

    "console.title": "आपका रिकवरी केस",
    "console.status": "तुरंत कदम ज़रूरी",
    "console.kicker": "उदाहरण केस · आपका डेटा नहीं",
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
    "console.action.report": "रिपोर्ट के कदम देखें",
    "console.action.assessment": "मूल्यांकन खोलें",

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
    "step5.title": "केस पैकेट",
    "step5.desc": "डेडलाइन और उद्धरणों के साथ स्पष्ट पैकेट डाउनलोड या प्रिंट करें।",
    "landing.cta.title": "जो जानते हैं उसी से शुरू करें",
    "landing.cta.desc": "एक स्क्रीनशॉट से शुरुआत कर सकते हैं। पहले नकली डेमो देखना चाहें तो वही चुनें।",
    "technical.summary": "नियम कैसे जाँचे जाते हैं",
    "technical.intro": "मुख्य यात्रा सरल भाषा में रहती है। नियम पहचानकर्ता और स्रोत पैराग्राफ समीक्षा के लिए यहाँ हैं; यह कानूनी सलाह नहीं है।",
    "technical.ruleTests": "ब्राउज़र नियम-परीक्षण खोलें",

    "intake.badge": "कदम 2 · सबूत",
    "intake.h1": "बताइए क्या हुआ",
    "intake.lede": "जिस तरीके से आसान हो वो चुनें। आगे बढ़ने से पहले हर बात जाँच और बदल सकते हैं।",
    "intake.mode.upload": "स्क्रीनशॉट अपलोड",
    "intake.mode.manual": "खुद भरें",
    "intake.mode.paste": "पाठ चिपकाएँ",
    "intake.progressLabel": "सबूत · 0 में से 4 जाँचे गए",
    "intake.manual.title": "तथ्य खुद दर्ज करें",
    "intake.manual.desc": "SMS या बैंक संदेश का उपयोग करें। आप कभी भी तरीका बदल सकते हैं।",
    "intake.evidenceKicker": "अ / सबूत",
    "intake.uploadTitle": "स्क्रीनशॉट से क्षेत्र सुझाएँ (वैकल्पिक)",
    "intake.uploadLede": "छवि आपके डिवाइस पर रहती है। ब्राउज़र OCR Tesseract.js लोड करके स्थानीय रूप से पढ़ता है; लेबल वाला नकली नमूना भी सुझाव देता है। हर क्षेत्र आप पुष्टि करते हैं।",
    "intake.drop.title": "स्क्रीनशॉट यहाँ छोड़ें",
    "intake.drop.desc": "PNG, JPG या WEBP · 2 MB तक · OCR आपके ब्राउज़र में चलता है",
    "intake.synthetic": "नकली नमूना लोड करें",
    "intake.extract": "क्षेत्र सुझाएँ",
    "intake.ocr": "छवि का OCR (डिवाइस पर)",
    "intake.previewTitle": "वास्तविक स्क्रीनशॉट प्रीव्यू",
    "intake.notice": "बैंक अलर्ट का समय नहीं मिला। यदि आपके पास हो तो जोड़ें — पुराने मामलों में यह महत्वपूर्ण हो सकता है।",
    "intake.pasteKicker": "स / संदेश पाठ",
    "intake.typedTitle": "या हिंदी/अंग्रेज़ी पाठ चिपकाएँ",
    "intake.typedLede": "SMS या बैंक मैसेज का पाठ चिपकाएँ। पाठ केवल क्षेत्र सुझावने के लिए सार्वजनिक API पर भेजा जाता है; कोई मॉडल या AI निर्णय नहीं करता। हर क्षेत्र आप पुष्टि करते हैं। ऑडियो अपलोड नहीं होता।",
    "intake.typedLabel": "लेनदेन का पाठ",
    "intake.typedPlaceholder": "जैसे: UPI Ref UPIREF123456789, Rs 18,500.00, 10 Jan 2027, HDFC Bank",
    "intake.parse": "पाठ से क्षेत्र सुझाएँ",
    "intake.confirmLabel": "मैंने ये तथ्य जाँच लिए हैं",
    "intake.footnote": "निर्णय नियम करते हैं। स्क्रीनशॉट इसी ब्राउज़र में रहता है; पाठ केवल नियम-आधारित पार्सर को भेजा जाता है।",
    "intake.next": "विवरण पुष्टि करें और आगे बढ़ें",
    "intake.useSample": "नमूना केस भरें",
    "field.amount": "राशि (₹)",
    "field.date": "लेनदेन की तारीख और समय",
    "field.utr": "UTR / संदर्भ संख्या",
    "field.alert": "बैंक अलर्ट का समय",

    "q.badge": "कदम 3 · आपकी स्थिति",
    "q.title": "आपके अधिकार किन नियमों से चलेंगे?",
    "q.lede": "तीन छोटे हिस्से। “पता नहीं” चुनें तो सभी रास्ते दिखते रहेंगे।",
    "q.institution": "1 / संस्था",
    "q.circumstance": "2 / परिस्थिति",
    "q.history": "3 / इतिहास और धारक",
    "q.bank": "बैंक का प्रकार",
    "q.account": "खाते का प्रकार",
    "q.unsure": "पता नहीं",
    "q.fault": "गलती किसकी लगी?",
    "q.customer": "मैंने OTP / PIN बताया",
    "q.third": "तीसरा पक्ष / बैंक की गलती",
    "q.bankFault": "बैंक की गलती",
    "q.unsure2": "निश्चित नहीं — सभी रास्ते दिखाएँ",
    "q.holder": "खाता धारक",
    "q.used": "क्या 76T की मुआवजा पहले ले चुके हैं?",
    "q.no": "नहीं",
    "q.yes": "हाँ",
    "q.next": "अधिकार देखें",
    "bank.commercial": "व्यावसायिक बैंक",
    "bank.small_finance": "स्मॉल फाइनेंस बैंक",
    "bank.payments": "पेमेंट्स बैंक",
    "bank.regional_rural": "क्षेत्रीय ग्रामीण बैंक",
    "bank.urban_coop": "शहरी सहकारी बैंक",
    "account.savings": "बचत खाता",
    "account.bsbd": "बीएसबीडी / जन धन",
    "account.current_msme": "चालू — एमएसएमई",
    "account.current_individual_le25l": "चालू — व्यक्तिगत ≤ ₹25 लाख",
    "account.credit_card_le5l": "क्रेडिट कार्ड ≤ ₹5 लाख",
    "account.credit_card_gt5l": "क्रेडिट कार्ड > ₹5 लाख",
    "account.current_other": "चालू — अन्य",
    "account.ppi": "प्रीपेड / वॉलेट",
    "holder.individual": "व्यक्ति",
    "holder.sole_proprietor": "एकल स्वामी",
    "holder.other": "अन्य",

    "t.badge": "कदम 4 · मूल्यांकन",
    "t.title": "रिपोर्ट करने से क्या बदलता है",
    "t.lede": "पहले वर्तमान केस देखें, फिर काल्पनिक रिपोर्ट तारीख आज़माएँ। हर बदलाव के साथ कारण दिखता है।",
    "t.view.current": "वर्तमान केस",
    "t.view.sim": "क्या-अगर सिमुलेशन",
    "t.ribbonLabel": "रिकवरी एटलस",
    "t.ribbonCue": "रिपोर्ट की तारीख सबसे महत्वपूर्ण तथ्य है।",
    "t.ribbonCue.sub": "इसे बदलकर देखें कि नियम-परिणाम क्या बदलता है।",
    "t.reportDay": "मैंने रिपोर्ट किया: दिन",
    "t.axisEnd": "सीमा",
    "t.switch": "2017 नियमों में देखें",
    "t.switchBack": "2027 नियमों में देखें",
    "t.why": "क्यों? (RBI पैराग्राफ)",
    "t.trace": "निर्णय का हिसाब",
    "t.bank": "बैंक ने जवाब दिया?",
    "t.next": "अगला: सबूत",
    "milestone.txn": "लेनदेन",
    "milestone.alert": "बैंक अलर्ट",
    "milestone.report": "रिपोर्ट",
    "milestone.reply": "बैंक जवाब",
    "milestone.plan": "योजना",
    "t.currentChip": "वर्तमान मूल्यांकन",
    "t.hypotheticalChip": "काल्पनिक",
    "t.guarantee": "दर्ज तथ्यों पर आधारित। यह भविष्यवाणी या वापसी की गारंटी नहीं है।",
    "t.sim.title": "पहले और बाद",
    "t.sim.desc": "दोनों नतीजे उसी नियम-इंजन से आते हैं। केवल रिपोर्ट तारीख बदलती है।",
    "t.sim.none": "इन दो तारीखों में किसी नियम-परिणाम में बदलाव नहीं।",
    "t.deadlines": "निर्धारित तारीखें",
    "t.actions": "Relevant अगले कदम",
    "t.noActions": "अगला कदम निखारने के लिए ऊपर की कमी जानकारी भरें।",
    "t.paths": "बाकी सभी रास्ते",
    "t.dayPrefix": "दिन",

    "b.badge": "बैंक का जवाब",
    "b.title": "जवाब पढ़ें, निर्णय बैंक का",
    "b.lede": "यह केवल नियम-आधारित मार्गदर्शिका है। यह निश्चित नहीं करती कि पैसे मिलेंगे या नहीं; कोई मॉडल नहीं चलता।",
    "b.incoming": "अ / आया हुआ पत्र",
    "b.text": "बैंक ने क्या लिखा?",
    "b.placeholder": "उदाहरण: We reject the claim because the OTP was shared.",
    "b.sample": "नमूना जवाब भरें",
    "b.analyse": "जवाब वर्गीकृत करें",
    "b.reading": "ब / पाठ",
    "b.next": "अगला: सबूत",
    "b.empty": "पहले बैंक का जवाब लिखें या नमूना भरें।",
    "b.bankDecides": "अंतिम निर्णय बैंक का है; यह केवल अगला कदम दिखाता है।",
    "b.deadline": "निर्धारित तारीख",
    "b.noDeadline": "कोई सत्यापित निर्धारित तारीख नहीं",

    "g.badge": "फ़ाइल तैयार करने से पहले",
    "g.title": "क्या-क्या गायब है?",
    "g.lede": "रोकने वाली कमी पहले दूर करें। हरा हुआ आइटम केस को मज़बूत करता है।",
    "g.check": "पूर्णता जाँच",
    "g.blocker": "फ़ाइल करने से पहले इसे ठीक करें",
    "g.important": "केस मज़बूत करने के लिए जोड़ें",
    "g.info": "उपयोगी जानकारी",
    "g.allSet": "सब कुछ मौजूद है — इन तथ्यों में कोई कमी नहीं मिली।",
    "g.next": "केस पैकेट बनाएँ",

    "p.badge": "एक क्लिक में तैयार",
    "p.title": "केस पैकेट",
    "p.lede": "बैंक शिकायत, 1930/NCRP फ़ॉर्म शीट, समयरेखा और सबूतों की hash सूची। डाउनलोड या प्रिंट करके PDF बनाएँ।",
    "p.file": "फ़ाइल करें",
    "p.notice": "यह दस्तावेज़ कानूनी सलाह नहीं है।",
    "p.pdf": "PDF सहेजें / प्रिंट करें",
    "p.ics": "कैलेंडर फ़ाइल (.ics)",

    "pr.badge": "गोपनीयता",
    "pr.title": "आपका डेटा, आपका नियंत्रण",
    "pr.lede": "हम सीमा स्पष्ट रखते हैं: स्क्रीनशॉट इसी ब्राउज़र में रहते हैं, पाठ केवल नियम-पार्सर को जाता है, और सहायक लिंक से छोटे समय के लिए सर्वर सत्र बन सकता है।",
    "pr.statementLabel": "आपके डेटा के साथ क्या होता है",
    "pr.1": "स्क्रीनशॉट छवियाँ कभी अपलोड नहीं होतीं। ब्राउज़र OCR CDN से Tesseract.js लोड करता है और छवि आपके डिवाइस पर पढ़ता है।",
    "pr.2": "टाइप किया हिंदी/अंग्रेज़ी पाठ केवल क्षेत्र सुझावने के लिए सार्वजनिक API पर जाता है। निर्णय कोई AI मॉडल नहीं करता; हर क्षेत्र आप पुष्टि करते हैं।",
    "pr.3": "सहायक लिंक से विश्वसनीय व्यक्ति के केस को पढ़ने के लिए छोटे समय का सर्वर सत्र बन सकता है। उनके लिए तथ्य केवल-पढ़ने रहते हैं।",
    "pr.4": "सार्वजनिक API कॉन्फ़िगर होने पर केस DynamoDB में सहेज सकती है। यह ऐप आपका स्क्रीनशॉट वहाँ नहीं भेजता।",
    "pr.reset": "केस हटाएँ / रीसेट करें",
    "pr.tests": "नियम-परीक्षण देखें",
    "pr.helper": "सहायक दृश्य (केवल पढ़ें)",
    "helper.banner": "केवल-पढ़ने की सहायक पहुँच — आप तथ्य बदल नहीं सकते।",

    "intake.working": "स्थानीय रूप से जाँच रहे हैं…",
    "intake.noFile": "पहले एक छवि चुनें या पाठ दर्ज करें।",
    "intake.noModel": "कोई मॉडल कॉन्फ़िगर नहीं है; कोई फ़ील्ड स्वतः नहीं पढ़ा गया। नीचे भरें, या अपने डिवाइस पर OCR चलाएँ।",
    "intake.syntheticResult": "ये सुझाव लेबल वाले नकली नमूने से हैं — OCR/AI नहीं। पुष्टि करने पर ही नियम इनका उपयोग करेंगे।",
    "intake.read": "पाठ पढ़ा गया — हर फ़ील्ड पुष्टि करें",
    "intake.readFail": "पाठ पढ़ा नहीं जा सका — मैन्युअली भरें",
    "intake.ocrWorking": "OCR आपके डिवाइस पर छवि पढ़ रहा है…",
    "intake.ocrDone": "OCR पाठ — हर फ़ील्ड पुष्टि करें",
    "intake.ocrFail": "OCR उपलब्ध नहीं — मैन्युअली भरें",
    "intake.suggestions": "सुझाव — हर फ़ील्ड पुष्टि करें",
    "intake.confirmFields": "मैं इन फ़ील्डों की पुष्टि करता/करती हूँ",
    "intake.fillManually": "मैन्युअली भरें",
    "intake.confirmed": "पुष्टि हुई। सुझाव अब नियम-इनपुट हैं; आप इन्हें बदल सकते हैं।",
    "intake.referenceOnly": "पेयी VPA, बैंक और ऐप केवल संदर्भ के लिए हैं; निर्णय इनसे नहीं होता।",
    "intake.imageReady": "छवि इसी डिवाइस पर तैयार है। सुझाव या OCR चुनें।",
    "intake.previewAlt": "अपलोड की गई स्क्रीनशॉट का प्रीव्यू",
    "intake.dropHint": "स्क्रीनशॉट बदलें",
  },
};

const STATUS_HI = {
  likely: "संभवतः लागू", conditional: "शर्त-आधारित", window_closed: "अवधि समाप्त",
  not_applicable: "लागू नहीं", guidance: "मार्गदर्शन", unsupported: "असमर्थित",
  upcoming: "आने वाली", met: "पूरी", missed: "चूकी", pending_event: "घटना की प्रतीक्षा",
};
const GAP_HI = {
  "missing.bankCategory": "बैंक का प्रकार पता नहीं; पैराग्राफ क्रमांक केवल व्यावसायिक बैंकों के लिए सत्यापित है।",
  "missing.accountType": "खाते के प्रकार से ₹5,000/₹10,000/₹25,000 की सीमा तय होती है।",
  "missing.bankAlertAt": "2017 नियमों में घड़ी बैंक के अलर्ट से चलती है, लेनदेन से नहीं।",
  "missing.fault": "गलती जानें तो बताएँ; अंतिम निर्णय बैंक का है।",
  "missing.holderType": "मुआवज़ा इस बात पर निर्भर है कि धारक व्यक्ति है या एकल स्वामी।",
  "missing.compensationUsedBefore": "76T के तहत मुआवज़ा जीवन में एक बार मिलता है।",
  "conflict.duplicate_txn": "दो प्रविष्टियों का लेनदेन आईडी एक ही है।",
  "invalid.amount": "राशि सकारात्मक पूर्ण पैसे में होनी चाहिए।",
  "conflict.alert_before_txn": "बैंक अलर्ट लेनदेन से पहले का है।",
  "conflict.report_before_txn": "बैंक को रिपोर्ट लेनदेन से पहले की है।",
  "conflict.ncrp_before_txn": "1930 रिपोर्ट लेनदेन से पहले की है।",
  "conflict.recovered_exceeds_loss": "वापस मिली राशि कुल नुकसान से अधिक है।",
  "missing.reportedToBankAt": "बैंक रिपोर्ट का समय आपकी डेडलाइन तय करता है।",
  "missing.reportedToNcrpAt": "मुआवज़े और फंड बहाली के लिए 1930/NCRP रिपोर्ट ज़रूरी है।",
  "missing.ncrpAckNumber": "14 अंकों की पावती के बिना I4C बहाली मॉड्यूल इस्तेमाल नहीं हो सकता।",
};
const DEADLINE_HI = {
  "R2017.report_bank": "बैंक को रिपोर्ट (उसके अलर्ट से 3 कार्यदिवस)",
  "R2017.limited_window": "4–7 कार्यदिवस की सीमित-देयता अवधि का अंतिम दिन",
  "R2017.shadow_reversal": "बैंक को shadow रिवर्सल पूरा करना चाहिए (10 कार्यदिवस)",
  "R2017.resolution": "बैंक को अंतिम निपटान देना चाहिए",
  "R2017.ombudsman": "RBI लोकपाल के पास जाने की प्रतीक्षा अवधि",
  "R2027.report_bank": "बैंक को रिपोर्ट (5 कैलेंडर दिन)",
  "R2027.report_ncrp": "1930/NCRP रिपोर्ट (5 कैलेंडर दिन)",
  "R2027.bank_response": "बैंक से कारणसहित लिखित जवाब",
  "R2027.ombudsman": "RBI लोकपाल के पास जाने की प्रतीक्षा अवधि",
};
const CONDITION_HI = {
  "Unauthorised electronic transaction": "अनधिकृत इलेक्ट्रॉनिक लेनदेन",
  "Bank confirms third-party deficiency": "बैंक तीसरे पक्ष की कमी की पुष्टि करता है",
  "Bank deficiency": "बैंक की कमी",
  "Customer authorised or shared credentials": "ग्राहक ने अनुमति दी या क्रेडेंशियल साझा किए",
  "Customer shared credentials or authorised the payment": "ग्राहक ने क्रेडेंशियल साझा किए या भुगतान को अनुमति दी",
  "Compensation not claimed before": "मुआवज़ा पहले कभी नहीं लिया गया",
  "Holder is an individual or sole proprietor": "धारक व्यक्ति या एकल स्वामी है",
  "Gross loss is at most ₹50,000": "कुल नुकसान अधिकतम ₹50,000 है",
  "Reported in working days 4-7": "कार्यदिवस 4–7 में रिपोर्ट किया गया",
  "Reported after 7 working days": "7 कार्यदिवस के बाद रिपोर्ट किया गया",
  "Reported after 5 calendar days": "5 कैलेंडर दिनों के बाद रिपोर्ट किया गया",
  "Transaction occurred after you reported": "लेनदेन रिपोर्ट के बाद हुआ",
  "Ask the bank to consider a discretionary waiver": "बैंक से विवेकाधीन छूट पर विचार करने को कहें",
  "Escalate after the bank's response or deadline": "बैंक के जवाब या डेडलाइन के बाद आगे बढ़ें",
  "Report to 1930 / cybercrime.gov.in and ask the bank to freeze the receiving account": "1930 / cybercrime.gov.in पर रिपोर्ट करें और बैंक से प्राप्तकर्ता खाता फ्रीज करने को कहें",
};
const BANK_CLASS_I18N = {
  NO_REPLY_YET: ["No reply yet", "अभी कोई जवाब नहीं"],
  SILENT_PAST_DEADLINE: ["Past deadline — no reply", "निर्धारित समय बीत गया — कोई जवाब नहीं"],
  REJECTED_NEGLIGENCE: ["Rejected — customer-fault allegation", "खारिज — ग्राहक-दोष का दावा"],
  REJECTED_NO_REASON: ["Rejected — no reason given", "खारिज — कारण नहीं बताया"],
  REJECTED_WITH_REASON: ["Rejected — reason given", "खारिज — कारण बताया गया"],
  PARTIAL: ["Partial payment", "आंशिक भुगतान"],
  RESOLVED: ["Fully resolved", "पूरी राशि वापस"],
  UNCLASSIFIED_RULE_ONLY: ["Unclassified — rule guidance only", "अस्पष्ट — केवल नियम-मार्गदर्शन"],
};
const BANK_STEP_HI = {
  "Send a written reminder to the bank quoting the deadline and ask for a reasoned decision.":
    "निर्धारित तारीख़ का उल्लेख करके बैंक को लिखित अनुस्मारक भेजें और कारणसहित निर्णय माँगें।",
  "Keep the delivery proof. Escalate to the RBI Ombudsman after the applicable waiting period.":
    "डिलीवरी का प्रमाण रखें। लागू प्रतीक्षा अवधि के बाद RBI लोकपाल के पास जाएँ।",
  "Keep the credit and record the exact amount and date.": "जमा राशि रखें और सही राशि व तारीख़ दर्ज करें।",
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

const state = {
  lang: "en", regime: "R2027", day: 2, baseDay: 2, timelineView: "current",
  selectedMilestone: "report", intakeMode: "upload", bankResult: null,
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
const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const localIso = (date, time) => `${date}T${time}:00+05:30`;
function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
const txnIso = (d = state.day) => localIso(addDays(state.txnDate.slice(0, 10), d), state.txnDate.slice(11));
const asOf = () => localIso(addDays(state.txnDate.slice(0, 10), 12), "09:00");
const rupees = (p) => p === undefined || p === null ? "—" :
  `₹${(p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const shortDate = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1];
  return `${Number(d)} ${month}${state.lang === "hi" ? "" : ` ${y}`}`;
};
const hi = () => state.lang === "hi";
const trStatus = (s) => hi() ? (STATUS_HI[s] || String(s).replace(/_/g, " ")) : String(s).replace(/_/g, " ");
const trGap = (g) => hi() ? (GAP_HI[g.id] || g.message) : g.message;
const trDeadline = (d) => hi() ? (DEADLINE_HI[d.id] || d.label) : d.label;
const trBankClass = (c) => (BANK_CLASS_I18N[c] ?? [c, c])[hi() ? 1 : 0];
const trBankStep = (s) => hi() ? (BANK_STEP_HI[s] || s) : s;
function trCondition(text) {
  if (!hi()) return text;
  if (CONDITION_HI[text]) return CONDITION_HI[text];
  let out = CONDITION_HI[text] || text;
  out = out.replace(/Reported to the bank within (\d+) calendar days/, (_, n) => `बैंक को ${n} कैलेंडर दिनों के भीतर रिपोर्ट किया गया`);
  out = out.replace(/Reported to 1930 \/ NCRP within (\d+) calendar days/, (_, n) => `1930 / NCRP को ${n} कैलेंडर दिनों के भीतर रिपोर्ट किया गया`);
  out = out.replace(/Reported within (\d+) working days of the bank's alert/, (_, n) => `बैंक अलर्ट से ${n} कार्यदिवसों के भीतर रिपोर्ट किया गया`);
  return out;
}
function trTrace(text) {
  if (!hi()) return text;
  return text
    .replace(/working days/g, "कार्यदिवस")
    .replace(/within=/g, "अंदर=")
    .replace(/uncertain=/g, "अनिश्चित=")
    .replace(/zero-liability window/g, "शून्य-देयता अवधि")
    .replace(/no report or alert recorded/g, "कोई रिपोर्ट या अलर्ट दर्ज नहीं")
    .replace(/no amount/g, "कोई राशि नहीं")
    .replace(/regimes:/g, "नियम-व्यवस्थाएँ:")
    .replace(/; true/g, "; हाँ").replace(/; false/g, "; नहीं")
    .replace(/true/g, "हाँ").replace(/false/g, "नहीं");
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
function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderI18n() {
  document.documentElement.lang = state.lang;
  document.body.classList.toggle("hi", hi());
  $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  $("#langToggleLabel").textContent = t("lang.switch");
  $("#langToggle").setAttribute("aria-label", t("lang.aria"));
  $("#uploadPreview").alt = t("intake.previewAlt");
  renderIntakeProgress();
  renderEventStamps();
  renderTimeline();
  renderGaps();
  if (state.extraction) renderProposal(state.extraction, true);
  if (state.bankResult) renderBankResult(state.bankResult);
  if (!$("#screen-packet").hidden) void renderPacket();
}
function setLang(next) {
  state.lang = next === "hi" ? "hi" : "en";
  try { localStorage.setItem(STORAGE_KEY, state.lang); } catch { /* storage may be unavailable */ }
  renderI18n();
}

function applyHelperMode() {
  if (!state.helper) return;
  $("#helperBanner").hidden = false;
  const ids = ["inAmount", "inDate", "inUtr", "inAlert", "inBank", "inAccount", "inHolder", "inUsed",
    "daySlider", "dayEarlier", "dayLater", "regimeToggle", "screenshotFile", "loadSynthetic",
    "extractFields", "ocrFields", "hindiText", "parseHindi", "bankReplyText", "bankSample",
    "analyseReply", "useSample", "toIntake", "toQuestions", "factsConfirmed"];
  ids.forEach((id) => { const el = $(`#${id}`); if (el) el.disabled = true; });
  $$('input[name="fault"], .tick, [data-timeline-view], [data-intake-mode]').forEach((el) => { el.disabled = true; });
}

const CHAPTER_FOR = {
  act: "act", intake: "intake", questions: "intake", timeline: "timeline",
  bank: "bank", gaps: "bank", packet: "packet", privacy: "packet",
};
function show(name) {
  $$(".screen").forEach((s) => { s.hidden = s.id !== `screen-${name}`; });
  $$(".bottomnav button").forEach((b) => b.classList.toggle("active", b.dataset.go === name));
  $$("[data-chapter]").forEach((c) => {
    c.classList.toggle("current", c.dataset.chapter === CHAPTER_FOR[name]);
    c.classList.toggle("passed", Boolean(CHAPTER_FOR[name]) &&
      Object.keys(CHAPTER_FOR).indexOf(c.dataset.chapter) < Object.keys(CHAPTER_FOR).indexOf(CHAPTER_FOR[name]));
  });
  document.body.dataset.screen = name;
  document.body.dataset.view = name === "act" ? "landing" : "workspace";
  window.scrollTo(0, 0);
  if (name === "timeline") renderTimeline();
  if (name === "gaps") renderGaps();
  if (name === "packet") void renderPacket();
}

function primaryPathway(result) {
  const ids = ["R2027.compensation", "R2017.limited_liability", "R2027.zero_liability.third_party",
    "R2017.zero_liability.third_party", "R2027.zero_liability.bank", "R2017.zero_liability.bank",
    "R2027.bank_policy", "R2017.bank_policy", "R2027.customer_liable", "R2017.customer_liable"];
  for (const id of ids) {
    const p = result.pathways.find((x) => x.id === id);
    if (p && p.status !== "not_applicable") return p;
  }
  return result.pathways.find((x) => x.status !== "guidance");
}
function verdictText(p) {
  const eligible = p.status === "likely" || p.status === "conditional";
  if (p.kind === "compensation" && !eligible) return [hi() ? "पात्र नहीं" : "Not eligible", "76T(1) — दोनों 5-दिन की रिपोर्टें ज़रूरी / both 5-day reports required"];
  if (p.kind === "limited_liability") return [eligible
    ? (hi() ? `सीमा लागू हो सकती है: ${rupees(p.amountPaise)}` : `Cap may apply: ${rupees(p.amountPaise)}`)
    : (hi() ? "स्थिति अनिश्चित" : "Uncertain"), p.cite];
  if (p.kind === "customer_liable") return [hi() ? "ग्राहक-देयता रास्ता" : "Customer-liability route", p.cite];
  if (eligible) return [hi() ? `लागू हो सकता है: ${rupees(p.amountPaise)}` : `May apply: ${rupees(p.amountPaise)}`, p.cite];
  return [hi() ? "अवधि बंद हो सकती है" : "Window may be closed", p.cite];
}

let renderedDay = state.day;
let renderedRegime = state.regime;
function renderTimeline() {
  const base = factsFor(state.baseDay);
  const moved = factsFor(state.day);
  const asOfNow = asOf();
  const baseResult = assess(base, asOfNow);
  const simResult = simulate(base, { reportedToBankAt: txnIso(state.day), reportedToNcrpAt: txnIso(state.day) }, asOfNow);
  const primary = state.timelineView === "sim" ? simResult : baseResult;
  const alternate = state.timelineView === "sim" ? baseResult : simResult;
  const p = primaryPathway(primary);
  if (!p) return;
  const [headline, sub] = verdictText(p);
  const prefix = state.timelineView === "sim" ? `${t("t.hypotheticalChip")} · ` : "";
  const v = $("#verdict");
  v.className = `verdict${["window_closed", "not_applicable", "unsupported"].includes(p.status) ? " closed" : ""}`;
  v.innerHTML = `<span class="amount">${esc(prefix + headline)}</span><span class="state">${esc(sub)} · ${esc(trStatus(p.status))}</span>`;
  if (state.day !== renderedDay || state.regime !== renderedRegime) {
    v.classList.add("updating");
    setTimeout(() => v.classList.remove("updating"), 240);
  }
  renderedDay = state.day;
  renderedRegime = state.regime;

  const diff = $("#diff");
  if (state.day !== state.baseDay) {
    const changes = (simResult.changes || []).map((c) =>
      `${c.id}: ${esc(trStatus(c.from))} → ${esc(trStatus(c.to))}`).join(" · ");
    diff.innerHTML = `${t("t.dayPrefix")} ${state.baseDay} → ${t("t.dayPrefix")} ${state.day}: ${changes || esc(t("t.sim.none"))}`;
  } else diff.textContent = "";

  $("#dayLabel").textContent = state.day;
  $("#regimePill").textContent = state.regime === "R2027"
    ? (hi() ? "2027 नियम" : "2027 rules") : (hi() ? "2017 नियम" : "2017 rules");
  $("#regimeToggle").textContent = state.regime === "R2027" ? t("t.switch") : t("t.switchBack");
  $("#daySlider").value = String(state.day);
  $("#dayReadout").textContent = `${t("t.dayPrefix")} ${state.day} / 10`;
  $("#dayEarlier").disabled = state.helper || state.day <= 0;
  $("#dayLater").disabled = state.helper || state.day >= 10;

  const span = 10;
  const pos = (day) => `${Math.max(0, Math.min(100, (day / span) * 100))}%`;
  $("#timelineMap").style.setProperty("--day-progress", pos(state.day));
  const windows = primary.deadlines.filter((d) => /report|limited/.test(d.id) && d.dueDate);
  $("#band").innerHTML = windows.map((d) => {
    const offset = (Date.parse(`${d.dueDate}T00:00:00Z`) - Date.parse(`${state.txnDate.slice(0, 10)}T00:00:00Z`)) / 86400000;
    return `<span class="window ${d.id.includes("limited") ? "amber" : ""}" style="left:${pos(0)};width:${Math.max(4, Math.min(100, (offset / span) * 100))}%" title="${esc(trDeadline(d))}">${esc(d.id.split(".")[1])} → ${d.dueDate}</span>`;
  }).join("");
  const pins = [
    { day: 0, label: hi() ? "लेनदेन" : "Fraud" },
    { day: state.day, label: hi() ? "1930 + बैंक" : "1930 + bank" },
    { day: 12, label: hi() ? "आज" : "Today" },
  ];
  $("#events").innerHTML = pins.map((pin) =>
    `<span class="pin ${pin.day <= 0 ? "edge-left" : pin.day >= 12 ? "edge-right" : ""}" style="left:${pos(pin.day)}" data-day="${pin.day}" role="button" tabindex="0"><b>${addDays(state.txnDate.slice(0, 10), pin.day)}</b>${esc(pin.label)}</span>`).join("");
  $$("#events .pin").forEach((pin) => {
    const jump = () => { if (!state.helper) { state.day = Number(pin.dataset.day); renderTimeline(); } };
    pin.onclick = jump;
    pin.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jump(); } };
  });

  renderMilestones(primary);
  renderOutcome(primary, p, headline, sub);
  renderComparison(simResult, baseResult, alternate);
  renderDeadlines(primary);
  renderNextActions(primary);

  $("#trace").innerHTML = primary.trace.map((x) =>
    `<div class="trace-row"><code>${esc(x.ruleId)} · ${esc(x.cite)}</code><br>${esc(trTrace(x.result))}</div>`).join("") +
    p.conditions.map((c) => `<div class="trace-row">${c.met === true ? "✓" : c.met === false ? "✗" : "?"} ${esc(trCondition(c.text))}${c.cite ? ` <code>${esc(c.cite)}</code>` : ""}</div>`).join("");
  $("#allPaths").innerHTML = `<div class="card all-paths-card"><h2>${t("t.paths")}</h2>` +
    primary.pathways.map((x) => `<div class="path-row"><span><b>${esc(x.id)}</b><br><small>${esc(x.cite)}</small></span><span class="status ${x.status}">${esc(trStatus(x.status))}${x.amountPaise !== undefined ? ` · ${rupees(x.amountPaise)}` : ""}</span></div>`).join("") + "</div>";
  // `moved` is kept in scope for future engine-driven comparisons of the scrubbed case.
  void moved;
}

function renderMilestones(result) {
  const alertDate = state.alertDate || (state.regime === "R2017" ? addDays(state.txnDate.slice(0, 10), 1) : "");
  const items = [
    { id: "txn", day: 0, label: t("milestone.txn"), note: `${rupees(state.amountPaise)} · ${esc(result.regimes[0]?.regime === "R2017" ? "2017" : "2027")}` },
    { id: "alert", day: alertDate ? 1 : null, label: t("milestone.alert"), note: alertDate ? shortDate(alertDate) : (hi() ? "नहीं मिला" : "not found") },
    { id: "report", day: state.day, label: t("milestone.report"), note: shortDate(txnIso(state.day)) },
    { id: "reply", day: null, label: t("milestone.reply"), note: state.bankResult ? trBankClass(state.bankResult.class) : (hi() ? "अभी नहीं" : "not yet") },
    { id: "plan", day: 12, label: t("milestone.plan"), note: hi() ? "तैयार" : "ready" },
  ];
  $("#milestoneGrid").innerHTML = items.map((item, i) =>
    `<button type="button" class="milestone ${state.selectedMilestone === item.id ? "active" : ""}" data-milestone="${item.id}" aria-pressed="${state.selectedMilestone === item.id}"><span class="milestone-dot">${i + 1}</span><strong>${esc(item.label)}</strong><span>${esc(item.note)}</span></button>`).join("");
  $$("#milestoneGrid .milestone").forEach((button) => {
    button.onclick = () => { state.selectedMilestone = button.dataset.milestone; renderMilestones(result); };
  });
  const selected = items.find((x) => x.id === state.selectedMilestone) || items[2];
  let detail = selected.note;
  if (selected.id === "report") {
    const d = result.deadlines.find((x) => /report/.test(x.id));
    detail = `${t("t.reportDay")} ${state.day} · ${addDays(state.txnDate.slice(0, 10), state.day)}` +
      (d ? ` · ${trDeadline(d)}: ${d.dueDate}` : "");
  } else if (selected.id === "alert") {
    detail = alertDate ? `${shortDate(alertDate)} · ${hi() ? "बैंक अलर्ट दर्ज" : "bank alert recorded"}` :
      (hi() ? "बैंक अलर्ट नहीं मिला। 2017 नियमों में यह समय महत्वपूर्ण है।" : "No bank alert time entered. It matters under the 2017 rules.");
  } else if (selected.id === "reply") {
    detail = state.bankResult ? `${trBankClass(state.bankResult.class)} · ${state.bankResult.cite}` :
      (hi() ? "अभी कोई बैंक जवाब वर्गीकृत नहीं किया गया।" : "No bank reply has been classified yet.");
  } else if (selected.id === "plan") {
    detail = hi() ? "केस पैकेट डेडलाइन और उद्धरणों के साथ तैयार है।" : "The case packet is ready with deadlines and citations.";
  }
  $("#milestoneDetail").innerHTML = `<strong>${esc(selected.label)}</strong> · ${esc(detail)}`;
}

function renderOutcome(result, p, headline, sub) {
  const conditions = p.conditions.slice(0, 4).map((c) =>
    `<li>${c.met === true ? "✓" : c.met === false ? "✗" : "?"} ${esc(trCondition(c.text))}</li>`).join("");
  const firstAction = result.gaps.find((g) => g.severity === "blocker");
  const next = firstAction ? trGap(firstAction) :
    (hi() ? "सबूत जाँचें और रिपोर्ट की पावती रखें।" : "Review the evidence and keep your report acknowledgement.");
  $("#outcomeCard").innerHTML =
    `<span class="chip ${state.timelineView === "sim" ? "chip-amber" : "chip-mint"}">${state.timelineView === "sim" ? t("t.hypotheticalChip") : t("t.currentChip")}</span>` +
    `<h3>${esc(headline)}</h3><p>${esc(sub)}</p>` +
    `<ul class="next-actions">${conditions}</ul>` +
    `<p class="next"><svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"/><circle cx="12" cy="12" r="3"/></svg><span>${esc(next)}</span></p>` +
    `<p class="guarantee margin-note">${esc(t("t.guarantee"))}</p>`;
}

function renderComparison(simResult, baseResult, alternate) {
  const changes = simResult.changes || [];
  const rows = changes.length ? changes.map((c) =>
    `<li><b>${esc(c.id)}</b> · ${esc(c.field === "status" ? (hi() ? "स्थिति" : "status") : (hi() ? "राशि" : "amount"))}: ${esc(c.field === "amountPaise" ? rupees(c.from) : trStatus(c.from))} → ${esc(c.field === "amountPaise" ? rupees(c.to) : trStatus(c.to))}</li>`).join("") :
    `<li>${esc(t("t.sim.none"))}</li>`;
  const altHead = verdictText(primaryPathway(alternate) || primaryPathway(baseResult))[0];
  $("#simBox").innerHTML = `<h3>${t("t.sim.title")}</h3><p class="hint">${t("t.sim.desc")}</p>` +
    `<ul class="next-actions">${rows}</ul>` +
    `<p class="margin-note">${hi() ? "तुलना:" : "Comparison:"} ${esc(altHead)}</p>`;
}

function renderDeadlines(result) {
  $("#deadlineList").innerHTML = result.deadlines.filter((d) => d.dueDate).map((d) =>
    `<li><span><b>${esc(trDeadline(d))}</b><br><small>${d.dueDate}${d.approximate ? (hi() ? " · अनुमानित" : " · approximate") : ""}</small></span>` +
    `<span class="chip ${d.state === "met" ? "chip-mint" : d.state === "missed" ? "chip-red" : "chip-amber"}">${esc(trStatus(d.state))}</span></li>`).join("");
}
function renderNextActions(result) {
  const actions = result.gaps.filter((g) => g.severity === "blocker" || g.severity === "important").map((g) => trGap(g));
  const p = primaryPathway(result);
  if (p) p.conditions.filter((c) => c.met !== true).slice(0, 3).forEach((c) => actions.push(trCondition(c.text)));
  $("#nextActions").innerHTML = (actions.length ? actions : [t("t.noActions")])
    .map((a) => `<li>${esc(a)}</li>`).join("");
}
function renderGaps() {
  const result = assess(factsFor(state.baseDay), asOf());
  $("#gapList").innerHTML = result.gaps.map((g) =>
    `<li class="${g.severity === "blocker" ? "" : "ok"}"><b>${esc(trGap(g))}</b><span>${esc(g.id)} · ${esc(g.severity === "blocker" ? t("g.blocker") : g.severity === "important" ? t("g.important") : t("g.info"))}</span></li>`).join("") ||
    `<li class="ok"><b>${t("g.allSet")}</b></li>`;
}

async function renderPacket() {
  const facts = factsFor(state.baseDay);
  const result = assess(facts, asOf());
  const p = primaryPathway(result);
  const [headline, sub] = verdictText(p);
  const deadlines = result.deadlines.filter((d) => d.dueDate).map((d) => `- ${trDeadline(d)}: ${d.dueDate} (${d.cite})`).join("\n");
  const text = `${hi() ? "बैंक शिकायत" : "BANK COMPLAINT"}\n${"=".repeat(40)}\n` +
    `${hi() ? "प्राप्तकर्ता" : "To"}: ${hi() ? "बैंक ग्राहक सेवा / शिकायत अधिकारी" : "Bank customer service / grievance officer"}\n` +
    `${hi() ? "विषय" : "Subject"}: ${hi() ? "अनधिकृत लेनदेन — क्षतिपूर्ति / शून्य देयता के लिए आवेदन" : "Unauthorised transaction — claim under RBI rules"}\n\n` +
    `${hi() ? "मेरी स्थिति" : "My position under the applicable RBI rules"}: ${headline}\n${sub}\n\n` +
    `${hi() ? "तथ्य" : "Facts"}: ${facts.transactions[0].occurredAt} · ${rupees(facts.transactions[0].amountPaise)} · UTR ${facts.utr || facts.transactions[0].id}\n` +
    `${hi() ? "फ़ील्ड स्रोत" : "Field source"}: ${state.extractionConfirmed ? (hi() ? "उपयोगकर्ता ने सुझाव पुष्टि किए" : "user-confirmed suggestions") : (hi() ? "मैन्युअल प्रविष्टि" : "manual entry")}\n` +
    `${hi() ? "बैंक को सूचना" : "Reported to bank"}: ${facts.reportedToBankAt}\n1930 / NCRP: ${facts.reportedToNcrpAt} · ACK ${facts.ncrpAckNumber}\n\n` +
    `${hi() ? "समय सीमा" : "Deadlines"}:\n${deadlines}\n\n` +
    `${hi() ? "अनुरोध" : "Request"}: ${hi() ? "उपरोक्त RBI पैराग्राफ के अनुसार निर्णय दें; अस्वीकार का कारण लिखें।" : "Decide under the cited RBI paragraphs and give written reasons for any rejection."}\n\n` +
    `${hi() ? "यह दस्तावेज़ वापस ऐप ने बनाया है; यह कानूनी सलाह नहीं है और वापसी की गारंटी नहीं देता।" : "Prepared with Wapas; not legal advice and not a refund guarantee."}\n`;
  $("#packetPreview").innerHTML = `<pre class="packet" id="packetText"></pre>`;
  $("#packetText").textContent = text;
  $("#packetPreview").classList.add("generating");
  setTimeout(() => $("#packetPreview")?.classList.remove("generating"), 340);
  const bytes = new TextEncoder().encode(JSON.stringify(facts));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  $("#hashInfo").textContent = `SHA-256 (evidence index): ${hex.slice(0, 32)}…`;
  $("#printPacket").onclick = () => window.print();
  $("#downloadIcs").onclick = () => {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wapas//Case//EN"];
    result.deadlines.filter((d) => d.dueDate).forEach((d, i) => {
      lines.push("BEGIN:VEVENT", `UID:wapas-${i}@local`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
        `DTSTART;VALUE=DATE:${d.dueDate.replace(/-/g, "")}`, `SUMMARY:${trDeadline(d).replace(/,/g, "\\,")}`, "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar" }));
    a.download = "wapas-reminders.ics";
    a.click();
    URL.revokeObjectURL(a.href);
  };
}

/* Intake: on-device files, explicit proposals and honest feedback. */
const EXTRACT_FIELDS = ["utr", "amount_paise", "txn_at", "payee_vpa", "bank", "app"];
const SYNTHETIC_PROPOSALS = {
  fields: { utr: "UPIREF123456789", amount_paise: 1850000, txn_at: "2027-01-10T10:00",
    payee_vpa: "synthetic-payee@upi", bank: "commercial", app: "UPI" },
  confidence: { utr: 0.95, amount_paise: 0.92, txn_at: 0.9, payee_vpa: 0.75, bank: 0.7, app: 0.8 },
  warnings: ["synthetic.fixture", "check.payee_vpa", "check.bank"],
};
const FIELD_LABEL_HI = {
  utr: "UTR / संदर्भ", amount_paise: "राशि (पैसे)", txn_at: "लेनदेन का समय",
  payee_vpa: "प्राप्तकर्ता VPA", bank: "बैंक", app: "ऐप",
};

function setStatus(message, busy = false) {
  $("#uploadStatusText").textContent = message;
  $("#ocrSpinner").hidden = !busy;
}
function renderIntakeProgress() {
  const checks = [
    Number(String($("#inAmount").value).replace(/[^\d]/g, "")) > 0,
    Boolean($("#inDate").value),
    Boolean($("#inUtr").value.trim()),
    $("#factsConfirmed").checked,
  ];
  const done = checks.filter(Boolean).length;
  $("#intakeProgressText").textContent = hi()
    ? `सबूत · ${done} में से 4 जाँचे गए`
    : `Evidence · ${done} of 4 checked`;
  $("#intakeProgressBar").style.width = `${done * 25}%`;
  $("#missingNotice").hidden = Boolean(state.alertDate || $("#inAlert").value);
}
async function setUpload(file, synthetic = false) {
  if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) { setStatus(t("intake.noFile")); return; }
  const bytes = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const preview = $("#uploadPreview");
  if (preview.dataset.url) URL.revokeObjectURL(preview.dataset.url);
  const url = URL.createObjectURL(file);
  preview.src = url;
  preview.dataset.url = url;
  preview.hidden = false;
  $("#uploadPreviewRow").hidden = false;
  $("#uploadMeta").textContent = `${file.name} · ${file.size} bytes · SHA-256 ${hex.slice(0, 24)}…`;
  state.upload = { name: file.name, type: file.type, size: file.size, sha256: hex, file, synthetic };
  state.extraction = null;
  state.extractionConfirmed = false;
  $("#extractResult").replaceChildren();
  renderIntakeProgress();
  setStatus(t("intake.imageReady"));
}
function loadSyntheticSample() {
  const canvas = document.createElement("canvas");
  canvas.width = 560; canvas.height = 240;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#05603E"; ctx.font = "bold 26px sans-serif";
  ctx.fillText("SYNTHETIC SAMPLE — NOT A REAL PAYMENT", 20, 38);
  ctx.fillStyle = "#101828"; ctx.font = "22px sans-serif";
  ctx.fillText("UTR: UPIREF123456789", 20, 90);
  ctx.fillText("Amount: Rs 18,500", 20, 130);
  ctx.fillText("Date: 2027-01-10 10:00", 20, 170);
  ctx.fillText("Payee: synthetic-payee@upi", 20, 210);
  canvas.toBlob((blob) => {
    const file = new File([blob], "synthetic-sample.png", { type: "image/png" });
    try {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      $("#screenshotFile").files = transfer.files;
    } catch { /* state.upload is enough when DataTransfer is unavailable */ }
    void setUpload(file, true);
  }, "image/png");
}
function emptyProposal() {
  return {
    fields: Object.fromEntries(EXTRACT_FIELDS.map((k) => [k, null])),
    confidence: Object.fromEntries(EXTRACT_FIELDS.map((k) => [k, 0])),
    warnings: EXTRACT_FIELDS.map((k) => `manual.${k}`),
  };
}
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
    const value = Number(amount[1].replaceAll(",", ""));
    if (Number.isFinite(value) && value > 0 && value <= 10000000) {
      f.amount_paise = Math.round(value * 100); c.amount_paise = 0.85;
    }
  }
  const vpa = text.match(/[\w.\-]+@[\w.\-]+/);
  if (vpa) { f.payee_vpa = vpa[0].replace(/[.\-]+$/, ""); c.payee_vpa = 0.8; }
  const iso = text.match(/\b(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})\b/);
  const date = iso || text.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})(?:[,\s]+(\d{1,2}:\d{2}))?/);
  if (iso) { f.txn_at = `${iso[1]}T${iso[2]}`; c.txn_at = 0.75; }
  else if (date) {
    const months = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
    const month = months[date[2].slice(0, 3).replace(/^./, (x) => x.toUpperCase())];
    if (month) { f.txn_at = `${date[3]}-${month}-${date[1].padStart(2, "0")}T${date[4] ?? "00:00"}`; c.txn_at = 0.7; }
  }
  const bank = text.match(/\b(HDFC|ICICI|SBI|Axis|Kotak|Yes\s+Bank|IndusInd)\b/i);
  if (bank) { f.bank = "commercial"; c.bank = 0.6; }
  const app = text.match(/\b(GPay|PhonePe|Paytm|BHIM)\b/i);
  if (app) { f.app = app[1]; c.app = 0.7; }
  proposal.warnings = [...EXTRACT_FIELDS.map((k) => `ocr.check.${k}`), "ocr.untrusted.proposals"];
  return proposal;
}
function renderProposal(proposal, preserve = false) {
  if (preserve) {
    EXTRACT_FIELDS.forEach((key) => {
      const input = $(`[data-extract-field="${key}"]`);
      if (input) proposal.fields[key] = input.value.trim() || null;
    });
  }
  state.extraction = proposal;
  state.extractionConfirmed = preserve ? state.extractionConfirmed : false;
  const box = $("#extractResult");
  box.replaceChildren();
  const card = makeEl("div", "card field-card");
  card.append(makeEl("h2", "", t("intake.suggestions")));
  for (const key of EXTRACT_FIELDS) {
    const wrap = makeEl("div", "extract-field");
    const head = makeEl("span", "extract-field-head");
    head.append(makeEl("b", "", hi() ? (FIELD_LABEL_HI[key] || key) : key), document.createTextNode(" "),
      makeEl("span", "confidence", `confidence ${Number(proposal.confidence[key] ?? 0).toFixed(2)}`));
    wrap.append(head);
    const label = makeEl("label", "form-field");
    label.append(makeEl("span", "", hi() ? (FIELD_LABEL_HI[key] || key) : key));
    const input = makeEl("input");
    input.dataset.extractField = key;
    input.type = key === "amount_paise" ? "number" : key === "txn_at" ? "datetime-local" : "text";
    input.value = proposal.fields[key] ?? "";
    input.min = key === "amount_paise" ? "1" : "";
    if (state.helper) input.disabled = true;
    input.oninput = () => { proposal.fields[key] = input.value.trim() || null; };
    label.append(input);
    wrap.append(label);
    card.append(wrap);
  }
  const warnings = makeEl("ul", "warning-list");
  for (const warning of proposal.warnings) warnings.append(makeEl("li", "", warning));
  card.append(warnings);
  card.append(makeEl("p", "hint", t("intake.referenceOnly")));
  const confirm = makeEl("button", "button primary btn btn-primary", t("intake.confirmFields"));
  confirm.id = "confirmFields";
  confirm.type = "button";
  const nothingSuggested = EXTRACT_FIELDS.every((key) => !proposal.fields[key]);
  confirm.disabled = state.helper || nothingSuggested;
  if (nothingSuggested) confirm.textContent = t("intake.fillManually");
  confirm.onclick = confirmFields;
  card.append(confirm);
  box.append(card);
}
async function suggestFields(useOcr = false) {
  if (!state.upload) { setStatus(t("intake.noFile")); return; }
  if (useOcr) {
    setStatus(t("intake.ocrWorking"), true);
    try {
      renderProposal(proposalsFromOcr(await browserOcr(state.upload.file)));
      setStatus(t("intake.ocrDone"));
    } catch {
      renderProposal(emptyProposal());
      setStatus(t("intake.ocrFail"));
    }
    return;
  }
  setStatus(t("intake.working"), true);
  await new Promise((resolve) => setTimeout(resolve, 30));
  const proposal = state.upload.synthetic ? SYNTHETIC_PROPOSALS : emptyProposal();
  renderProposal(proposal);
  setStatus(state.upload.synthetic ? t("intake.syntheticResult") : t("intake.noModel"));
}
async function parseHindiText() {
  const text = $("#hindiText").value;
  if (!text.trim()) { setStatus(t("intake.noFile")); return; }
  setStatus(t("intake.working"), true);
  try {
    const res = await fetch("intake", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`intake ${res.status}`);
    renderProposal(await res.json());
    setStatus(t("intake.read"));
  } catch {
    renderProposal(emptyProposal());
    setStatus(t("intake.readFail"));
  }
}
function confirmFields() {
  const values = Object.fromEntries(EXTRACT_FIELDS.map((key) =>
    [key, $(`[data-extract-field="${key}"]`)?.value?.trim() ?? ""]));
  const amount = Number(values.amount_paise);
  if (Number.isFinite(amount) && amount > 0) $("#inAmount").value = String(Math.round(amount / 100));
  if (values.txn_at) $("#inDate").value = values.txn_at;
  if (values.utr) $("#inUtr").value = values.utr;
  const bankSelect = $("#inBank");
  if (values.bank && [...bankSelect.options].some((o) => o.value === values.bank)) bankSelect.value = values.bank;
  state.extractionConfirmed = true;
  state.extraction = { ...state.extraction, fields: values, user_confirmed: true };
  $("#factsConfirmed").checked = true;
  renderIntakeProgress();
  setStatus(t("intake.confirmed"));
}
function setIntakeMode(mode) {
  state.intakeMode = mode;
  $$("[data-intake-mode]").forEach((b) => {
    const active = b.dataset.intakeMode === mode;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  $$("[data-intake-panel]").forEach((p) => { p.hidden = p.dataset.intakePanel !== mode; });
}

/* Bank reply: classification stays canonical; presentation follows language. */
function renderBankResult(result) {
  state.bankResult = result;
  const out = $("#bankReplyOut");
  out.replaceChildren();
  const card = makeEl("div", "bank-result");
  const label = makeEl("div", "class", trBankClass(result.class));
  label.dataset.class = result.class;
  card.append(label);
  card.append(makeEl("p", "", `${t("b.bankDecides")} ${result.deadline ? `${t("b.deadline")} ${result.deadline}` : t("b.noDeadline")} · ${result.cite}`));
  const steps = makeEl("ol");
  for (const step of result.next_steps) steps.append(makeEl("li", "", trBankStep(step)));
  card.append(steps);
  out.append(card);
}
function analyseReply() {
  const text = $("#bankReplyText").value;
  if (!text.trim()) {
    state.bankResult = null;
    $("#bankReplyOut").replaceChildren(makeEl("p", "hint", t("b.empty")));
    renderMilestones(assess(factsFor(state.baseDay), asOf()));
    return;
  }
  renderBankResult(classifyBankReply(text, factsFor(state.baseDay), asOf()));
  renderMilestones(assess(factsFor(state.baseDay), asOf()));
}
function renderEventStamps() {
  const el = $("#eventStamps");
  if (!el) return;
  el.textContent = Object.entries(state.events).filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${String(v).slice(11, 19)} UTC`).join(" · ");
}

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
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ invite }),
      });
      if (!res.ok) throw new Error(`exchange failed (${res.status})`);
      const session = await res.json();
      state.helper = true;
      state.helperToken = session.token;
      state.helperScope = session.scope;
    } catch {
      const banner = $("#helperBanner");
      banner.textContent = hi()
        ? "सहायक लिंक अमान्य या समाप्त हो गया है। Owner से नया लिंक माँगें।"
        : "Helper link is invalid or expired. Ask the owner for a new link.";
      banner.hidden = false;
    }
  }
  history.replaceState(null, "", location.pathname + location.search);
}

/* Wiring */
$$("[data-go]").forEach((b) => {
  b.onclick = (e) => { e.preventDefault(); show(b.dataset.go); };
});
$("#toIntake").onclick = () => show("intake");
$$("[data-intake-mode]").forEach((b) => { b.onclick = () => setIntakeMode(b.dataset.intakeMode); });
$("#inAmount").oninput = renderIntakeProgress;
$("#inDate").oninput = renderIntakeProgress;
$("#inUtr").oninput = renderIntakeProgress;
$("#inAlert").oninput = renderIntakeProgress;
$("#factsConfirmed").onchange = renderIntakeProgress;
$("#toQuestions").onclick = () => {
  const amt = Number(String($("#inAmount").value).replace(/[^\d]/g, ""));
  if (Number.isFinite(amt) && amt > 0) state.amountPaise = amt * 100;
  const dt = $("#inDate").value;
  if (dt) state.txnDate = dt;
  const alert = $("#inAlert").value;
  state.alertDate = alert;
  state.utr = $("#inUtr").value || state.utr;
  show("questions");
};
$("#useSample").onclick = () => {
  $("#inAmount").value = "18500";
  $("#inDate").value = "2027-01-10T10:00";
  $("#inUtr").value = "UPIREF123456789";
  $("#inAlert").value = "";
  renderIntakeProgress();
};
$("#toTimeline").onclick = () => {
  state.bankCategory = $("#inBank").value;
  state.accountType = $("#inAccount").value;
  state.holderType = $("#inHolder").value;
  const used = $("#inUsed").value;
  state.usedBefore = used === "null" ? null : used === "true";
  state.fault = $("input[name=fault]:checked")?.value ?? "unknown";
  show("timeline");
};
$$("[data-timeline-view]").forEach((b) => {
  b.onclick = () => {
    state.timelineView = b.dataset.timelineView;
    $$("[data-timeline-view]").forEach((x) => {
      const active = x === b;
      x.classList.toggle("active", active);
      x.setAttribute("aria-pressed", String(active));
    });
    renderTimeline();
  };
});
const setDay = (day) => { if (!state.helper) { state.day = Math.max(0, Math.min(10, day)); renderTimeline(); } };
$("#daySlider").oninput = (e) => setDay(Number(e.target.value));
$("#dayEarlier").onclick = () => setDay(state.day - 1);
$("#dayLater").onclick = () => setDay(state.day + 1);
$("#regimeToggle").onclick = () => {
  state.regime = state.regime === "R2027" ? "R2017" : "R2027";
  state.txnDate = state.regime === "R2027" ? "2027-01-10T10:00" : "2026-12-31T10:00";
  state.alertDate = state.regime === "R2017" ? "2027-01-01T10:00" : "";
  renderTimeline();
};
$("#showTrace").onclick = () => { $("#traceBox").open = !$("#traceBox").open; };
$("#toBank").onclick = () => show("bank");
$("#bankSample").onclick = () => { $("#bankReplyText").value = "We reject the claim because the OTP was shared."; };
$("#analyseReply").onclick = analyseReply;
$("#bankToGaps").onclick = () => show("gaps");
$("#toGaps").onclick = () => show("gaps");
$("#toPacket").onclick = () => show("packet");
$("#loadSynthetic").onclick = loadSyntheticSample;
$("#extractFields").onclick = () => { void suggestFields(); };
$("#ocrFields").onclick = () => { void suggestFields(true); };
$("#parseHindi").onclick = () => { void parseHindiText(); };
$("#screenshotFile").onchange = (e) => { void setUpload(e.target.files?.[0]); };
$("#resetCase").onclick = () => location.reload();
$("#langToggle").onclick = () => setLang(hi() ? "en" : "hi");
$$(".tick").forEach((b) => {
  b.onclick = () => {
    const key = b.dataset.event;
    state.events[key] = new Date().toISOString();
    b.classList.add("done");
    renderEventStamps();
  };
});
const drop = $("#uploadDrop");
drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("dragging"); });
drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
drop.addEventListener("drop", (e) => {
  e.preventDefault();
  drop.classList.remove("dragging");
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  try {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    $("#screenshotFile").files = transfer.files;
  } catch { /* state.upload is enough */ }
  void setUpload(file);
});

void initHelper().finally(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "hi" || saved === "en") state.lang = saved;
  } catch { /* storage may be unavailable */ }
  applyHelperMode();
  renderI18n();
  show(state.helper ? "timeline" : "act");
  const revealables = $$(".reveal-on-scroll");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => el.classList.add("in-view"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("in-view"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    revealables.forEach((el) => observer.observe(el));
  }
});
