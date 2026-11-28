# Wapas hardening report (local evidence only)

Status: **local verification only**. No AWS account was used, no AWS service was contacted, and nothing was deployed.

## Recovery point

- Local-only checkpoint: `82279fd Checkpoint: Wapas engine, API, web demo and AWS scaffold`.
- Not pushed. Repository remains private.
- Pre-checkpoint redaction scan found no Team ID, member emails, tokens or keys in the worktree. The only `Bearer` match was generic API documentation text.

## Browser evidence (real Chromium, offline)

Command: `python3 tests/browser_journey.py`
Result: **0 issues** (`artifacts/browser_report.json`).

Covered at 1440px and 390px: Act Now → synthetic screenshot upload → six confirmable field suggestions → confirmation → questions → timeline verdict/counterfactual → trace → bank-reply analyser → evidence gaps → case packet → calendar export → privacy → English toggle → safe reset; plus the public tests page, read-only helper view, keyboard tab sequence, invalid amount, real-upload no-invention path, empty bank reply and mid-flow refresh. Screenshots: `artifacts/screenshots/`.

Bugs found and fixed by this testing:

1. `renderI18n()` replaced a `<span>` containing `<strong id="dayLabel">`; `renderTimeline()` then threw and rendered zero `.path-row` elements. The label span was separated from the dynamic value.
2. Timeline edge pins overflowed the viewport by 8px at 375/390px. Edge pins now anchor to their container edges.
3. A real uploaded image produced six empty fields, manual warnings and a disabled confirmation button — no invented extraction or hidden model call.

## Rendered UI/UX audit

Command: `python3 tests/ui_audit.py`
Result: **0 issues** (`artifacts/ui_audit.json`).

Checks: contrast ratios, typography floors, touch-target sizes, focus visibility, horizontal overflow across all screens at 375/390/1440px, Hindi rendering with Devanagari fallback, English toggle, and loading / no-model / invalid-upload / empty-reply states. Screenshots: `artifacts/screenshots/ui-*`.

## P1 flow status

- **Hindi voice:** local parser/vocabulary and API fallback implemented; live Amazon Transcribe **NOT EXECUTED**.
- **Helper mode:** read-only scoped token, disabled fact inputs, regime toggle and event ticks, plus helper banner verified in browser.
- **Bank-reply analyser:** rule-only TS/Python port with 13 synthetic fixtures and exact differential; bank always decides, no liability promise; class and next steps rendered in Hindi with the raw class retained in `data-class`.

## Extraction / voice / benchmark

Command: `python3 eval/evaluate_local.py`

Corrected interpretation of the 12-case / 72-field results:

- Extraction: **local structured-proposal validation** (`extract.validate` on supplied proposals, `extract.manual` fallback). It does **not** measure screenshot/OCR extraction accuracy.
- Voice: **local transcript-text parsing** (`voice.fields_from_text` on supplied text). It does **not** measure speech-transcription accuracy.
- Duplicate UTR detection reported; provenance `synthetic`; `aws_contacted: false`.

Two independent expectation defects were corrected by fixing the parser, not the ground truth: `voice_05` falsely detected `SBI` inside the VPA `safe.merchant@oksbi` (bank matching now requires whole words; expected `bank: null` retained), and `voice_10` captured a trailing `.` in the VPA (now stripped; expected `merchant@indus` retained).

Comparative benchmark (`eval/benchmarks/A_B_C_D.md`): A = general-purpose LLM without regulations, B = same LLM with primary RBI regulations, C = manual official-guidance workflow, D = Wapas. A/B are **NOT EXECUTED — no authorized LLM/AWS account or permissions**; C is defined but not executed (no independent operators); D was executed locally on frozen synthetic fixtures only. Local component ablation is kept separate in `eval/benchmarks/COMPONENT_ABLATION.md`. No latency, cost or accuracy numbers were fabricated.

## AWS readiness

See `docs/AWS_READINESS.md`. `python3 scripts/validate_infra.py` passes offline structural checks (10 resources, packaged Lambda files, no API CORS, zero API cache TTL, no-store API responses). `sam`, `cfn-lint` and `boto3` are absent locally; official `sam validate`/`cfn-lint` remains outstanding. No deployment.

## Fixture, invariant and API security results

Full command: `export PATH=/private/var/folders/13/0k9vbdm12j5g2c8nbk74y2s40000gn/T/opencode/tsc/node_modules/.bin:$PATH; npm run verify:all` — **pass**, with:

- TypeScript engine suite: **136/136** pass; Python parity suite: **8/8** pass.
- Bank-reply analyser: **13/13** TS fixtures + **2/2** Python parity checks.
- API red-team suite: **47/47** pass, including `-W error::ResourceWarning`.
- Typecheck clean; offline infra validator OK (**10 resources**, no dependency cycles, packaged Lambda files).
- Real-browser journey **0 issues**; rendered UI audit **0 issues**; synthetic eval **12/12 cases and 72/72 fields** for each corrected local measurement.
- `build:engine` regenerated `web/engine/index.js`, `web/engine/bank_reply.js`, rule packs and fixtures.

Fixture/invariant workstream (`engine/test/TEST_MATRIX.md`):

- **120** shared development fixtures (60 original unchanged + 60 added), **12** separate blind holdout cases; SHA-256 freeze record in `engine/test/fixtures/FROZEN.md`.
- **10,000** deterministic invariants per language, **20** `simulate` checks, **132** full cross-language comparisons (120 development + 12 holdout) plus counterfactual and digest parity.
- Shared xorshift32 seed `0xC0FFEE`, FNV-1a 32-bit canonical-JSON digest, pinned identically in TS/Python: `{"assessment":"df4bffaa","simulate":"f5bff3af","count":10000,"simulateCount":20}`.

Nine Python-engine divergences were found and fixed in `backend/engine.py` (TS remained the reference): R2027 non-commercial citation suffix; R2017 deadline labels/states and cap note; working-day window; trace booleans/inputs; guidance condition texts; `R2017.shadow_reversal` approximate flag; R2027 conflict downgrade regression `R06`.

Twelve API weaknesses were fixed in `backend/app.py`/`test_api.py`: read-only helper `DELETE`, expired cases accepted, non-dict bodies, non-string tokens, evidence-ID traversal, upload kind/content mismatch, duplicate evidence IDs, reminder header injection, raw error leakage, bank-reply input hardening, deletion failures, and AI budget/failure regressions.

## Bounded independent security review (read-only, post-integration)

One independent reviewer audited the integrated work after all workers finished. Verdict: **no Critical or High findings remain**. It re-ran the browser journey (0 issues), UI audit (0 issues), infra validator (OK), bank-reply TS suite (13/13) and TS/Python parity (2/2). Every actionable finding was fixed and re-verified:

1. **Critical — CloudFormation cycle.** `WapasApi` referenced `WebDistribution.DomainName` while `WebDistribution` used the API as an origin; CloudFormation would reject this before stack creation. Removed API CORS entirely (the browser reaches app and API same-origin through CloudFront) and made the validator fail if a `Cors` block returns. The generated `web/engine/bank_reply.js` is committed so a clean checkout does not break the module graph.
2. **High — helper read-only was overstated.** `#regimeToggle` and `.tick` controls still mutated facts. Disabled in helper mode; browser journey asserts every fact control is disabled.
3. **Medium — unbounded presigned PUT.** A caller could store a huge object and OOM the extraction Lambda. Replaced with a presigned POST carrying a 0–2 MB `content-length-range`; `extract.extract()` also checks `ContentLength` before `Body.read()`.
4. **Medium — non-atomic AI budget counters.** Production counters now use conditional DynamoDB `ADD` updates so concurrent calls cannot bypass `AI_DAILY_CAP`/`AI_PER_CASE_CAP`.
5. **Medium — evidence lost on transient AI failure.** `extract.extract()` now deletes the original only after successful parse/validation, preserving manual fallback/retry.
6. **Low — cross-case transcription probing.** `/cases/{id}/transcripts/{job}` now verifies job ownership before calling Transcribe/S3.
7. **Low — helper token in URL.** Added `Referrer-Policy: no-referrer` and `X-Content-Type-Options: nosniff` to API responses; the query-string form was removed: invitations now travel in a URL fragment and are exchanged once for a 30-minute scoped bearer token.
8. **Medium — confirmation exceeded applied behavior.** Confirmed `bank` is applied to `#inBank`; payee VPA/app are labelled reference-only; the case packet records the field source.
9. **Medium — AI/privacy wording contradicted the offline demo.** Replaced "AI reads the screenshot" and "original file deleted after AI reads it" with explicit no-model, no-upload, tab-local wording.
10. **Medium — bank-reply output was English-only in a Hindi UI.** Class labels and all 12 next steps are translated; the raw class stays in `data-class`.
11. **Medium — over-broad OTP substring rule.** "Under review; OTP verification pending" was routed to `REJECTED_NEGLIGENCE`. The customer-fault branch now requires a rejection cue; negative fixture BR13 is pinned in both languages.

All fixes were re-run after the edits: full `npm run verify:all` passed (counts above). AWS-specific claims remain **unverified** by design (no SAM/cfn-lint/account).

## Blockers and exact user actions

1. Provide the authorised AWS account/alias and confirm `ap-south-1` plus Free Tier compatibility or explicit spend approval.
2. Provide/verify the SES sender in `ap-south-1` and say whether the account is out of the SES sandbox.
3. Complete AWS Builder Center student verification for all four members.
4. Confirm the organiser-approved private-repository access mechanism and the generated CloudFront HTTPS URL; no custom domain.
5. Confirm the URL must stay live through 2026-12-17 and record the public URL, repo link, brief, demo video and submission screenshot at submit time.
6. Approve any public push; until then the repository stays private and the checkpoint remains local.

## Files

- Browser harness: `tests/browser_journey.py`, `tests/ui_audit.py`, `tests/README.md`
- Evidence: `artifacts/browser_report.json`, `artifacts/ui_audit.json`, `artifacts/screenshots/`
- Evaluation: `eval/`
- AWS gates: `docs/AWS_READINESS.md`, `infra/template.yaml`, `scripts/validate_infra.py`
- Bank-reply differential: `engine/test/bank_reply.test.ts`, `backend/test_bank_reply.py`
