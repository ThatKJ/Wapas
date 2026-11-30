# Wapas — judge readiness card

Preparation document for the finals. Production is frozen at `6757d535e39544243c43b3e3aecafc22f44a478a`. Do not push, redeploy or auto-submit from this file.

## 1. Finals format and scoring

- **Format:** 3-minute demo + 2 minutes Q&A.
- **Official rubric only:** Impact **30** / Working AWS Build **25** / Innovation **25** / Demo **20**. Do not invent judge personas or tie-breakers.
- **Target recording length:** 2:50–2:57, leaving headroom inside three minutes.
- **Rubric evidence:** see `wapas/submission/13_RUBRIC_TO_EVIDENCE.md`.

## 2. The two spoken assets

### 15-second explanation

“Wapas turns an unauthorised UPI complaint into a current-law action packet: confirm the facts, catch conflicts, show the bank's next step, track deadlines and prepare an appeal. It is administrative help, not legal advice, and it never promises a refund — the bank decides.”

### 30-second elevator pitch

“Unauthorised UPI collect requests leave people with a screenshot, a round-number memory and no idea which rule or deadline applies. Wapas keeps the decision path deterministic: the user confirms extracted fields, the workspace flags contradictions, and the app shows the current-law route, the bank's likely next move, a deadline calendar and a packet they can hand to the bank. A clearly labelled future simulation shows how a possible part-compensation would differ — never as today's entitlement. The deployed AWS build has 56/56 API, static and security checks and 16/16 feature checks. Wapas does not decide liability or guarantee money back; it helps a person act before a window closes.”

Substantiation: `wapas/artifacts/live_aws_report.json`, `wapas/artifacts/live_features_report.json`, `wapas/artifacts/local_verification.txt`.

## 3. Demo spine

Use the plan-first Riya guide followed by the labelled current-law signature case.

- Live URL: `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/`
- Recording URL: `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/?_cb=DEMO_TIMESTAMP` — replace `DEMO_TIMESTAMP` on recording day.
- Guide facts: `I lost 10k yesterday bro help me.`; confirm only what the user knows and allow unknown time.
- Signature facts: report at 21:20 versus bank receipt at 14:00 next day; a second ₹6,000 payment makes the chosen time decision-changing under para 7(i). The ₹18,400/₹20,000 conflict is the harmless comparison.
- Main path: guide → immediate 1930 action → recovery home → Hindi → signature conflict → resolve value → updated plan/history → AWS architecture → close.
- Exact beats and selectors: `wapas/submission/07_THREE_MINUTE_DEMO_SCRIPT.md`.

## 4. Interactive two-minute challenge

Full run sheet: `wapas/submission/09_JUDGE_Q_AND_A.md`, section “Two-minute interactive judge challenge (finals)”.

- **Invite one change:** bank at fault, or day-six 1930 report in the future twin.
- **Bank-fault branch:** on `My case`, open `Change my answers`, set `#dFault` to `bank` → current-law zero-liability pathway becomes `likely` with 2017 para 6(a) → show history → restore original.
- **Day-six branch:** in `What if?`, set `Account holder` to `Individual` and `Claimed 2027 compensation before?` to `No`, tick `Same facts under the 2027 Directions`, choose `[data-move="ncrp"]`, click `.tw-day[data-day="6"]` → `Time limit passed`; `Your real case` stays under current rules.
- **Close:** changed fact recorded, affected route marked, unchanged facts visible.
- Never ask a judge to dictate a regulation, a refund amount or a real customer's data.

## 5. Evidence numbers to quote

| Claim | Exact wording | Source |
|---|---|---|
| Live deployment health | 56/56 API, static and security checks | `wapas/artifacts/live_aws_report.json` |
| Live product features | 16/16 checks; OCR 3/3 fields in 1338 ms; typed Hindi 3/3; helper read `200`, write `403` | `wapas/artifacts/live_features_report.json` |
| Production request latency | root median **118.4 ms**; case-load median **180.7 ms** — small point-in-time samples, not an SLA | `wapas/artifacts/deploy/2026-11-30-production-verification.json` |
| Local regression | 169 engine tests, 59 API tests, 27 workspace holdouts, 2,470 visual assertions | local verification artifacts |
| Fresh browser sanity | 25/25 cache-free checks | `wapas/artifacts/live_aws_report.json` |
| Engine contract | 120 development fixtures, 12 blind holdout fixtures, 10,000 invariants per language | `wapas/engine/test/fixtures/FROZEN.md`, `wapas/artifacts/local_verification.txt` |
| Human feedback | Informal concept sharing with 20 friends; qualitatively positive; no study, percentages, timings or recovery outcomes | `wapas/docs/HUMAN_FEEDBACK.md` |

Do **not** use the stale Q&A latency `165.3/206.8/209.4 ms`, the older `136/136` or `155` test wording, or any 2026-11-26 date in the main recording.

## 6. Say / do not say

| Say | Do not say |
|---|---|
| “Current RBI rules” | “2027 rules apply to this case” |
| “Future regulatory simulation — not your current legal position” | “You will get ₹15,640” or “85% is guaranteed” |
| “The bank decides” | “We recover your money” / “guaranteed refund” |
| “Labelled synthetic sample” | “A real customer case” |
| “Browser-local OCR was separately measured on one synthetic receipt” | “This recording performs OCR” |
| “Deterministic engine; no model in the decision path” | “AI decides the complaint” |
| “Informal concept validation; no structured study” | “20 users, 100% satisfaction” or recovery claims |
| “Read-only helper link, 15-minute invite / 30-minute token” | “The link never expires” |
| “Bank decides; check RBI's current waiting time” | “Wapas confirms ombudsman eligibility” |

## 7. Final readiness checklist

- [ ] Fresh browser loads the cache-busted live URL; no stale cached build.
- [ ] Emergency strip, synthetic badge, current-law badge and future-simulation warning all visible at the right beats.
- [ ] Date input uses `T−3` relative to recording day; no hard-coded old date.
- [ ] Contradiction marks the bank complaint blocked until the amount is `1840000` paise (₹18,400); history records “Disputed fact resolved”.
- [ ] Future twin shows ₹15,640 with the explicit “Not your current legal position” warning.
- [ ] Appeal draft contains `UPI634100218893`; no `76S`, no `para 7(i)`, no future paragraph for a 2017 case.
- [ ] Helper token not shown in a saved screenshot; link limitations stated if asked.
- [ ] Recording ends before 3:00 with the closing card.
- [ ] Demo video stored locally; no public upload without approval.
- [ ] Team name **CaffeineComplete**, submitter **Kirtan**, competition **Campus to Cloud Hackathon — AWS × Techfest, IIT Bombay**.
- [ ] Public URL confirmed live through **2026-12-17**.
- [ ] Organiser-approved private-repository access mechanism confirmed.
- [ ] All four members complete AWS Builder Center student verification.
- [ ] Repository remains private; no public push, public PR or automatic submission.
- [ ] Submitter explicitly approves the exact text and demo before submission.

## 8. If asked “what is not proven?”

Say: “Real-world case accuracy, measured user impact, general OCR or speech accuracy, Bedrock/Transcribe quality, A/B/C comparisons, SES email delivery and a measured AWS cost figure are not claimed. Bedrock, Transcribe, CloudFront and Cost Explorer were unavailable or not exercised. Wapas is a verified working prototype, not a production legal service.” Sources: `research/RUN_STATE.md`, `wapas/submission/06_BENCHMARKS_AND_LIMITATIONS.md`, `wapas/submission/09_JUDGE_Q_AND_A.md`.
