# AWS deployment status — public prototype

**Status: LIVE PUBLIC PROTOTYPE.** The complete Wapas frontend and API are served by one AWS HTTPS URL. CloudFront is still blocked by account verification, but it is no longer required: the generated API Gateway stage URL is the accepted deliverable URL.

**Public URL:** <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev> (also works as `/dev/`).

## Account and cost gate

- User manually verified in the AWS Billing Console: account `thatkj`, **Free Plan**, **$139.97 USD** credits, **111 days** remaining, expiry **2027-03-18**. Only eligible Free Plan services were used.
- AWS identity used for deployment: account `623234913135`, ARN `arn:aws:iam::623234913135:root`. Root credentials should not be used going forward; create an appropriately scoped deployment identity with temporary credentials.
- Internal project target: **≤ $5 through Demo Day**. Application-level controls: `AI_DAILY_CAP=20`, `AI_PER_CASE_CAP=3` in the Lambda environment; daily atomic DynamoDB counters; 2 MB evidence cap; 3 MB request-body cap.
- An AWS Budget `wapas-demo-day-5usd` (monthly $5, 80% actual-spend notification to SNS topic `wapas-cost-alerts`) exists. This is a **visibility alert, not a hard spending limit**. No email subscriber is configured; the account owner must subscribe one to receive notifications.
- Cost Explorer remains denied (`AccessDeniedException — User not enabled for cost explorer access`). The budget reports `ActualSpend = 0.0 USD` and `HEALTHY`; no cost figure is inferred from API call counts.
- No paid-plan upgrade, subscription or unapproved expenditure was made.

## Deployed architecture

```text
Browser (desktop / mobile)
  └─ HTTPS GET /dev[/] ──────► API Gateway REST API p26f7xi088 (edge endpoint, stage dev)
       ├─ static assets ─────► Lambda wapas-dev (Python 3.12) — explicit 11-file allowlist
       └─ /health, /cases, /assess, … ─► same Lambda router
                                  ├─ DynamoDB wapas-CasesTable-AG712X80TLL8 (on demand)
                                  ├─ S3 wapas-evidencebucket-wp9hwt2wn7ht (evidence, presigned upload)
                                  ├─ IAM roles + EventBridge/Scheduler role (ICS reminders)
                                  └─ CloudWatch metrics/logs
```

- Stack `wapas`, `UPDATE_COMPLETE`, last updated `2026-11-28T21:00Z` (final env-cap deployment); region `ap-south-1`; 11 resources.
- `AWS::Serverless::Api` serves `/` and `/{proxy+}` with `ANY`; `BinaryMediaTypes` covers image assets. `IncludeCloudFront=false` keeps the optional conditional distribution out of the stack; no bypass was attempted.
- Frontend files are staged from `web/` into gitignored `backend/public/` by `scripts/stage_public.py` using an explicit allowlist in `backend/public_assets.py`. No directory listing, no path derived from a request, no backend source, evidence object or research artifact is reachable.
- HTML served at the stage root gets `<base href="/dev/">`, so both `/dev` and `/dev/` resolve relative modules and same-origin API calls. Helper invitations are stage-prefixed (`/dev/#helper=…&case=…`).
- Responses carry correct MIME types, `no-referrer`, `nosniff` and 5-minute public caching for static assets; API responses carry `no-store`.

## Verification evidence

| Check | Result | Evidence |
|---|---|---|
| Live API + static host | **48/48** | `artifacts/live_aws_report.json` |
| Live desktop + mobile browser journey | **0 issues**, 14 steps per viewport, 28 screenshots | `artifacts/live_browser_report.json`, `artifacts/live_screenshots/` |
| Live OCR / typed intake / helper isolation | **16/16** | `artifacts/live_features_report.json` |
| TypeScript engine + invariants | **136/136** (10,000 invariants per language) | `artifacts/local_verification.txt` |
| Python engine / bank reply / API | **8/8**, **2/2**, **55/55** | `artifacts/local_verification.txt` |
| Browser journey + UI audit (local) | 0 issues each | `artifacts/browser_report.json`, `artifacts/ui_audit.json` |
| `cfn-lint`, `sam validate --lint`, infra validator | all clean | `artifacts/local_verification.txt` |
| Synthetic eval (local deterministic proposals) | 12/12 cases, 72/72 fields | `eval/eval_results.json` |

Live checks cover persistence in a fresh session, owner authorization and cross-case isolation, assess/simulate/packet/reminders/bank-reply, helper fragment → single-use exchange → scoped bearer → read-only write refusal → replay refusal → revoke, stage-prefixed helper URLs, static allowlist and MIME types, backend-source 404, typed Hindi intake, real S3 upload and case deletion cleanup, and 20-call reliability.

**Measured live health latency:** p50 **165.3 ms**, p95 **206.8 ms**, max **209.4 ms**, 20/20 OK (final run). Earlier run: p50 230.2 ms, p95 252.9 ms, max 253.7 ms.

**Measured screenshot-to-field extraction:** Tesseract.js 5.1.1 ran fully in headless Chromium on the labelled synthetic receipt; **3/3 checked fields exact** (`UTR=UPIREF123456789`, `Rs 18,500.00` → `1850000` paise, `2027-01-10T10:00`), **5.4 s** on the final run (3.9 s in the isolated feasibility benchmark). The image was never uploaded; OCR text only proposes fields and every field requires explicit user confirmation. An earlier benchmark on a second synthetic receipt also read VPA, bank and app.

**Measured typed Hindi text intake:** the deterministic server parser returned **3/3 exact fields** in the live browser, with no speech model. Hindi typed text replaces unavailable Transcribe; audio upload is not used.

**Measured regulatory correctness:** 120 frozen development fixtures + 12 blind holdout cases, 10,000 deterministic invariants per language, cross-language digests, and live assess/simulate checks. Bank replies are classified locally; the bank, not the app, decides outcomes and no answer promises money.

**Measured security:** traversal, source disclosure, query-string helper credentials, cross-case tokens, replayed invitations, revoked helpers and read-only helper writes were all refused in live checks; static host leak grep returned 0.

## Optional AWS services — blocked, core unaffected

Recorded verbatim in `artifacts/aws_integration_attempts.json`:

- **CloudFront:** `AccessDenied — Your account must be verified before you can add new CloudFront resources`; request ID `5835b70a-fc3b-4e15-bb62-a33e88559472`. No further attempts; not required for the deliverable.
- **Bedrock:** `amazon.nova-lite-v1:0` / `amazon.nova-micro-v1:0` → `ValidationException: Operation not allowed`; Titan Text Express end-of-life. No retries. The API returns the designed `503 {"fallback":"manual"}` with no invented fields.
- **Transcribe:** `SubscriptionRequiredException — The AWS Access Key Id needs a subscription for the service`. No retries; deterministic typed intake is live.
- **SES:** not exercised; sender `no-reply@wapas.invalid`; reminders use downloadable ICS.
- **Cost Explorer:** access denied; user verified billing manually.

AI benchmark arms A (general LLM), B (LLM + regulations), C (manual official guidance) and real-model screenshot/speech accuracy remain **NOT EXECUTED**. The only executed extraction measurement is browser-local OCR and local structured-proposal validation. Arm C has no independent participants; manual comparison is not claimed.

## Observed resource consumption

`artifacts/aws_resource_usage.json` for `2026-11-27T21:00Z`–`2026-11-28T21:00Z`: Lambda 314 invocations / 2 errors (both from earlier pre-fix attempts; final live runs had 0 errors) / max 3312.21 ms; API Gateway 314 requests / avg 470.665 ms / 40 4XX / 6 5XX (intentional optional-service fallbacks); DynamoDB 52 reads / 44 writes; Bedrock 1 attempted invocation. **These counts are not a cost figure.** AWS Budget reported `0.0 USD` actual spend; the user-verified credit balance remains the authoritative cost observation.

## Remaining gates

1. Subscribe an email address to SNS topic `wapas-cost-alerts` to actually receive the $5 budget notification (visibility only; not a cap).
2. Use a scoped deployment identity with temporary credentials instead of root credentials.
3. Complete Builder Center student verification for all four members and confirm organiser-approved private-repository access.
4. Keep the URL live through **2026-12-17**; record URL, repo link, brief, build summary, demo video and submission confirmation at submit time.
5. If Bedrock/Transcribe access is ever granted, rerun A/B/C arms and real speech accuracy; otherwise keep them marked NOT EXECUTED.
6. Repository stays private. No public push, PR or competition submission has been performed.

## Deployment commands (reference)

```sh
export PATH="$HOME/Library/Python/3.14/bin:$PATH"
export AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1 SAM_CLI_TELEMETRY=0
cd wapas
npm install --no-audit --no-fund
npm run verify:all
cfn-lint infra/template.yaml
sam validate --template infra/template.yaml --region ap-south-1 --lint
python3 scripts/validate_infra.py
python3 scripts/stage_public.py
sam build --template infra/template.yaml --build-dir "$TMP/wapas-sam-build"
sam package --template-file "$TMP/wapas-sam-build/template.yaml" \
  --output-template-file "$TMP/wapas-packaged.yaml" \
  --s3-bucket wapas-sam-artifacts-623234913135-ap-south-1 --region ap-south-1
sam deploy --template-file "$TMP/wapas-packaged.yaml" --stack-name wapas \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides Stage=dev SesSender=no-reply@wapas.invalid IncludeCloudFront=false \
  --region ap-south-1 --no-fail-on-empty-changeset
python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
python3 tests/browser_journey.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev \
  --report artifacts/live_browser_report.json --shots artifacts/live_screenshots
python3 tests/live_features.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
python3 scripts/collect_usage.py
```
