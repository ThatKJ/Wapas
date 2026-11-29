# Technical innovation — Wapas

The innovation is **not a novel model**. It is the engineering discipline around a high-stakes, date-sensitive decision: deterministic rules, dual-language parity, conservative uncertainty, user-confirmed evidence, and a minimal AWS footprint.

## 1. Deterministic, versioned decision core

- TypeScript is the reference engine; Python is the deployed API port.
- `assess(facts, asOf)` returns pathways, conditions, deadlines, gaps, trace, regimes and citations.
- `simulate(base, patch, asOf)` returns `hypothetical: true` plus explicit status/amount changes without mutating the base case.
- Engine version `1.0.0`; rule packs version `2026-11-28.1`, verified by `/health`.
- 120 frozen development fixtures + 12 blind holdout cases, 10,000 invariants per language, and cross-language digests recorded in the engine test matrix.

**Why it matters:** answers are repeatable, reviewable and testable; a model cannot silently change a deadline or amount.

## 2. Per-transaction regime selection with conservative time logic

- The IST calendar date of each transaction selects R2017 or R2027; a case may mix regimes.
- R2027 uses five calendar days from occurrence with inclusive due-date handling.
- R2017 uses working days from the bank alert, excluding Sundays and 2nd/4th Saturdays. Other bank holidays are not modelled; up to two unmodelled holidays are handled conservatively, so affected results become `conditional`.
- Every R2017 working-day deadline is marked `approximate: true`.

**Why it matters:** the system is explicit about the edge where a rule cannot be certain.

## 3. Uncertainty as a first-class output

- Statuses include `likely`, `conditional`, `window_closed`, `not_applicable`, `guidance`, and `unsupported`.
- Unknown fault emits bank, third-party and customer branches with `met: null` conditions; it never invents a fault.
- Conflicts and invalid inputs downgrade affected pathways to `conditional` instead of throwing.
- Freeze-restoration and ombudsman guidance are always present, so the engine never outputs “nothing can be done”.

## 4. Field proposals are not facts

- Browser OCR uses Tesseract.js 5.1.1 loaded from a CDN and runs on the device; the screenshot is not uploaded.
- Typed Hindi/English/Hinglish text goes to a deterministic server parser, not a speech or language model.
- Proposed fields are stored with `user_confirmed: false`; only explicit confirmation copies them into facts.
- If Bedrock or Transcribe is unavailable, the API returns `503 {"fallback":"manual"}` with no invented fields.

**Why it matters:** extraction quality problems cannot silently become legal conclusions.

## 5. Static hosting through a strict allowlist

- API Gateway serves both `/` and the JSON API from one Lambda.
- `backend/public_assets.py` maps exactly 11 request paths to known files and MIME types.
- No request-derived filesystem path, no directory listing, no backend source, evidence object or research artifact is public.
- `/dev` and `/dev/` both resolve via an injected `<base href="/dev/">`; helper links are stage-prefixed.
- Static responses use `no-referrer`, `nosniff` and 5-minute public caching; API responses use `no-store`.

**Why it matters:** the single-link deliverable did not require opening a file server or a CDN bucket.

## 6. Safe helper access

- An owner creates a helper invitation; the raw token is hashed on the server.
- The invitation is placed in a URL **fragment**, so it is not sent in the HTTP request or access logs.
- It is exchanged once for a 30-minute scoped bearer token; both tokens are hashed before comparison.
- Read-scoped helpers cannot write; replayed, revoked and cross-case invitations are refused.

Live checks covered fresh-context exchange, read-only view, fragment clearing, stage-prefixed URL, no helper banner for strangers, 401 owner-token refusal, 200 scoped read, and 403 write refusal.

## 7. Evidence and cost controls

- Uploaded evidence returns a SHA-256 digest; decoded size is capped at 2 MB.
- When S3 is configured, uploads use a presigned POST with a 0–2 MB `content-length-range`, not an unbounded PUT.
- Evidence objects expire after 1 day; case records after 30 days; case deletion removes evidence records and schedules.
- AI usage caps (`AI_DAILY_CAP=20`, `AI_PER_CASE_CAP=3`) use atomic DynamoDB counters in production.
- AWS Budget `wapas-demo-day-5usd` exists with an 80% actual-spend SNS notification; it is visibility, not a hard cap.

## 8. Verification as part of the design

- Local: `npm run verify:all` passed; engine, bank reply, API, build, staging, infra, typecheck, browser, UI and synthetic evaluation all covered.
- Live: 48/48 API/static/security checks and 16/16 feature checks.
- Final cache-free production sanity: 25/25 with cache-busted HTTP and a fresh browser context.
- Health latency measured 20/20 OK with p50 165.3 ms, p95 206.8 ms and max 209.4 ms.

## Explicit non-innovations / limitations

- No executed Bedrock or Transcribe integration; both were denied on this account.
- No CloudFront distribution; new distributions were blocked by account verification and are not required.
- No SES email was sent; reminders use `.ics`.
- No A/B/C LLM benchmark was executed; arm D was executed locally only.
- No claim of general OCR, speech, real-case, or cost accuracy is made.
