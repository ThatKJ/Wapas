# 50 challenging judge questions — technically accurate answers

Use these as preparation, not as a script to recite. Short answers first; expand only if asked.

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
Tesseract.js 5.1.1 ran in headless Chromium on one labelled synthetic receipt. It produced 3/3 checked exact fields — UTR, amount in paise and timestamp — in 4340 ms. The image was decoded in the browser and never uploaded.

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
`backend/public_assets.py` has an explicit 11-path allowlist. There is no path derived from the request, no directory listing, and no backend source, evidence object or research artifact in the public set. Live checks also confirmed backend source 404 and no source leak.

### 40. How does the helper-link security model work?
The raw invitation is hashed server-side and travels in a URL fragment, so it is not sent in the HTTP request or access logs. It is exchanged once for a 15-minute invitation window and a 30-minute scoped bearer token; tokens are hashed before comparison. Read-scoped helpers cannot write, and replay/revocation/cross-case access are refused.

### 41. How are uploads bounded?
Decoded evidence is capped at 2 MB; presigned S3 uploads use a POST with a 0–2 MB content-length range; JSON bodies are capped at 3 MB. Evidence objects expire after one day and case records after 30 days.

### 42. How are AI calls cost-controlled?
The deployed Lambda sets `AI_DAILY_CAP=20` and `AI_PER_CASE_CAP=3`, enforced by atomic DynamoDB counters in production. An AWS Budget named `wapas-demo-day-5usd` has an 80% actual-spend SNS notification, but it is visibility, not a hard limit.

### 43. What did the AWS Budget actually report?
`ActualSpend = 0.0 USD` and `HEALTHY`. Cost Explorer was denied, and the user manually verified $139.97 Free Plan credits. Observed request counts are not presented as cost.

### 44. What does the 20-call health latency result mean?
It is a point-in-time measurement of `/health`: 20/20 OK, p50 165.3 ms, p95 206.8 ms, max 209.4 ms. It is not end-to-end decision latency or a load test.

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
