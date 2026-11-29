# Rubric-to-evidence map — Wapas finals

Use this to answer “where is the proof?” without inventing a score. Scoring uses the **official rubric only**: Impact **30** / Working AWS Build **25** / Innovation **25** / Demo **20**. Each section gives what a judge sees, the exact artifact to cite, the demo beat that shows it, and the boundary that must not be crossed.

Preparation checkpoint: `7311f94` (`git HEAD 7311f946f4240182c6676c773a96697f3b0d3a7c`). This document does not authorise a commit, push, deploy or submission.

---

## Impact — 30 marks

### What a judge should see

A person with an unauthorised UPI collect can move from “I remember ₹20,000” to a current-law action packet: emergency actions remain visible, evidence conflict is caught, the bank complaint is blocked until the amount is corrected, MRM-readiness is explicit, a helper can read the case, and a calendar event plus packet make the next step finishable. Hindi is present in the UI; typed Hindi/English/Hinglish intake was exercised.

### Demo beats

- 0:00–0:15: emergency strip and `Start recovery` (`wapas/submission/07_THREE_MINUTE_DEMO_SCRIPT.md`).
- 0:35–0:50: manual `₹20,000` versus sample `₹18,400`.
- 1:25–1:52: contradiction marks the complaint blocked, then resolution to `1840000` paise (₹18,400) is recorded in history.
- 2:25–2:36: MRM-readiness checklist (14-digit ack, PAN, refund bank details, indemnity bond, `cybercrime.gov.in`), helper invite, `.ics` and packet.

### Exact evidence

| Artifact | What it supports |
|---|---|
| `wapas/artifacts/workspace/DEMO_SCENARIO_V2.md` | Approved current-law Meera scenario and beat sheet; `T−3`, not a hardcoded date |
| `wapas/tests/workspace_journey.py` | 55 browser assertions for the same synthetic journey, including contradiction and history |
| `wapas/web/index.html` | Emergency strip, intake, questions and Hindi copy |
| `wapas/web/workspace.js` | Workspace modules: overview, twin, evidence, strategy, bank, appeals, deadlines, family/helper, packet |
| `wapas/engine/src/workspace.ts` | Contradictions, strategy, drafts, history and storage boundaries |
| `wapas/artifacts/live_features_report.json` | 16/16 feature checks; typed Hindi 3/3; helper read `200` / write `403` |
| `wapas/docs/HUMAN_FEEDBACK.md` | Only approved human-feedback wording |
| `wapas/submission/02_BHARAT_IMPACT.md` | Problem framing and reach argument |

### Safe claim

“Wapas addresses a large, real paperwork problem and turns it into concrete next steps in a low-bandwidth, bilingual flow. Informal concept validation was qualitatively positive, but it was not a structured study.”

### Boundary

Do not say “20 users”, a satisfaction percentage, measured task time, recovered money, or that “nobody tells victims what to do”. The freeze/restoration and ombudsman routes already exist; Wapas is the case file that connects them. The approved wording is:

> Informal concept validation: the owner shared the Wapas concept with 20 friends. Feedback was qualitatively positive, and friends expressed interest in using Wapas if they experienced fraud. This was not a structured study; no quotes, percentages, task timings, demographics, or recovery outcomes are claimed.

---

## Working AWS Build — 25 marks

### What a judge should see

One HTTPS origin serves the app and API. A confirmed case is stored server-side with a bounded lifetime; evidence is private and expires; a helper can read but not write; logs exist; public files are an explicit allowlist. The live build is reachable at the submitted URL.

### Demo beats

- 0:00 and 2:40: full live URL visible at start and end.
- 2:25–2:36: helper invite creation and packet download make the AWS-backed state visible without a terminal.
- Q&A: cite live reports when asked whether the build actually runs.

### Exact evidence

| Artifact | What it supports |
|---|---|
| `wapas/artifacts/live_aws_report.json` | 48/48 API, static and security checks; 20/20 `/health`; p50 174.2 ms, p95 216.5 ms, max 269.9 ms; 25/25 cache-free sanity |
| `wapas/artifacts/live_features_report.json` | 16/16 features; helper read `200`, write `403`; OCR 3/3 fields in 4340 ms |
| `wapas/artifacts/local_verification.txt` | 156 tests, 55 workspace journey checks, 2,470 visual assertions, 55 API tests |
| `wapas/backend/public_assets.py` | Explicit 11-path static allowlist; no request-derived path or directory listing |
| `wapas/submission/04_AWS_BUILD_SUMMARY.md` | Services, deployment and limitations |
| `wapas/submission/05_ARCHITECTURE.md` | API Gateway, Lambda, DynamoDB, private S3, IAM, CloudWatch boundaries |
| `research/RUN_STATE.md` | Not-executed services and operational caveats |

### Safe claim

“Working services are API Gateway, Lambda, DynamoDB (30-day TTL on confirmed cases), private S3 evidence with a one-day lifecycle, IAM and CloudWatch. The app and API are same-origin at the submitted HTTPS URL.”

### Boundary

Do not say CloudFront, Bedrock, Transcribe or SES worked. CloudFront creation was denied, Bedrock returned `ValidationException: Operation not allowed`, Transcribe returned `SubscriptionRequiredException`, SES was not exercised, and Cost Explorer access was denied. Do not describe `/health` p95 as end-to-end decision latency. Do not use stale latency numbers `165.3/206.8/209.4 ms`.

---

## Innovation — 25 marks

### What a judge should see

The “aha” is not generated prose; it is a deterministic, versioned engine that keeps current law and a future simulation apart, flags contradictions, exposes conditions and citations, records changes, and turns a bank reply into next steps without inventing a section number.

### Demo beats

- 1:07–1:25: verdict under `Current RBI rules`.
- 1:25–1:52: contradiction impact and audit trail.
- 1:52–2:07: future twin shows ₹15,640 with “Not your current legal position”; day 6 shows `Time limit passed`.
- 2:07–2:25: rejected reply → “Ask for written reasons” → ombudsman warning → appeal draft with no 2027 paragraph for a 2017 case.

### Exact evidence

| Artifact | What it supports |
|---|---|
| `wapas/engine/src/workspace.ts` | Contradictions, strategy, simulated future twin, drafts, version history |
| `wapas/web/workspace.js` | UI wiring for evidence, strategy, twin, bank reply, appeals and packet |
| `wapas/engine/test/fixtures/FROZEN.md` | 120 development fixtures, 12 blind holdout fixtures, frozen expectations |
| `wapas/engine/test/workspace_holdout.test.ts`, `wapas/engine/test/fixtures/workspace_holdout.json` | Holdout and contradiction behaviour |
| `wapas/artifacts/local_verification.txt` | 10,000 invariants per language, 156 tests, cross-language checks |
| `wapas/submission/03_TECHNICAL_INNOVATION.md` | Innovation narrative |
| `research/13_COMPETITIVE_REFINEMENT.md` | Competitor comparison and why restraint is the differentiator |

### Safe claim

“The engine is deterministic and versioned, with per-transaction regime selection. It never says ‘nothing can be done’, never lets an extracted value become a confirmed fact without the user, and never lets a disputed amount go into a written complaint. The future twin is a labelled simulation, not a prediction of recovery.”

### Boundary

Do not present ₹15,640 as money owed today. It is 85% of ₹18,400 **only in the future 2027 simulation** and is subject to conditions and the cap. Do not claim an LLM is in the decision path. Do not cite `76S` or `para 7(i)` for a 2017 transaction; do not call R2017 paragraph numbering verified for non-commercial bank categories.

---

## Demo & Storytelling — 20 marks

### What a judge should see

A coherent three-minute story: a real-looking paperwork problem, one contradiction, one correction, one future contrast, one bank response, one usable artifact. No terminal, no stale date, no future-rule ambiguity, no refund promise.

### Exact evidence

| Artifact | What it supports |
|---|---|
| `wapas/submission/07_THREE_MINUTE_DEMO_SCRIPT.md` | Timed beats, narration, selectors, guardrails |
| `wapas/submission/09_JUDGE_Q_AND_A.md` | 15s/30s assets, core 50 questions, 2-minute interactive challenge, difficult follow-ups |
| `wapas/submission/12_JUDGE_READINESS.md` | Consolidated readiness card and final checklist |
| `wapas/artifacts/workspace/DEMO_SCENARIO_V2.md` | Approved main scenario |
| `wapas/tests/workspace_journey.py` | Browser assertions matching the recorded journey |

### Safe claim

“The recording follows one synthetic case end to end, uses current RBI rules for the main path, labels the future simulation explicitly, and ends with a packet, calendar file and the statement that the bank decides.”

### Boundary

Do not reuse the older five-step/2027 timeline script or stale selectors `.tick[data-event]`, `#toTimeline`, `#toGaps`, `#toPacket`, `#regimeToggle`, `#showTrace`. `#toWorkspace` is now “See my next step”. `Load synthetic sample` opens a ready-made case that skips the ₹20,000/₹18,400 contradiction, so the main demo must use `Start recovery` → sample → manual overwrite.

---

## Quick challenge answers by criterion

| Judge challenge | Best answer |
|---|---|
| “Is this legal advice?” | “No. It is administrative organisation with cited rules and explicit uncertainty; the person verifies facts and the bank decides.” |
| “Where is the AWS?” | “One HTTPS API Gateway/Lambda origin, DynamoDB case store, private S3 evidence, IAM, CloudWatch. Evidence: `wapas/artifacts/live_aws_report.json` and `wapas/artifacts/live_features_report.json`.” |
| “Why not an LLM?” | “LLMs can invent citations and deadlines. The decision path is deterministic, frozen and cross-language checked.” |
| “Why show 2027 at all?” | “Only as a labelled future simulation. The main case is current law; the future lane makes the change visible without claiming today's entitlement.” |
| “Did users recover money?” | “Not measured. No real-world recovery or structured study is claimed; see `wapas/docs/HUMAN_FEEDBACK.md`.” |
| “What failed or was not exercised?” | “Bedrock, Transcribe, CloudFront, SES and Cost Explorer — see `research/RUN_STATE.md` and `wapas/submission/06_BENCHMARKS_AND_LIMITATIONS.md`.” |

---

## Final one-line close

“Wapas is not an AI lawyer: it is a carefully engineered bridge from messy evidence to checkable rules, with every uncertain statement labelled and every answer carrying its rule trail.”
