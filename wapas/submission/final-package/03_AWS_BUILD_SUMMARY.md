# AWS build summary — Wapas

## Deployment facts

| Item | Verified value |
|---|---|
| Stack | `wapas` |
| Region | `ap-south-1` |
| Stage | `dev` |
| Public URL | <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/> (also `/dev`) |
| API ID | `p26f7xi088` |
| Stack status | `UPDATE_COMPLETE` |
| Last updated | `2026-11-30T09:39:03.621000+00:00` |
| Deployed application commit | `6757d535e39544243c43b3e3aecafc22f44a478a` |
| Production evidence | `artifacts/deploy/2026-11-30-production-verification.json` |
| Rollback checkpoint | `1725a71d5f8da188474231a40f62e84d1bba35e8` |
| CloudFront parameter | `IncludeCloudFront=false` |
| Pushed publicly | No |

## Built and working

```text
Browser
  └─ HTTPS GET /dev[/] → API Gateway REST API p26f7xi088
       ├─ 15 allowlisted public paths → Lambda wapas-dev
       └─ JSON routes → same Lambda
            ├─ DynamoDB CasesTable (on demand, 30-day TTL)
            ├─ S3 EvidenceBucket (private, AES256, 2 MB cap, 1-day lifecycle)
            ├─ IAM roles/policies
            └─ CloudWatch metrics and logs
```

### API Gateway + Lambda

- `AWS::Serverless::Api`, stage `dev`, `/` and `/{proxy+}` with `ANY`.
- One `AWS::Serverless::Function`, handler `app.lambda_handler`, Python 3.12, 512 MB, 25 s timeout.
- No reserved concurrency: the account's `ap-south-1` limit is 10, which must leave 10 unreserved executions.
- The same Lambda serves static files and the JSON API; `base_path` derived from `requestContext.path` keeps `/dev` and `/dev/` working.
- Live evidence: 56/56 API/static/security checks, including 16 simultaneous DynamoDB PATCHes with every acknowledged update retained.

### Static frontend

- Staged from `web/` into `backend/public/` by `scripts/stage_public.py` using the explicit allowlist in `backend/public_assets.py`.
- 15 public paths, including the app shell, guide/workspace modules, generated engines, rule packs and fixtures. The canonical list is `backend/public_assets.py`.
- Verified: correct MIME types, no backend source leak, backend source 404, `no-referrer`, `nosniff`, static `max-age=300`, API `no-store`.

### Data and evidence

- DynamoDB `PAY_PER_REQUEST`, key `case_id`, TTL attribute `expires_at`, point-in-time recovery disabled.
- Fresh-session persistence, owner authorization, cross-case refusal, `PATCH`, case deletion and deleted-case 404 passed live.
- Private S3 evidence bucket with all four public-access blocks, AES256 encryption, and 1-day expiration.
- Real S3 upload and case-delete cleanup were exercised; decoded/presigned uploads are capped at 2 MB.
- Case packet returns an assessment plus a SHA-256 evidence index entry.

### Optional/configured AWS services

- IAM policy grants Bedrock invoke, Transcribe start/get, SES send and EventBridge Scheduler actions. Permissions do not mean the services were usable.
- EventBridge Scheduler role exists; reminders returned an `.ics` file with `ics_only: true` in live checks.
- CloudFront resources are declared conditionally in `infra/template.yaml` but were excluded from the stack because new distributions were blocked.

## Working versus unavailable

| Service / capability | Status | Evidence / consequence |
|---|---|---|
| API Gateway | Working | Live URL serves app and API; 56/56 checks |
| Lambda | Working | Python 3.12 router; 20/20 health reliability |
| DynamoDB | Working | Persistence, auth isolation, TTL, conditional revision writes; 16/16 concurrent PATCHes returned 200 and were retained |
| S3 private evidence | Working | Upload, digest, 2 MB cap, delete cleanup verified live |
| IAM | Working | Scoped policies and Scheduler role in template |
| CloudWatch | Observed | Usage collected: Lambda 314 invocations, 2 errors in the observed window; final live runs had 0 errors |
| EventBridge Scheduler | Configured, email scheduling not exercised | IAM role exists; ICS fallback verified |
| SES | Not exercised | Permission exists; no email sent; sender `no-reply@wapas.invalid` |
| CloudFront | Blocked | `AccessDenied — account must be verified before adding new CloudFront resources`; not required |
| Amazon Bedrock | Blocked | Nova Lite/Micro `ValidationException: Operation not allowed`; Titan Text Express end-of-life; API returned designed `503` manual fallback |
| Amazon Transcribe | Blocked | `SubscriptionRequiredException`; typed deterministic intake is live; API returned designed `503` manual fallback |
| Cost Explorer | Denied | `AccessDeniedException`; billing verified manually in AWS Billing Console |

## Cost and account controls

- Before deployment, AWS APIs reported enabled credits with approximately $139.97 remaining in aggregate. This is a point-in-time gate, not a spending guarantee.
- Internal target: ≤ $5 through Demo Day.
- Application caps: `AI_DAILY_CAP=20`, `AI_PER_CASE_CAP=3`.
- 2 MB evidence cap, 3 MB request-body cap, DynamoDB TTL, 1-day evidence lifecycle, low Lambda memory/time.
- AWS Budget `wapas-demo-day-5usd`: monthly $5, 80% actual-spend notification to SNS topic `wapas-cost-alerts`. This is **visibility only**, not a hard limit; no email subscriber is configured.
- Budget reported `ActualSpend = 0.0 USD` and `HEALTHY`. Cost Explorer is denied. Observed request counts are **not** a cost figure.
- Deployment used the account's root identity. No account identifier or credential is included here; future deployment should use a scoped identity with temporary credentials.

## Observed resource consumption

For `2026-11-27T21:00Z`–`2026-11-28T21:00Z` from `artifacts/aws_resource_usage.json`:

- Lambda: 314 invocations, 2 errors, max 3312.21 ms.
- API Gateway: 314 requests, avg 470.665 ms, 40 4XX and 6 5XX. The 5XX responses include intentional optional-service fallbacks.
- DynamoDB: 52 reads, 44 writes.
- Bedrock: 1 attempted invocation.

These counts are evidence of usage, not a spend calculation.

## Verification performed on the deployed build

- Final evidence: local `npm run verify:all` passed; browser 0 issues; UI 0 issues; capture 40 screens / 0 issues.
- Live API: 56/56, including real DynamoDB concurrency, helper authorization/revocation, isolation, persistence, evidence upload and deletion.
- Live browser: 0 issues, 0 console errors, 0 page errors.
- Live features: 16/16, including actual Tesseract OCR, typed Hindi/English intake, helper isolation and scoped token behavior.
- Deployed guided recovery and signature interaction: 10/10 focused checks.
- Final cache-free production sanity: 25/25 with cache-busted HTTP and fresh browser context.

## Do not redo during final review

Development is frozen: no redeployment, new AWS resources, Bedrock/Transcribe retry, public push, or automatic competition submission. Keep the verified URL live through 2026-12-17.
