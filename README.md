<div align="center">

# Wapas

### The 5-day clock for digital-fraud victims in India

**Tell it what happened, in Hindi or English, by voice or text. AI reads it, RBI rules decide it, and you get the next right action, your deadlines and a cited complaint, before the window closes.**

### [Open the live demo →](https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/)

Team **CaffeineComplete** · Campus to Cloud Hackathon, AWS × Techfest, IIT Bombay · Finals, 17 Dec 2026

`Serverless on AWS (ap-south-1)` · `Deterministic RBI rule engine` · `Amazon Bedrock + Polly` · `English / हिन्दी` · `179 engine tests + Python parity`

</div>

---

## Why now

On **1 January 2027**, RBI's 2026 directions take effect for digital banking fraud. A victim gets **zero liability** for a third-party breach, or **compensation of 85% of the loss up to ₹25,000** when they were at fault, **but only if they report to 1930 *and* their bank within 5 calendar days**. Almost nobody knows this. After those five days, the bank's policy decides.

India recorded **12.64 lakh UPI fraud incidents (₹981 crore) in FY25** (Lok Sabha reply). Every one of those people faces the same questions in the same panicked hour: *what do I do first, what are my rights, and how long do I have?*

**Wapas answers those three questions, in that order.**

<p align="center"><img src="wapas/artifacts/release/finals-landing-desktop.png" alt="Wapas landing page: a light header, the headline 'Scammed online? Take back control.' and an example recovery case with a taupe 'At stake ₹18,400' card, a charcoal 5-day clock, a rules card and a reported card" width="96%" /></p>

<table>
  <tr>
    <td width="36%"><img src="wapas/artifacts/release/finals-recovery-home-mobile.png" alt="Recovery home on a phone: money taken, a charcoal '2 days left' deadline card, important dates, the to-do list and 'Something new?' replies" /></td>
    <td width="64%"><img src="wapas/artifacts/release/finals-recovery-home-desktop.png" alt="Recovery home on desktop as a dashboard of cards" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Speak or type in Hindi, get the 5-day clock</strong></td>
    <td align="center"><strong>One recovery home that stays in sync</strong></td>
  </tr>
</table>

## What it does in 30 seconds

1. **Act now.** "Call 1930" and "Report online" are on screen before a single question.
2. **Say what happened, any way you like.** For example: *"kal raat SBI customer care bankar call kiya, 25000 kat gaye, maine OTP nahi diya"* (typed, or spoken in Hindi or English). Wapas reads the amount, the date, the bank and how it happened. It only **highlights** answers; the person confirms each one.
3. **Get the plan.** One next step, your exact deadlines in plain words, what the rules say you may be able to claim and why (with RBI paragraph numbers), and a complaint letter built from confirmed facts. Send the plan to family on **WhatsApp**, or press 🔊 to hear the next step read aloud.

**Wapas never promises a refund. The bank decides.** Wapas makes sure people don't lose the days that decide it.

## "AI reads, rules decide"

```mermaid
flowchart LR
  T["What the person says<br/>(Hindi · English · Hinglish, voice or text)"] --> P["Fixed-pattern reader<br/>(deterministic, tested)"]
  P -->|gaps only| B["Amazon Bedrock · Nova Micro<br/>identifiers masked first<br/>allowlisted values only"]
  P --> H["Highlighted proposals"]
  B -->|validated twice| H
  H -->|person confirms every value| F["Confirmed facts"]
  F --> E["RBI rule engine<br/>2017 + 2027 regimes<br/>TypeScript ⇄ Python parity"]
  E --> O["Next step · deadlines · rights with citations · complaint"]
```

The model can only **propose** an amount, a date, a bank, how it happened and the number of debits. The server and the browser both drop anything outside an allowlist, and Bedrock never overrides what the rules already read. Liability, eligibility and deadlines are computed **only** from facts the person confirmed, by a deterministic engine with 179 tests and an exact Python port. If Bedrock is off or fails, the rules path still works, end to end.

## New for the finals

| | What | Why it matters |
|---|---|---|
| ⚖️ | **RBI 2026 para 4(15A), coercion and "digital arrest."** The 2026 directions count a payment approved *under coercion or duress*, and credentials obtained *by fraud*, as fraudulent transactions. Those are eligible for 76T compensation. Wapas now asks *how* it happened, cites 4(15A), and **never shows a compensation amount for a payment approved freely** (that case isn't named in 4(15A), so the bank classifies it under 76K) | Correctness: the earlier engine promised compensation to every at-fault case. Innovation: no other entry models coercion under the 2027 rules |
| 🎙 | **Speak in Hindi or English.** Voice input; the text stays editable | People who can't type comfortably can just talk |
| 🧠 | **Amazon Bedrock (Nova Micro)** fills only what the rules couldn't read, from allowlisted values. Daily cap, safe fallback | A visible AWS AI step that cannot invent a right |
| 🔊 | **Amazon Polly** reads "Do this now" aloud (Kajal, Hindi / Indian English); browser voice as fallback | Low-literacy accessibility |
| 💬 | **WhatsApp plan** to family, plus a share-sheet helper link (the one-time token never goes into a URL query) | In India, recovery is a family job |
| 🗣 | **Reads how people really write:** "25000 kat gaye", "do baar", "OTP nahi diya", `कल`/`आज`, "15 Dec", bank names, "hacked", "digital arrest", "police bankar dhamki di" | Survives "let the judge type anything" |
| 🔒 | **Privacy before AI:** phone numbers, UPI IDs, emails, card/account numbers and IFSC codes are masked *before* any text reaches Bedrock | The APAC inference profile may process text outside Mumbai; identifiers never leave |
| 🛡 | **Abuse limits:** API Gateway stage throttle (20 req/s, burst 40), per-day caps on Bedrock and Polly, auth hardening for internal counter records | One client can't burn the AI budget or the Lambda concurrency |
| 📈 | **CloudWatch dashboard** for API, Lambda and DynamoDB health, as a stack output | Live operational proof on stage |
| ⏱ | **Timed user-test kit:** open the app with `#study` to get a local timer; case cards and an honest-reporting template are in [`USER_TEST_KIT.md`](wapas/docs/USER_TEST_KIT.md) | Real Bharat Impact evidence in one afternoon |
| 🎨 | **New interface:** soft dashboard design (greige, charcoal, sun yellow, coral), a charcoal "days left" clock, mobile-first cards | Calm under stress; passes 2,470 layout and contrast assertions |

Deploy steps: [`wapas/docs/FINALS_UPGRADE_DEPLOY.md`](wapas/docs/FINALS_UPGRADE_DEPLOY.md) · Strategy and live script: [`finals/FINALS_PLAYBOOK.md`](finals/FINALS_PLAYBOOK.md)

## The rules Wapas knows

Wapas picks the regime **per transaction** by its date. Each pathway shows its conditions and the paragraph it comes from.

| Situation | Transactions before 1 Jan 2027 (RBI 2017 circular) | Transactions on or after 1 Jan 2027 (RBI 2026 directions) |
|---|---|---|
| Bank's fault | Zero liability, para 6(a) | Zero liability, reported or not, para 76L |
| Third-party breach | Zero liability if reported within 3 working days, para 6(b); capped liability by account type within 4–7 working days, para 7(ii) and Table 1; bank policy after, para 7(iii) | Zero liability if reported to the bank within **5 calendar days**, para 76M; bank policy after |
| Customer at fault | Customer bears the loss until reported, para 7(i) | Liable only for what compensation doesn't cover, until reported, para 76N |
| Small-value compensation | — | **85% of net loss, max ₹25,000**, gross loss ≤ ₹50,000, reported to 1930 **and** the bank within 5 days, once in a lifetime, para 76T(1) |
| Is it a "fraudulent EBT" at all? | — | Credentials obtained by fraud, or approval under **coercion or duress**, para 4(15A). A freely approved payment is not named |
| Debits after you reported | Bank bears them, para 7(i) | Bank bears them, para 76O |
| Bank's deadline | Shadow credit in 10 working days, para 9; resolve in 90 days, para 10 | Resolve in 45 days (60 cross-border), para 76Q; credit cards: shadow reversal in 5 days, para 76R |
| Who proves fault | The bank, para 12 | The bank, para 76K |

Every number above lives in a versioned rule pack ([`engine/rules/packs.json`](wapas/engine/rules/packs.json)), not in code.

## The signature moment: one value changes ₹6,000

Riya says she reported to her bank at **21:20**. The bank receipt says **14:00 the next day**. A second **₹6,000** debit sits between those times.

Wapas runs the same facts through the rule engine once for each candidate value:

- If Riya's time is right, the ₹6,000 went *after* she reported, and RBI 2017 para 7(i) makes it the bank's loss.
- If the receipt's time is right, that route disappears.
- A separate ₹18,400 vs ₹20,000 amount conflict changes the letter, but not her current-law options.

Wapas doesn't choose which evidence is true. It shows both consequences, waits for the person to resolve the conflict, then updates the plan, complaint and history together.

<p align="center">
  <img src="wapas/artifacts/release/signature-conflict-desktop.png" alt="A bank report-time conflict showing two outcomes for the later ₹6,000 debit" width="92%" />
</p>

## Why Wapas is different

| Alternative | What it does well | Wapas's difference |
|---|---|---|
| 1930, cybercrime.gov.in, the bank | Official reporting and possible fund freeze | Puts them first, then coordinates dates, evidence, replies and documents around one case |
| Scam checkers and alert tools | Prevention, *before* you pay | Wapas is for *after*: the 5-day window, the bank's 45-day clock, the ombudsman |
| A generic "call 1930" checklist | Same advice for everyone | Computes *your* liability and *your* deadlines from RBI paragraphs, per transaction |
| General chatbot | Flexible conversation | Deterministic, repeatable outcomes from confirmed facts; raw text never decides rights |
| Complaint generator | A letter, fast | Withholds material claims while facts conflict, then updates the plan and audit history |

The innovation is not "more AI." It is a controlled chain from uncertain evidence to a reproducible, cited outcome.

## AWS architecture

```mermaid
flowchart LR
  U["Person on phone or desktop"] -->|HTTPS| A["Amazon API Gateway<br/>stage throttle 20 rps"]
  A --> L["AWS Lambda · Python 3.12"]
  L --> W["Allowlisted web app"]
  L --> R["Rule engine + API"]
  R --> D[("DynamoDB cases<br/>30-day TTL<br/>conditional revision writes")]
  R --> S[("Private S3 evidence<br/>2 MB cap · 1-day lifecycle")]
  L -. "/understand · masked text, capped" .-> BR["Amazon Bedrock<br/>Nova Micro (APAC profile)"]
  L -. "/speak · capped" .-> PO["Amazon Polly<br/>Kajal neural / Aditi"]
  L --> C["CloudWatch logs, metrics<br/>+ ops dashboard"]
  O["Browser-local OCR + speech input"] -. proposals only .-> W
  W -->|confirmed facts| R
  H["Trusted helper"] -. one-time, read-only token .-> R
```

**Live today in `ap-south-1`:** API Gateway, Lambda, DynamoDB, private S3, IAM, CloudWatch. **Added in this release** behind switches (`UnderstandEnabled`, `SpeakEnabled`, both off by default): Amazon Bedrock and Amazon Polly, each with a daily cap and a fallback. They count as live only after the account owner's checks in the deploy notes pass. All infrastructure is code ([`infra/template.yaml`](wapas/infra/template.yaml), AWS SAM).

**Running cost per case:** well under ₹1. Lambda and DynamoDB are on-demand, Nova Micro is called only when the rules leave a gap, and Polly only when someone presses Listen.

## Security, privacy and misuse safeguards

- Owner bearer tokens and cross-case authorization isolate saved cases. Internal counter records can't be read as cases.
- DynamoDB conditional revision checks prevent silent lost updates across Lambda executions.
- Helper invitations are single-use, short-lived and read-only. Raw link fragments are never sent in HTTP requests.
- Screenshot OCR and voice input run in the browser. Images and audio are not uploaded for recognition.
- The statement sent to Bedrock is treated as data (prompt-injection tested), **with identifiers masked first**. Model output is allowlisted on the server and again in the browser.
- Extracted values are proposals until the person confirms them.
- Private S3 objects expire after one day; case records after 30 days.
- API Gateway throttling plus daily caps on every paid AI call.
- Wapas never asks for an OTP, PIN or password, and it can't file a complaint on anyone's behalf.

## Verified results

These are release checks, not estimates or real-world recovery outcomes.

| Scope | Result | Evidence |
|---|---:|---|
| Engine tests (TypeScript), incl. RBI 4(15A) and guide reader | **179 / 179** | `npm test` |
| Python port parity, fixtures and 10,000 invariants | **12 / 12 suites** (digest-pinned) | `python3 backend/test_engine.py` |
| AI reader + voice (validation, injection, redaction, caps, fallbacks) | **18 / 18** | `python3 backend/test_understand.py` |
| Browser journey, UI audit, workspace and guide journeys | **0 issues** | `npm run verify:all` |
| Visual regression (layout, overlap, overflow, contrast) | **2,470 assertions, 0 issues** | [`visual_regression.json`](wapas/artifacts/visual_regression.json) |
| Live API, security and static host (R1 deploy) | **56 / 56** | [Live report](wapas/artifacts/live_aws_report.json) |
| Real DynamoDB concurrency (R1 deploy) | **16 / 16** simultaneous PATCHes retained | [Production evidence](wapas/artifacts/deploy/2026-11-30-production-verification.json) |
| Production route latency (R1 deploy) | Root median 118 ms; case load 181 ms | same |

## Run locally

Prerequisites: Node 22+, npm, Python 3.12+.

```bash
git clone https://github.com/ThatKJ/Wapas.git
cd Wapas/wapas
npm install --no-audit --no-fund
python3 -m pip install playwright requests pyyaml boto3
python3 -m playwright install chromium
npm test && npm run verify:all
python3 scripts/dev_server.py 8766
```

Open <http://127.0.0.1:8766/> (add `#study` for the user-test timer). See the [setup and repository guide](wapas/submission/final-package/09_STARTUP_INSTRUCTIONS.md).

## Documents

- [Finals playbook: identity, rubric gaps, competitors, live 3-minute script, Q&A](finals/FINALS_PLAYBOOK.md)
- [Finals deploy notes: Bedrock, Polly, dashboard, rollback](wapas/docs/FINALS_UPGRADE_DEPLOY.md)
- [Timed user-test kit](wapas/docs/USER_TEST_KIT.md)
- [Final judge dossier (PDF)](wapas/submission/final-package/WAPAS_JUDGE_DOSSIER.pdf) · [Idea brief](wapas/submission/final-package/01_IDEA_BRIEF.pdf) · [Bharat Impact](wapas/submission/final-package/02_BHARAT_IMPACT.pdf) · [AWS build](wapas/submission/final-package/03_AWS_BUILD_SUMMARY.pdf) · [Architecture](wapas/submission/final-package/04_ARCHITECTURE.pdf)
- [Technical documentation](wapas/README.md)

## Honest limitations

- No structured user study, pilot, measured recovery rate or independent legal review yet. The user-test kit is ready to run.
- Bedrock and Polly are built and tested locally, but switched off until the deploy checks pass on the team's AWS account.
- RBI's text doesn't say expressly whether a coerced or deceived customer gets zero liability. Wapas shows the 76N/76T route and doesn't claim more. A freely approved payment gets no amount.
- The guided reader covers one payment at a time; multiple debits are flagged, not merged.
- The 76T compensation scheme covers losses up to one year after 1 Jan 2027.
- Paragraph numbers are verified for commercial banks; other bank types are labelled accordingly.
- Wapas can't authenticate evidence, freeze funds, guarantee recovery or decide liability.

---

<div align="center">

### Team CaffeineComplete

**From 1 January, five days decide whether the money comes back. Wapas makes sure people don't lose them.**

*Wapas* means *back*.

[Launch Wapas](https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/) · [Read the judge dossier](wapas/submission/final-package/WAPAS_JUDGE_DOSSIER.pdf)

</div>
