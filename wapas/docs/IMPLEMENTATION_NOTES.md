# Wapas implementation notes (local build)

This file records what the current code actually does. It is not a claim of deployment or pilot validation.

## Run locally

```bash
cd wapas
npm test                 # TypeScript fixtures + Python parity
npm run test:api         # router / auth / upload / fallback tests
npm run typecheck        # needs TypeScript 5.9 on PATH
npm run build:engine     # regenerates web engine + backend/rules/packs.json
npm run validate:infra   # offline YAML/resource/package checks; no AWS calls
python3 backend/app.py   # API on http://127.0.0.1:8000
python3 -m http.server 8765 --directory web   # static demo on :8765
```

The browser demo at `/tests.html` runs the same fixtures against the generated browser engine.

## API notes

- `POST /cases/{id}/uploads` accepts `content_type` in `image/png`, `image/jpeg`, `image/webp`, `audio/mp4`, `audio/webm` and the evidence kinds `screenshot`, `sms`, `bank_reply`, `voice`. With `bytes` (base64) it stores immediately and returns a SHA-256 digest; decoded size is capped at 2 MB. Without bytes it returns a 5-minute presigned S3 POST form with a `content-length-range` condition of 0–2 MB when `EVIDENCE_BUCKET` is set, so oversized objects cannot be uploaded in the first place.
- `POST /cases/{id}/extract` returns strict `{fields, confidence, warnings}` after validation. Model text is untrusted, never decides rights, and the S3 object is deleted in a `finally` block. If Bedrock is unavailable, the API returns `503` with `fallback: "manual"`. In the no-AWS local demo it returns the same deterministic empty-field shape with HTTP 200 so manual entry remains usable.
- Field confirmation is deliberately not automated. Extracted values are stored on the case as `extracted_fields` with `user_confirmed: false`; only user-confirmed facts may be copied into `facts`.
- AI use is capped by `AI_DAILY_CAP` (default 300) and `AI_PER_CASE_CAP` (default 20). Local counters live in the process; on AWS they use the shared cases table under the reserved key `__ai_counter__`.
- Helper URLs are `?helper=<token>`; both that query token and a `Bearer` helper token are hashed before comparison. Read-scoped helpers cannot write, and owner tokens retain full access.
- `DELETE /cases/{id}` removes local/S3 evidence records and EventBridge schedules when the scheduler is configured.

## P1 additions

- `POST /cases/{id}/bank-reply` runs `backend/bank_reply.py`: deterministic keyword rules plus the computed deadline, no model call. It returns a class, next steps and a citation. The `bank_decides: true` flag is always present.
- `POST /cases/{id}/transcribe` starts an Amazon Transcribe `hi-IN` job for voice evidence; `GET /cases/{id}/transcripts/{job}` polls it, extracts proposed fields locally from the transcript, deletes the source audio on completion and marks the evidence record deleted. Without AWS it returns `503` with `fallback: "manual"`.
- `POST /cases/{id}/helpers` issues a `read`/`write` helper token; `DELETE /cases/{id}/helpers` revokes it and is owner-only. The web demo understands `?helper=<token>` by entering a disabled-input, read-only view.
- Voice and extraction fields are always proposals; `user_confirmed: false` prevents them from reaching the rule engine until a person confirms them.

## AWS scaffold

`infra/template.yaml` is SAM-based and targets `ap-south-1`. It includes API Gateway, one Lambda with reserved concurrency 5, DynamoDB with 30-day TTL, private S3 evidence with 1-day lifecycle, private web bucket behind CloudFront OAC, a zero-cache API policy that forwards authorization, Bedrock invoke permission, SES send permission, and an EventBridge Scheduler role.

**Not done:** `sam validate`, `sam build`, `sam deploy`, budget alert setup, domain/URL wiring, and every live service check. `scripts/validate_infra.py` only checks YAML syntax, resource presence and packaged Lambda files; it makes no network calls.

Before deployment, confirm: Free-plan eligibility, Bedrock Nova Lite availability in `ap-south-1`, Transcribe `hi-IN` if voice is enabled, a verified SES sender, the RBI 1 Jan 2027 date, and Builder Center student verification for every member. Synthetic extraction accuracy and the timed pilot also remain unmeasured.
