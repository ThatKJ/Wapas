# Lane D: Unconventional opportunities and judge psychology
Date 2026-11-28. Labels: [F]act, [I]nference, [H]hypothesis. Tool budget ~20 calls; several govt PDFs returned 403, so statute wording marked UNVERIFIED where not read first-hand.

## 1. Judging patterns
Honest gap: no official AWS Devpost rubric or judge blog on 3-minute demos was found. The patterns below are mostly [I] from thin sources; the rubric itself is the strongest signal.
- [F] AWS's own hackathon retrospective: judged on "ideas and execution"; winners target underserved users; apps not publicly accessible were a recurring gap (D-002). Keep the live URL up and public.
- [F] Past AWS-sponsored rubric had the same three axes: idea, AWS implementation, impact (D-003).
- [F] Popular vote and technical innovation "don't always measure the same thing"; finalist claims needed substantiation (D-002). Claims must be checkable live.
- [F, snippet] A working demo beats clean architecture; remove every spot where the demo could stall; record a backup video (D-001, D-004).
- [I] Before/after in one screen: the same input shown with and without the tool (e.g. "Rs 0 received" then "Rs 1,840 owed, claim letter ready"). Fits the 20-pt Demo axis.
- [I] One wow moment, within 30 seconds: a real artefact (countdown, rupee amount, generated legal letter) from a real input the judge supplies.
- [I] Quantified impact in rupees/days/steps, computed from a statute, not an invented stat. Bharat Impact is 30 pts.
- [I] Name the AWS services doing the work (Lambda, DynamoDB, Textract/Bedrock, EventBridge, SNS), each tied to a reason. Working AWS Build is 25 pts.
- [I] Avoid slideware: no architecture slide before the product; no "chatbot" word.
- [H] Q&A favours teams who can say "here is the clause, here is the line of code that applies it" and "here is what we do not do".

## 2. Opportunity table
Evidence IDs only where real evidence exists; "NEEDS EVID" = problem plausible but not yet sourced. Cliché-risk: L/M/H.

| # | Problem | Lever / insight | Demo moment (one sentence) | Evidence | Cliché-risk |
|---|---|---|---|---|---|
| 1 | Scholarship/DBT money "not received" | Failure is usually Aadhaar not NPCI-mapper-enabled; only the bank can fix it. Rules map reject reason to exact fix + pre-filled bank letter | Student enters the rejection reason/status and gets cause, fix, and a ready bank form in 10 seconds | D-012 | L-M |
| 2 | Unreported fraud losing the 3-day zero-liability window | Countdown from SMS timestamp, then 10-day shadow-reversal and 90-day escalation clocks, with letter citing RBI paras | Paste a fraud SMS and a live countdown plus a complaint letter citing para 6(ii) appear | D-005, D-010 | M (fintech-safety crowd) |
| 3 | MGNREGA delayed-wage compensation never claimed | 0.05%/day beyond day 16 from muster-roll closure; state must pay | Enter job-card dates, see rupees owed and a claim application | D-008 | L |
| 4 | RTI replies ignored; appeal deadlines missed | Deadline engine: 30d reply, deemed refusal, 30d first appeal, 90d second appeal, penalty Rs250/day | Filing date entered, a calendar of legal "next moves" with a drafted first appeal | D-006 (UNVERIFIED primary) | M (RTI drafters exist, unverified count) |
| 5 | State services not delivered on time | Maharashtra RTS: notified deadline, officer penalty up to Rs5,000, three appeal tiers | Pick "income certificate", see the legal deadline, days overdue, and appeal letter | D-009 (deadlines unverified) | L |
| 6 | Informal workers cannot prove wages owed | Signed work-day ledger (worker + employer confirm by SMS link) producing a claim packet under Code on Wages, 3-year limitation | Two phones confirm a day; a PDF claim summary is generated | D-011 | L |
| 7 | PF/EPF contributions missing months | Upload passbook PDF; detect gaps and non-remittance; draft grievance | Drop a passbook, missing months highlight red | NEEDS EVID | M |
| 8 | Failed UPI/ATM debit with no refund | RBI TAT/compensation framework (recalled, NOT verified this session) | Enter txn time, see days late and Rs/day owed | NEEDS EVID | M |
| 9 | Telecom complaint stonewalled | Two-tier redressal then Appellate Authority; timelines in flux | Complaint date in, escalation letter out | D-013 | M |
| 10 | Rent deposit not returned | MRCA has no cap (D-007); weak lever, notice generator only | Generate a demand notice with dates | D-007 (weak) | M |
| 11 | Invisible document/scholarship expiries (income/caste certificate, NSP renewal) | Single timeline of expiries with SMS reminders | Upload certificate, extracted expiry becomes SMS reminder | NEEDS EVID | M-H (reminder app) |
| 12 | Low-literacy and feature-phone users locked out of the above | Voice/IVR/SMS front door to #1-#6 (Amazon Connect/Polly/Transcribe free-tier limits UNVERIFIED) | Dial a number, speak, receive an SMS with the deadline | NEEDS EVID | L |
| 13 | Ration shop timings / multi-modal commute under crowding | Constraint optimisation | Optimised route/slot | NEEDS EVID; real-time data would be fabricated | H, avoid |

Cross-cutting [I]: items 2-6 share one "Legal Clock Engine" (statute rule as data, date arithmetic, letter template). That gives a credible single-user MVP, no govt partnership, no paid APIs, and a natural AWS stack: EventBridge Scheduler + Lambda + DynamoDB + SNS/SES + S3, Textract for uploaded SMS/letters (verify free-tier limits).

## 3. Legal levers

| Law/rule | Provision (verified status) | Operationalisable | Evidence |
|---|---|---|---|
| RBI circular 2017 (RBI/2017-18/15) | Zero liability if reported within 3 working days of bank's communication (para 6(ii)); 4-7 days capped Rs5k/10k/25k by account type (7(ii), Table 1); shadow reversal in 10 working days (9); resolution within 90 days (10); burden on bank (12). VERIFIED from RBI page; may be consolidated in later Master Directions | Countdown, letter, escalation | D-005 |
| RBI Integrated Ombudsman Scheme 2026 | Replaces 2021 scheme from 1 Jul 2026; free; must approach bank first; award up to Rs30 lakh + Rs3 lakh. Waiting/filing periods NOT verified | Escalation step after bank fails | D-010 |
| RTI Act 2005 | 30d reply s7(1); first appeal 30d s19(1); second appeal 90d s19(3); penalty Rs250/day cap Rs25,000 s20. UNVERIFIED against statute text | Deadline calendar, appeal drafts | D-006 |
| MGNREGA Schedule II | 0.05%/day after day 16 (some states cite 15); state pays. Parl answers | Compensation calculator | D-008 |
| Maharashtra RTS Act 2015 | Penalty up to Rs5,000/case; three appeal tiers. Per-service deadlines and 30d appeal NOT verified | Deadline/penalty tracker | D-009 |
| Code on Wages 2019 | In force 21 Nov 2025; 3-year claim limit; authority aims 3 months (press). Payment of Wages Act is now subsumed, do not cite it | Wage claim packet | D-011 |
| TRAI complaint regs | Operator + Appellate Authority; amendment pending/new (2 Nov 2026), timelines unverified | Escalation letter | D-013 |
| Maharashtra Rent Control Act / MTA 2021 | No deposit cap in MRCA; MTA 2-month cap only where adopted; refund rule unverified | Weak, skip | D-007 |
| Consumer Protection Act 2019, TRAI UCC/TCCCPR | NOT researched (budget); verify before use | - | - |

## 4. Recommendation (inference)
Lead with #3 or #5 (rural/state-service, low cliché, statute-driven) or #2 if demo punch is priority; pick one, show the rupee/day figure from the statute, and have a real user's real dates in the demo. Before committing: read the primary text for whichever clock you choose, since several provisions here are secondary-sourced.
