# Wapas

**A calm, deterministic companion for people dealing with an unauthorised digital payment in India.**

Wapas is a plan-first guided recovery assistant. It shows the urgent action before asking questions, understands a limited set of informal Hindi/English/Hinglish patterns, confirms every proposed fact, asks one relevant question at a time, and keeps the resulting recovery home, evidence conflicts, deadlines and documents in sync. It does **not** promise a refund and does **not** let a language model decide a person's rights.

> **Development status: FROZEN for submission.** Production runs `6757d535e39544243c43b3e3aecafc22f44a478a`; the documentation/evidence checkpoint changes no application code. No redeployment, public push, or automatic submission is planned.

**Live public URL:** <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/>

Competition: **Campus to Cloud Hackathon — AWS × Techfest, IIT Bombay**  
Team: **CaffeineComplete** · Project: **Wapas** · Authorised submitter: **Kirtan**

---

## What Wapas actually does

- Serves a complete English-first browser app with a Hindi toggle from one AWS API Gateway stage URL.
- Runs a **versioned deterministic rule engine** (TypeScript reference + Python port) for RBI 2017 and 2026 directions; the active regime is chosen per transaction using the IST transaction date.
- Produces pathways, conditions, deadlines, evidence gaps, a trace with citations, a counterfactual simulation, and a printable complaint packet.
- Lets a person enter facts manually, paste Hindi/English/Hinglish text into a deterministic field parser, or use **browser-local Tesseract.js OCR** on a screenshot. All extracted fields are **proposals** and require explicit confirmation before they reach the rule engine.
- Offers a read-only helper view using a one-time fragment invitation exchanged for a short-lived scoped bearer token.
- Exports deadline reminders as an `.ics` calendar file. Email reminders via SES were not exercised.

## What Wapas deliberately does not claim

- No real-world pilot, structured user study, or production accuracy measurement is claimed. The owner did share the concept informally with 20 friends; see [Human feedback](docs/HUMAN_FEEDBACK.md) for the exact scope of that qualitative signal.
- No Amazon Bedrock extraction, Amazon Transcribe speech-to-text, or A/B/C LLM comparison was executed; the services were unavailable on this account.
- The `12/12` and `72/72` synthetic evaluation figures measure **structured-proposal validation and transcript-text parsing only** — not screenshot OCR accuracy, speech transcription accuracy, or AWS model accuracy.
- The app is not legal advice. The bank makes the final decision.

### Informal concept validation

The owner shared the Wapas concept with 20 friends. Feedback was qualitatively positive, and friends expressed interest in using Wapas if they experienced fraud. This was **not** a structured usability study: no quotes, percentages, demographics, task timings, or recovery outcomes are claimed. A structured follow-up protocol is prepared at [`research/13_COMPETITIVE_REFINEMENT.md`](../research/13_COMPETITIVE_REFINEMENT.md) §8 but has not been run. See [Human feedback](docs/HUMAN_FEEDBACK.md) for the approved wording and boundaries.

---

## Verified status at a glance

| Area | Result | Evidence |
|---|---|---|
| Final deployment | Stack `wapas`, `UPDATE_COMPLETE`, public URL preserved | [`artifacts/deploy/2026-11-29-final-evidence.json`](artifacts/deploy/2026-11-29-final-evidence.json) |
| Final cache-free production sanity | **25/25 checks, 0 issues** | [`artifacts/sanity/cache_free_sanity.json`](artifacts/sanity/cache_free_sanity.json), screenshot in same folder |
| Local verification | `npm run verify:all` passed | [`artifacts/local_verification.txt`](artifacts/local_verification.txt) (final run) |
| Live API, static host, security and real DynamoDB concurrency | **56/56** | [`artifacts/live_aws_report.json`](artifacts/live_aws_report.json) |
| Live feature journey | **16/16**, 0 console/page errors | [`artifacts/live_features_report.json`](artifacts/live_features_report.json) |
| Local browser + UI audit | 0 issues each | [`artifacts/browser_report.json`](artifacts/browser_report.json), [`artifacts/ui_audit.json`](artifacts/ui_audit.json) |
| Workspace journey | 55 checks, 0 issues | [`artifacts/workspace_journey.json`](artifacts/workspace_journey.json) |
| Simplicity and motion acceptance | 30/30 targets met | [`artifacts/simplicity_acceptance.json`](artifacts/simplicity_acceptance.json) |
| Visual regression | 2470 assertions, 0 issues | [`artifacts/visual_regression.json`](artifacts/visual_regression.json) |
| Local regression suites | 169 engine tests, 59 API tests, 27 workspace holdouts, 2,470 visual assertions | [`artifacts/local_verification.txt`](artifacts/local_verification.txt), [`docs/AWS_READINESS.md`](docs/AWS_READINESS.md) |
| Synthetic local evaluation | 12/12 cases and 72/72 fields for **proposal validation / transcript parsing only** | [`eval/README.md`](eval/README.md), [`eval/eval_results.json`](eval/eval_results.json) |
| Live browser OCR | Tesseract.js 5.1.1, 3/3 checked fields exact, 1,338 ms on one labelled synthetic receipt; image not uploaded | [`artifacts/live_features_report.json`](artifacts/live_features_report.json) |
| Live typed intake | Deterministic parser, 3/3 exact fields; no speech model | [`artifacts/live_features_report.json`](artifacts/live_features_report.json) |
| Live health latency | p50 165.3 ms, p95 206.8 ms, max 209.4 ms, 20/20 OK | [`docs/AWS_READINESS.md`](docs/AWS_READINESS.md) |

The final cache-free check used `_cb=1795915755688`, `Cache-Control: no-cache`, `Pragma: no-cache`, direct HTTP fetches, and a fresh Playwright context that cache-busted every browser request. It covered static assets, MIME types, `/health`, `/intake`, the English-default UI, the intake → confirmation → timeline flow, and console/page/network errors.

---

## Repository structure

```text
wapas/
├── README.md                     # this file: submission-ready project overview
├── backend/                      # Python API, deterministic engine port, rules, tests
│   ├── app.py                    # API Gateway/Lambda router + local HTTP server
│   ├── engine.py                 # Python rule-engine port
│   ├── bank_reply.py             # deterministic bank-reply classifier
│   ├── extract.py                # Bedrock/manual field extraction boundary
│   ├── voice.py                  # typed-text parser + Transcribe adapter
│   ├── public_assets.py          # explicit static-file allowlist and security headers
│   ├── remind.py                 # ICS and optional EventBridge/SES reminders
│   └── test_*.py                 # API, engine and bank-reply tests
├── engine/                       # TypeScript reference engine and fixtures
│   ├── src/                      # types and rule implementation
│   ├── test/                     # fixtures, holdout, invariants, benchmarks
│   └── rules/                    # source rule packs
├── web/                          # browser app, generated engine, fixtures, rule tests page
├── infra/template.yaml           # SAM template (API Gateway, Lambda, DynamoDB, S3, optional CDN)
├── scripts/                      # build, stage, infra validation, live verification, usage collection
├── tests/                        # browser journey, UI audit, live feature checks
├── eval/                         # local synthetic evaluation and A/B/C/D definitions
├── docs/                         # engine contract, AWS readiness, submission record, implementation notes
├── artifacts/                    # deployment, sanity, browser, UI, redesign and blocker evidence
└── submission/                   # final competition-review kit
```

The only public web files are the 15 entries in [`backend/public_assets.py`](backend/public_assets.py). No backend source, evidence object, research file or directory listing is served.

---

## Reproducible setup

Verified locally on Node `v26.5.0`, npm `11.17.0`, Python `3.14.7`. Use Node 22+ because the test scripts use native TypeScript stripping (`node --experimental-strip-types`).

```bash
cd wapas
npm install --no-audit --no-fund
python3 -m pip install playwright requests pyyaml boto3
python3 -m playwright install chromium
```

Run the full local verification suite (no AWS calls):

```bash
npm run verify:all
```

Individual suites:

```bash
npm run test              # TypeScript fixtures + Python parity + invariants
npm run test:bank-reply   # bank-reply fixtures and TS/Python differential
npm run test:api          # API, auth, upload and fallback tests
npm run typecheck
npm run validate:infra    # offline CloudFormation structure/resource checks
npm run test:browser      # real Chromium journey, desktop + mobile
npm run test:ui           # contrast, typography, touch targets, overflow, states
npm run test:visual       # 2470-assertion rendered visual regression
npm run test:workspace-journey # engine-driven workspace journey
npm run test:simplicity   # guided-journey, motion and 320px acceptance targets
npm run test:eval         # synthetic structured-proposal / transcript parsing evaluation
```

Serve the app locally:

```bash
python3 -m http.server 8765 --directory web    # UI preview at http://127.0.0.1:8765/
python3 backend/app.py                         # JSON API at http://127.0.0.1:8000
```

The static preview exercises the no-model/demo paths; the fully integrated flow is the live AWS URL above.

Verify the live deployment (requires network access):

```bash
python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
python3 tests/browser_journey.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev \
  --report artifacts/live_browser_report.json --shots artifacts/live_screenshots
python3 tests/live_features.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
```

Deployment commands, rollback instructions and the verified production state are recorded in [`docs/RELEASE_RUNBOOK.md`](docs/RELEASE_RUNBOOK.md). Do not redeploy as part of final review.

---

## Architecture at a glance

```text
Browser (desktop / mobile)
  └─ HTTPS → API Gateway REST API p26f7xi088, stage dev
       ├─ allowlisted frontend files → Lambda wapas-dev (Python 3.12)
       └─ JSON API → same Lambda router
            ├─ DynamoDB cases (30-day TTL)
            ├─ private S3 evidence (2 MB cap, 1-day lifecycle)
            ├─ IAM + CloudWatch
            └─ optional EventBridge Scheduler / SES (SES not exercised)

Browser-local Tesseract.js OCR ──► proposals only ──► user confirmation ──► rule engine
Bedrock / Transcribe / CloudFront: defined but blocked on this account; not in the live path.
```

The detailed, evidence-linked diagram is in [`submission/05_ARCHITECTURE.md`](submission/05_ARCHITECTURE.md).

---

## AWS integration boundary

| Integration | Status | What is true |
|---|---|---|
| API Gateway + Lambda | **Working** | One HTTPS URL serves the app, static files and API routes. |
| DynamoDB | **Working** | Case persistence and fresh-session checks passed; 30-day TTL. |
| S3 private evidence | **Working** | Upload, SHA-256 record, size caps and delete cleanup were exercised live. |
| IAM, CloudWatch, EventBridge Scheduler role | **Configured / observed** | Scheduler role exists; calendar export verified; email scheduling not exercised. |
| SES | **Not exercised** | Permission exists in IAM, but reminders used `.ics`; no email was sent. |
| CloudFront | **Blocked** | Account verification denied new distributions; not required. `IncludeCloudFront=false`. |
| Amazon Bedrock | **Blocked** | Nova Lite/Micro `ValidationException: Operation not allowed`; Titan Text Express end-of-life. API returns `503` with manual fallback. |
| Amazon Transcribe | **Blocked** | `SubscriptionRequiredException`; typed deterministic intake is live instead. |
| Cost Explorer | **Denied** | Billing was verified manually in the AWS Billing Console; no spend figure inferred from call counts. |

---

## Submission kit

All final-review material is in [`submission/`](submission/README.md):

- Idea brief, Bharat Impact, technical innovation
- AWS build summary and actual architecture diagram
- Verified benchmarks with explicit limitations
- Exact three-minute demo recording script
- Beginner-friendly explanation
- 50 challenging judge Q&As
- Final submission checklist
- Repository structure and setup notes

Sensitive identifiers (Team ID and member email addresses) are intentionally not stored in this repository.

---

## Responsible use

Wapas provides information, not legal advice. It never claims that money will be returned. The bank decides the outcome. Screenshot images stay in the browser; typed text goes only to the deterministic field parser; helper invitations travel in a URL fragment and are exchanged once for a short-lived scoped token. Case records expire after 30 days and evidence objects after one day.

The repository is public for competition review. Production remains frozen; do not redeploy or submit automatically without explicit approval.
