# AWS release readiness · proposal only · 12 December 2026

Nothing here has been applied. No deployment, resource, IAM, budget or plan change is authorised. Organizer approval for a post-submission redeploy is still unresolved; ask the organizers before step 3.

Evidence base: the Sprint 02 read-only inspection in `DEVELOPMENT_LOG.md` (11 Dec) and an unauthenticated `GET /dev/health` on 12 Dec returning `{"ok": true, "engine": "1.0.0", "packs": "2026-11-28.1"}`. No AWS API call was made with the root credentials for this proposal. Production still serves the Round 1 build.

## 1. Split: required core vs optional AI

| Layer | Services | Needed for the demo | Status |
|---|---|---|---|
| Core (deterministic engine, cases, evidence) | API Gateway, Lambda `wapas-dev`, DynamoDB, private S3, CloudWatch Logs | Yes | Operational (Round 1 code) |
| Reminders | EventBridge Scheduler, SES | Optional | Deployed; SES sender state unverified |
| Optional AI: statement gap-filling | Bedrock Nova Micro/Lite via APAC profile | No | `NOT_AUTHORIZED` at account level. Keep `UnderstandEnabled=0` |
| Optional AI: read-aloud | Polly `SynthesizeSpeech` | No | Role lacks permission. Keep `SpeakEnabled=0`; browser voice fallback exists |
| CDN | CloudFront | No | Blocked by account verification. Keep `IncludeCloudFront=false` |

The recovery engine never depends on the AI layer. Do not claim Bedrock or Polly works until an authorised end-to-end call succeeds and is recorded.

## 2. Least-privilege identities

Deployer (replaces root for all future work): IAM Identity Center user with MFA and a short session. Permissions limited to `cloudformation:*` on `stack/wapas/*` and the SAM managed stack, `s3:PutObject/GetObject` on the SAM artifact bucket, `lambda:UpdateFunctionCode/UpdateFunctionConfiguration/GetFunction` on `wapas-dev`, `apigateway:GET/POST/PATCH` on the `wapas-dev` API, and `iam:PassRole` restricted to the two stack roles with `iam:PassedToService` = `lambda.amazonaws.com` / `scheduler.amazonaws.com`. Reads only for logs, metrics and budgets. No `iam:*User*`, no billing writes. After creating it, stop using root keys and delete root access keys.

Runtime role (`WapasFunction`), tightening `infra/template.yaml:106-131`:
- Replace `DynamoDBCrudPolicy` with `dynamodb:GetItem/PutItem/UpdateItem/DeleteItem` on the table ARN (the backend calls only these: `backend/app.py:88,132,284,544`).
- Replace `S3CrudPolicy` with `s3:PutObject/GetObject/DeleteObject` on `EvidenceBucket/*` (presigned post, read, delete: `backend/app.py:233`, `backend/extract.py:65,91`). This drops bucket ACL and lifecycle writes the app never uses.
- Keep the Bedrock statement scoped to the two Nova profiles and models, and `polly:SynthesizeSpeech` (Polly has no resource-level scoping for synthesis). Both stay inert while their flags are `0`.
- Keep Scheduler, Transcribe and PassRole statements as they are (already name-scoped).

## 3. Minimal change set (in order, each needs your approval)

1. Monitoring with no code change: subscribe one operator email to the existing USD 5 budget SNS topic (it has zero subscribers), set `/aws/lambda/wapas-dev` retention to 14 days, add alarms for Lambda `Errors` ≥ 1 and API `5XXError` ≥ 1 over 5 minutes. Cost: alarms are within the free tier's 10 alarms; logs shrink.
2. Create the Identity Center deployer above; retire root keys.
3. Redeploy the approved PR #4 merge commit with the existing runbook (`wapas/docs/RELEASE_RUNBOOK.md` steps 0–4), parameters `IncludeCloudFront=false UnderstandEnabled=0 SpeakEnabled=0`, with the IAM tightening above. Same stack, same API URL.
4. Compression (one template line, ships with step 3): set `MinimumCompressionSize: 1024` on `WapasApi`. API Gateway then gzips responses of 1 KB or more when the browser sends `Accept-Encoding`, with no code change. It was measured on 12 Dec using `finals/perf/measure_first_load.py`. The profile was Chromium at 360×740 on an emulated slow connection: 400 ms round trip, 400 kbit/s each way, CPU slowed 4×, empty cache, median of 3 runs. Compression was simulated with `WAPAS_GZIP=1 python3 scripts/dev_server.py`:

   | | Today (uncompressed) | With compression |
   |---|---|---|
   | Bytes transferred | 1,097 KB | 275 KB |
   | First paint | 22.9 s | 4.0 s |
   | Page loaded | 23.5 s | 7.1 s |
   | Guide open and ready to type | 24.6 s | 7.3 s |

   Nothing appears on screen, including Call 1930, until the 364 KB stylesheet arrives. That is why first paint tracks the stylesheet. These are local simulation numbers. After the deploy, verify `content-encoding: gzip` on `/styles.css` and rerun the script against the stage URL.
5. Optional, only if time allows: request Bedrock model access for Nova Micro in ap-south-1 and grant Polly; then run one synthetic invocation each and record the response ID before turning either flag on.

Expected cost: core traffic is pennies against USD 179.95 of credits on an active Free plan until 18 Mar 2027. Changing the plan is not needed and must not be done.

## 4. Smoke test and rollback

Smoke: `python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev` (runbook step 4) plus the signature case in a browser: the two conflicting bank-report times must show the ₹6,000 debit as post-report for the earlier time and not for the later one. Rollback: runbook section "Rollback" redeploys the previous commit into the same stack without deleting data. Lambda keeps only `$LATEST`, so publishing a version before step 3 gives a faster code rollback.
