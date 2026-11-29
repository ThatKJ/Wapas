# Skeptical judge review — final build (simulated, 30 Nov 2026)

**This is a simulated internal evaluation, not feedback from the competition jury.** Scores use only evidence in this repository. Our own tests prove intended behaviour, not user success or money recovered. "Unverified" means no evidence exists yet.

## 1. Weakness matrix at the start of this round (`d239092`)

| Weakness | User impact | Marks at stake | Effort | Release risk | Evidence strength now | Feasible before 21:00? | Status |
|---|---|---|---|---|---|---|---|
| Live AWS build is 5+ releases behind (no guide, no conditional writes) | — | AWS 5–8 | Low (runbook ready) | Medium | Local only | Yes, **needs owner login + approval** | Runbook + live verifier ready |
| No human usability evidence | — | Impact 3–6 | Team hours | None | None | Partly (team) | Protocol ready |
| Signature conflict was not decision-changing under current law | Medium | Innovation 3, Demo 2 | Medium | Low | **Fixed and tested** | Done | **Fixed** |
| Engine said "affects", but users couldn't see what each value leads to | Medium | Innovation 1–2 | Low | Low | Fixed | Done | **Fixed** |
| No way to record a bank complaint receipt as evidence of the report time | Medium | Innovation 1 | Low | Low | Fixed | Done | **Fixed** |
| Complaint draft didn't state debits after the report | Medium | Innovation 1 | Low | Low | Fixed + unit test | Done | **Fixed** |
| "fake refund request" misread as a partial refund | High (wrong question) | UX 1 | Low | Low | Fixed + test | Done | **Fixed** |
| "Resolve the disputed field.undefined" in step dependencies | Low | UX 0.5 | Low | Low | Fixed | Done | **Fixed** |
| Demo script followed the old form route | — | Demo 2–3 | Low | None | Rewritten | Done | **Fixed** |
| Live verifier skipped new assets; no live concurrency test | — | AWS 1–2 | Low | None | Added; 55/56 locally (stage-only check) | Done | **Fixed** |
| Advanced workspace is dense and legalistic | Low (guide avoids it) | UX 1 | High | High | — | No | Deferred |
| Video not recorded | — | Demo 3–5 | Team 1–2 h | None | — | Yes (team) | Script ready |

## 2. Four simulated judges

### Judge A — Bharat Impact (30): **20**
- **Strengths:** problem scale from parliamentary data (12.64 lakh UPI fraud incidents, ₹981 crore in FY25, as reported by YourStory, `research/evidence.jsonl` A-001). The guide puts 1930 first, then gives a plan from one informal sentence (English, Hindi, Hinglish). It works on a phone with no login, includes a family-helper link, and never asks for an OTP.
- **Deductions:**
  - No observed users (−5). Evidence needed: five-user sessions. Effort: team, 2–3 h. Risk: none. Feasible: partly.
  - The advanced workspace is not fully Hindi (−2).
  - One payment per guided case (−1).
  - No comparison against manual research yet (−2). That task is in the protocol.

### Judge B — Working AWS Build (25): **15** (estimated 19–21 if the redeploy verifies)
- **Strengths:** a real serverless stack at a public URL (API Gateway, Lambda, on-demand DynamoDB with TTL, private S3 with a 1-day lifecycle, scoped IAM, CloudWatch). There were 48/48 live checks on `1725a71`. Fallbacks are honest. The runbook gives exact commands and rollback.
- **Deductions:**
  - The deployed build is old; the guide and conditional writes are unverified on AWS (−5). Evidence needed: `verify_live.py` on the redeployed stage. Effort: about 30 min after login. Risk: medium (rollback ready). Feasible: yes, with approval.
  - Bedrock and Transcribe denied, no CloudFront (−3). These are account limits, stated honestly.
  - The credit balance has not been rechecked (−1). Effort: 2 min.
  - Little operational evidence, such as latency or error dashboards (−1).

### Judge C — Innovation and depth (25): **19**
- **Strengths:**
  - A versioned deterministic engine in two matching implementations, with citations: 169 tests and 27 holdouts.
  - **Decision-aware contradiction:** each candidate value is re-assessed. In the signature case, the report time decides whether ₹6,000 after the report is the bank's (para 7(i)), while the amount conflict is harmless. Both outcomes are shown, the complaint is held back until the user chooses, and the draft line and history follow. This is tested in the engine, in Python and in the browser.
  - A plan that is recomputed on every answer.
  - Compare-and-set case writes.
- **Deductions:**
  - Rule-based text understanding is narrow (−2).
  - No live AI extraction (−2), because the account denied it.
  - The regulatory reading has not been legally reviewed (−2).

### Judge D — Demo and storytelling (20): **15**
- **Strengths:** one victim, plan before questions, a memorable "₹6,000 depends on which time is true" moment, the harmless counter-example, and an honest close. The script runs to 2:55 and has a live finals challenge.
- **Deductions:**
  - The video is not recorded yet (−3).
  - The demo switches to a second synthetic case for the signature moment (−1). It is labelled, but it is a seam.
  - Live numbers can't be quoted until the redeploy (−1).

**Simulated total: 69/100.** If the redeploy verifies, the user test is run and the video is recorded well, this becomes about 78–82. Reaching 100 would need evidence we do not have: measured user outcomes, working AI services and legal review.

## 3. Internal quality scorecard (/10)

| Dimension | Score | Evidence | Remaining weakness | Highest-value next step | Verified? |
|---|---|---|---|---|---|
| Problem relevance | 9 | Parliamentary/MHA figures in `research/evidence.jsonl` | Figures are press-reported | Cite the primary Lok Sabha replies | Partly |
| Bharat-specific usefulness | 8 | 1930-first, Hindi, Hinglish, helper links | No field use | Five-user test | Local |
| User experience | 7 | Screenshots in `artifacts/release/`; 60-check journey | Workspace density | Run the test, fix repeat issues | Local |
| Simplicity | 8 | One input, one next action, six questions | Six questions is still six | Reuse evidence to skip the amount and date | Local |
| Safe autonomy | 8 | Proposals never become facts; nothing sent; updates sync as history | Rule-ordered, not learned | — | Tested |
| Minimum user effort | 7 | Mostly one-tap answers | Time of payment needed for dates | Read the time from pasted SMS in the guide | Tested |
| Visual design | 7 | White/emerald system; screenshots | No designer review | — | Screenshots |
| Animations | 6 | 170 ms state-change fades, reduced-motion respected | Minimal by design | — | Local |
| Mobile experience | 8 | 390 px journeys; call above the fold | Not tried on low-end phones | Test on a real device | Local |
| Accessibility | 6 | Labels, focus moves, 44 px targets | No screen-reader session | 15-min VoiceOver pass | Partly |
| Hindi experience | 7 | Guide fully bilingual | Workspace partly English | — | Local |
| Technical innovation | 8 | Signature conflict with per-value assessment | Narrow NLU | — | Tested |
| Competitive differentiation | 8 | Q&A 61–67; demonstrable vs a chatbot | Not user-validated | — | Argued |
| Regulatory correctness | 7 | 169 tests + 27 holdouts, citations | No legal review | Legal read of the 2017 paras used | Tested |
| Evidence intelligence | 7 | Provenance, conflicts, bank-receipt source | Paste and OCR only | — | Tested |
| OCR reliability | 5 | 10-case synthetic benchmark (`docs/OCR_BENCHMARK.md`) | Synthetic only | Real-screenshot sample | Partly |
| Recovery orchestration | 8 | Plan-first guide, home, updates, workspace sync | One payment per guided case | — | Tested |
| Document preparation | 7 | Drafts from confirmed facts; post-report line; blocked while disputed | No bank-specific formats | — | Tested |
| Security | 8 | Red team 19/19; bearer-only; scoped helpers; CAS writes | CAS not yet live | Redeploy + live check | Local |
| Privacy | 8 | Guide state in the tab; images on device; 1-day evidence | Cases stored 30 days | — | Design |
| Misuse resistance | 7 | Injection inert; no fake acknowledgements; "confirmed ≠ verified" | Can't detect believable lies | — | Tested |
| Backend reliability | 7 | Local suite green; CAS retry | Not verified live | Redeploy | Local |
| AWS integration | 5 | Core stack live (old build) | AI services denied; new build undeployed | Redeploy | Live (old) |
| Cost efficiency | 8 | On-demand everything, TTL, lifecycle, caps | Credits not rechecked | Billing check | Design |
| Human validation | 2 | 20 friends, informal only | No structured test | Run protocol | No |
| Demonstration quality | 6 | Script 2:55, signature moment, live challenge | Not recorded | Record | No |
| Storytelling | 7 | One victim, clear stakes | Case switch mid-story | — | Script |
| Submission readiness | 6 | Checklist gate, runbook, Q&A | Deploy, video, test pending | Owner actions | Partly |

## 4. Against the alternatives

| Alternative | Where Wapas is better | Where it is not |
|---|---|---|
| 1930 / cybercrime.gov.in / bank | Explains what applies to *your* facts, orders steps, tracks dates, drafts letters | Not a reporting channel; it sends you there first |
| General chatbot | Same facts give the same cited answer; provenance; per-value conflict impact; won't promise money | Understands far less free text |
| Fraud-help articles | Personal plan and dates instead of general advice | Articles cover more situations |
| Manual research | Minutes, not hours; working-day windows computed | An expert can read the circular directly |
| Complaint generators | Drafts only from confirmed facts; blocked while facts conflict; states post-report debits | More steps than "fill name, get letter" |
| Recovery dashboards | Guided home with one next action; tools on demand | The workspace itself is still dashboard-like |
| Other hackathon projects | Not assessed: we have no reliable information about them | — |

## 5. Remaining limitations

- No observed user results.
- The final build is not yet deployed; live claims refer to `1725a71`.
- Fixed-pattern text understanding; one payment per guided case.
- No legal review of the regulatory interpretation.
- Bedrock, Transcribe, CloudFront and SES are unavailable on this account.
- The demo's signature moment uses a second labelled synthetic case.
