# Wapas — final competition submission kit

This folder is a **final-review kit only**. It does not change the application, redeploy it, push the repository, or submit to the competition.

Project: **Wapas**  
Team: **CaffeineComplete**  
Competition: **Campus to Cloud Hackathon — AWS × Techfest, IIT Bombay**  
Authorised submitter: **Kirtan**  
Live URL: <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/>

Development is frozen at acknowledged checkpoint `6b45050`; the deployed application commit recorded in the final evidence file is `1725a71`. Later local fixes and documentation are not deployed and do not change the live URL.

## Documents

| # | Deliverable | File |
|---|---|---|
| 1 | Professional, submission-ready README | [`../README.md`](../README.md) |
| 2 | Clean repository structure and reproducible setup | [`11_REPOSITORY_STRUCTURE_AND_SETUP.md`](11_REPOSITORY_STRUCTURE_AND_SETUP.md) (also in README) |
| 3 | Final idea brief | [`01_IDEA_BRIEF.md`](01_IDEA_BRIEF.md) |
| 4 | Bharat Impact | [`02_BHARAT_IMPACT.md`](02_BHARAT_IMPACT.md) |
| 5 | Technical innovation | [`03_TECHNICAL_INNOVATION.md`](03_TECHNICAL_INNOVATION.md) |
| 6 | AWS build summary | [`04_AWS_BUILD_SUMMARY.md`](04_AWS_BUILD_SUMMARY.md) |
| 7 | Actual architecture diagram | [`05_ARCHITECTURE.md`](05_ARCHITECTURE.md) |
| 8 | Verified benchmarks and limitations | [`06_BENCHMARKS_AND_LIMITATIONS.md`](06_BENCHMARKS_AND_LIMITATIONS.md) |
| 9 | Three-minute demo script with exact scenes | [`07_THREE_MINUTE_DEMO_SCRIPT.md`](07_THREE_MINUTE_DEMO_SCRIPT.md) |
| 10 | Beginner-friendly explanation | [`08_BEGINNER_EXPLANATION.md`](08_BEGINNER_EXPLANATION.md) |
| 11 | 50 challenging judge Q&As | [`09_JUDGE_Q_AND_A.md`](09_JUDGE_Q_AND_A.md) |
| 12 | Final submission checklist | [`10_FINAL_SUBMISSION_CHECKLIST.md`](10_FINAL_SUBMISSION_CHECKLIST.md) |

## Authoritative evidence used

- [`../artifacts/local_verification.txt`](../artifacts/local_verification.txt) — final local `verify:all` run after workspace, simplicity and motion work (local only; not deployed)
- [`../artifacts/deploy/2026-11-29-final-evidence.json`](../artifacts/deploy/2026-11-29-final-evidence.json) — deployment and verification summary
- [`../artifacts/sanity/cache_free_sanity.json`](../artifacts/sanity/cache_free_sanity.json) — final cache-free production sanity, 25/25
- [`../artifacts/live_aws_report.json`](../artifacts/live_aws_report.json) — 48/48 live API/static/security checks
- [`../artifacts/live_features_report.json`](../artifacts/live_features_report.json) — 16/16 live feature checks, OCR and typed intake
- [`../docs/AWS_READINESS.md`](../docs/AWS_READINESS.md) — live architecture, blockers, cost gates and deployment commands
- [`../docs/ENGINE_CONTRACT.md`](../docs/ENGINE_CONTRACT.md) — normative rule interpretation
- [`../eval/README.md`](../eval/README.md), [`../eval/benchmarks/A_B_C_D.md`](../eval/benchmarks/A_B_C_D.md), [`../eval/benchmarks/COMPONENT_ABLATION.md`](../eval/benchmarks/COMPONENT_ABLATION.md) — evaluation scope and limits
- [`../artifacts/aws_integration_attempts.json`](../artifacts/aws_integration_attempts.json) — CloudFront, Bedrock, Transcribe and SES evidence
- [`../docs/SUBMISSION.md`](../docs/SUBMISSION.md) — team and administrative gates

No statement in this kit should be read as a real-world accuracy claim, structured user-feedback result, pilot result, or executed AWS-model benchmark. The only human-feedback claim is the informal qualitative concept validation recorded in [`../docs/HUMAN_FEEDBACK.md`](../docs/HUMAN_FEEDBACK.md).
