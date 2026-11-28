# 11 — Build plan (Wapas)

- Time remaining: **about 50.5 h** (now 28 Nov 21:25 IST, deadline 30 Nov 23:59 IST).
- Engineering budget: **about 26 h of build, plus a 6 h buffer** for deploy failures, video and submission.
- Hard internal freeze: **30 Nov 18:00 IST** (6 h buffer before the deadline).

## P0: required for submission (the P0 alone solves the problem)
| # | Task | Est h | Done when |
|---|---|---|---|
| 1 | AWS Free-plan account, budget alert, Bedrock Nova Lite access test, SES verify 2 addresses | 1 | `aws bedrock-runtime converse` returns from ap-south-1 geo profile |
| 2 | Rule engine: 2017 + 2027 regimes, per bank type, paragraph citations, ~20 golden tests | 4 | tests green, including the 2017 "from bank communication" fix |
| 3 | Extraction Lambda: image → {utr, amount, datetime, payee_vpa, bank, app} via Nova Lite with JSON schema; prompt-side redaction; image deleted after extraction | 3 | ≥ 9/10 synthetic screenshots (GPay/PhonePe/Paytm/BHIM styles, labelled SYNTHETIC) are correct |
| 4 | API (HTTP API + Lambda), DynamoDB case table (TTL 30 d), S3 presigned upload (lifecycle 1 d), throttles + daily Bedrock cap | 4 | curl flow end-to-end |
| 5 | Frontend SPA: Upload → Confirm fields → **Rights Clock** (verdict, ₹, 3 countdowns) → Complaint PDF + NCRP sheet + `.ics` | 6 | full journey on a phone |
| 6 | EventBridge Scheduler one-time schedules → Lambda → SES reminder; `.ics` fallback | 2 | demo schedule fires in 2 min |
| 7 | Deploy: SAM template, CloudFront + S3, custom path; smoke test from a 4G phone | 2 | public URL works |
| 8 | Idea brief + build summary (services + why) + README with golden-test table | 1.5 | in Drive |
| 9 | Demo video under 3 min (script in `12`) | 2 | uploaded and length checked |
| 10 | Submission: Drive folder (brief, summary, URL, repo link, video), Builder Center alias, Team Leader submits | 0.5 | confirmation screenshot |
| | **P0 total** | **26** | |

## P1: competitive differentiators (only if P0 is green by 30 Nov 12:00)
- Hindi UI strings (1.5 h). Move into P0 if a teammate is free.
- "Regime switch" demo toggle: same facts, a Dec 2026 vs Jan 2027 date, side by side (1 h). **High demo value.**
- Public `/tests` page that runs the golden cases in the browser (1 h).

## P2: polish
- Ombudsman escalation letter (day 46).
- Family-delegate share link.
- Accessibility pass (font scale, contrast, screen reader labels).

## Post-shortlisting (for 17 Dec)
- Hindi voice intake (Transcribe hi-IN) and Polly read-back.
- RTI/RTS rule packs (C09/C10), presented as "the engine generalises".
- Real-user timed validation (below).
- Load test.
- Keep the app warm and re-check that the RBI effective date has not been deferred.

## Timeline
| Block | Window (IST) | Work |
|---|---|---|
| Sat night | 28 Nov 21:30–02:00 | Tasks 1, 2 (rule engine is the critical path), synthetic screenshot set |
| Sun | 29 Nov 09:00–21:00 | Tasks 3, 4, 5 (split backend/frontend if ≥ 2 people) |
| Sun night | 21:00–00:30 | Tasks 6, 7: first live deploy (deploy early!) |
| Mon | 30 Nov 09:00–15:00 | Bug fixes, P1, docs (task 8) |
| Mon | 15:00–18:00 | Record video, final smoke test from a phone |
| Mon | 18:00–23:59 | **Buffer**. Submit by 21:00 at the latest |

## Validation protocol (planned, not done)
- **Persona:** a first-time UPI user, aged 18–60, who has had or knows of a fraud.
- **Task:** "You were defrauded ₹12,000 via UPI 2 days ago. Find out what you're entitled to and file everything needed."
- **Arms:** (A) phone with web search only, versus (B) Wapas. 5 peers each, within-subject with counterbalanced order, using synthetic case cards.
- **Primary metric:** time to a complete complaint (all required fields plus correct authority).
- **Secondary metrics:** correctness of the rights statement (vs the golden answer), number of required actions missed (NCRP, bank, acknowledgement saved), SUS score.
- **Failure condition:** Wapas is not at least 2× faster, or makes a rights error on any golden case.
- **Rules:** run only with consenting team or classmates. No real victims' data. Report as a small pilot, not a population claim.

## Critical dependency checks
1. Bedrock access in the Free plan.
2. SES sandbox.
3. A CloudFront distribution deploy takes about 10–15 min.
4. RBI date not deferred.
5. Builder Center verification for every member.
