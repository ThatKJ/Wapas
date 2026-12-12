# Verification addendum · 10 December 2026

Scope: independent re-execution of the claims in 01–15. Every result below was produced on this machine or against the live URL; nothing is inferred from prior reports. Where an earlier audit file is now wrong, this addendum says so explicitly.

## 1. Production is the Round 1 build, not the finals build

Live URL: `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/`

```
GET /        -> HTTP 200, 32,572 bytes
GET /health  -> {"ok":true,"engine":"1.0.0","packs":"2026-11-28.1"}
```

Asset SHA-1 comparison (production vs git revisions):

| file | production | 6757d53 | e229332 | 5a26967 | 41a7d26 |
|---|---|---|---|---|---|
| styles.css | c9420e4e… | c9420e4e… | c9420e4e… | 4aced965… | 6d860460… |
| app.js | 0af125f1… | 0af125f1… | 0af125f1… | f3fb0c91… | d88915f8… |
| guide.js | 7b782159… | 7b782159… | 7b782159… | 3bc8c22b… | 3420e80b… |
| workspace.js | 67085fd1… | 67085fd1… | 67085fd1… | 736c4d33… | cac25d55… |
| index.html | 6611e41b… | 2a1e5706… | 2a1e5706… | 6a6dec57… | 6a6dec57… |

The production `index.html` is byte-identical to `e229332` except one injected line, confirmed by diff:

```
<     <base href="/dev/">
```

The served rules pack also differs from the current build. Parsed leaf comparison of `web/rules/packs.json` vs `GET /rules/packs.json`:

```
differing leaf values: 1
  /regimes/R2027/cites/fraudulentEbt
    local = "RBI RBC (CB) 3rd Amendment Directions 2026, para 4(15A)"
    prod  = null
```

Conclusion: **the live deployment contains the Round 1 frontend and the pre-4(15A) rules pack.** The finals upgrade (waiting-cost, reply audit, compensation form, 4(15A), voice/WhatsApp, new UI) exists on GitHub and locally but is **not deployed**. `41a7d26` is on branch `codex/submission-hardening`; it is neither deployed nor merged.

Behavioural confirmation with Playwright against production:

```
title: "Wapas — Take back control"
"Scammed online"      true
"Every day you wait"  false
"waiting costs"       false
"Estimate your recovery" false
"Inspect the receipt" false
pageerrors: []
```

The live landing is the older greige hero. The new "Money gone? Start here." receipt hero and the waiting-cost calculator are local/GitHub only.

## 2. Full local regression: `npm run verify:all` passes on `5a26967`

Run in an isolated copy of the merged tree (`/tmp/audit-run/wapas`), Node v26.5.0:

| suite | result |
|---|---|
| engine + workspace + guide + privacy + scam (Node) | **194 / 194** |
| Python engine + fixtures + 10k invariants + parity | **12 / 12 OK** |
| bank-reply Node + Python parity | **17 / 17** and **6 / 6 OK** |
| API (auth, storage, uploads, helpers, hygiene) | **61 / 61 OK** |
| typecheck / build / stage / infra | pass, 12 resources |
| browser journey | **0 issues** |
| UI audit | **0 issues** |
| visual regression | **2,490 assertions, 0 issues** |
| workspace journey | **55 checks, 0 issues** |
| simplicity acceptance | **33 / 33** |
| guide journey | **60 checks, 0 issues** |
| bank-call journey | passed |
| eval | local-only, 12/12 synthetic, **OCR and speech accuracy NOT MEASURED** |

**Correction to 06:** the earlier "BROKEN: browser_journey / ui_audit / visual_regression selector failures" is **not reproducible on `5a26967`**. All three pass with 0 issues. That finding must have come from a different revision or a stale local artifact. Do not repeat it as a current product defect.

## 3. AWS: what can and cannot be demonstrated

`aws sts get-caller-identity` at audit time:

```
Your session has expired. Please reauthenticate using 'aws login'.
```

So no fresh stack, IAM, budget or invocation check was possible. Recorded account evidence:

- **Bedrock: 0 successful invocations.** All attempts failed:
  - `amazon.nova-lite-v1:0` → `ValidationException: Operation not allowed`
  - `amazon.nova-micro-v1:0` → `ValidationException: Operation not allowed`
  - `amazon.titan-text-express-v1` → `ResourceNotFoundException` (end of life)
  - consequence recorded in `aws_integration_attempts.json`: extraction returned 503 with manual fallback.
- **Polly: no invocation evidence at all.** Not attempted in the recorded evidence.
- **Transcribe:** `SubscriptionRequiredException` (expected; voice input stays in-browser).
- **CloudFront:** blocked — "account must be verified before you can add new CloudFront resources".
- **Credits:** $139.97, expires 2027-03-18. Budget `wapas-demo-day-5usd` ($5, 0 actual) has **no SNS subscriber** — it is a visibility alert, not a hard cap.
- Historical usage (27–28 Nov window): 314 API Gateway requests, 6 server errors, Lambda p-max 3.3 s, DynamoDB 52 reads / 44 writes.

**Implication:** the finals PR's Nova reader and Polly voice cannot run on this account as-is. Any claim of "Bedrock AI" or "Polly voice" on stage would be false. Working AWS Build currently rests on API Gateway + Lambda + DynamoDB + S3 only.

## 4. Regulatory correctness

Encoded in `engine/rules/packs.json` and exercised by fixtures:

- 2017: 3 working days (zero liability, para 6(b)); 4–7 working days (paras 7(ii)/7(iii) and Table 1); beyond 7 → bank policy; shadow reversal 10 working days (para 9); resolution 90 days (para 10).
- 2026 Directions (effective 1 Jan 2027): 5 calendar days to report; compensation 85% of net loss, capped ₹25,000, gross loss ≤ ₹50,000, once per lifetime (76T); 45-day response (76Q, 60 cross-border); burden of proof on bank (76K); coercion is a fraudulent EBT (4(15A)).

Golden/boundary/contradiction fixtures cover these edges (G01–G39, B01–B30, C01–C23, X/E/K/P/D/R). TS/Python parity holds on all shared and holdout fixtures.

**Confirmed defect (P2, consumer-facing):** the complaint draft leaks an internal field key. `engine/src/workspace.ts:745` builds the disputed line with raw `c.field`:

```ts
`- ${L("Disputed", "विवादित")}: ${c.field}${c.txnId ? ` (${c.txnId})` : ""} — …`
```

`c.field` is `"amountPaise"`, so a dispute renders as `Disputed: amountPaise …` instead of "Amount". Fix is a one-line label lookup; do **not** ship the letter as-is.

**Caveat:** the 2026 instrument is future-dated relative to today and has no independent legal review in this audit. Do not quote the ₹25,000/85% figure on stage as a promise; frame it as a simulation under the published directions.

## 5. Differentiator is real

`tests/signature_contradiction.py` (re-run, OK):

```
## signature: amount 18,400 vs 20,000 with the user's report time: 0 changed outputs
signature contradiction checks: OK
```

So: a ₹18,400/₹20,000 amount dispute changes nothing in the legal pathway, while moving the bank-report time removes the `R2017.post_report_reversal` pathway and its ₹6,000. That chronology-dependence is the defensible innovation and is the right thing to demo.

## 6. Security posture observed live

- Unauthorised case read: `GET /cases/does-not-exist` → 404 (no leak).
- `/understand` → 404 (finals endpoint not deployed).
- Headers on `/`: `referrer-policy: no-referrer`, `x-content-type-options: nosniff`, `cache-control: public, max-age=300`. **No CSP, no HSTS, no `X-Frame-Options`.**
- Dynamic OCR depends on `tesseract.js` from a CDN; a venue with no internet degrades OCR. Preload or vendor it for the demo.
- AWS account ID [redacted] appears in `research/RUN_STATE.md` (tracked). Not a secret, but remove it before any public repo exposure.

## 7. Bharat impact evidence

`finals/DEC10_PODIUM_AUDIT/study_results.csv` contains a header row only. **0 participants.** There are no paired timings, correctness rates, denominators or language mix. Bharat Impact (30) is currently an argument, not a measurement.

## 8. Competitor check (public READMEs, 10 Dec)

- **PayRakshak**: bilingual fraud-intelligence, mule graph, 1930 recovery desk, AWS SAM/Lambda/Amplify, tests 9/9.
- **SatarkAI**: live URL (Sydney), Textract OCR + Bedrock Nova Lite + Translate + Polly, Android share target, first-hour help and prefilled complaint. It advertises more *live AWS services* than Wapas can currently demonstrate.

Do not claim superiority over either. The defensible Wapas differentiator remains rule-driven chronology and evidence reconciliation, not "we generate a complaint".

## Unresolved blockers

1. Finals build is not deployed; live URL is R1 and missing the 4(15A) rules pack.
2. No written organiser permission to replace the submitted build while keeping the URL.
3. AWS session expired: cannot verify stack/IAM/flags/budget recipient.
4. Bedrock denied (0 successes); Polly untested — the finals AI/voice features are not demonstrable.
5. Zero human-study data for the 30-point Bharat Impact criterion.
6. No CSP; OCR depends on a CDN.
7. Complaint draft leaks `amountPaise`.
