# AWS readiness and deployment gates

Status: **NOT DEPLOYED — no authorized AWS account, region, SES sender or Builder Center verification supplied.** No AWS service was contacted during this hardening sprint.

## What was verified on this machine

| Check | Command | Result |
|---|---|---|
| Offline template structure | `python3 scripts/validate_infra.py` | OK — 10 resources; Lambda handler and packaged rules present; no API CORS (same-origin via CloudFront, no dependency cycle); API cache TTL zero; `cache-control: no-store` present in API source |
| AWS CLI present | `command -v aws` | `/opt/homebrew/bin/aws` |
| SAM CLI | `command -v sam` | missing |
| cfn-lint | `command -v cfn-lint` | missing |
| boto3 (local Python) | `python3 -c "import boto3"` | missing (expected; Lambda runtime supplies it) |
| Bedrock / Transcribe / SES | none | Not called — no account or permissions |

No `aws` command was run, including `sts get-caller-identity`, because there is no authorized account context for this prototype.

## Final local preflight snapshot

Recorded at local-only checkpoint `81bf230d5ae9e3e1878e650145b0d8b74a481867`:

| Gate | Local evidence | Deploy decision |
|---|---|---|
| Engine/API/web/security suite | `npm run verify:all` pass — TS 136/136, Python 8/8, bank reply 13/13 + 2/2, API 44/44, typecheck clean, browser journey 0 issues, UI audit 0 issues, eval 12/12 + 72/72 corrected local measurements | Ready |
| Template structure | `python3 scripts/validate_infra.py` OK — 10 resources, no dependency cycles, no CORS, zero API cache TTL, no-store responses, packaged Lambda files | Offline-ready only |
| Bounded security review | No Critical/High; presigned upload size, atomic AI caps, AI-failure evidence retention, transcript ownership and no-referrer fixes applied | Ready |
| AWS CLI tools | `aws` present; `sam`, `cfn-lint`, local `boto3` absent | Official validation outstanding |
| Account, region, SES sender, Bedrock/Transcribe permissions, Free Tier/spend approval | Not supplied; no AWS call made | **BLOCKED** |
| Builder Center verification and private-repo judge access | Not confirmed | **BLOCKED** |
| Generated CloudFront URL / 2026-12-17 lifetime | Not available until deploy | **BLOCKED** |

**Decision: ready for authorised preflight only; not ready to deploy.** No AWS service has been exercised, so no Bedrock/Transcribe/SES success, extraction accuracy, latency or cost is claimed.

## Template hardening completed

- Removed API Gateway CORS entirely. The static app and the API are served from one CloudFront distribution, so browser calls are same-origin. An earlier attempt to set `AllowOrigin` from `WebDistribution.DomainName` created a `WapasApi` ↔ `WebDistribution` CloudFormation cycle; removing CORS eliminates it. The local validator now fails if a `Cors` block reappears.
- Forwarded `origin` through the zero-TTL API cache policy alongside `authorization` and `content-type`, so auth headers are not cached incorrectly.
- Added local validator assertions for absent CORS, cache TTLs, forwarded headers and API `cache-control: no-store`.
- Existing controls retained: S3 SSE-S3, full S3 public-access block, one-day evidence lifecycle, OAC-only web bucket access, DynamoDB TTL, reserved concurrency 5, least-privilege scheduler role.

## Security findings that block production deployment

1. **Official validation unavailable locally.** `sam validate` and `cfn-lint` are absent; `aws cloudformation validate-template` would contact AWS and was deliberately not run. Do not treat the offline validator as official validation.
2. **No account/permission evidence.** Bedrock `InvokeModel`, Transcribe, SES identity and EventBridge Scheduler roles are declared in the template but have not been exercised. Do not claim any of them work.
3. **SES sandbox is likely.** Reminder delivery is designed to fall back to `.ics` (`SandboxOnly` → `sent: False`); it must not block the core flow. Verify the sender in `ap-south-1` before expecting email.
4. **Generated URL lifetime.** The target is the SAM-generated CloudFront HTTPS domain, with no custom domain. Confirm it stays live through 2026-12-17 and record it at submission time.
5. **Student verification and repository access.** All four Builder Center student verifications are still open. Verify the organiser-approved way for judges to see the private `Wapas` repository before submission.

## Exact commands for the authorised deploy stage

Run only after the user supplies an AWS account/region and confirms Free Tier compatibility and SES sender details.

```sh
# One-time tools (no AWS call)
python3 -m pip install --user aws-sam-cli cfn-lint
export PATH="$HOME/Library/Python/3.14/bin:$PATH"

# Local static checks
python3 scripts/validate_infra.py
cfn-lint infra/template.yaml
sam validate --template infra/template.yaml --region ap-south-1 --lint

# Account checks (AWS calls — only with explicit authorisation)
aws sts get-caller-identity --region ap-south-1
aws ses describe-identity --identity "$SES_SENDER" --region ap-south-1
aws bedrock list-foundation-models --region ap-south-1 --query 'modelSummaries[?modelId==`amazon.nova-lite-v1:0`]'

# Build/package/deploy (AWS calls — only after the checks above pass)
npm run verify
sam build --template infra/template.yaml
sam package --output-template-file packaged.yaml --s3-bucket "$PACKAGING_BUCKET" --region ap-south-1
sam deploy --template-file packaged.yaml --stack-name wapas-dev --capabilities CAPABILITY_IAM \
  --parameter-overrides Stage=dev SesSender="$SES_SENDER" --region ap-south-1
```

## Required user actions before deployment

1. Provide the authorised AWS account alias/ID and confirm `ap-south-1` is allowed.
2. Confirm Free Tier compatibility or explicit spend approval for DynamoDB on-demand, S3, Lambda, CloudFront, Bedrock Nova Lite, Transcribe and SES.
3. Provide or verify the SES sender/domain in `ap-south-1` and state whether the account is out of the SES sandbox.
4. Complete Builder Center student verification for all four members.
5. Confirm the organiser-approved private-repository access mechanism and the generated CloudFront URL requirement.

Until those actions are complete, every deployment and AWS-service accuracy claim remains **UNVERIFIED**.
