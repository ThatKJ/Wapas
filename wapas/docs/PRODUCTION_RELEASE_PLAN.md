# Production release record — superseded plan

The original pre-deployment plan has been superseded by the executed release runbook and production evidence. Development is frozen; this file is retained only so older links resolve.

## Current authoritative state

- Production commit: `6757d535e39544243c43b3e3aecafc22f44a478a`
- Live URL: <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/>
- Stack: `wapas`, `UPDATE_COMPLETE`, existing infrastructure and data preserved
- Live API/static/security/concurrency verification: 56/56
- Live browser feature verification: 16/16
- Focused deployed guide and signature verification: 10/10
- Rollback target: `1725a71`
- Deployment, public push and feature work: frozen

## Authoritative references

- Executed runbook: [`RELEASE_RUNBOOK.md`](RELEASE_RUNBOOK.md)
- Production record: [`../artifacts/deploy/2026-11-30-production-verification.json`](../artifacts/deploy/2026-11-30-production-verification.json)
- Live API report: [`../artifacts/live_aws_report.json`](../artifacts/live_aws_report.json)
- Live feature report: [`../artifacts/live_features_report.json`](../artifacts/live_features_report.json)
- Submission checklist: [`../submission/10_FINAL_SUBMISSION_CHECKLIST.md`](../submission/10_FINAL_SUBMISSION_CHECKLIST.md)

Do not follow older packaging or deployment commands from repository history. No redeployment is authorized for submission preparation.
