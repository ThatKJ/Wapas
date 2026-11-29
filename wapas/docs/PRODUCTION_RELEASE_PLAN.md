# Wapas Production Release & Rollback Plan (PLAN ONLY — NOT EXECUTED)

**Status:** DRAFT / READ-ONLY PREPARATION. **No AWS calls were made. No deployment, no push, no commit, no destructive action was performed.**

**Workspace checkpoint acknowledged:** `7311f94` (`HEAD -> accurate-intelligence-90f6f708`, clean except untracked `.playwright-mcp/`).
**Current live deployment remains untouched. The new local workspace code is NOT yet deployed.**

## 1. Evidence / source-of-truth inspected

| Source | Key facts used |
|---|---|
| `wapas/infra/template.yaml` | SAM stack `Wapas*`, `ap-south-1`, `IncludeCloudFront=false` supported; API Gateway proxy + Lambda; DynamoDB TTL; Evidence S3 lifecycle 1 day; no CloudFront CORS; API cache TTL 0; origin request policy forwards `authorization,content-type,origin` only; no query-string forwarding/caching. |
| `wapas/backend/app.py` | Same-origin stage-aware routing; bearer-only auth; query strings never trusted; helper invite fragment exchange; case-scoped evidence keys; AI budget guards; `cache-control: no-store` on JSON; static served via allowlist; 3 MB body cap; 2 MB evidence cap. |
| `wapas/backend/public_assets.py` | Explicit `PUBLIC_FILES` allowlist (12 assets + `/` alias); no request-derived paths; symlink/regular-file checks; `cache-control: public, max-age=300`, `no-referrer`, `nosniff`. |
| `wapas/scripts/stage_public.py` | Stages only allowlisted `web/` assets into gitignored `backend/public/` before SAM build. |
| `wapas/scripts/validate_infra.py` | Offline-only checks: YAML, required resources, dependency cycle, Lambda handler/rules packaging, API no-CORS, API cache/origin policy, `no-store`, CloudFront API path coverage, required env vars. No AWS calls. |
| `wapas/artifacts/deploy/2026-11-29-final-evidence.json` | Live deployed commit `1725a71d5f8da188474231a40f62e84d1bba35e8`; rollback checkpoint same; stack `wapas`; region `ap-south-1`; public URL `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`; `UPDATE_COMPLETE`; last updated `2026-11-28T23:00:17.487000+00:00`; local verify-all passed; live API 48/48, browser 0 issues, features 16/16; URL preserved; `pushed:false`. |
| `wapas/artifacts/live_aws_report.json` | 48/48 live checks passed on final-evidence URL: health/packs/headers, static assets, stage base/href, OCR/typed controls present, no backend source leak, typed intake, case CRUD/persistence, auth/cross-case refusals, assess/simulate/packet/reminders ICS fallback, bank reply, helper fragment/exchange/scoping/replay/revoke, upload, delete cleanup, 20/20 health reliability. Not executed: Bedrock extraction, Transcribe, SES email. |
| `wapas/artifacts/live_features_report.json` | 16/16 live browser features passed: bare stage root/app, no console/page errors, browser OCR complete/latency recorded, OCR confirmation populates case, typed Hindi intake/confirmation, fresh-context helper exchange, read-only helper view, fragment cleared, lands on timeline, stranger isolation, helper token scoped read/write refused. |
| `wapas/package.json` | Build/stage/validate/verify scripts; `build:engine` = `node scripts/build_engine.mjs`; `stage:public` = `python3 scripts/stage_public.py`; `validate:infra` = `python3 scripts/validate_infra.py`; `verify` and `verify:all` defined. |
| `wapas/docs/AWS_READINESS.md` | Current accepted deliverable is API Gateway stage URL with `IncludeCloudFront=false`; deployment command shape reference; account/cost controls; optional services blocked but core unaffected. |

## 2. Compatibility confirmation (existing AWS stack vs current local workspace)

### 2.1 Infrastructure / template compatibility
- **Compatible (no template change required for current stack shape):** `template.yaml` keeps SAM transform, required resources, explicit `WapasFunction` name, `CodeUri ../backend`, handler `app.lambda_handler`, required env vars (`CASES_TABLE`, `EVIDENCE_BUCKET`, `BEDROCK_MODEL_ID`, `SES_SENDER`, `SCHEDULER_ROLE_ARN`, `REMINDER_LAMBDA_ARN`), DynamoDB TTL on `expires_at`, S3 evidence lifecycle 1 day, API cache TTL 0, origin request policy whitelist `authorization,content-type,origin`, query strings none, CloudFront API behaviors for `/health,/cases,/cases/*,/assess,/simulate,/rules/*` when enabled. `validate_infra.py` passes these structural checks locally.
- **CloudFront remains optional/blocked-compatible:** `IncludeCloudFront=false` is the current live mode per readiness/final evidence. Template conditionally creates WebBucket/OAC/cache/origin policies/distribution/policy. No bypass attempted.
- **No destructive data/resource change identified:** CasesTable has `DeletionPolicy`/`UpdateReplacePolicy` not explicitly set in template; standard CFN behavior applies — **do not replace table/bucket**. Plan must not change table key schema, TTL attribute name, bucket lifecycle semantics, or bucket names/logical IDs.

### 2.2 Static assets / allowlist compatibility
- **Allowlist is explicit and matches existing web assets:** `backend/public_assets.py` `PUBLIC_FILES` includes `/`, `/index.html`, `/app.js`, `/workspace.js`, `/styles.css`, `/tests.html`, `/tests.js`, `/engine/index.js`, `/engine/bank_reply.js`, `/engine/types.js`, `/engine/workspace.js`, `/rules/packs.json`, `/fixtures/cases.json` (12 files, 13 route entries). All corresponding `wapas/web/*` files exist.
- **Staged manifest matches allowlist:** `wapas/backend/public/manifest.json` contains the same route set and SHA-256 hashes; `backend/public` contains only allowlisted files plus `manifest.json`. No backend source, evidence object, or research artifact is exposed by allowlist staging.
- **Build dependency:** `build:engine` copies TS-stripped engine files into `web/engine`, copies `packs.json` to `web/rules` and `backend/rules`, copies fixtures to `web/fixtures`. `validate_infra.py` requires `backend/rules/packs.json`. Staging must occur after engine build.

### 2.3 Persistence model compatibility
- **DynamoDB:** Same table model, `case_id` HASH key, PAY_PER_REQUEST, TTL `expires_at` enabled, PITR disabled. Case records include token hash, facts, evidence metadata, helper hashes/scopes/expiries, AI counters. No schema migration planned/executed.
- **Evidence S3:** Same bucket SSE AES256, public access blocked, 1-day lifecycle `delete-evidence-after-one-day`. Evidence keys are case-scoped `cases/{case_id}/{random}`; app enforces safe key checks before delete/read.
- **Local/demo fallback:** `_CASES/_LOCAL_EVIDENCE` only when env vars absent; Lambda production path uses DynamoDB/S3. No change to production env var names.

### 2.4 Authorization boundary compatibility
- **Bearer-only auth:** `Authorization: Bearer ...` required; query strings never trusted for auth. Owner token hash stored; helper invite exchanged once for short-lived scoped session token; helper session hash/scope/expiry stored.
- **Helper boundaries:** invite TTL 15 min, session TTL 30 min; read helper cannot write (403); revoked helper refused (401); invitation not replayable; cross-case access refused.
- **API Gateway/CloudFront policy compatibility:** origin request policy forwards `authorization,content-type,origin`; query strings not forwarded/cached; API cache TTL 0. This matches app expectations.
- **Response hardening:** JSON `cache-control: no-store`, `referrer-policy: no-referrer`, `x-content-type-options: nosniff`. Static assets `public, max-age=300` with same referrer/nosniff.

### 2.5 Identified incompatibilities / risks (must be addressed before any future deploy)

1. **Local workspace ahead of live deploy — release artifact drift risk.** Live evidence pins deployed commit `1725a71`; workspace is at `7311f94` (5 commits ahead). The new code is unverified on live AWS. **Do not deploy without full preflight + post-deploy smoke on the candidate commit.**
2. **`/intake` not in CloudFront cache behaviors.** Template CloudFront behavior list covers `/health,/cases,/cases/*,/assess,/simulate,/rules/*` only. Current live uses `IncludeCloudFront=false`, so API Gateway serves `/intake` — **compatible now**. If `IncludeCloudFront` is ever enabled, `/intake` would be routed to S3 default behavior unless added. **Do not enable CloudFront without adding `/intake` behavior and validating.**
3. **Static smoke checks in historical live report omit newer allowlisted assets.** `live_aws_report.json` checked core assets but did not explicitly list `workspace.js`, `engine/workspace.js`, `engine/bank_reply.js`, `engine/types.js`. These are in allowlist and present; post-deploy smoke must include every allowlisted asset.
4. **No `samconfig.toml` present.** Deploy command must be explicit; avoid accidental parameter defaults. **Do not use interactive/guided deploy defaults.**
5. **Optional AWS integrations remain blocked by account/service state (known, not regressions):** Bedrock extraction, Transcribe, SES email. Fallbacks must remain functional; post-deploy smoke must confirm expected fallback behavior, not claim these executed.
6. **Evidence artifacts in repo reference old live commit.** `2026-11-29-final-evidence.json` is historical evidence for `1725a71`, not proof for `7311f94`. Any new deploy requires fresh evidence artifacts.
7. **Operational credential risk (pre-existing):** readiness notes root credentials used previously; budget alert has no email subscriber. Not a code incompatibility, but a release governance risk.

## 3. Exact preflight checks (PLAN ONLY)

Run from repo root unless noted. **No AWS calls except explicitly marked AWS-read commands; do not run AWS-read commands without operator approval.**

### 3.1 Local / repo preflight
1. **Confirm clean intended state:** `git status --short --branch`; record `git rev-parse HEAD` (expected current candidate `7311f94` unless intentionally changed). Ensure no unintended files staged.
2. **Confirm rollback anchors exist:** `git rev-parse --verify 1725a71d5f8da188474231a40f62e84d1bba35e8` and `git rev-parse --verify 6b450500ce41500e60980a07b9a4efce28094cb5`.
3. **Confirm target-only write scope for release docs:** only `wapas/docs/PRODUCTION_RELEASE_PLAN.md` or explicitly approved release evidence files should change.
4. **Dependency/install sanity:** `cd wapas && npm install --no-audit --no-fund` (if needed in clean env). Confirm Node/Python/SAM/AWS CLI versions are recorded.
5. **Engine build:** `cd wapas && npm run build:engine`. Verify generated `web/engine/*`, `web/rules/packs.json`, `web/fixtures/cases.json`, `backend/rules/packs.json`.
6. **Stage public assets:** `cd wapas && npm run stage:public`. Verify `backend/public/manifest.json` contains exactly allowlisted routes and no unexpected files.
7. **Infra validation (offline):** `cd wapas && npm run validate:infra`.
8. **Local verification:** `cd wapas && npm run verify` minimum; prefer `npm run verify:all` before any production deploy candidate. Capture logs/artifacts.
9. **Template lint/validate (AWS-adjacent but read-only; operator-approved):** `cd wapas && cfn-lint infra/template.yaml`; `sam validate --template infra/template.yaml --region ap-south-1 --lint`. These may require tooling/network behavior depending on environment; treat as operator-approved preflight, not silent.
10. **Allowlist audit:** diff `backend/public_assets.py` `PUBLIC_FILES` against `backend/public/manifest.json` and intended web assets; confirm no backend/source/evidence paths.
11. **Security spot checks:** confirm no query-string auth handling added; helper URL still fragment-based; `/backend/app.py` and similar source paths return 404 in staged/static behavior; API responses keep `no-store`.

### 3.2 Live-read preflight (AWS read-only, operator-approved, NO writes)
1. Confirm AWS identity/region: `aws sts get-caller-identity`; `export AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1`.
2. Confirm stack status/output unchanged before deploy: `aws cloudformation describe-stacks --stack-name wapas --region ap-south-1`.
3. Record current stack outputs: `ApiUrl`, `WebUrl` (if any), `WebBucket` (if any). Expected current public URL `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`.
4. Confirm no active stack operation in progress.
5. Confirm budget/alert state if accessible (read-only); do not treat as hard cap.

## 4. Build / stage / package steps (PLAN ONLY)

All commands below are **PLAN ONLY — DO NOT EXECUTE** without explicit release approval.

```sh
# From /Users/kirtan/.paradev/worktrees/AWS-IITB/accurate-intelligence-90f6f708/wapas
export PATH="$HOME/Library/Python/3.14/bin:$PATH"
export AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1 SAM_CLI_TELEMETRY=0

npm install --no-audit --no-fund
npm run build:engine
npm run stage:public
npm run validate:infra
npm run verify:all

# Packaging (operator-approved; uses S3 artifact bucket, no stack mutation)
TMP="$(mktemp -d /tmp/wapas-release.XXXXXX)"
sam build --template infra/template.yaml --build-dir "$TMP/wapas-sam-build"
sam package \
  --template-file "$TMP/wapas-sam-build/template.yaml" \
  --output-template-file "$TMP/wapas-packaged.yaml" \
  --s3-bucket wapas-sam-artifacts-623234913135-ap-south-1 \
  --region ap-south-1
```

**Packaging guardrails:**
- Run `build:engine` before `stage:public`; run `stage:public` before `sam build`.
- Do not modify allowlist to include backend/source/research artifacts.
- Keep `backend/public` generated/staged; it is deployment input, not a place for ad-hoc files.
- Record candidate commit SHA, package template path, artifact bucket key prefix, and verification logs before deploy.

## 5. Deploy command shape (PLAN ONLY — DO NOT EXECUTE)

```sh
# PLAN ONLY — DO NOT EXECUTE
sam deploy \
  --template-file "$TMP/wapas-packaged.yaml" \
  --stack-name wapas \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides Stage=dev SesSender=no-reply@wapas.invalid IncludeCloudFront=false \
  --region ap-south-1 \
  --no-fail-on-empty-changeset
```

**Must NOT change:**
- Stack name `wapas`, region `ap-south-1`, stage `dev`, public URL shape.
- `IncludeCloudFront=false` unless account verification and template/route review explicitly approve CloudFront enablement.
- `SesSender=no-reply@wapas.invalid` unless a verified sender is intentionally configured and SES behavior is revalidated.
- No `CAPABILITY_NAMED_IAM`/broad capability expansion unless template requires and is reviewed.
- No parameter changes affecting data resources, TTL names, bucket lifecycle, AI caps, or auth env vars without separate review.
- No `--guided`, no interactive defaults, no stack delete/recreate.

## 6. Post-deploy smoke checks (PLAN ONLY — run only after approved deploy)

Use fresh evidence artifacts; do not overwrite historical evidence without date/commit labeling.

### 6.1 API / infrastructure smoke
- `GET /health` returns 200, expected engine/packs, `cache-control: no-store`, `referrer-policy: no-referrer`, `x-content-type-options: nosniff`.
- `GET /rules/packs` returns 200 and expected version.
- Static allowlist assets return 200 with correct MIME and no-store/cache policy as designed: `/`, `/index.html`, `/app.js`, `/workspace.js`, `/styles.css`, `/tests.html`, `/tests.js`, `/engine/index.js`, `/engine/bank_reply.js`, `/engine/types.js`, `/engine/workspace.js`, `/rules/packs.json`, `/fixtures/cases.json`.
- Backend source/leaky paths return 404: `/backend/app.py`, `/backend/public_assets.py`, `/infra/template.yaml`, etc.
- Stage root behavior: `/dev` and `/dev/` both load; `<base href="/dev/">` present.
- Reliability: 20x `GET /health` or equivalent small sample; record latency, no 5xx.

### 6.2 Auth / helper / data-safety smoke
- Create case A and B; confirm owner tokens work only for their case.
- Missing token / cross-case token / invalid token refused (401).
- Helper invite returns fragment URL with stage prefix and no token in query.
- Invitation cannot be used directly as bearer; exchange required.
- Helper exchange returns scoped session token; read works; read-only write refused (403); cross-case refused; replay refused; revoke works; revoked token refused.
- Case delete removes case; subsequent read returns 404. Do not run destructive cleanup outside test cases created by smoke run.

### 6.3 Functional smoke
- `/intake` typed Hindi/English deterministic intake returns proposals.
- Assess/simulate/packet/reminders/bank-reply endpoints return expected shapes.
- Reminders return ICS fallback when SES not configured; do not claim SES email sent.
- Evidence upload path returns expected response; do not upload sensitive real data. Verify size/type guards.
- Browser smoke (desktop+mobile): load app, no console/page errors, OCR/typed intake controls visible, helper flow lands on timeline, Privacy Shield/confirmation flows unaffected.

### 6.4 Static/cache/URL smoke
- Public URL unchanged: `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`.
- QR/public URL behavior: stage URL and `/dev/` both valid; helper links include `/dev/#helper=...&case=...`.
- Cache behavior: API JSON `no-store`; static assets `public, max-age=300`; if CloudFront ever enabled, perform explicit invalidation for changed asset paths and validate auth headers are not cached.

## 7. Rollback trigger criteria

Trigger rollback / stop-and-rollback decision if any of the following occurs after deploy:

- Stack reaches `UPDATE_ROLLBACK_*`, `ROLLBACK_*`, or deploy fails leaving uncertain state.
- Public URL changes, becomes unavailable, or stage root/base-href breaks (`/dev` or `/dev/`).
- `/health` or core case CRUD fails, or 5xx rate materially exceeds baseline.
- Any auth boundary regression: missing-token access, cross-case access, helper replay succeeds, revoked helper works, read-only helper can write, query-string token accepted.
- Static allowlist regression: backend/source artifact exposed, allowlisted asset missing/wrong MIME, workspace/engine assets missing.
- Data-safety regression: case/evidence deletion behaves destructively outside expected scope, TTL/lifecycle configuration changed unexpectedly, evidence bucket/table replaced.
- Deterministic core regression: assess/simulate/packet/bank-reply/intake broken; fallback path for optional AI services becomes hard failure.

## 8. Exact rollback target / procedure (PLAN ONLY)

**Rollback target (known-good live build):** commit `1725a71d5f8da188474231a40f62e84d1bba35e8` (from `artifacts/deploy/2026-11-29-final-evidence.json`, `stack=wapas`, `region=ap-south-1`, `UPDATE_COMPLETE`, public URL preserved).
**Acknowledged checkpoint:** `6b450500ce41500e60980a07b9a4efce28094cb5` (operator-acknowledged checkpoint; do not rewrite history).

**Rollback principle:** redeploy known-good code/artifact; **no destructive data action**. Do not delete/replace DynamoDB table or S3 buckets. Do not "clean up" case data during rollback.

**PLAN ONLY rollback shape:**
1. Stop further deploy activity; preserve logs, CloudFormation events, and failing evidence.
2. Check out/rebuild from known-good `1725a71` in a clean worktree/temp dir (do not disturb current workspace changes).
3. Re-run minimum local preflight for rollback artifact: `npm run build:engine`, `npm run stage:public`, `npm run validate:infra`, targeted smoke.
4. Package and deploy the known-good artifact with the same stack/params:
   - `Stage=dev`, `SesSender=no-reply@wapas.invalid`, `IncludeCloudFront=false`, `--stack-name wapas`, `--region ap-south-1`, `--capabilities CAPABILITY_IAM`, `--no-fail-on-empty-changeset`.
5. Post-rollback smoke: health, static allowlist, stage root, case create/read/delete test case, helper auth boundaries, assess/intake, no-store headers.
6. If CloudFormation cannot cleanly update back, escalate to operator for stack-event-guided recovery; **do not delete stack/resources**.

## 9. Data safety / cache / QR-public URL notes

- **DynamoDB TTL:** `expires_at` enabled; TTL deletion is asynchronous and expected. No manual destructive cleanup.
- **Evidence bucket:** 1-day lifecycle rule `delete-evidence-after-one-day`; SSE AES256; public access blocked. No bucket policy/object ACL changes that expose data.
- **No destructive changes:** no table replacement, no bucket replacement, no schema migration, no mass delete, no credential rotation in template without review.
- **Cache invalidation:** current mode serves static via Lambda/API Gateway with `public, max-age=300`; API `no-store`. After deploy, browsers may hold static assets up to 5 min; smoke with cache-busted reload. If CloudFront is enabled in future, create invalidation for changed paths (`/*` or specific allowlisted assets) after confirming deployment.
- **QR/public URL behaviour:** public URL remains `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`; `/dev` and `/dev/` must both work. Helper links are stage-prefixed and use URL fragment for invite token. QR codes or shared links based on stage URL remain valid only if stage URL preserved.

## 10. What must NOT be changed

- No AWS calls during planning; no deploy/push/commit.
- No stack/resource deletion/recreation; no DynamoDB/S3 destructive operations.
- No change to stack name, region, stage, public URL, or `IncludeCloudFront=false` default posture without explicit approved review.
- No change to auth model (bearer-only, query strings untrusted, helper fragment exchange, scoped sessions).
- No allowlist expansion to backend/source/research/evidence internals.
- No weakening of cache/security headers, TTL, evidence lifecycle, body/evidence size caps, or AI budget caps without review.
- No claim that Bedrock/Transcribe/SES are executed/live unless newly verified.
- No overwrite of historical evidence artifacts; write new date/commit-stamped evidence.

## 11. Final readiness statement

**PLAN COMPLETE, NOT EXECUTED.** The current live deployment (`1725a71`, `wapas`, `ap-south-1`, `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`) remains untouched. The local workspace (`7311f94`) contains newer code and is **not yet deployed**. Any release requires operator-approved preflight, packaging, deploy, and fresh post-deploy smoke evidence.