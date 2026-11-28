# AWS readiness and deployment gates

Status: **NOT DEPLOYED — AWS authentication is expired.** The only blocker to starting the gated deployment is a fresh authenticated AWS session plus the already-listed account/cost confirmations. No deployment, URL, stack or AWS-service accuracy claim exists yet.

## Toolchain preflight (completed locally)

| Check | Command | Result |
|---|---|---|
| AWS CLI | `aws --version` | `aws-cli/2.36.47`, `ap-south-1` configured |
| SAM CLI | official docs → macOS package installer first; custom-location XML was rejected, then official PyPI distribution | `sam 1.174.1` at `~/Library/Python/3.14/bin/sam` |
| cfn-lint | `python3 -m pip install --user cfn-lint` | `cfn-lint 1.58.0` |
| boto3 | same install | `1.44.5` |
| Official CFN lint | `cfn-lint infra/template.yaml` | **exit 0** |
| Official SAM validation | `SAM_CLI_TELEMETRY=0 sam validate --template infra/template.yaml --region ap-south-1 --lint` | **exit 0 — valid SAM Template** |
| SAM build | `sam build --template infra/template.yaml` | **Build Succeeded**; Lambda package contains `app.py`, `engine.py`, `extract.py`, `voice.py`, `bank_reply.py`, `remind.py`, `rules/packs.json` |
| Offline validator | `python3 scripts/validate_infra.py` | OK — 10 resources, no cycles, no CORS, query strings not forwarded, packaged Lambda files |

Official validation found and fixed one real template defect: `CustomOriginConfig` used invalid `HTTPProtocol`/`HTTPSOnly` fields and lacked `OriginProtocolPolicy`; it now uses `HTTPPort: 80`, `HTTPSPort: 443`, `OriginProtocolPolicy: https-only` and TLSv1.2. The offline validator alone had missed this.

## Account checks (attempted, blocked)

`aws sts get-caller-identity` and `aws ec2 describe-regions --region ap-south-1` were attempted with the existing `default` profile. Both returned: **“Your session has expired. Please reauthenticate using `aws login`.”** No credentials were printed and no account identity was obtained. Only the `default` profile exists.

Exact secure setup step required from the user, in their own terminal:

```sh
aws login
aws sts get-caller-identity --query '{Account:Account,Arn:Arn}' --output json
aws ec2 describe-regions --region ap-south-1 \
  --query 'Regions[?RegionName==`ap-south-1`].RegionName' --output text
```

After the session refreshes, I can continue with identity, permission and Free Tier checks, then the gated deploy. The login must be performed by the user because it opens an interactive browser/console flow; do not paste credentials into chat.

## Helper-token correction (completed)

The previous helper link put a bearer-equivalent token in a query string. It now uses a fragment-based invitation:

- `POST /cases/{id}/helpers` (owner only) returns `/#helper=<invite>&case=<id>` with a **15-minute** invite; the fragment is never sent to a server.
- The browser clears the fragment with `history.replaceState()` so it is not retained in address-bar history.
- `POST /cases/{id}/helper-exchange` validates the single-use invite and returns a **30-minute scoped bearer token**. All subsequent API calls use `Authorization: Bearer <session_token>`.
- Query-string helper credentials are rejected; CloudFront `QueryStringsConfig` is now `none`, so no query string reaches API Gateway or logs.
- `Referrer-Policy: no-referrer` and `X-Content-Type-Options: nosniff` remain on responses.

Regression evidence: API suite **47/47** (including three new fragment/exchange/expiry tests), browser journey **0 issues**.

## Final local verification before auth blocker

`npm run verify:all` passed: TS 136/136, Python engine 8/8, bank reply 13/13 + 2/2, API 47/47, typecheck clean, build OK, offline infra OK, browser journey 0 issues, UI audit 0 issues, synthetic eval 12/12 + 72/72 corrected local measurements.

## Deployment gates still requiring user input

1. Fresh `aws login` session (only blocker to beginning gated account checks).
2. Confirm Free Tier compatibility or explicit spend approval for DynamoDB on-demand, S3, Lambda, CloudFront, Bedrock Nova Lite, Transcribe and SES.
3. Provide or verify the SES sender/domain in `ap-south-1`; email is optional and must not block core deployment because calendar export is available.
4. Complete Builder Center student verification for all four members (administrative, not a deploy blocker).
5. Confirm the organiser-approved private-repository access mechanism and record the generated CloudFront URL/lifetime through 2026-12-17.

## Authorised deployment commands (after the gates pass)

```sh
export PATH="$HOME/Library/Python/3.14/bin:$PATH"
export AWS_REGION=ap-south-1
SAM_CLI_TELEMETRY=0 sam validate --template infra/template.yaml --region ap-south-1 --lint
cfn-lint infra/template.yaml
npm run verify
sam build --template infra/template.yaml
sam package --output-template-file /private/var/folders/13/0k9vbdm12j5g2c8nbk74y2s40000gn/T/opencode/wapas-packaged.yaml \
  --s3-bucket "$PACKAGING_BUCKET" --region ap-south-1
sam deploy --template-file /private/var/folders/13/0k9vbdm12j5g2c8nbk74y2s40000gn/T/opencode/wapas-packaged.yaml \
  --stack-name wapas-dev --capabilities CAPABILITY_IAM \
  --parameter-overrides Stage=dev SesSender="$SES_SENDER" --region ap-south-1
```

No public push. Repository stays private. No optional SES/Bedrock/Transcribe failure may block the deterministic core. Until a stack is actually created, there is **no functional CloudFront URL, no observed cost, no live browser result and no real-model benchmark**.
