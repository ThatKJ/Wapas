# Wapas · agent instructions

Canonical checkout: `/Users/kirtan/Hackathons/AWS-IITB`, branch `main` (once the consolidation in `finals/CONSOLIDATION_MANIFEST.md` is approved). Feature work goes on short-lived branches and reaches `main` only through a reviewed PR. Read `finals/DEVELOPMENT_LOG.md` first; it is the single engineering handoff. Update it after each milestone.

## Run and verify (inside `wapas/`)
- Local app with the real backend: `npm run build:engine && npm run stage:public && python3 scripts/dev_server.py 8765`, then open http://127.0.0.1:8765/ (health: `/health`).
- Full gate: `npm run verify:all`. Also `npm run test:holdout` (frozen holdout: WH24 is the one documented failure; the compat test must pass) and `python3 tests/signature_contradiction.py`.
- Run release verification on an export of the exact commit (`git archive <sha> wapas`), not a dirty tree. Browser tests regenerate files under `wapas/artifacts/`; do not commit that churn unless the change is the point.

## Rules
- The recovery engine (`wapas/engine/src`, Python port `wapas/backend/engine.py`) is deterministic. Never hardcode demo outcomes; never let optional AI (Bedrock/Polly) decide rights or block the core flow.
- Keep current RBI rules (2017 circular) separate from the directions effective 1 Jan 2027. Never promise a refund. Wapas never contacts a bank, blocks a card or files a police report.
- Do not edit `wapas/engine/test/fixtures/workspace_holdout.json` or the Round 1 package under `wapas/submission/`.
- English and Hindi are the supported recovery languages; any user-facing string needs both.
- No deploys, AWS resource/IAM/billing changes, PR merges, force-pushes, history rewrites or worktree/branch deletion without explicit approval from Kirtan. No secrets, team IDs or member emails in the repo.
- Teammate PRs keep their authors' commits; review fixes go in separate, attributed commits or branches.
