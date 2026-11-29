# 13 — Competitive intelligence and refinement plan (approval gate)

Written 2026-11-29 07:52 IST. New research took about 15 minutes (4 searches). Everything else reuses `00`, `02`, `05`, `08`, `12`, `historical/`, `spec/USP.md`, `wapas/submission/*`, and a code inspection of the current worktree.
Tags: [F] verified fact with source, [I] inference, [S] subjective judgement.
**No code was changed for this report.** The critical UI-fix preview (uncommitted, http://127.0.0.1:8765/) is still waiting for approval.

---

## 1. Judge research
- [F] **No judges have been named.** The official page and the listings say only "a panel of AWS and Techfest judges". The finals are on 17 Dec at IIT Bombay: a 3-minute demo plus 2 minutes of Q&A (techfest.org/competitions/aws; unstop; internshala).
- So we score against the **official rubric only**: Impact 30 / Working AWS Build 25 / Innovation 25 / Demo 20. We don't model individual judges.
- [I] With an AWS panel, "working on AWS" will be checked by actually clicking through, not by reading the service list. Anything we claim has to be visible in the live URL.

## 2. Lessons from past winners
| Project (event) | Verified [F] | Transferable lesson [I] |
|---|---|---|
| BimaSathi (AI for Bharat, 1st Student) | End-to-end PMFBY claim → insurer-ready pack. Deadline engine with 48/24/6/1 h reminders, appeal generator, CSC operator dashboard. Breadth over polish (about 10 days, 12 commits) | **Finish the official workflow with a real artifact plus follow-through.** Our follow-through (saved case, reminders, helper) exists in the API but **not in the UI** |
| Suraksha (WeMakeDevs × AWS First Commit, 1st) | Agentic elder-care companion that keeps *family* informed when something needs attention (wemakedevs.org recap) | A **family/assisted** angle wins. Our helper mode exists but users can't create a helper link from the UI |
| Beacon Night Shift (First Commit, 2nd) | Investigates AWS outages, proposes fixes, engineer approves by voice, **verifies recovery via CloudWatch** | A **closed loop**: propose, human approves, system verifies. Our analogue: next action → user confirms done → workspace state updates |
| CampusEvac (First Commit, 3rd/Best UI) | Turns a drill into a 2-player browser game | Distinctive interaction wins a UI prize, but not the main prize |
| SocraticDev (AI for Bharat) | Socratic rather than passive AI help. Repo not verified as theirs | "Twist on AI": our twist is "rules decide, AI only reads" |
Limits: only BimaSathi has a deep teardown. The others are article-level. No judge feedback was published. Survivorship bias is unresolved.

## 3. The ecosystem and how MRM changes our positioning
- [F] An MHA Lok Sabha reply (11 Aug 2026, as reported) says the **Money Restoration Module and Grievance Redressal Module have been operational since April 2026**. CFCFRMS has saved ₹11,158 cr across 32.8 lakh complaints (to 30 Jun 2026). "Saved" means held, not returned.
- [F] MRM (mrm-ncrp.mha.gov.in) covers **frozen funds only**. It needs the 14-digit NCRP acknowledgement, PAN, refund bank details and an **indemnity bond**. Secondary sources say ≤₹50k needs no court order or FIR, but they **conflict above ₹50k**. Not for wrongly frozen accounts.
- [F] DFS LS reply (3 Aug 2026): RBI doesn't maintain frozen/recovered/refunded data.

| Need after a fraud | 1930/NCRP | MRM | Bank grievance | RBI CMS/Ombudsman | Wapas (current) |
|---|---|---|---|---|---|
| Report and freeze | **Yes (official)** | — | Ticket | — | Routes there, doesn't replace |
| Restore frozen money | — | **Yes (official)** | — | — | Mentions the path. **No readiness checklist yet** |
| Bank-side liability rights for *your dates* (R2017 / R2027 76K–76T) | Not found [I] | No | Bank is the counterparty | Adjudicates later | **Yes: deterministic, cited, counterfactual** |
| Deadlines across all legs (5-day, 45-day, Ombudsman escalation) | Not found [I] | No | Own clock only | — | Computed. **.ics export only** |
| Evidence gaps before filing | — | Doc upload | — | — | Yes (gap IDs) |
| Interpreting a bank's rejection letter | — | — | — | — | Yes (rule-only classifier) |
| Family/assisted access | — | — | — | — | API only |
We don't claim any competitor "lacks" a feature beyond "not found in our searches".

**Why a victim uses Wapas alongside the official portals:** the official systems run *their own* leg (freeze, restore, grievance). Nobody puts the legs together for the victim: which clocks run, what the bank owes on *their* dates, what's missing before each filing, and what a rejection letter means. **Wapas doesn't replace the official systems. It's the victim's case file across them.**
**Effect of MRM:** it strengthens Wapas rather than killing it, provided we reposition. The pre-2027 authorised-scam verdict ("pursue the freeze and restoration path") now has a real, operational destination. We should turn it into an **MRM-readiness step** instead of a footnote. **Risk:** the old line "nobody tells victims how to get money back" is now false. Remove it from all copy.

## 4. Adversarial audit and current scorecard [S]
Based on code inspection plus the verification logs. Scores are my judgement and aren't inflated.
| Criterion (weight) | Score /10 | Evidence |
|---|---|---|
| Bharat Impact (30) | 6 | Real, large problem [F A-001, X-005]. Hindi is complete. No user evidence at all; impact is argued, not measured. Value before Jan 2027 is mostly routing |
| Working AWS Build (25) | 6 | Live and tested (48/48, 16/16, 25/25). But the **UI uses only `/intake` and helper-exchange**. DynamoDB, EventBridge Scheduler and helpers are invisible to a user. An AWS judge clicking the app sees a static page plus one Lambda call. Bedrock, Transcribe and CloudFront are unavailable |
| Innovation (25) | 7 | Deterministic regime-aware engine, per-transaction regime, counterfactual timeline, rule-only bank-reply audit, 10k invariants. Strong, but it currently **presents as a calculator inside a wizard** |
| Demo & Storytelling (20) | 5 | The 5-step form flow hides the "aha". The script leads with the Jan 2027 rules that apply to no real case today. Critical layout defects (being fixed) |
| **Weighted** | **≈6.0** | Competitive for top 35 [I], not yet a finals favourite |

**Is it more than a complaint wizard with a regulatory calculator?** In the engine and API, yes. **In the experience a judge sees today, no.** That's the core problem, and it's mostly presentation and wiring, not new engineering.

### Ten largest weaknesses
1. Persistence, reminders and helpers are built but **unreachable from the UI**. The AWS story is invisible.
2. A linear 5-step wizard. There's no "home" for the case after the first session.
3. The headline innovation (R2027) applies to **no real transaction before 1 Jan 2027**.
4. MRM is operational but has no first-class step, so the positioning is stale.
5. **Zero user evidence**. Impact is entirely argued.
6. No AI in the live path (Bedrock denied). Fine as "restraint", but it weakens the AWS breadth narrative.
7. SES/email reminders have never been exercised. The only follow-through users actually get is the .ics file.
8. A demo script that still risks over-claiming. "Nobody computes…" is not proven.
9. Critical layout defects on live (the fix awaits your approval).
10. The bank-reply analyser and counterfactual are buried mid-flow instead of being the hero moments.

## 5. Feature matrix (value relative to effort)
P = presentation of existing functionality, E = new engineering.
| # | Improvement | User problem | Status | Type | Novelty | Criteria | Effort | Risk | Testable | Demo value | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Recovery Workspace** (case home: overview, next actions, deadlines, evidence, protections, bank replies, helpers, packet) | No place to return to | Engine + API done, UI missing | P+E (frontend only) | Med | Build, Demo, Impact | 6–8 h | Low (existing case API, existing TTL) | Yes (browser journey) | **High** | **Do** |
| 2 | **Save case → DynamoDB** (POST/PATCH `/cases`, resume via link) | Lose progress | API live | E (wire-up) | Low | **Build** | 2–3 h | Privacy copy must change (pr.4) | Yes | High (an AWS judge sees real persistence) | **Do** (part of 1) |
| 3 | **Family Recovery Assist**: create a read-only helper link from the UI | Elderly or low-literacy victims | API live (create/revoke + isolation tested) | E (wire-up) | Med | Impact, Demo | 1.5–2 h | Low (read-only, short-lived) | Yes (live_features covers isolation) | High | **Do** |
| 4 | **MRM-readiness step** (ack number captured, PAN/bank/indemnity checklist, deep link, "thresholds: check portal") | Frozen money not reclaimed | Not built | E (content plus a small UI) | Low | **Impact** | 2–3 h | Med: thresholds conflict, so link out and don't compute | Yes (static) | High (current, official, real today) | **Do** |
| 5 | **Recovery Atlas** (all legs on one map: 1930 → bank → MRM → Ombudsman, with the user's state on each) | Doesn't know the legs | Timeline pathways exist | P | Med | Innovation, Demo | 3–4 h | Low | Yes | High | **Do** as the workspace header |
| 6 | **Bank Response Auditor** promoted to a workspace module | Rejection letters are opaque | Built (rule-only) | P | Med | Innovation | 1 h | Low | Already tested (13+2) | Med-high | **Do** (move it, don't rebuild) |
| 7 | Deadline management via **EventBridge one-time schedules** visible in the UI | Silent clocks | API + scheduler exist. SES not exercised | E | Low | Build | 2 h, plus SES verification | Med: emails may not deliver. Show "scheduled" honestly, keep .ics | Partial | Med | **Optional**: only if SES verifies a team address in 15 min |
| 8 | Evidence contradiction detection (e.g. SMS time vs screenshot time, amount mismatch) | Wrong facts mean wrong clocks | Conflict IDs exist in the engine | P (surface existing conflicts) | Med | Innovation | 1–2 h | Low | Yes | Med | **Optional**: surface only what the engine already emits |
| 9 | Recovery Dossier (packet with atlas + timeline + evidence index) | Bank/police need one file | Packet + SHA-256 index exist | P | Low | Demo | 1–2 h | Low | Yes | Med | Optional (restyle print) |
| 10 | Command-centre dashboards, charts, analytics | — | — | E | None | — | — | — | — | Low | **Reject** |

## 6. Recommended architecture (frontend only, no backend changes)
```
Landing (public) ──► Emergency actions (1930 / NCRP, always one tap, never blocked)
        └──► Guided case creation  = existing intake → questions (unchanged logic)
                     └──► POST /cases  → Recovery Workspace  (#case=<id>, resumable)
                            ├─ Atlas header: Report · Bank · Freeze/MRM · Ombudsman  (state per leg)
                            ├─ Next actions (from engine output; user marks done → PATCH /cases)
                            ├─ Recovery Timeline (signature, existing counterfactual)
                            ├─ Protections (engine pathways + citations, expandable)
                            ├─ Evidence & gaps (existing)
                            ├─ Bank replies (existing auditor)
                            ├─ Deadlines (.ics; scheduler only if SES verified)
                            ├─ Family access (POST/DELETE /cases/{id}/helpers)
                            └─ Case packet (existing)
```
- No new databases, no auth system. Uses the existing `/cases` CRUD, the DynamoDB TTL and helper tokens.
- The engine stays the only source of outcomes. Workspace modules render engine output only.
- English stays default, Hindi full. The white/emerald/navy theme stays. Builds on the pending critical UI fixes.
- The privacy copy must state plainly that saving a case stores the confirmed fields in DynamoDB with TTL, never screenshots. Saving stays **opt-in**.

## 7. The winning demo (synthetic, current law)
**Scenario: "Meera, 58, Nagpur."** On 26 Nov 2026 a "KYC update" caller gets her to approve a UPI collect: ₹18,400 from her SBI savings account. She calls 1930 that evening and gets an acknowledgement number. Her son Arjun is in Pune.
| Time | Beat | What's proven live |
|---|---|---|
| 0:00–0:15 | Hook: "Filing is not recovering. Meera reported in time. Now what?" | Problem clarity |
| 0:15–0:35 | Landing → emergency actions (1930 already done ✓) → screenshot intake, browser OCR suggests fields, she confirms | Privacy (image never leaves the device), confirmation discipline |
| 0:35–1:05 | **Workspace / Atlas**: R2017 applies (Nov 2026 transaction). She authorised the payment, so it's *not* zero-liability. **Freeze → MRM is her live path**, with the readiness checklist. Bank complaint still recommended. Clocks shown | Honest regulatory reasoning on current law. No guarantee |
| 1:05–1:35 | **Timeline**: drag the reporting day from 0 to 4 and watch the deadline and pathway states change. Then the labelled **"Simulation: same facts on 5 Jan 2027"**: R2027 negligence compensation becomes possible (85%, ≤₹25k, if reported to both within 5 days) | The signature counterfactual, computed by the engine |
| 1:35–2:00 | Bank replies "OTP shared, claim rejected" → auditor flags what the rule requires of the bank (reasons, timelines) | Bank Response Auditor |
| 2:00–2:20 | **Family Assist**: create a read-only link → open it as Arjun on a phone | DynamoDB persistence and helper isolation, live |
| 2:20–2:40 | Export the case packet (SHA-256 evidence index) + .ics | A real artifact |
| 2:40–3:00 | "Rules decide, not AI: 136 engine tests, 10k invariants, live on AWS Lambda + DynamoDB + S3. Wapas doesn't replace 1930 or MRM. It's the case file across them." | Build + Innovation |
The innovation in one sentence: **"Move one date and see exactly which recovery paths open or close, and why."**

## 8. Impact validation protocol (to be run by the team; no results are claimed)
- **Design:** within-subjects, counterbalanced. N ≥ 8 participants (more is better). Two equivalent synthetic scenarios (A: authorised UPI scam, pre-2027; B: unauthorised card transaction, pre-2027), matched on complexity. Each participant does one scenario with **official guidance only** (cybercrime.gov.in, the RBI CMS page, the bank FAQ in a browser) and the other **with Wapas**. Order and scenario-to-condition assignment are rotated (ABBA).
- **Answer key:** written *before* the sessions by a team member not involved in moderation, from the RBI text and MRM guidance, and frozen (commit hash recorded).
- **Measures per task:**
  1. Time to state the correct first next action (stopwatch; cap 10 min).
  2. Pathway correctness: 0–3 against the key (correct regime, correct pathway, correct deadline).
  3. Missing information: count of required items the participant failed to list (key = 8 items).
  4. Case preparation time: time to a complete packet/complaint draft (cap 20 min).
  5. Completion (yes/no within the cap).
  6. Confusion: count of moderator-observed stalls over 30 s, plus a 1–5 self-rating.
  7. Ease: SEQ (1–7) after each task. SUS after the Wapas condition.
- **Scoring sheet columns:** `pid, order, scenario, condition, t_first_action_s, pathway_score_0_3, missing_items_0_8, t_packet_s, completed, stalls, confusion_1_5, seq_1_7, sus, notes`.
- **Fairness:** same device, same time caps, participants told neither tool is "ours". Report every participant including failures, give medians and ranges, and don't extrapolate beyond N. Get informed consent. No real financial data.
- **Honesty rule:** if it isn't run before submission, the submission says "protocol prepared, not yet run".

## 9. Roadmap (now 29 Nov 07:52 → internal deadline 30 Nov 21:00 IST ≈ 37 h)
| Block | Task | Est. person-h | Depends on |
|---|---|---|---|
| **Must-fix** | M1 Approve, then deploy the pending critical UI fixes | 1 | Your preview approval |
| | M2 Copy/positioning: MRM-aware, remove "nobody does X" lines, demo script v2 | 2 | — |
| | M3 Demo video record + edit (<3 min) | 4 | Features frozen |
| | M4 Repo, Drive folder, Builder Center/SheerID for all 4, form fields | 2 | Team |
| **High value** | H1 Workspace shell + save/resume (#1, #2, #5 header) | 7 | M1 |
| | H2 Family Assist UI (#3) | 2 | H1 |
| | H3 MRM-readiness step (#4) | 2.5 | — |
| | H4 Move the bank auditor into the workspace (#6) | 1 | H1 |
| | H5 Tests: extend browser_journey + visual_regression for the workspace; full verify:all; deploy; live journey | 3 | H1–H4 |
| | H6 Run the usability study (§8), if 8 people are reachable | 4 (team) | Answer key |
| **Optional** | O1 Surface engine conflicts (#8); O2 dossier print polish (#9); O3 EventBridge+SES reminders (#7) only if SES verifies quickly | 1–3 each | H5 |
| **Deferred to after qualification (finals by 17 Dec)** | Voice intake (needs Transcribe subscription), Bedrock extraction, regional languages beyond Hindi, real pilot, CloudFront | — | Account approvals |
**Feature freeze: 30 Nov 13:00 IST.** After that: verification, video, docs. Total ≈ 28 engineering hours plus ~8 h docs/video, which fits 37 h for a small team **only if H1–H5 start today**. If time slips, cut in this order: O*, H6, H4, H2. Don't cut H1/H3.

## 10. Rejected features
- Command-centre dashboards and analytics charts: decoration, no user value.
- Automated filing on NCRP/MRM/bank portals: no APIs, legally inappropriate, replaces official systems.
- Computing MRM eligibility or FIR thresholds: sources conflict, so we link out instead.
- LLM chat / "AI lawyer": violates the deterministic-core thesis and the legal-advice risk.
- Login/accounts (Cognito): the opt-in case link suffices. More PII, more time.
- SMS reminders: needs DLT registration, not feasible.
- Retrying Bedrock/Transcribe/CloudFront: restricted. Out of scope.
- Fund-tracing or mule-account detection: no data, no legal basis.

## Sources (new this session)
- https://techfest.org/competitions/aws · https://unstop.com/hackathons/campus-to-cloud-hackathon-iit-bombay-1818968 · https://internshala.com/competitions/campus-to-cloud-hackathon-2026/
- https://www.wemakedevs.org/blogs/first-commit-hackathon-recap-and-whats-next · https://www.wemakedevs.org/aws/first-commit/projects · https://x.com/WeMakeDevs/status/2105989441693319514
- https://www.freepressjournal.in/india/centre-blocks-3718-fraudulent-apps-saves-11158-crore-from-cyber-fraud (MHA reply: MRM + GRM operational from April 2026)
- https://taxguru.in/?p=1065400 (DFS LS reply, 3 Aug 2026) · https://theprint.in/india/nearly-one-lakh-cyber-fraud-victims-benefitted-from-money-restoration-mechanism-amit-shah/2962847/
- https://www.thehansindia.com/tech/got-scammed-online-how-to-get-your-frozen-money-back-with-these-tools-1119198 · https://www.legalbabu.com/learn/online-money-restoration-module/ (MRM process; secondary)
- https://cdnbbsr.s3waas.gov.in/s3ec03936824c0191953647ec609b4f49b/uploads/2026/06/2026061955.pdf (SOP PDF; not read first-hand)

---

## 11. Addendum (2026-11-29): feasibility of the "Wapas 2.0" feature proposal
Grounded in `wapas/docs/ENGINE_CONTRACT.md`, `engine/src/*` and `web/app.js`.
Key facts:
- `simulate(base, patch)` already accepts **any fact patch**, but the UI only patches the two report dates (`app.js:770`).
- The engine already evaluates **multiple transactions** (per-transaction regime and pathways, `conflict.duplicate_txn`, `recoveredPaise`), but the UI sends exactly one (`app.js:676`).
- The engine emits conflicts (date ordering, recovered > loss, duplicate txn, invalid amount) and nine missing-fact gaps.
- The bank-reply classifier (`engine/src/bank_reply.ts`) exists and returns next-step advice.

| Feature | Engine support today | What's actually new | Regulatory risk | Effort | Verdict |
|---|---|---|---|---|---|
| 01 Recovery Digital Twin | `simulate` with any patch: report dates (bank/NCRP separately), alert evidence (`bankAlertAt`), fault, `recoveredPaise` (partial refund), account/holder type, prior compensation, cross-border | UI controls + a pathway diff view. **Bank response (pending/rejected) is not an engine input**: it changes next actions and the bank-reply audit, never pathways. Must be shown that way | Low: outcomes stay engine-only, labelled "simulation" | 5 h | **P0, build** |
| 02 Evidence Contradiction Engine | Engine conflicts cover ordering, amounts and duplicates only | Per-field **provenance** (OCR / pasted SMS / manual / bank reply / acknowledgement). A deterministic cross-source comparison. **Significance = run the engine with each conflicting value and diff the pathways** ("this ₹1,500 gap changes nothing" vs "this date gap closes the 5-day window"). Assessment blocked until resolved | Low (comparison, not law) | 4–5 h | **P0, build** (strongest novelty per hour) |
| 03 Recovery Strategy Engine | Pathways + conditions + gaps exist | A pure, tested function: assessment → action graph (now / needs evidence / parallel / blocked / waiting-on-bank-deadline). Edges come only from gap IDs, pathway conditions and engine deadlines. Ombudsman timing stays "guidance" (contract: waiting periods unverified) | Medium: must never advise skipping 1930 or the bank. Needs its own fixtures | 6–7 h incl. tests | **P0, build** |
| 04 Smart Appeal Builder | Packet + SHA-256 index + bank-reply next steps | 4 editable drafts from confirmed facts: bank complaint, request for written reasons, response to a rejection, Ombudsman escalation draft. Cite only verified paragraphs. **"Reasons must be given" (76S) is cited only for R2027 transactions**; R2017 drafts ask without citing a non-existent paragraph | Medium: wording reviewed against the contract | 4 h | **P0, build lean** (4 templates, no free-text generation) |
| 05 Multi-Transaction Investigation | Engine fully supports it | Transaction list UI, duplicate-reference flag (engine), sequence view, outstanding = Σ − recovered. Separate assessments per regime are already engine behaviour | Low | 4–5 h | **P1**: build if P0 lands by 30 Nov 10:00 |
| 06 Case Change Intelligence | `simulate` returns pathway changes | Keep assessment versions (local + PATCH `/cases`), render the "what changed, why, do this now" diff. Shares the renderer with 01 | Low | 2–3 h | **P0-adjacent**: nearly free once 01 exists |
| 07 Privacy Shield | Tesseract gives word boxes locally | Canvas masking of regex-detected numbers (account, phone, card-like) + manual drag-to-mask. Name detection is unreliable, so manual only. Export only the redacted image | Low, but avoid false assurance ("review before sharing") | 4–5 h | **P1** |
| Family Workspace | API live | UI wire-up | Low | 2 h | Keep (cheap, demo-strong) |
| Regional languages | — | Translation and review | Medium (quality) | — | **Defer** to after qualification |

**Capacity check:** P0 = workspace 7 + twin 5 + contradictions 5 + strategy 7 + appeals 4 + change history 2 + tests/deploy 4 ≈ **34 h**, against ≈ 37 h remaining including video, docs and sleep. **It doesn't all fit with a safe margin.**
Recommended P0 order (each item ships standalone and verified):
1. UI fixes
2. Workspace + save
3. **Digital Twin + change diff**
4. **Contradiction engine**
5. **Strategy engine**
6. Appeal builder (lean)

Hard feature freeze 30 Nov 13:00. Whatever isn't green by then is cut, not rushed.
P1 (multi-transaction, Privacy Shield) only if P0 is green by 30 Nov 10:00.
Positioning: "explainable recovery intelligence" is defensible **only because** every displayed outcome comes from the deterministic engine. Keep that sentence in every pitch.
