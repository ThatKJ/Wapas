# Architecture

```
 Mobile browser (React+Vite SPA, Hindi-first, rule interpreter in TS → works offline for the timeline)
   │  HTTPS
 CloudFront ──► S3 (static site, private, OAC)
   │
 API Gateway HTTP API (throttle 5 rps / burst 20; CORS = our domain)
   │
 Lambda "api" (Python 3.12, single function, router)          Lambda "remind" (Python)
   ├─ rules/ interpreter + packs (same JSON as browser)            ▲
   ├─ extract: Bedrock Converse (Nova Lite, apac/in geo profile)   │ EventBridge Scheduler
   │           image → strict JSON schema (no free text)           │ one-time schedule per deadline
   ├─ voice (P1): Transcribe hi-IN batch on S3 audio               │ (auto-delete after run)
   ├─ packet: PDF (fpdf2) + SHA-256 evidence index ────────────────┘
   ├─ DynamoDB  wapas-cases (on-demand, TTL)                 SES (email; sandbox → verified addrs)
   └─ S3 wapas-evidence (SSE-S3, private, presigned PUT, lifecycle 1 day)
```

**Seven core services:** Lambda, API GW, DynamoDB, S3, EventBridge Scheduler, Bedrock, plus CloudFront.
- Delivery adds SES.
- P1 adds Transcribe.
- Not used:
  - Cognito: magic-link capability tokens are enough.
  - Step Functions: no long workflow.
  - SNS SMS: needs DLT registration and is billable.
  - WAF: billable.

## Data flow
1. Act Now writes `events[]` with timestamps, client-side first, then syncs.
2. Upload uses a presigned PUT to S3. `POST /extract` → Bedrock → JSON → schema validation → **image deleted** → fields returned for confirmation.
3. `POST /assess` → interpreter → `{verdicts[], trace[], deadlines[], gaps[]}`.
4. Deadlines → Scheduler one-shot schedules (`ActionAfterCompletion=DELETE`).
5. `POST /packet` → PDF to S3 (1-day lifecycle) → presigned GET.

## DynamoDB single table `wapas-cases`
| PK | SK | Attributes |
|---|---|---|
| `CASE#<ulid>` | `META` | regime, bank_type, holder_type, fault, gross_paise, recovered_paise, comp_used_before, lang, created, `ttl` (+30 d), token_hash (SHA-256 of capability token), helper_token_hash?, helper_scope |
| `CASE#<ulid>` | `EVT#<iso>` | type (TXN, ALERT, NCRP, BANK, BANK_REPLY), at, source (user, extracted), confidence |
| `CASE#<ulid>` | `EVID#<n>` | kind, sha256, extracted_fields, deleted_at |
| `CASE#<ulid>` | `SCHED#<id>` | deadline_type, due, schedule_name |
| `QUOTA#<yyyy-mm-dd>` | `AI` | count (global daily Bedrock cap of 300, conditional update) |

## Evidence model
`{id, kind: screenshot|sms|bank_reply|voice, sha256_of_original, captured_at, fields: {utr, amount_paise, txn_at, payee_vpa, bank, app}, field_confidence, user_confirmed: bool, deleted_original: bool}`

Reconciliation (P1) compares the same field across evidence items. A conflict becomes a gap of type `CONFLICT`.

## Decision trace model
`{rule_id, pack, cite, inputs_used: {days_to_bank:3,…}, conditions: [{expr, value, pass}], outcome, amount_paise, plain_hi, plain_en}`. Every verdict card opens its trace. The timeline "what-if" re-runs the interpreter client-side, then diffs the traces.

## Fallbacks
| Fails | Fallback |
|---|---|
| Bedrock | Manual form (always available) |
| Transcribe | Typing |
| SES | `.ics` file + in-app list |
| API down | Client-side engine + local case (IndexedDB), with packet generated client-side (P2) |

## Deployment
- AWS SAM (`template.yaml`) in ap-south-1. GitHub repo (private until the user approves making it public).
- `sam deploy` from a laptop. **First deploy by Sun 29 Nov 23:00.**
- Free-plan account. $5 budget alert. Log retention 3 days. Lambda reserved concurrency 5.

## Repository structure
```
wapas/
  rules/packs/{R2017-CB,R2027-CB}.json   rules/fixtures/*.json (golden + adversarial)
  backend/  app.py  engine.py  extract.py  packet.py  remind.py  tests/
  frontend/ src/{engine.ts, screens/, i18n/hi.json, en.json}  tests/
  template.yaml  README.md  docs/ (brief, build summary, architecture.png)
```

## Cost
- Under $0.10 per 100 cases, about $1 per 1,000, about $9 per 10,000. Idle cost is about $0 until 17 Dec.
- **Hour-0 checks:**
  - Free-plan eligibility for Scheduler, SES and Transcribe.
  - Nova Lite access and the geo profile ID in ap-south-1.
  - Unit prices in the Billing console.
