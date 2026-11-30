# Final submission checklist — Wapas

Use this for final review only. Development is frozen at deployed commit `6757d535e39544243c43b3e3aecafc22f44a478a`. Do not redeploy, push publicly, or submit automatically.

## 0. Final build gate (30 Nov 2026) — supersedes the freeze note above

The release candidate is deployed and verified. It includes the guided flow, signature conflict and corrected DynamoDB conditional writes.

**Feature freeze 13:00 IST · internal submit 21:00 IST · deadline 23:59 IST.**

- [x] `npm run verify:all` green on the final commit (log saved as `artifacts/local_verification.txt`).
- [x] Security red team 19/19; workspace holdout 27/27; `tests/signature_contradiction.py` OK.
- [x] Guided journey (60 checks, desktop + mobile) covers the signature conflict.
- [x] AWS Free Tier and credit balance verified before deployment.
- [x] In-place deployment completed; same URL, table and bucket.
- [x] `scripts/verify_live.py` 56/56; `tests/live_features.py` 16/16; deployed guide/signature checks 10/10.
- [x] Critical live gates passed; rollback target remains historical known-good `1725a71`.
- [ ] **Team:** run the five-user test (`docs/FIVE_USER_TEST.md`) if time allows; record only observed results. Otherwise say "protocol prepared, not run".
- [ ] Record the video per `07_THREE_MINUTE_DEMO_SCRIPT.md` and `14_RECORDING_GUIDE.md` on the deployed URL, under 3:00.
- [ ] Every number in the video and slides is copied from a saved artifact (test logs, `live_aws_report.json`).
- [ ] Repository access matches the organiser's requirement (currently private; no public push without approval).
- [ ] Submit by 21:00 IST.

## 1. Freeze and scope

- [x] Development frozen; no further feature work, redesign, research cycle or deployment.
- [x] Live URL preserved: <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/>.
- [x] Final production evidence recorded: `artifacts/deploy/2026-11-30-production-verification.json`.
- [x] Final cache-free production sanity recorded: `artifacts/sanity/cache_free_sanity.json`, 25/25.
- [x] Existing approved visual foundation preserved (`db1d4e8` lineage); no redesign restart.
- [x] Repository remains private; no public push performed.
- [ ] Confirm again at submit time that no unapproved push or submission has happened.

## 2. Local evidence pack

Confirm these files are present and readable before review:

- [ ] `README.md`
- [ ] `docs/AWS_READINESS.md`
- [ ] `docs/SUBMISSION.md`
- [ ] `docs/ENGINE_CONTRACT.md`
- [ ] `artifacts/deploy/2026-11-30-production-verification.json`
- [ ] `artifacts/sanity/cache_free_sanity.json`
- [ ] `artifacts/sanity/cache_free_sanity.png`
- [ ] `artifacts/local_verification.txt`
- [ ] `artifacts/live_aws_report.json`
- [ ] `artifacts/live_browser_report.json`
- [ ] `artifacts/live_features_report.json`
- [ ] `artifacts/browser_report.json`
- [ ] `artifacts/ui_audit.json`
- [ ] `artifacts/redesign/capture_report.json`
- [ ] `artifacts/aws_integration_attempts.json`
- [ ] `eval/README.md`
- [ ] `eval/eval_results.json`
- [ ] `eval/benchmarks/A_B_C_D.md`
- [ ] `eval/benchmarks/COMPONENT_ABLATION.md`
- [ ] `submission/` kit index and all 18 deliverables

## 3. Re-verification before submission (no deployment)

Optional final review commands; they contact only the existing live URL:

```bash
cd wapas
npm run verify:all
python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
python3 tests/browser_journey.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev \
  --report artifacts/live_browser_report.json --shots artifacts/live_screenshots
python3 tests/live_features.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev
```

Recorded results: local verification passed; live API 56/56; live features 16/16; deployed guide/signature 10/10; final cache-free sanity 25/25.

- [ ] Open the URL in a fresh browser and confirm the app loads.
- [ ] Confirm `/health` returns `ok: true`, engine `1.0.0`, packs `2026-11-28.1`.
- [ ] Confirm `/dev` and `/dev/` both work.
- [ ] Confirm no console or page errors on the load flow.
- [ ] Do not retry Bedrock, Transcribe, CloudFront or SES.

## 4. Content accuracy review

- [ ] Use “English-first with Hindi toggle” for the current UI.
- [ ] Use “deterministic rules, no model in the decision path”.
- [ ] Say the bank decides; never promise money back.
- [ ] Describe 12/12 and 72/72 only as structured-proposal validation and transcript-text parsing.
- [ ] Describe live OCR only as Tesseract.js 5.1.1, 3/3 fields on one labelled synthetic receipt in 1338 ms.
- [ ] State that the image was not uploaded.
- [ ] State that typed Hindi intake is a deterministic parser, not speech recognition.
- [ ] Mark A/B/C, ABL-2, ABL-3, Bedrock, Transcribe, CloudFront and SES as not executed/blocked.
- [ ] Do not present health latency as end-to-end latency.
- [ ] Do not present AWS request counts as a cost figure.
- [ ] Do not invent user feedback, pilots, benchmark speedups, or accuracy percentages.

## 5. Demo video

- [ ] Record using `07_THREE_MINUTE_DEMO_SCRIPT.md`.
- [ ] Duration is under 3:00; target 2:50–2:57.
- [ ] Full live URL visible at start and end.
- [ ] Synthetic sample only; no real PII or payment data.
- [ ] Show the immediate 1930 action, confirmation, recovery home and Hindi toggle.
- [ ] Show the decision-changing ₹6,000 report-time conflict, harmless amount conflict and recorded resolution.
- [ ] Include “bank decides” and “not legal advice”.
- [ ] Captions/audio checked.
- [ ] File stored locally; no public upload without approval.

## 6. Team and administrative gates

From `docs/SUBMISSION.md`:

- [ ] Team name recorded: **CaffeineComplete** (4/4 members).
- [ ] Team leader and authorised submitter recorded: **Kirtan**.
- [ ] Competition recorded: **Campus to Cloud Hackathon — AWS × Techfest, IIT Bombay**.
- [ ] All four members completed AWS Builder Center student verification.
- [ ] Organiser-approved private-repository access mechanism confirmed.
- [ ] Team ID and member email addresses are not stored in this repository.
- [ ] Public URL confirmed live through **2026-12-17**.
- [ ] Repository link prepared for the approved audience.
- [ ] Brief, build summary, architecture and benchmark limitations ready.
- [ ] Demo video ready.
- [ ] Submission confirmation screenshot location prepared.

## 7. Final submit-time record

Fill these only at submission time:

```text
Submission date/time:
Public URL tested:
Repository link shared:
Brief version used:
Build summary version used:
Demo video filename:
Submitted by: Kirtan
Confirmation screenshot path:
```

## 8. Explicit “do not” list

- [ ] Do not push the repository publicly.
- [ ] Do not open a PR to a public remote.
- [ ] Do not submit automatically from a script or agent.
- [ ] Do not redeploy or create new AWS resources.
- [ ] Do not restart the UI redesign cycle.
- [ ] Do not add new features after final review begins.
- [ ] Do not change benchmark labels to stronger claims.

## Final gate

The kit is ready for **human final review** when the checklist above is ticked and the submitter has explicitly approved the exact text and demo to be used. Nothing in this folder authorises an automatic submission.
