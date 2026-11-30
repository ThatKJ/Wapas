# Judge Q&A — core 50 questions plus finals additions

Use these as preparation, not as a script to recite. Short answers first; expand only if asked. The core 50 are grouped by topic; the finals additions at the end cover the three-minute demo, the two-minute interactive challenge and harder follow-ups.

---

## Spoken answers for the finals

### 15-second explanation

“When UPI money is stolen, the 1930 helpline can freeze it — but then victims are on their own with rules, deadlines and bank replies. Wapas turns one sentence like ‘I lost 10k yesterday’ into an immediate, rule-based recovery plan, and tells you when your evidence disagrees in a way that changes what you can claim.”

### 30-second elevator pitch

See `07_THREE_MINUTE_DEMO_SCRIPT.md` (kept in one place so it cannot drift). The live-build numbers quoted there must come from the latest `artifacts/live_aws_report.json` produced after the approved redeploy; until then, quote only the local results.

Use `wapas/artifacts/live_aws_report.json`, `wapas/artifacts/live_features_report.json` and `wapas/artifacts/local_verification.txt` if asked to substantiate the numbers.

---

## Product, policy and domain

### 1. Why not just ask a large language model for the answer?
Because a bank-recovery answer depends on dates, bank categories, account types and uncertainty. A language model can sound confident while changing a deadline or inventing a citation. Wapas keeps models out of the decision path; the answer comes from a versioned deterministic engine with fixtures, invariants and a trace.

### 2. Are you promising that the user will get money back?
No. The product explicitly says the bank decides. Pathways are labelled `likely`, `conditional`, `window_closed`, `not_applicable`, `guidance` or `unsupported`; none is a refund guarantee.

### 3. Is this legal advice?
No. The packet says it is prepared with Wapas, is not legal advice, and does not guarantee recovery. The app gives procedural information and citations from the modelled RBI sources; the person must verify facts and file the complaint.

### 4. Which regulations did you implement?
RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18 (paras 6, 7, 9, 10 and Table 1) and the RBI Commercial Banks – Responsible Business Conduct Third Amendment Directions, 2026 (paras 76K–76T, effective for EBTs on or after 1 Jan 2027). The engine contract records exact interpretation choices.

### 5. What is the limit of that regulatory coverage?
Paragraph numbering is verified only for commercial banks. Parallel directions exist for other regulated entities, but if `bankCategory` is unknown or non-commercial, the engine marks the citation unverified instead of pretending the same numbering applies.

### 6. How do you choose between the 2017 and 2027 regimes?
Per transaction, using the IST calendar date of `occurredAt`: before 2027-01-01 uses R2017, on or after uses R2027. A single case can mix regimes; each transaction is evaluated under its own regime.

### 7. How are R2017 working-day deadlines calculated?
They count working days after the bank alert, excluding Sundays and the 2nd and 4th Saturdays. Other bank holidays are not modelled, so the engine allows up to two unmodelled holidays conservatively and makes affected results `conditional`; every R2017 working-day deadline is also marked approximate.

### 8. What if the bank-alert time is missing?
For R2017 third-party or unknown-fault cases, the engine uses the transaction time as a conservative bound. If the bound proves “within” it can still be definite; otherwise it becomes conditional and raises `missing.bankAlertAt`.

### 9. How does the R2027 five-day window work?
It compares IST calendar dates: `date(report) − date(occurrence) ≤ 5` is within the window, with the due date inclusive. A later report can still leave other pathways available; the app never ends with “nothing can be done”.

### 10. How is R2027 compensation calculated?
The modelled pathway uses `floor(85 × net / 100)` paise, capped at 2,500,000 paise (₹25,000), with gross R2027 losses ≤ 5,000,000 paise (₹50,000). It also checks holder type, both five-day reporting windows, and prior compensation use. Transactions on or after 2028-01-01 are `unsupported` because the mechanism has a later commencement/review condition.

### 11. What about R2017 liability caps?
Table 1 caps are modelled per account type: ₹5,000 for basic savings bank deposit accounts, ₹10,000 for several savings/PPI/small-business/credit-card bands, and ₹25,000 for other current and higher credit-card accounts. Liability is computed per transaction and shown as a separate pathway.

### 12. Why do you show “bank decides” as a caveat rather than a condition?
Because it is always true, not a fact that can become yes/no from the user's input. Treating it as a condition would falsely turn a `likely` pathway into `conditional` and obscure the real uncertainties.

### 13. What happens when fault is unknown?
The engine emits the applicable bank, third-party and customer branches, each `conditional`, with a `missing.fault` gap and a condition marked `met: null`. It does not pick the most favourable or most likely story.

### 14. What happens when dates or amounts conflict?
Conflicts such as a report before the transaction, duplicate transaction IDs, recovered amount above loss, or invalid paise raise a gap and downgrade affected computed pathways to `conditional` instead of throwing an exception.

### 15. Why are freeze-restoration and ombudsman guidance always shown?
Because even when a compensation pathway is unavailable or uncertain, those recovery avenues remain relevant. The contract explicitly forbids a definitive “nothing can be done” output.

---

## Engine, tests and correctness

### 16. Why two implementations of the engine?
TypeScript is the reference used in the browser; Python is the deployed API implementation. Keeping both lets the UI work without a network call for rule evaluation while the API can evaluate server-side cases. They are checked against the same fixtures and cross-language digests.

### 17. What does engine `1.0.0` and pack `2026-11-28.1` mean?
These are the versions returned by `/health`. They identify the deterministic rule engine and generated rule pack so a result can be tied to a specific behaviour version.

### 18. What are frozen fixtures?
120 development cases and 12 blind holdout cases stored separately, with SHA-256 hashes in `engine/test/fixtures/FROZEN.md`. Expected outcomes were authored independently and are not edited to match observed program behaviour.

### 19. What do the 10,000 invariants prove?
They exercise deterministic properties across many generated fact combinations in both languages and compare canonical digests. They are strong regression evidence for the implemented rules, not a claim about unmodelled legal situations.

### 20. What does `simulate` actually do?
`simulate(base, patch, asOf)` clones the base facts, applies the patch, returns a new assessment with `hypothetical: true`, and lists status/amount changes. The original case is never mutated.

### 21. Why store money as integer paise?
Floating-point rupees can introduce rounding errors in percentages and caps. Integer paise makes the 85% calculation, floors and caps deterministic across TypeScript and Python.

### 22. How are holidays and inclusive deadlines tested?
Boundary fixtures cover day 5 vs day 6 under R2027, working days 3/4/7/8 under R2017, 2nd-Saturday and Sunday cases, due-date inclusivity, mixed regimes and regime cutover at 31 Dec / 1 Jan.

### 23. How does the bank-reply analyser work?
It is deterministic keyword rules plus the computed deadline, in a TypeScript/Python port with 13 fixtures and 2 parity checks. It returns a class, next steps, citation and `bank_decides: true`; no model reads the reply.

### 24. What if the bank reply is empty or weird?
Input is hardened, and the classifier falls back to `UNCLASSIFIED_RULE_ONLY` with next steps to enter the date and reasons manually. It does not invent a classification.

### 25. How do you handle prompt-injection-like text in a screenshot or transcript?
Synthetic adversarial cases exist, but the important control is architectural: extracted text is untrusted, validators only propose structured fields, and the rule engine never reads raw image text. Every field still needs user confirmation.

### 26. How are evidence gaps presented?
The engine emits stable gap IDs such as `missing.reportedToBankAt`, `missing.ncrpAckNumber` and `conflict.duplicate_txn`, each with severity. The UI shows them on the gaps screen and includes blockers in the next-actions list.

### 27. Can a user bypass confirmation by editing browser state?
The server stores extracted fields with `user_confirmed: false`; only confirmed facts may be copied into `facts` in the intended flow. The rule endpoint evaluates the case facts, not raw extraction output. Browser state is not a secure boundary, so the product is a prototype, not a custody-grade system.

---

## Extraction, OCR and AWS model services

### 28. What exactly did live OCR measure?
Tesseract.js 5.1.1 ran in headless Chromium on one labelled synthetic receipt. It produced 3/3 checked exact fields — UTR, amount in paise and timestamp — in 1338 ms. The image was decoded in the browser and never uploaded.

### 29. Is that an AWS service or an accuracy benchmark?
Neither. It is a browser-local capability check on one synthetic input, not general OCR accuracy and not an Amazon service.

### 30. Does Tesseract.js create a privacy dependency?
Yes. It is loaded from jsDelivr, so the CDN is a dependency, but the image itself is not uploaded by Wapas. The privacy screen states this boundary explicitly.

### 31. What do the 12/12 and 72/72 synthetic results mean?
They mean `extract.validate` agreed with structured proposals supplied in a manifest, and `voice.fields_from_text` parsed supplied transcript text. They are validator/parser agreement measurements only.

### 32. What do those numbers not mean?
They are not screenshot OCR accuracy, speech-transcription accuracy, Bedrock accuracy, Transcribe accuracy, or real-world case accuracy. `eval/README.md` repeats this warning.

### 33. Why is typed Hindi intake used instead of voice?
Amazon Transcribe returned `SubscriptionRequiredException`, so real speech transcription was unavailable. The deterministic Hindi/English/Hinglish text parser is live and measured 3/3 exact fields on the typed sample; it is not a speech model.

### 34. Why did Bedrock not work?
Nova Lite and Nova Micro both returned `ValidationException: Operation not allowed` in `ap-south-1`; Titan Text Express was end-of-life. The API returned the designed `503 {"fallback":"manual"}` response and invented no fields.

### 35. Were A/B/C LLM comparison arms executed?
No. A and B are `NOT EXECUTED` because Bedrock invocation was denied. C is defined but `NOT EXECUTED` because there were no independent operators. Only D — the deterministic engine — was executed locally on frozen synthetic fixtures.

### 36. What would you need to run those arms fairly?
Authorised Bedrock access, fixed prompts, frozen ground truth, one blind holdout opening recorded with digest and time, independent human operators for arm C, and raw outputs with model IDs, timestamps and costs. Until then no comparison claim is valid.

---

## AWS architecture, security and cost

### 37. Why use the API Gateway stage URL instead of CloudFront?
CloudFront creation was denied because the account was not verified for new distributions. The API Gateway stage URL is the accepted deliverable; the app and API are served same-origin from that one HTTPS URL, so CloudFront is not required.

### 38. Which AWS services are actually working?
API Gateway, Lambda, DynamoDB, private S3 evidence, IAM and CloudWatch. CloudFront, Bedrock and Transcribe are blocked; SES was not exercised; Cost Explorer access was denied.

### 39. How is the static frontend exposed safely?
`wapas/backend/public_assets.py` has an explicit 11-path allowlist. There is no path derived from the request, no directory listing, and no backend source, evidence object or research artifact in the public set. Live checks also confirmed backend source 404 and no source leak.

### 40. How does the helper-link security model work?
The raw invitation is hashed server-side and travels in a URL fragment, so it is not sent in the HTTP request or access logs. It is exchanged once for a 15-minute invitation window and a 30-minute scoped bearer token; tokens are hashed before comparison. Read-scoped helpers cannot write, and replay/revocation/cross-case access are refused.

### 41. How are uploads bounded?
Decoded evidence is capped at 2 MB; presigned S3 uploads use a POST with a 0–2 MB content-length range; JSON bodies are capped at 3 MB. Evidence objects expire after one day and case records after 30 days.

### 42. How are AI calls cost-controlled?
The deployed Lambda sets `AI_DAILY_CAP=20` and `AI_PER_CASE_CAP=3`, enforced by atomic DynamoDB counters in production. An AWS Budget named `wapas-demo-day-5usd` has an 80% actual-spend SNS notification, but it is visibility, not a hard limit.

### 43. What did the AWS Budget actually report?
`ActualSpend = 0.0 USD` and `HEALTHY`. Cost Explorer was denied, and the user manually verified $139.97 Free Plan credits. Observed request counts are not presented as cost.

### 44. What does the 20-call health latency result mean?
It is a point-in-time measurement of `/health` in `wapas/artifacts/live_aws_report.json`: 20/20 OK, p50 174.2 ms, p95 216.5 ms, max 269.9 ms. It is not end-to-end decision latency or a load test. Older submission wording with 165.3/206.8/209.4 ms is stale and should not be used.

### 45. Deployment used root credentials — is that acceptable?
It is recorded honestly in the readiness document. The account owner should use a scoped deployment identity with temporary credentials going forward; no credentials are stored in the repository.

---

## Submission maturity and honesty

### 46. What did the final cache-free sanity check actually prove?
It proved that, at that moment, cache-busted HTTP fetches and a fresh browser context saw the expected static files, MIME types, `/health`, `/intake`, English default, intake confirmation, timeline verdict/pathways, and zero console/page/failed-response issues: 25/25.

### 47. What remains unverified?
Real-world case accuracy, real user impact, general OCR/speech accuracy, Bedrock/Transcribe quality, A/B/C comparisons, SES email delivery, and any cost figure derived from AWS usage. These are explicitly marked not executed or not measured.

### 48. Why is the repository still private?
The submission record says the repository remains private during development and must not be pushed publicly without explicit approval. Sensitive identifiers are held outside the repository; judges need an organiser-approved access mechanism.

### 49. What are the remaining administrative gates?
All four members must complete AWS Builder Center student verification, organiser-approved private-repository access must be confirmed, and Kirtan must record the URL, repo link, brief, build summary, demo video and submission confirmation at submit time.

### 50. What would you do with more time after the competition?
With explicit approval, rerun A/B/C with authorised Bedrock access and independent operators, measure real speech and OCR accuracy on consented data, verify other RBI-regulated categories, run an accessibility study with users, and replace root deployment with a scoped identity. None of that is claimed as done today.

---

## Two-minute interactive judge challenge (finals)

Use this after the three-minute demo if the judges invite a live change. It is designed for the official two-minute Q&A slot, not as a second demo. Start from the confirmed current-law Meera workspace state; do not type a real person's details.

**0:00–0:20 — invite the change.** Say: “I will keep the facts fixed unless you change one. Pick either ‘the bank was at fault’ or ‘the 1930 report was on day six in the future lane.’ If you prefer, I will choose the bank-fault case.” Do not ask the judge to dictate a regulation or a refund amount.

**Option A — judge chooses bank fault (0:20–1:30).**

1. On `My case`, open `Change my answers` and set `#dFault` to `bank`.
2. Show the verdict change from the customer-fault outcome to a current-law bank-fault, zero-liability pathway marked `likely`, with the 2017 para 6(a) citation.
3. Open the history disclosure and show the version recorded as a details change; restore the original version with `[data-version]`.
4. Say: “Same engine, one confirmed fact changed. The pathway, citation and audit trail move together. Wapas still does not decide the bank's final position.”

**Option B — judge chooses day six (0:20–1:30).**

1. Open `What if?`; set `Account holder` to `Individual` and `Claimed 2027 compensation before?` to `No` if not already set.
2. Tick `Same facts under the 2027 Directions` and read the sub-label `Future regulatory simulation`; choose `[data-move="ncrp"]`, then click `.tw-day[data-day="6"]`.
3. Show `Time limit passed` and the condition `Reported to the bank within 5 calendar days`, while `Your real case` stays under current rules.
4. Say: “This is a future simulation, not this person's current legal position. The current-law routes on the left do not disappear.”

**1:30–2:00 — close the loop.** Return to `My case` and say: “The changed fact is recorded, the affected route is marked, and the unchanged facts remain visible. Ask me which assumption you want to test next.” If time is short, skip the history restore and finish on the warning label.

**Challenge guardrails.** Never present ₹15,640 as a current entitlement. Never say the helper link never expires. Never promise a refund. If a judge asks for a real case, decline and offer the labelled synthetic sample.

---

## Difficult finals follow-ups

### 51. Your demo is about 2017 rules. Why did you build a 2027 regime at all?
Because the future Directions are a known change with different deadlines and conditions. The engine separates them by transaction date, and the UI marks the future twin as a simulation. The recorded demo deliberately uses today's rules so nobody mistakes a possible future benefit for a current entitlement.

### 52. If the 2027 Directions are in force, does a user automatically receive 85%?
No. The modelled pathway is conditional on holder type, prior compensation, both five-day reporting windows and gross-loss eligibility; it is subject to the ₹25,000 cap and integer-paise floor. Even then the app says the bank decides. “Part-compensation” in the twin is explicitly “Not your current legal position”.

### 53. Why not let a language model answer the judge's fact-change question live?
The answer would depend on stable dates, citations and caps. A model can fluently invent a section number or turn a conditional pathway into a promise. Wapas recomputes from confirmed facts with a deterministic engine and shows the citation and conditions behind the result.

### 54. Is the recorded demo showing real OCR?
No. The recorded path loads a labelled synthetic sample whose fields are already available and asks the user to confirm them. Live browser OCR was separately measured on the deployed app: Tesseract.js 5.1.1 extracted 3/3 checked fields from one labelled synthetic receipt in 1338 ms, reported in `wapas/artifacts/live_features_report.json`. That is a capability check, not general OCR accuracy.

### 55. What is actually running on AWS in the deployed build?
API Gateway and Lambda serve the app and API from one HTTPS origin; DynamoDB stores confirmed cases with a 30-day TTL and atomic revision checks; private S3 holds evidence with a one-day lifecycle; IAM scopes access and CloudWatch records logs. Commit `6757d53` is live. The checks are 56/56 in `wapas/artifacts/live_aws_report.json` and 16/16 in `wapas/artifacts/live_features_report.json`.

### 56. Which checks were not executed, and why does that matter?
Bedrock invocation was denied with `ValidationException: Operation not allowed`; Transcribe returned `SubscriptionRequiredException`; SES was not exercised; CloudFront creation was denied; Cost Explorer access was denied. Therefore there is no claim about model quality, speech accuracy, email delivery or a measured AWS cost figure. See `research/RUN_STATE.md` and the artifact reports.

### 57. How strong is the local verification evidence?
The final local run records 169 engine tests, 59 API tests, 27 workspace holdouts, 60 guided-journey checks and 2,470 visual assertions. The engine also executes 10,000 deterministic invariants. These are regression checks against the implemented rule contract, not evidence of real-world recovery.

### 58. Why is the helper invitation in a URL fragment?
So the raw invitation is not sent in the HTTP request or access logs. The server hashes it, exchanges it once for a 15-minute invitation window, issues a 30-minute scoped bearer token and hashes tokens before comparison. A read-scoped helper returned `200`; a write attempt returned `403`. The link is not permanent.

### 59. A judge changes the amount during the challenge. What stops a wrong complaint going out?
The contradiction layer marks the disputed field, explains that the options stay the same but the complaint must use the right value, and marks the bank report blocked with “Resolve disputed facts first” until the field is resolved. A usable written complaint is withheld, while the 1930 and bank-reporting routes remain available. Resolution is recorded in history.

### 60. What is the one sentence you would correct if a teammate overclaimed?
“Wapas helps a person prepare and act; it does not decide liability, confirm eligibility or promise recovery.” The bank decides. That boundary is in the closing card, the packet and the Q&A.


---

## Final-build additions (guided recovery and signature conflict)

### 61. Why should Wapas exist?
Because the hard part starts after the report. 1930 and banks take reports; nobody tells the victim, in their language and on their phone, which rule applies to their facts, which window is closing, what to ask the bank for, and what to do when the bank says no. Wapas does that from the person's own words, without a login.

### 62. Why would a victim use it rather than search?
It gives the next step before asking anything, asks only questions that change the outcome (six on the main path, mostly one tap), works in Hindi, and turns the answers into dates and a complaint they can send. Searching gives general articles; Wapas gives *their* plan.

### 63. Why is it better than asking ChatGPT?
Three demonstrable differences: (1) outcomes come from a versioned rule engine with paragraph citations and 169 tests plus 27 independent holdouts, so the same facts always give the same answer; (2) every fact shows where it came from, and nothing the user wrote becomes a fact until they confirm it; (3) it detects conflicts between sources and shows the consequence of each value, as in the signature demo. A chatbot can phrase advice well but cannot be audited, and it can invent sections or promise refunds; Wapas is built so it cannot.

### 64. Why complementary to 1930, not a replacement?
1930/NCRP is the only route that can freeze money, so the first thing Wapas shows is “Report to 1930” with a call button, and it stays there until the user says they reported. Wapas never files, never contacts anyone and is not a government service. It handles what comes after: the bank's liability rules, deadlines, written complaints and escalation.

### 65. What is technically difficult here?
Encoding two regulatory regimes with working-day windows and citations in two identical engines (TypeScript in the browser, Python on Lambda); re-running the full assessment for every candidate value of a disputed fact to classify its impact; keeping provenance through edits, history and helper access; and doing all of it with no model in the decision path. On the backend: compare-and-set writes in DynamoDB so concurrent edits cannot silently overwrite each other.

### 66. What can Wapas do that a chatbot cannot reliably reproduce?
Run the same facts through the rules twice — once per conflicting value — and show that only one conflict changes the outcome (₹6,000 after the report is the bank's under para 7(i), or not) while the other (₹18,400 vs ₹20,000) changes nothing. Then hold back the complaint until the user chooses, and record the choice.

### 67. Is the signature conflict hard-coded?
No. The demo case is a labelled synthetic fixture (two payments, two report times), but the classification, both outcomes, the updated plan, the draft line and the history entry are computed live by the engine. The same thing happens when a user pastes a real bank complaint receipt into **Check my evidence** with the source “Bank complaint receipt”. With only one payment, the same receipt is correctly reported as changing only a date.

### 68. Does “confirmed” mean verified?
No. “Confirmed” means the user chose that value. Wapas does not authenticate documents; OCR and SHA-256 fingerprints show what was read and which file was used, not that it is genuine. The bank decides.

### 69. What if someone lies to get a complaint letter?
The letter only restates what the user confirmed, separates their account from rule outcomes, contains no bank or government branding, and has to be sent by the user. Wapas cannot detect a believable false story — no tool can without the bank's records — and it doesn't pretend to.

### 70. Was the latest build tested on AWS?
Yes. The deployed stage runs `6757d535e39544243c43b3e3aecafc22f44a478a`. Live API verification passed 56/56, including real DynamoDB concurrent writes, helper authorization, cross-case isolation, persistence and deletion. Live browser verification passed 16/16, including actual on-device OCR and Hindi/English intake. The guided recovery and signature journeys passed 10/10 additional deployed checks.

### 71. What remains imperfect?
No structured user test has been run yet; free-text understanding is limited to fixed patterns; one payment per guided case; Bedrock and Transcribe are unavailable on our account; the advanced workspace is still dense; regulatory interpretation has not had independent legal review.
