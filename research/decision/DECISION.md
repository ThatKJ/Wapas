# Phase II decision dossier

Written 2026-11-28 ~22:15 IST. About 49.7 h remain until the deadline (30 Nov 23:59 IST). This phase builds on the Phase I files `03` through `12`, and those still stand unless noted here.

## What carried over from Phase I

| Phase I finding | Status | Why |
|---|---|---|
| RBI 2026 directions text, effective 1 Jan 2027 (X-003, X-004) | **Reliable** | Read first-hand from the primary text |
| C01 rule spike | **Reliable** | Now passes 15/15. Fixed the 2017 rule so the 3-day clock starts at the bank's alert |
| Saturation map (B) and AWS constraints (C) | Mostly reliable | Many free-tier numbers were never checked in the console. Still true on day 1 |
| A-lane national statistics | **Unreliable until checked** | Taken from search snippets, not the original documents |
| "No competitor computes per-case rights" (R-004) | Weak negative | Based on about 11 searches. Absence of results is not proof |
| Hisaab vs "Hisaara" | **Can't compare** | No Hisaara artifact exists in the workspace (H-010) |

## Funnel
- Started with 3 Phase I finalists and 15 new concepts, 18 in total.
- 8 new concepts were cut by the hard gates (no evidence, data access, private data, generic, too broad, derivative).
- That left about 10 serious candidates. The 6 strongest were scored and the top 5 kept (`FINAL_SCORECARD.csv`).
- The top 5 were narrowed to 3 finalists.

## Revised top five

| # | Concept | Bharat /30 | Build /25 | Innovation /25 | Demo /20 | Total | Risk | Adjusted | Evidence confidence | Effort | Main blocker |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Wapas v2** | 25 | 19 | 20 | 18 | 82 | 7 | **75** | High | 26 h | New rights start 1 Jan 2027 |
| 2 | Claim Kavach | 22 | 17 | 18 | 17 | 74 | 10 | 64 | Med | 26 h | IRDAI rules not yet read in the primary text |
| 3 | Dawa Hisaab | 22 | 16 | 15 | 18 | 71 | 10 | 61 | Low-Med | 24 h | Overlaps the official Pharma Sahi Daam app; drug-name matching |
| 4 | Hisaab v2 | 23 | 15 | 18 | 13 | 69 | 11 | 58 | Med | 26 h | Adoption, and a live voice demo |
| 5 | Atka v2 | 21 | 18 | 12 | 15 | 66 | 8 | 58 | Med | 18 h | Official checks already show the cause |

- Udaan Haq (flight compensation) scored 61 adjusted but has weak Bharat Impact, so it stays off the list.
- Build scores are **capped because nothing is built yet**. Phase I gave Wapas 21 for build; this phase gives 19.

## Historical benchmark (`../validation/HISTORICAL_BENCHMARK.csv`)
- BimaSathi, an actual winner, scores about 83 on our rubric. Wapas v2's achievable estimate is about 82. The two are comparable only if Wapas fixes three gaps BimaSathi had and Phase I Wapas lacked:
  1. **A vernacular, accessible entry.** Phase I offered only a Hindi toggle.
  2. **An assisted channel** for people who won't self-serve.
  3. **Evidence integrity plus a tracked follow-through** that feels like a complete case, not a letter.
- Wapas is ahead on deterministic correctness, published test cases, a primary legal basis, and a sharper demo payoff.
- **Biggest deficiency:** BimaSathi showed AI doing visible work (image verification, voice). Phase I Wapas used AI only to read a screenshot. The fix below adds a *counterfactual* engine and voice intake. Both are real capabilities, not decoration.

## Adversarial review (coordinator, plus the Phase I independent review in `08`)
A second independent reviewer was **not launched**. The Phase I review already covered C01, C02 and C03, and another subagent would cost about 75k tokens, more than this phase's entire budget.

| Candidate | Fatal? | Top objections | Mitigation | Residual |
|---|---|---|---|---|
| Wapas v2 | No | "Why can't ChatGPT do this?" It can't give date-exact, paragraph-cited verdicts it can be tested on, or durable deadline timers. "Rights aren't live yet." Today's victims get the 2017 verdict and the freeze/restoration path. Also legal-advice risk and personal data | Golden tests; "the bank decides" wording; screenshots deleted after reading | Medium: some judges may still see it as a "letter generator" |
| Claim Kavach | No | Very close in domain to a previous AWS winner (insurance claims). IRDAI rules unverified. Policy wording varies widely. Its users skew toward the middle class | Read the IRDAI Master Circular first | Medium-High |
| Dawa Hisaab | No | Overcharging happens at the manufacturer, so a retail bill audit often finds ₹0. The real payoff is generic substitution, which 1mg, Truemeds and Sugam already do | Lead with the Jan Aushadhi basket | High on Innovation |

## Final recommendation: **CONDITIONAL GO on Wapas v2**

**Pitch.** "When a fraud hits, Wapas tells you, in your language, exactly what you're owed, what the bank owes you and by when, and builds the case file, before the clock runs out."

**Why it beats the alternatives**
- It has the highest score in every scenario. Its pessimistic score (61) is only 3 points below the runner-up's realistic score (64), and it leads every alternative in the realistic and optimistic scenarios.
- It has the strongest primary evidence.
- It is the only finalist whose core needs no AI and no external API.
- It matches the winning DNA (workflow → artifact → deadline follow-through) without copying BimaSathi's domain.

**Strongest defensible USP.** A date-aware RBI rights engine. Each verdict cites its paragraph and is backed by published test cases.

**Technical contribution.** A *counterfactual recovery simulator* on top of that engine. The same case is re-run across report-dates and regimes to show exactly where the money is lost (₹17,000 → ₹0 at day 6). Under the hood it is a deterministic date-sweep over versioned rule packs. It is cheap to build and impressive on stage.

**Demo moment.** A live slider: drag "I report on…" from day 2 to day 6 and watch the verdict and rupee amount flip, with the RBI paragraph highlighted. Then the same case under the 2017 rules versus the 1 Jan 2027 rules.

**Critical unresolved assumption.** Judges accept a product whose headline right takes effect 15 days after the finals, *because* today's path (2017 rules + 1930 freeze + I4C restoration) is fully served.

**Must verify before building (hour 0–2):**
1. Bedrock Nova Lite access, plus a Transcribe hi-IN call, work in the team's Free-plan account.
2. Read the MHA restoration SOP and the 2017 circular paragraphs first-hand.
3. Check that RBI hasn't deferred the 1 Jan date.
4. Every member's Builder Center and SheerID verification.
5. Whether SES sandbox mode is acceptable, or whether `.ics` reminders alone are enough.

**When a runner-up becomes preferable**
- **Claim Kavach**, if a first-hand reading of the IRDAI Master Circular yields 5 or more deterministic, checkable rules (moratorium, turnaround times, interest on delay) *and* the team can live with the closeness to the BimaSathi domain.
- **Hisaab v2**, only with real filmed worker users before 30 Nov.

**No probability of winning is claimed.**

## Wapas v2: three essential features (P0)
1. **Rights Clock.** Screenshot, manual entry, or Hindi voice goes in. Fields are confirmed. A regime-aware verdict comes out with ₹ amounts and deadlines, each with a paragraph citation.
2. **Counterfactual slider.** Report-date and regime sweep. This is the signature feature.
3. **Case file.**
   - A complaint PDF and NCRP sheet.
   - A **SHA-256 hash-chained evidence index**.
   - `.ics` reminders plus Scheduler-driven email.
   - **Helper mode**: a share link so a family member or desk helper can complete the case for the victim.

**P1 and later**
- **P1:** Marathi or Tamil voice, an Ombudsman escalation letter at day 46, and a public `/tests` page.
- **P2:** accessibility polish.
- **Post-shortlist (finals):** a timed peer pilot and IRDAI/RTI rule packs to show the engine generalises.

## Architecture: 7 services, nothing decorative
```
CloudFront → S3 (SPA, Hindi-first)
API Gateway HTTP API (throttled) → Lambda
   ├─ rules/   (pure Python, versioned packs + golden tests)  ← core, runs offline in browser too
   ├─ Bedrock Nova Lite (screenshot → JSON)   ├─ Transcribe hi-IN (voice intake)
   ├─ DynamoDB (case, TTL 30d, daily AI-call cap)   S3 (evidence, 1-day lifecycle, SSE)
   └─ EventBridge Scheduler (per-deadline one-shot) → Lambda → SES / in-app
```

**Service failures that would kill the demo, and their fallbacks**

| Failure | Fallback |
|---|---|
| Bedrock access denied | Manual entry plus Textract |
| Transcribe | Typing |
| SES sandbox | `.ics` file and in-app reminders |
| CloudFront delay | S3 website endpoint |

The rule engine and slider depend on **none** of these.

- Cost estimate: under $0.10 per 100 cases, about $1 per 1,000, about $9 per 10,000.
- Idle cost through 17 Dec is about $0 (`../06_AWS_FEASIBILITY.md`, unit prices unverified).

## Implementation readiness
- **First five tasks:**
  1. Account and access checks (Bedrock, Transcribe, SES).
  2. Rule packs plus about 20 golden tests (both regimes, the alert-date fix).
  3. Counterfactual sweep API.
  4. Extraction and voice Lambdas.
  5. SPA: Rights Clock, slider, case file.
- **Critical path:** access check → rules → sweep → SPA → deploy. First deploy by Sunday night.
- **Team split (for 4 people):**
  - A: rules and tests.
  - B: Lambdas and IaC (SAM).
  - C: frontend with Hindi copy.
  - D: extraction and voice, demo assets, docs, video.
- **Effort:** P0 about 26 h, with about 6 h of buffer.
- **Freeze:** 30 Nov 18:00. **Submit by 21:00.**
- **Evaluation runnable before submission:**
  - 20 golden cases at 100% (automated).
  - Extraction tested on 10 synthetic screenshots, target 9 or more correct.
  - Time-to-complete-complaint stopwatch on 3–5 consenting classmates using synthetic case cards, reported as a pilot only.
  - No real victim data.

## Research limitations
- Only 1 deep teardown. No artifacts from losing teams. Editorial "why it won" reasons come from the organiser's media partner. RAKSHAM winners are unnamed.
- Claim Kavach and Dawa Hisaab evidence is secondary. No user validation has been done.
- Free-tier limits are unverified in the console.
- **Budget:** about 15 tool calls this phase, no subagents. Phase II coordinator tokens can't be measured. Given this conversation's context size, the coordinator likely went over the 25–35k target, but it did not spawn agents (each about 75k). This is an estimate only, so I'm not claiming compliance.
