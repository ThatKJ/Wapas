# Wapas · agent instructions

Canonical checkout: `/Users/kirtan/Hackathons/AWS-IITB`, branch `main` (remote `submission` = github.com/ThatKJ/Wapas). Do not develop in `~/.paradev/worktrees/AWS-IITB/*`; those are historical. Feature work goes on short-lived branches from `main` and reaches `main` through a PR with verification evidence. Read `finals/DEVELOPMENT_LOG.md` first; it is the single engineering handoff. Update it after each milestone.

## Run and verify (inside `wapas/`)
- First time: `npm ci`. Local app with the real backend: `npm run build:engine && npm run stage:public && python3 scripts/dev_server.py 8765`, then open http://127.0.0.1:8765/ (health: `/health`).
- Full gate: `npm run verify:all`. Also run `npm run test:holdout` (frozen holdout: WH24 is the one documented failure; the compat test must pass), `python3 tests/signature_contradiction.py`, and `python3 tests/security_redteam.py` with `WAPAS_PREVIEW_URL` pointing at a dev server built from the same tree.
- Run release verification on an export of the exact commit (`git archive <sha> wapas`), not a dirty tree. Browser tests regenerate files under `wapas/artifacts/`; do not commit that churn unless the change is the point.

## Rules
- The recovery engine (`wapas/engine/src`, Python port `wapas/backend/engine.py`) is deterministic. Never hardcode demo outcomes; never let optional AI (Bedrock/Polly) decide rights or block the core flow.
- Keep current RBI rules (2017 circular) separate from the directions effective 1 Jan 2027. Never promise a refund. Wapas never contacts a bank, blocks a card or files a police report.
- Do not edit `wapas/engine/test/fixtures/workspace_holdout.json` or the Round 1 package under `wapas/submission/`.
- English and Hindi are the supported recovery languages; any user-facing string needs both.
- No deploys, AWS resource/IAM/billing changes, PR merges, force-pushes, history rewrites or worktree/branch deletion without explicit approval from Kirtan. No secrets, team IDs or member emails in the repo.
- Teammate PRs keep their authors' commits; review fixes go in separate, attributed commits or branches.
- CloudFront stays disabled (`IncludeCloudFront=false`) until a test distribution proves authorised GET requests work through it.
- Helpers are view-only by design. English and Hindi are full recovery languages; Marathi and Kannada are homepage previews only.
- Backups of the pre-consolidation worktrees: `~/Hackathons/AWS-IITB-backups/2026-12-12/` (git bundle of all refs, patches, untracked copies). Never delete it.
- The unified recovery-path design lives in a Claude Doc (linked in `finals/DEVELOPMENT_LOG.md`). The five-stage path ships only as a preview (`?preview=path`; `?preview=off` restores the usual view, which stays the default). Do not make it the default or change the variants during the usability study (tag `study-v1`); replacing the navigation needs Kirtan's approval after the study.
- Reporting log (`logReport`): opened/tried/got-through never set facts; a Wapas timestamp is never proof that a bank or 1930 received a report.
- Measure first load with `finals/perf/measure_first_load.py` (profile in `AWS_RELEASE_READINESS.md` step 4). Use `WAPAS_GZIP=1` on the dev server to simulate API Gateway compression.
