# AWS readiness and deployment status

Status: **CORE STACK DEPLOYED AND VERIFIED in `ap-south-1`; CloudFront distribution BLOCKED by AWS account verification.** The deployed API Gateway URL below is interim verification evidence only. **The required deliverable is the generated CloudFront HTTPS URL, which does not exist yet.** No cost figure is claimed.

## Account and cost context

- Authenticated identity: account `623234913135`, ARN `arn:aws:iam::623234913135:root`. IAM policy simulation rejects a root ARN, so permissions were confirmed by live read/write calls instead. No credentials or session tokens were printed or stored in the repository.
- `ap-south-1` is supported and used for every resource.
- No pre-existing `wapas` stack was present before deployment.
- Cost Explorer: `AccessDeniedException — User not enabled for cost explorer access`. No budgets are configured. Remaining credits are therefore **not machine-readable** and are not claimed.
- Deployment is restricted to Free-Tier-compatible services only (API Gateway, Lambda, DynamoDB on-demand, S3, IAM, CloudFront). No paid-plan upgrade was made.

## Toolchain and official validation (completed)

| Check | Result |
|---|---|
| SAM CLI | `1.174.1`; cfn-lint `1.58.0`; boto3 `1.44.5` — official PyPI installs, no sudo |
| `cfn-lint infra/template.yaml` | exit 0 |
| `sam validate --template infra/template.yaml --region ap-south-1 --lint` | exit 0 — valid SAM template |
| `sam build` | succeeded; Lambda package contains `app.py`, `engine.py`, `extract.py`, `voice.py`, `bank_reply.py`, `remind.py`, `rules/packs.json` |
| `python3 scripts/validate_infra.py` | OK — 11 resources, no dependency cycles, no query forwarding, packaged Lambda files |

Official validation caught three real defects that the offline validator alone had missed; all are fixed:

1. CloudFront `HeaderBehavior: whitelist` on a cache policy with TTL 0 → invalid. Auth/content headers are now forwarded by a separate `ApiOriginRequestPolicy`; the cache policy has `HeaderBehavior: none` and zero TTL.
2. `ReservedConcurrentExecutions: 5` → invalid because this account's Lambda concurrency limit is 10 and at least 10 executions must remain unreserved. Reservation removed.
3. `OriginSSLProtocols: [TLSv12]` → invalid enum; now `['TLSv1.2']`.

An `IncludeCloudFront` condition (`WithCloudFront`) lets the core stack deploy while CloudFront creation is blocked. It defaults to `true` and was set to `false` for the current deployment.

## Deployed core stack

- Stack name: `wapas`, status `UPDATE_COMPLETE`, last updated `2026-11-28T20:25:12Z`.
- Interim API URL (NOT the deliverable): `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`
- Lambda `wapas-dev`; DynamoDB `wapas-CasesTable-AG712X80TLL8`; S3 `wapas-evidencebucket-wp9hwt2wn7ht`; IAM roles `WapasFunctionRole` and `SchedulerRole`; API Gateway stage `dev`; Lambda permissions and CloudWatch metrics.
- SAM artifact bucket: `wapas-sam-artifacts-623234913135-ap-south-1`.
- No `WebBucket`, `WebOac`, `WebDistribution`, `WebUrl` or `WebBucket` output exists because CloudFront resources are conditional and were not created.

## Live verification and measured latency

`artifacts/live_aws_report.json`: **34/34 checks passed** against the deployed API. It covers persistence in a fresh session, owner authorization and cross-case isolation, deterministic assess/simulate/packet/reminders/bank-reply, fragment invitation → single-use exchange → scoped bearer → read-only write refusal → replay refusal → revoke, `no-store` and `no-referrer` headers, real S3 upload and cleanup, optional-service fallbacks, case deletion, and 20-call health reliability.

Measured live health latency: **p50 230.2 ms, p95 252.9 ms, max 253.7 ms, 20/20 OK**. Screenshot: `artifacts/live_api_health.png`.

Local suites after the deployment fixes: TypeScript 136/136, Python engine 8/8, bank reply 13/13 + 2/2, API 49/49, typecheck clean, browser journey 0 issues, UI audit 0 issues, offline infra OK.

Observed AWS resource usage is recorded in `artifacts/aws_resource_usage.json` for window `2026-11-28T19:00Z`–`2026-11-29T03:00Z`: Lambda 136 invocations / 2 errors / max 2097.85 ms, API Gateway 136 requests / avg 315.378 ms / 27 4XX / 6 5XX, DynamoDB 37.5 reads / 31 writes, 1 Bedrock invocation attempted. The errors are from pre-fix runs; the post-fix live run had **0 Lambda errors**. API Gateway 5XX in that window include intentional `503 {"fallback":"manual"}` responses when optional services were denied. No cost is inferred from these counts.

## Optional AWS services — blocked, deterministic core unaffected

Recorded verbatim in `artifacts/aws_integration_attempts.json`:

- **CloudFront:** `AccessDenied — Your account must be verified before you can add new CloudFront resources. To verify your account, please contact AWS Support and include this error message.` Request ID `5835b70a-fc3b-4e15-bb62-a33e88559472`.
- **Bedrock:** `amazon.nova-lite-v1:0` and `amazon.nova-micro-v1:0` → `ValidationException: Operation not allowed`; `amazon.titan-text-express-v1` → end-of-life. Real screenshot extraction and LLM A/B arms were **not executed**; the API returned the designed manual fallback with no invented fields.
- **Transcribe:** `SubscriptionRequiredException — The AWS Access Key Id needs a subscription for the service`. Hindi audio was generated synthetically (`say -v Lekha`, 146,355 bytes, AAC/m4a) but real transcription was **not executed**; the API returned `503 {"fallback":"manual"}`.
- **SES:** not exercised. Sender is `no-reply@wapas.invalid`; reminders use ICS calendar export only. Email is optional and never a deploy blocker.

## Helper-token security correction (retained)

- `POST /cases/{id}/helpers` returns `/#helper=<invite>&case=<id>` with a 15-minute invite; the fragment is never sent to a server and is cleared with `history.replaceState()`.
- `POST /cases/{id}/helper-exchange` exchanges it once for a 30-minute scoped bearer token. Query-string helper credentials are rejected; CloudFront will forward no query strings.
- Responses keep `Referrer-Policy: no-referrer` and `X-Content-Type-Options: nosniff`.
- DynamoDB `Decimal` values are normalized before use; a regression test covers timestamp expiry through the helper exchange.

## Remaining gates and exact next actions

1. **User action:** contact AWS Support with the exact CloudFront error and request ID `5835b70a-fc3b-4e15-bb62-a33e88559472` to verify the account. This cannot be bypassed from the CLI.
2. After verification: update stack `wapas` with `--parameter-overrides Stage=dev SesSender=no-reply@wapas.invalid IncludeCloudFront=true`, then `aws s3 sync wapas/web s3://$WEB_BUCKET --delete` using the `WebBucket` output.
3. Capture the generated `WebUrl` and run the full desktop/mobile browser journey against it, retaining screenshots and the browser/UI reports.
4. If Bedrock and Transcribe access becomes available, rerun real extraction, Hindi transcription, and A/B benchmark batches; otherwise keep them marked **NOT EXECUTED**.
5. Administrative: complete Builder Center student verification for all four members and confirm organiser-approved private-repository access. Keep the generated URL live through **2026-12-17**.
6. Repository remains private. No public push, no PR, no competition submission, no paid-plan upgrade.

## Deployment commands used (reference)

```sh
export PATH="$HOME/Library/Python/3.14/bin:$PATH"
export AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1 SAM_CLI_TELEMETRY=0
sam validate --template infra/template.yaml --region ap-south-1 --lint
cfn-lint infra/template.yaml
python3 scripts/validate_infra.py
sam build --template infra/template.yaml --build-dir "$TMP/wapas-sam-build"
sam package --template-file "$TMP/wapas-sam-build/template.yaml" \
  --output-template-file "$TMP/wapas-packaged.yaml" \
  --s3-bucket wapas-sam-artifacts-623234913135-ap-south-1 --region ap-south-1
sam deploy --template-file "$TMP/wapas-packaged.yaml" --stack-name wapas \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides Stage=dev SesSender=no-reply@wapas.invalid IncludeCloudFront=false \
  --region ap-south-1 --no-fail-on-empty-changeset
```

Until CloudFront is verified and the generated URL is captured, there is **no functional deliverable URL, no real-model accuracy/latency/cost figure, and no live browser result**.
