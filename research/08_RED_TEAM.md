# 08 — Independent red-team review (C01 / C02 / C03)

Sources: RBI extract, `evidence.jsonl`, 8 searches (R-001 to R-008 in `agent_outputs/R_evidence.jsonl`). [F] fact, [I] inference, [H] hypothesis.

---

## C01 "Wapas": fraud-recovery rights engine

**Nearest existing solutions**
1. The Paytm, Moneyview and Upstox explainer blogs, plus the RTI Wiki recovery guides, e.g. https://righttoinformation.wiki/cyber/upi-fraud-complaint. Static (R-001).
2. Police WhatsApp chatbots such as Surat "Cyber Mitra" (https://cyberpeace.org/resources/blogs/cyber-mitra-ai-chatbot-launched-by-surat-police) and the Bhandara Cyber Bot. They give guidance and route reports. I found no evidence that they draft bank letters (R-005).
3. CyberBridge AI (https://musaletejas.github.io/cyberbridge-ai). Unverified claims (R-006).

In 3 targeted searches I found no app that computes RBI liability or compensation, or that auto-drafts a bank complaint citing paragraphs [I]. The gap looks real, but the search was shallow.

| Attack | Sev | Evidence | Mitigation | Residual |
|---|---|---|---|---|
| **The 1 Jan 2027 start date.** Every real fraud before Demo Day (17 Dec) falls under the 2017 circular, so the headline ₹25k compensation is claimable by nobody today. | High (not fatal) | [F] Extract para 3(2): applies to EBTs "on or after January 1, 2027". [F] No deferral found as of Nov 2026 (R-002) | Pick the regime by transaction date. Demo two cases: a Dec 2026 transaction under 2017 rules and a Jan 2027 one labelled "in force in 15 days". Pitch it as "the rules change in 2 weeks and nobody's tooling knows" | Judges may still call it forward-looking. The timeliness also works as a hook |
| **Under the 2017 regime most UPI scams are customer-authorised push payments, which are not covered.** The honest verdict for most victims today is "no liability protection, go for a freeze via 1930" | High | [F] D-005 (2017 circular covers unauthorised transactions). Secondary sources agree on the authorised-payment exclusion (R-001) | Make the freeze/Money Restoration Module path (X-007) a first-class output, not a footnote. The 2027 rules explicitly cover coercion (4(15A)) | The value before 2027 is mostly checklists and letters |
| **Wrong-scope banks.** The 2026 Directions exclude small finance banks, payments banks, RRBs and local area banks, and cooperative banks are not in scope either | Med | [F] Extract header. Press reports conflict on this (R-002) | Ask for bank type. Show "unsupported, check your bank's policy" for out-of-scope banks | India Post Payments Bank and Airtel Payments Bank users get a weak verdict |
| **Legal-advice liability.** A wrong "you are entitled" verdict leads a victim to skip the right action | High | [F] The bank classifies the case and carries the burden of proof (76K). Negligence is defined broadly (4(20C)), so OTP sharing counts as negligence | Say "likely category X, the bank decides". Include a disclaimer and cite the paragraph for every rule. The engine is deterministic and the LLM never makes the verdict | Moderate. The output is self-help drafting, not representation [I] |
| **PII from bank screenshots** (name, account, UPI ID, balance) | High | [I] DPDP Act consent duties | Extract, then delete the image (S3 lifecycle of 0–1 day, or never upload and run OCR in the browser). Store only the case fields with KMS. Offer a no-login mode with a magic link | Low if images are never retained |
| **AI extraction is wrong** (wrong UTR, amount or time), so the clock is wrong | Med | [I] | The user confirms every extracted field. A manual-entry form is the primary path | Low |
| **Reminders.** SNS SMS to India needs a DLT-registered sender ID, which is not feasible in 24h. SES starts in sandbox | Med | [I] Known AWS India SMS constraint | Use EventBridge Scheduler to trigger SES email to verified addresses, plus a downloadable `.ics` with the 5-day and 45-day deadlines | Email reach is low for the target users |
| **Bank still decides, so is the benefit measurable?** | Med | [F] 45-day cap (76Q). [F] 12.64 lakh UPI fraud incidents in FY25 (A-001) | Measure what the tool controls: time to a complete complaint, and the share of cases filed inside the 5-day window | Outcome impact can't be shown in the demo |
| **"Free Tier" vs Bedrock or Textract** | Med | 00_COMPETITION discrepancy 3 | The rule engine plus templates work without Bedrock. Bedrock is optional and only phrases the extraction and letter | Low |
| **Live demo:** OCR fails on stage, or the venue Wi-Fi drops | Med | — | Pre-loaded sample case, manual form, and a 2-minute "demo clock" for the reminders | Low |

**Is it useful without the most expensive feature (Bedrock)?** Yes, completely. **Can students build it in 24–30h?** Yes, it is mostly rules and templates. **Can judges reproduce it?** Yes, if the golden-case table is published.

**FATAL BLOCKER: No.** The date is a framing problem, not a blocker.

**Top revision:** Ship it as a *regime-aware* engine. Publish a golden test table of about 20 cases (date × bank type × fault category → verdict + paragraph) that judges can run. Do OCR with zero image retention. Make the 1930/money-restoration freeze path the default output for pre-2027 authorised scams.

---

## C02 "Atka": DBT/scholarship payment-failure diagnoser

**Nearest existing solutions**
1. NPCI BASE "Get Aadhaar Mapped Status" plus myAadhaar bank-seeding status (https://www.npci.org.in/what-we-do/nach/faqs/customers). This is the **official, authoritative** check, done with an OTP in about a minute (R-003).
2. PFMS "Know Your Payment" (https://pfms.nic.in), which returns the actual failure reason (R-003).
3. Buddy4Study guides, e.g. https://www.buddy4study.com/article/check-aadhaar-seeding-status-npci-mapper, and the CareerIndia and RTI Wiki failure guides (R-003).

| Attack | Sev | Evidence | Mitigation | Residual |
|---|---|---|---|---|
| **A simpler, authoritative alternative exists.** The real cause can be read from BASE and PFMS, while Atka guesses from documents | High | [F] R-003. [F] Mapper issue is the fix-at-bank cause (A-007, D-012) | Reposition: read the PFMS/BASE screenshot, map the reason code to the exact fix, the letter and the office | Then it borders on the "mere aggregation" gate |
| **Aadhaar storage.** OCR of Aadhaar images and storing the number is legally fraught (Aadhaar Act and its data-vault expectations) | High | [I] | Mask to the last 4 digits client-side and never persist the image | Judges will ask, so it needs a crisp answer |
| **Cross-script name match is probabilistic** (false "match" means false comfort) | Med | [H] | Show a confidence score and character diff, and say "verify at branch" | Med |
| **Timing.** The NSP 2026-27 institute-verification window closed on 15 Nov, so "prevent rejection before submission" has no live cycle | Med | [F] A-004 | Target the payment-failure fix, which is still live | Med |
| **Weak impact numbers.** The ministry keeps no count of pending payments | Med | [F] A-003, A-005, A-006 (press) | Use the PM-Kisan/PFMS failure annexures | Impact evidence stays soft |
| **Live demo:** Devanagari OCR on a phone photo of a passbook | Med | [I] | Use pre-loaded samples | Med |

**Is it novel?** Only the cross-script matching is, and it is a small feature. **Useful without OCR/Bedrock?** Yes, as a reason-code lookup, which shows how thin the core is. **Buildable?** Yes.

**FATAL BLOCKER: No**, but it is closest to the aggregation and privacy rejection gates.

**Top revision:** Drop identity-document OCR. Take the PFMS/BASE status as input, then produce a deterministic reason-code → fix plan, a pre-filled bank mapper/seeding request and the institute letter. Add a name-variant checker (Devanagari↔Latin) as the one novel piece, using masked inputs only.

---

## C03 "Hisaab": voice wage ledger leading to a wage-claim packet

**Nearest existing solutions**
1. Employer-side attendance and payroll apps: WorkPe (https://play.google.com/store/apps/details?id=com.msm.WorkPe), ShramSetu, HajariBook and The Hajiri App (R-007).
2. Dhiyo/Sheesha voice employer reviews (https://theprint.in/ani-press-releases/dhiyo-launches-indias-1st-workplace-and-salary-transparency-platform-for-blue-collar-workers/827704) (R-008).
3. GigSaathi wage-transparency research (https://solve.mit.edu/solutions/85771) (R-008).

I found no worker-side voice ledger that produces a claim packet [I].

| Attack | Sev | Evidence | Mitigation | Residual |
|---|---|---|---|---|
| **Adoption.** A low-literacy worker has to log every day, needs a smartphone and data, and must keep the habit | High | [F] App-attendance glitches and connectivity woes in MGNREGA (R-007 context). [H] Habit decay | One-tap voice note, offline PWA queue, Polly read-back. NGO/union-assisted use | High, and unprovable in 24h |
| **Evidentiary weight.** A self-recorded log against the employer's word; employers won't click the confirm link | High | [I] Code on Wages claim before an authority, with a 3-year limit (D-011) | Timestamped, hash-chained entries plus optional witness/co-worker voice confirmation. Don't use QLDB (end of support): use DynamoDB plus a hash chain | Med |
| **Minimum-wage data** is per state × zone × skill, with VDA revised twice a year, so computations go wrong | High | [I] | One state, one sector, with a dated source table shown in the UI | Low if scoped |
| **Transcribe Indic coverage and noise.** Live voice in a noisy finals hall | High (demo) | [I] Verify per-language support | Hindi only, plus a pre-recorded audio fallback | Med |
| **Measurable benefit** (₹ recovered) can't be shown | Med | [F] A-023: 86.4% have no written contract (press survey) | Show ₹ owed computed vs minimum wage | Med |
| **Privacy:** voice biometrics plus employer names | Med | [I] | Short retention of audio, keep the transcript only | Low |

**Is it novel?** Moderately. **Is it a wrapper?** Partly: Transcribe, then extraction, then a table. **Buildable?** Yes if scoped to Hindi and one state.

**FATAL BLOCKER: No**, but adoption and evidentiary value are the weakest of the three.

**Top revision:** Cut the employer confirmation and multi-language scope. Build Hindi-only with an offline-first PWA, one state's dated minimum-wage table and a hash-chained ledger. Make the claim packet the visible output.

---

## Independent ranking

1. **C01 Wapas.** It has a primary-source legal anchor that changes on 1 Jan 2027, plus deterministic, testable logic (strong on Working Build and Innovation). The pain is large (12.64 lakh UPI incidents in FY25) and it works without the costly AI. Its risks (the date, the authorised-payment gap, PII) can be mitigated by framing and design.
2. **C03 Hisaab.** It has the best story and an apparent white space. But nothing inside the hackathon can show that adoption or the evidence would hold up, and the live voice demo is fragile.
3. **C02 Atka.** The problem is real, but free official tools (BASE, PFMS) already give the authoritative diagnosis. What remains is close to aggregation, and it carries Aadhaar handling risk.

---
## Coordinator corrections (post-review)
- **"Wrong-scope banks" attack downgraded from Med to Low.** RBI's 24 Jun 2026 press release (X-003, primary) issued *parallel* Third/Second Amendment Directions for Small Finance Banks, Payments Banks, Local Area Banks, RRBs, Urban Co-operative Banks and Rural Co-operative Banks, all effective 1 Jan 2027. The exclusion in the commercial-bank text only marks scope, because those banks have their own directions. Residual risk: only the commercial-bank text was read first-hand. Paragraph numbering may differ in the other variants, so the engine should cite the direction name per bank type, and the identical-content assumption needs verifying.
- The pre-2027 push-payment gap (most UPI scams fall outside 2017 zero liability) is **accepted**. P0 routes pre-2027 negligent cases to the 1930/NCRP freeze and the I4C restoration path (X-007), not to a liability claim.
