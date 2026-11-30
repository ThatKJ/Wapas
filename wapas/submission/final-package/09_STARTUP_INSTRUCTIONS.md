# Repository structure and reproducible setup

## Purpose

This document makes the frozen repository reviewable without guessing how to run it. It describes the current tree, the commands that were used for verification, and the boundary between local-only and live checks. It does not change the application.

## Verified environment

| Tool | Version observed locally | Note |
|---|---|---|
| Node | `v26.5.0` | Node 22+ is needed for `node --experimental-strip-types` |
| npm | `11.17.0` | Installs the local TypeScript compiler used by `npm run typecheck` |
| Python | `3.14.7` | API Lambda targets Python 3.12 |
| Chromium | Playwright-managed | Needed only for browser and UI checks |

## Current tree

```text
wapas/
├── README.md
├── backend/
│   ├── app.py                    # Lambda handler + local JSON API server
│   ├── engine.py                 # Python port of the rule engine
│   ├── bank_reply.py             # deterministic bank-reply classifier
│   ├── extract.py                # Bedrock/manual extraction boundary
│   ├── voice.py                  # typed-text parser + Transcribe adapter
│   ├── public_assets.py          # 15-path static allowlist, MIME types, security headers
│   ├── remind.py                 # ICS generation and optional EventBridge/SES reminders
│   ├── rules/packs.json          # generated rule packs
│   └── test_*.py                 # engine, bank-reply and API tests
├── engine/
│   ├── src/                      # TypeScript reference engine and types
│   ├── rules/                    # source packs
│   └── test/                     # fixtures, holdout, invariants, snapshots, frozen hashes
├── web/
│   ├── index.html                # landing, guided recovery and advanced workspace shell
│   ├── app.js                    # i18n, intake, OCR, timeline, helper and packet UI
│   ├── styles.css                # approved visual system
│   ├── tests.html / tests.js     # public rule-test page
│   ├── engine/                   # generated browser engine
│   ├── rules/                    # generated packs
│   └── fixtures/                 # generated fixtures
├── infra/template.yaml           # SAM template; CloudFront resources are conditional
├── scripts/
│   ├── build_engine.mjs          # regenerates browser engine and backend packs
│   ├── stage_public.py           # stages only allowlisted web files
│   ├── validate_infra.py         # offline YAML/resource/package checks
│   ├── verify_live.py            # 56 live API/static/security/concurrency checks
│   └── collect_usage.py          # CloudWatch usage collection (needs boto3/AWS)
├── tests/
│   ├── browser_journey.py        # local or live real-browser journey
│   ├── ui_audit.py               # rendered UI audit
│   ├── live_features.py          # live OCR, typed intake and helper checks
│   ├── capture_redesign.py       # 40-screen visual capture
│   └── README.md
├── eval/
│   ├── evaluate_local.py         # offline synthetic validator/parser harness
│   ├── eval_results.json
│   ├── benchmarks/               # A/B/C/D definitions and component ablation
│   └── synthetic_*_dataset/       # synthetic manifests, images and transcripts
├── docs/                         # engine contract, AWS readiness, hardening, submission record
├── artifacts/                    # verification, deployment, design and blocker evidence
└── submission/                   # this final-review kit
```

Generated or gitignored outputs include `backend/public/` (staged web files) and local caches. They are rebuilt by `npm run stage:public` and `npm run build:engine`.

## Fresh local setup

```bash
cd wapas
npm install --no-audit --no-fund
python3 -m pip install playwright requests pyyaml boto3
python3 -m playwright install chromium
```

`boto3` is only needed for `scripts/collect_usage.py`; local verification and the synthetic evaluation do not contact AWS.

## Full local verification

```bash
npm run verify:all
```

This runs, in order:

1. `npm run test` — TypeScript engine fixtures plus Python parity, holdout and invariants.
2. `npm run test:bank-reply` — 13 TS bank-reply fixtures plus 2 Python parity checks.
3. `npm run test:api` — 59 API/security router tests.
4. `npm run build:engine` — regenerate `web/engine/` and `backend/rules/packs.json`.
5. `npm run stage:public` — copy only the allowlisted files into `backend/public/`.
6. `npm run validate:infra` — offline CloudFormation structure, resource and dependency checks.
7. `npm run typecheck` — TypeScript typecheck.
8. `npm run test:browser` — real Chromium journey at desktop and mobile widths.
9. `npm run test:ui` — contrast, typography, touch targets, overflow and UI states.
10. workspace, simplicity, guide and synthetic evaluation suites complete the run.

Result recorded at the frozen checkpoint: **passed**, with 0 browser issues and 0 UI issues.

## Individual entry points

```bash
npm run test
npm run test:bank-reply
npm run test:api
npm run typecheck
npm run validate:infra
npm run test:browser
npm run test:ui
npm run test:eval
python3 eval/evaluate_local.py
```

## Running the app

```bash
python3 -m http.server 8765 --directory web    # browser UI preview at 127.0.0.1:8765
python3 backend/app.py                         # JSON API at 127.0.0.1:8000
```

The static preview is useful for layout, accessibility, rule tests and no-model fallbacks. The full integrated app is the live API Gateway URL. Do not start a new deployment during final review.

## Live verification (read-only)

```bash
python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
python3 tests/browser_journey.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev \
  --report artifacts/live_browser_report.json --shots artifacts/live_screenshots
python3 tests/live_features.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
```

These write local reports and contact the existing public URL. They do not deploy or modify infrastructure.

## Boundaries

- Local tests do not contact AWS.
- `verify_live.py`, `browser_journey.py --base ...` and `live_features.py` contact only the existing public URL.
- `scripts/collect_usage.py` reads CloudWatch; it is for evidence collection, not verification.
- Deployment commands exist in `docs/AWS_READINESS.md` but are intentionally not part of the final-review workflow.
