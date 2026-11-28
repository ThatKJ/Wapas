# 06 — AWS feasibility (finalists)

Base facts are in `agent_outputs/C.md`.
- **[F]** means fetched this session.
- **[U]** means a price or limit from prior knowledge. **Verify each [U] in the console Free Tier page and Bedrock pricing page on day 1.**

## Account decision
- Use an **AWS Free plan** account [F, C-001]. Overspend is impossible, and the rule "built using AWS Free Tier" is plainly satisfied.
- Free plan lasts 6 months or until credits run out, so it covers 17 Dec.
- Do **not** join Organizations or Control Tower, which auto-converts to Paid [F].
- Region: **ap-south-1 (Mumbai)**. Bedrock is reached via the India geo cross-Region inference profile [F, C-003].

## Shared minimal stack (all 3 finalists)
```
Browser (static SPA, Hindi/English)
  └─ CloudFront → S3 (static site)                       ← public URL that stays up until 17 Dec
  └─ Lambda Function URL / HTTP API (throttled)
        ├─ Bedrock (Nova Lite, multimodal): screenshot/SMS → JSON fields   [only AI step]
        ├─ Rule engine (pure Python in Lambda, versioned rule packs)       [the core, deterministic]
        ├─ DynamoDB (cases, TTL)       S3 (evidence, SSE, lifecycle 30d, presigned PUT)
        └─ EventBridge Scheduler (one-time schedules per deadline) → Lambda → SES email
```
Five core services (Lambda, DynamoDB, S3, EventBridge Scheduler, Bedrock), plus CloudFront and SES for delivery. No Cognito in P0: a case is reached via an unguessable link. No Step Functions, SQS or SNS SMS.

## Per-finalist service justification
| Service | C01 Wapas | C02 Atka | C03 Hisaab |
|---|---|---|---|
| Bedrock Nova Lite | Read txn screenshot/SMS → UTR, amount, time, payee, bank. Draft letter prose around rule outputs | Read passbook/Aadhaar/status screenshot → name, DOB, account, status text | Normalise voice transcript → {date, hours, rate, paid} |
| Rule engine (Lambda) | RBI 2017 vs 2027 regimes (spike passes) | Failure taxonomy + cross-script name match | Min-wage + claim computation |
| EventBridge Scheduler | **Essential.** 5-day window, 45-day bank deadline, Ombudsman escalation reminders | Re-check reminders (weak) | Weekly summary (weak) |
| Transcribe / Polly | Optional Hindi voice intake | — | **Essential** (Indic list [F, C-004]); Polly Hindi only [F] |
| Textract | Fallback OCR if Bedrock image read fails (Hindi OCR unconfirmed [C-008]) | Same | — |
| Why AWS beats a static site | Durable per-case timers, secure evidence store, managed multimodal model in an India region | OCR + model | Indic ASR |

## Cost estimates (C01; C02 and C03 are similar or lower)
Assume one "event" = one screenshot extraction (~1.5k input tokens incl. image, ~400 output) + 1 letter generation (~1k in / 800 out) + 3 schedules + 3 emails + ~10 Lambda invocations.

| Item | Unit price [U] | 100 events | 1,000 | 10,000 |
|---|---|---|---|---|
| Bedrock Nova Lite (~$0.06/M in, ~$0.24/M out) | ~$0.0005/event | $0.05 | $0.50 | $5 |
| Lambda | Free-tier scale | $0 | $0 | ~$0 |
| DynamoDB on-demand | ~$1.25/M writes | ~$0 | ~$0.01 | ~$0.1 |
| EventBridge Scheduler | 14M/mo free [U] | $0 | $0 | $0 |
| SES (~$0.10/1k) | | ~$0 | $0.3 | $3 |
| S3 + CloudFront | Free-tier scale | $0 | $0 | ~$0.5 |
| **Total** | | **< $0.10** | **~$1** | **~$9** |

- **Keeping it live until 17 Dec:** about $0 idle, since everything is serverless with no hourly resources.
- Credits are **not** treated as unlimited. The app-level cap below bounds the worst case.

## Cost-abuse controls (P0)
- Lambda reserved concurrency of 5.
- HTTP API throttle of 5 rps / 20 burst.
- Per-IP and global **daily Bedrock call counter in DynamoDB**, with hard stop at about 300/day.
- Upload limit of 2 MB, image types only.
- Log retention of 3 days.
- $5 budget alert.
- No WAF, because it is billed [C].

## Traps (must check on day 1)
1. **Bedrock model access and quota** in a new Free-plan account. Request Nova Lite access *first hour*. Fallback: Textract + regex + template letters. The rule engine needs no AI.
2. **SES sandbox** only sends to verified addresses [U]. Production access needs a request with no guaranteed turnaround. For the demo, verify judge or demo inboxes, and show reminders in-app plus an `.ics` calendar download. That fallback needs no email at all.
3. SMS to India needs DLT and is billable, so avoid it [C-007].
4. Free plan auto-closes at 6 months, so export code and config.

## Security and privacy (C01 handles sensitive financial PII)
- Data minimisation: store only the extracted fields plus a user-consented screenshot.
- S3 SSE and private bucket, presigned URLs only.
- DynamoDB TTL of 30 days by default, plus a "delete my case" button.
- No Aadhaar, card numbers or OTPs collected. Prompt-side redaction tells the model to drop any 12/16-digit number other than the UTR.
- Not legal advice: the tool states the rule text and paragraph, not an outcome guarantee.

## Fallback architecture
- If Bedrock is unavailable, use manual form entry plus Textract, and the rule engine and letters still work.
- If Scheduler or SES fails, the `.ics` export still covers reminders.
- The whole core runs client-side as well, so the demo works on bad Wi-Fi with a cached case.

## Build effort (C01, 1–4 people)
| Block | Hours |
|---|---|
| Rule engine + tests | 4 |
| Extraction prompt + eval on 10 synthetic screenshots | 3 |
| Lambda API + DynamoDB + S3 | 4 |
| Scheduler + email/ics | 3 |
| Frontend: upload → verdict → clocks → letter | 6 |
| Hindi strings | 1.5 |
| Deploy + IaC (SAM) + hardening | 3 |

Total is about 24–25 hours. Critical path: Bedrock access → extraction → rule engine → verdict UI → deploy.
