# Verified benchmarks and honest limitations

Every number below is tied to a local artifact or a live report. Where a service was denied, the status is **NOT EXECUTED** — no estimate, proxy, or substitute figure is presented as a result.

## 1. Deployment and production sanity

| Check | Result | Evidence | Limit |
|---|---:|---|---|
| Stack deployment | `wapas`, `UPDATE_COMPLETE`, URL preserved | [`../artifacts/deploy/2026-11-30-production-verification.json`](../artifacts/deploy/2026-11-30-production-verification.json) | Production commit `6757d535`; in-place update, no infrastructure replacement |
| Final cache-free production sanity | **25/25**, 0 issues | [`../artifacts/sanity/cache_free_sanity.json`](../artifacts/sanity/cache_free_sanity.json) | One fresh check on 2026-11-29, not longitudinal monitoring |
| Live API/static/security | **56/56** | [`../artifacts/live_aws_report.json`](../artifacts/live_aws_report.json) | Point-in-time checks |
| Live feature journey | **16/16** | [`../artifacts/live_features_report.json`](../artifacts/live_features_report.json) | Uses synthetic inputs |
| Live browser console/page errors | 0 / 0 | Final evidence + live browser report | Point-in-time |
| Health reliability | 20/20 OK, p50 165.3 ms, p95 206.8 ms, max 209.4 ms | [`../docs/AWS_READINESS.md`](../docs/AWS_READINESS.md) | Latency for `/health`, not end-to-end decision latency |

The final sanity check used `_cb=1795915755688`, `Cache-Control: no-cache`, `Pragma: no-cache`, and a fresh Playwright context that added `_cb` to every browser request. It verified static files, MIME types, `/health`, `/intake`, English default, Act/intake/timeline screens, six confirmable fields, confirmed UTR, rendered verdict/pathways, and zero console, page, or failed-response issues.

## 2. Local correctness suites

| Suite | Result | What it proves | What it does not prove |
|---|---:|---|---|
| Node engine, fixtures + invariants | **136/136** | Deterministic TS engine behavior on frozen cases and invariants | Real-world legal correctness beyond modelled sources |
| Python engine parity | **8/8** | Python port matches the reference on parity suite | Full production parity beyond tested cases |
| Bank reply | **13** TS fixtures + **2** Python parity checks | Rule-only classification and translation consistency | Model understanding of bank letters |
| API/security router | **55/55** | Routing, auth, upload, fallback and hardening behavior | AWS service availability |
| `verify:all` | passed | Build, stage, infra validation, typecheck, browser, UI, eval | Not a deployment action |
| Browser journey, local | 0 issues | Desktop/mobile flow and states in real Chromium | Assistive-technology user testing |
| UI audit | 0 issues | Automated contrast, typography, touch targets, overflow, Hindi rendering | Human design review or WCAG certification |
| Workspace journey | 55 checks, 0 issues | Engine-driven workspace modules, persistence and helper access | Real-case recovery outcomes |
| Simplicity and motion acceptance | 30/30 targets | Guided home, grouped navigation, progressive disclosure, reduced motion and 320px usability | Structured usability study (not run) |
| Visual regression | 2470 assertions, 0 issues | Rendered state and responsive layout across ten viewport/zoom cases | Human design review |
| Visual capture | 40 screens, 0 issues | Final visual state captured at desktop/mobile | User preference testing |

## 3. Synthetic local evaluation — read the labels carefully

| Dataset | Result | Correct interpretation | Incorrect interpretation |
|---|---:|---|---|
| Extraction manifests | 12/12 cases, 72/72 fields | `extract.validate` agreed with structured proposals supplied in the manifest; `extract.manual` fallback shape checked | “OCR is 100% accurate” or “Bedrock extraction is 100% accurate” |
| Voice transcripts | 12/12 cases, 72/72 fields | `voice.fields_from_text` parsed supplied Hindi/English/Hinglish transcript text exactly | “Speech transcription is 100% accurate” or “Transcribe is 100% accurate” |

The harness is local-only: no `boto3`, no AWS calls, no network. Inputs are synthetic and marked `provenance: "synthetic"`. Duplicate UTR detection is reported. See [`../eval/README.md`](../eval/README.md) and [`../eval/eval_results.json`](../eval/eval_results.json).

## 4. Live extraction and intake measurements

| Measurement | Result | Evidence | Limit |
|---|---:|---|---|
| Browser OCR | Tesseract.js 5.1.1, **3/3** exact fields, **1,338 ms** | `artifacts/live_features_report.json` | One labelled synthetic receipt; not general OCR accuracy |
| OCR privacy | Image decoded in browser; no image upload | Same report | Tesseract.js is loaded from jsDelivr, so the CDN is a dependency |
| Typed Hindi intake | **3/3** exact fields | Same report | Deterministic parser; no speech model |
| Confirmation flow | OCR and typed suggestions populate the case only after confirmation | Same report | Confirmation is manual by design |

## 5. Comparative A/B/C/D benchmark — execution status

| Arm | Definition | Status |
|---|---|---|
| A | General LLM without supplied regulations | **NOT EXECUTED** — Bedrock invoke denied in `ap-south-1` |
| B | Same LLM with primary RBI regulations supplied | **NOT EXECUTED** — same Bedrock blocker |
| C | Manual official-guidance workflow with independent operators | **DEFINED, NOT EXECUTED** — no independent participants |
| D | Wapas deterministic engine on frozen synthetic fixtures | **EXECUTED LOCALLY** — fixture/invariant suites; not a real-case accuracy claim |

Source: [`../eval/benchmarks/A_B_C_D.md`](../eval/benchmarks/A_B_C_D.md).

## 6. Component ablation — execution status

| Arm | Components | Status |
|---|---|---|
| ABL-0 | Manual entry + deterministic rules | Defined; not run as a separate production system |
| ABL-1 | ABL-0 + local structured-proposal validation + transcript-text parsing | **Executed locally** on synthetic data; 12/72 figures apply only to proposal/parser agreement |
| ABL-2 | ABL-1 + Bedrock screenshot extraction | **NOT EXECUTED** — AWS service denied |
| ABL-3 | ABL-2 + Transcribe Hindi voice | **NOT EXECUTED** — AWS service denied |

Source: [`../eval/benchmarks/COMPONENT_ABLATION.md`](../eval/benchmarks/COMPONENT_ABLATION.md).

## 7. Blocked AWS services

| Service | Error / status | Consequence |
|---|---|---|
| CloudFront | `AccessDenied — account must be verified before adding new CloudFront resources` | Not deployed; API Gateway stage URL is the deliverable |
| Bedrock | Nova Lite/Micro `ValidationException: Operation not allowed`; Titan Text Express end-of-life | No real LLM extraction, no A/B arms; designed manual fallback used |
| Transcribe | `SubscriptionRequiredException` | No real speech transcription; typed deterministic intake is live |
| SES | Not exercised | No email sent; `.ics` reminders used |
| Cost Explorer | `AccessDeniedException` | Billing verified manually; no spend inferred from calls |

Source: [`../artifacts/aws_integration_attempts.json`](../artifacts/aws_integration_attempts.json).

## 8. Cost evidence

- User-verified Free Plan, $139.97 credits, 111 days remaining, expiry 2027-03-18.
- AWS Budget `wapas-demo-day-5usd` reported `ActualSpend = 0.0 USD`, `HEALTHY`; notification threshold 80%, visibility only.
- Observed usage: Lambda 314 invocations / 2 errors / max 3312.21 ms; API Gateway 314 requests / avg 470.665 ms; DynamoDB 52 reads / 44 writes; Bedrock 1 attempted invocation.
- These counts are **not** a cost figure. Cost Explorer access was denied.

## 9. What not to say in the submission

- Do not say “AI reads screenshots” — OCR is browser-local and fields need confirmation.
- Do not say “voice works” — speech transcription was denied; typed text is the live alternative.
- Do not say “100% accurate OCR/voice/AI” — no such measurement exists.
- Do not say “Bedrock/Transcribe/CloudFront are integrated” — permissions or code paths exist, but the services were blocked or unused.
- Do not say “LLM benchmark proved Wapas better” — A/B/C were not executed.
- Do not say “the app guarantees money back” — the bank decides.
- Do not say “we measured real user impact” — only informal qualitative concept validation exists; the structured study was not run. See [`../docs/HUMAN_FEEDBACK.md`](../docs/HUMAN_FEEDBACK.md).

## Reproducing the safe numbers

```bash
cd wapas
npm run verify:all                         # local suites
python3 eval/evaluate_local.py             # synthetic proposal/parser harness
python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
python3 tests/live_features.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
```

Do not retry denied AWS services or redeploy during final review.
