# Rubric-to-evidence matrix — Wapas

The [official Techfest competition page](https://techfest.org/competitions/aws) sets the rubric at Bharat Impact 30%, Working AWS Build 25%, Innovation 25%, and Demo & Storytelling 20%. These are evidence opportunities, not self-awarded marks. Production runs `6757d535e39544243c43b3e3aecafc22f44a478a`.

| Criterion | What judges should understand | Production or repository evidence | Demo proof | Honest boundary |
|---|---|---|---|---|
| Bharat Impact — 30 | A stressed Indian digital-payment victim gets the emergency action first, then a bilingual, phone-friendly recovery plan, deadlines and documents. | `02_BHARAT_IMPACT.md`; `docs/FIVE_USER_TEST.md`; 0-issue UI audit; Hindi/English deployed checks. | Type “I lost 10k yesterday bro help me”; show 1930 before any answer, Hindi toggle, recovery home. | Potential impact only. Five-user study is prepared, not run; no recovered-money claim. |
| Working AWS Build — 25 | One public AWS origin serves a persistent, secured working product. | `artifacts/live_aws_report.json` 56/56; `artifacts/live_features_report.json` 16/16; production record; architecture and SAM template. | Show the live URL, save/reopen state, helper read-only access, and production evidence card if asked. | Point-in-time verification, not an uptime SLA. Bedrock, Transcribe, CloudFront and SES are not claimed as working. |
| Innovation — 25 | Wapas re-runs the rule engine for each conflicting value and explains which contradiction changes the decision. | `03_TECHNICAL_INNOVATION.md`; 169 engine tests; 27 holdouts; signature regression; deterministic TS/Python parity. | The report-time conflict changes whether ₹6,000 is the bank's under para 7(i); the amount conflict leaves the options unchanged. Resolve one value and show plan/history updates. | Not an AI lawyer; no refund guarantee, document authentication or independent legal review. |
| Demo & Storytelling — 20 | One human story moves from panic to the next action, then one memorable evidence conflict. | `07_THREE_MINUTE_DEMO_SCRIPT.md`; `14_RECORDING_GUIDE.md`; deployed guide/signature 10/10. | Phone for the first half, desktop for the signature moment, live URL visible at start and end. | Video still must be recorded by the team; keep it under three minutes. |

## Evidence numbers safe to quote

- Production commit: `6757d535e39544243c43b3e3aecafc22f44a478a`.
- Live API/security/concurrency: 56/56.
- Real concurrency: 16/16 simultaneous PATCHes returned 200; every acknowledged field remained.
- Live browser features: 16/16; Tesseract.js OCR 3/3 fields on one labelled synthetic receipt in 1,338 ms.
- Deployed guide and signature journey: 10/10 focused checks.
- Local-only engineering evidence: `npm run verify:all` passed; 169 engine tests, 59 API tests, 27 workspace holdouts, 2,470 visual assertions.

## Mandatory Round‑1 deliverables

The official page requires a deployed AWS prototype, idea brief, AWS build summary, code repository and demo video under three minutes. The first four are prepared; repository access and video upload remain human submission actions.

## Close

“Wapas does not decide liability. It turns messy, conflicting evidence into a checkable recovery plan, while the bank remains the decision-maker.”
