# Skeptical judge review (internal, 2026-11-29)

Written as a critical judge would read it. Scores use only evidence in this repository. Self-authored tests show the code does what we intended; they do **not** show that users succeed or that money is recovered. "Unverified" means no evidence exists yet.

## 1. Victim walkthrough — friction found on `be12bcf` (before this refinement)

Typed: *"I lost 10k yesterday bro help me."* (390 px phone).

| # | Friction | Type |
|---|---|---|
| 1 | "10k" not understood; Wapas asked "How much money was taken?" again | repeat information |
| 2 | No plan at all until amount and time were both confirmed | waiting for help |
| 3 | First question below the fold, under a long heading and intro | searching for next action |
| 4 | "Which is closest to what happened?" — really a legal fault choice | legal classification |
| 5 | "What kind of bank is it? Commercial / Small Finance / Payments / RRB / Urban co-op" | unfamiliar terms |
| 6 | Account list included "Current — individual ≤ ₹25 lakh", "Credit card > ₹5 lakh" | unfamiliar terms |
| 7 | No way to say "I don't remember when" — the time was mandatory | unnecessary blocker |
| 8 | "5000 and then 3000 more" silently proposed ₹5,000 | silent misreading |
| 9 | "I got 2k back" would have been proposed as the amount *lost* | silent misreading |
| 10 | "Mere 10000 rupaye chale gaye", "My bank says it's my fault" not recognised | unsupported input |
| 11 | Finishing jumped straight into a 10-module workspace with legal labels (shadow reversal, limited-liability window) | disconnected screens / jargon |
| 12 | Five-chapter "Report · Evidence · Assessment…" stepper shown above a one-question flow | technical labels |

## 2. Weaknesses ranked and what was done

| Weakness | User impact | Judging impact | Effort | Risk | Decision |
|---|---|---|---|---|---|
| No plan before questions (2) | High | High | Low (engine already handles a case with no payment) | Low | **Fixed** |
| Informal amounts / Hinglish / multi-amount (1, 8, 9, 10) | High | High | Low | Low | **Fixed**, with tests |
| Legal fault question (4) | High | Medium | Low | Low | **Fixed** — "How did the money go?" with factual options; fault is derived |
| Bank-type and account jargon (5, 6) | Medium | Medium | Low | Low | **Fixed** — bank names; three common accounts, the rest behind "Another type" |
| Unknown date blocked (7) | High | Medium | Low | Low | **Fixed** — "I don't remember" keeps it unknown; no dates invented |
| Abrupt workspace handoff (11) | High | High | Medium | Medium | **Fixed (lite)** — recovery home with next step, list, plain dates, updates; workspace under "More tools"; later guide updates sync as history |
| Order not by urgency | Medium | Medium | Low | Low | **Fixed** — 1930 → bank → amount → time → how → bank name |
| Stepper on the guide (12) | Low | Low | Low | Low | **Fixed** — hidden on the guide screen |
| Workspace still dense and legalistic | Medium | Medium | High | High | **Not changed** — out of time box; reached only via "More tools" |
| Deployed AWS build predates the guide and the concurrency fix | — | High | Low | Needs approval | **Not done** — deployment needs your approval |
| No real user testing | — | High | Team time | — | **Protocol prepared** (`docs/FIVE_USER_TEST.md`) |

## 3. Official rubric

| Criterion | Score | Evidence | Why marks were lost |
|---|---|---|---|
| Bharat Impact (30) | **19** | UPI fraud is a mass problem; free, no login, English and Hindi, mobile-first; plan before questions; 1930 first | No structured user evidence (20-friend feedback is informal); no recovery outcomes; Hindi in the advanced workspace is incomplete; only one payment per guided case |
| Working AWS Build (25) | **15** | Live API Gateway + Lambda + DynamoDB + S3 at `/dev`; 48/48 live checks recorded in `submission/04_AWS_BUILD_SUMMARY.md` | Bedrock and Transcribe blocked on the account; no CloudFront; **the live build predates the guided flow and the conditional-write fix**; DynamoDB concurrency not tested live |
| Innovation (25) | **17** | Deterministic RBI-rule engine with citations, conflict-aware evidence, a hypothetical-2027 lane, plan that recomputes from the engine on every answer | Rules-based extraction is narrow; no AI extraction live; the approach is careful rather than novel |
| Demo & Storytelling (20) | **13** | Timed three-minute script; synthetic data labelled; the signature conflict demo is reachable from the landing page | The demo contradiction does not change the current-law decision (honestly labelled); the script still follows the form route, not the new guided route |
| **Total** | **64 / 100** | | |

## 4. Internal dimensions (/10)

| Dimension | Score | Evidence | Deduction |
|---|---|---|---|
| Problem relevance | 9 | UPI fraud scale; 1930 / RBI routes | — |
| Simplicity | 7 | One input, one next action, plan before questions (`guide_journey.py`) | Workspace still dense; unverified with users |
| User effort | 7 | 6 short questions, most one-tap; amounts and dates read from text | One payment only; time still needed for deadlines |
| Autonomous planning | 7 | Engine plan recomputed after every answer; urgency-ordered questions; update routing | Cannot act externally by design; strategy is rule-ordered, not adaptive beyond the rules |
| Product depth | 8 | Contradictions, twin, appeals, packet, helper links, history | Depth sits in the workspace most users won't open |
| Innovation | 7 | See rubric | — |
| Regulatory correctness | 7 | 165 engine tests + 27 holdouts; cited paragraphs | Encodes our reading; no legal review; non-commercial bank citations unverified |
| Evidence intelligence | 6 | Browser OCR benchmark 10 cases; provenance and conflicts | Synthetic benchmark only; no live AI extraction |
| Visual quality | 7 | Screenshots in `artifacts/release/` | Workspace density; no designer review |
| Mobile experience | 7 | 390 px journeys pass; call 1930 above the fold | Not tested on real low-end devices |
| Accessibility | 6 | Labels, focus moves to each question, 44 px targets, reduced motion | No screen-reader session; earlier contrast findings partly open |
| Security | 8 | Red team 19/19; bearer-only, scoped helpers, compare-and-set writes | DynamoDB conditional writes not exercised live |
| Misuse prevention | 7 | Proposals never become facts; injection inert; no fake acknowledgements; hashes not called proof | Cannot detect a believable false story (no system can without the bank) |
| Privacy | 8 | Guide state stays in the tab; images stay on device; nothing sent without action | Saved cases live in DynamoDB for 30 days |
| Reliability | 7 | Full local suite green; holdouts pass | Live build is behind local |
| AWS integration | 5 | Core serverless path works | AI services blocked; new code not deployed |
| Human validation | 2 | Informal feedback from 20 friends only | No structured test run |
| Demonstration quality | 6 | Script and synthetic cases ready | Script not yet updated for the guided path |

## 5. Against the alternatives

| Alternative | Where Wapas is better | Where it is not |
|---|---|---|
| Official reporting (1930, cybercrime.gov.in, bank) | Explains what applies to *you*, orders the steps, tracks dates, drafts letters | Wapas is not a reporting channel; it always sends you there first |
| Manual research | Minutes instead of hours; cites the paragraph; computes working-day windows | A determined researcher can read the RBI circular directly |
| General-purpose chatbot | Deterministic and auditable; won't invent sections or promise refunds; shows where every fact came from | Understands far less free text; can't answer off-script questions |
| Basic complaint generator | Drafts only from confirmed facts and blocks drafts while facts conflict; plans the escalation order | More steps than "fill name, get letter" |
| Conventional recovery dashboard | Guided home shows one next action; advanced tools only on demand | The workspace itself is still dashboard-like |

## 6. Remaining limitations

- No measured usability results; the five-user protocol is ready but not run.
- The deployed `/dev` build is older than the release commit; redeploying needs approval.
- Free-text understanding is limited to the patterns in `engine/src/guide.ts`; anything else falls back to plain questions.
- One payment per guided case; further payments are added in the workspace.
- Deadlines need the time of the payment; without it Wapas shows no dates rather than guessing.
- If the user edits the same facts in both the guide and the workspace, the guide's later change is applied on top; it is recorded in history and can be reverted.
