<div align="center">

# Wapas

### Every minute matters. Every rupee counts.

**A plan-first recovery assistant for people facing unauthorised digital payments in India.**

### [Open the verified live demo →](https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/)

Built by **Team CaffeineComplete** for Campus to Cloud Hackathon — AWS × Techfest, IIT Bombay

</div>

---

## From panic to the next right action

After a digital-payment fraud, a person must report quickly, preserve evidence, understand changing RBI rules, track deadlines and write to the right institution—often while stressed, on a phone, and more comfortable in Hindi.

Wapas starts with the next urgent action, not a legal form. It reads informal Hindi/English/Hinglish text using fixed patterns, asks only the questions needed by its deterministic rule engine, explains uncertainty, and builds a checkable recovery plan. **It never promises a refund; the bank decides.**

<p align="center"><img src="wapas/artifacts/release/finals-landing-desktop.png" alt="Wapas landing page: cream canvas, ink header and a bento preview of a recovery case with the 5-day clock" width="96%" /></p>

<table>
  <tr>
    <td width="36%"><img src="wapas/artifacts/release/finals-recovery-home-mobile.png" alt="Wapas recovery home on mobile: money taken, days left to the next deadline, important dates and the to-do list as bento tiles" /></td>
    <td width="64%"><img src="wapas/artifacts/release/finals-recovery-home-desktop.png" alt="Wapas recovery home on desktop as a bento dashboard" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Speak or type in Hindi — get the 5-day clock</strong></td>
    <td align="center"><strong>One recovery home, kept in sync</strong></td>
  </tr>
</table>

## New for the finals (17 Dec 2026)

| | What | AWS |
|---|---|---|
| 🎙 | **Speak in Hindi or English.** Voice input; the text stays editable | Browser speech (Transcribe is Paid-plan only) |
| 🧠 | **AI reads, rules decide.** Amazon Nova fills only what the fixed rules could not read, from allowlisted values, and the person confirms every one | **Amazon Bedrock** (Nova Micro, APAC profile), daily cap, safe fallback |
| 🔊 | **Listen.** "Do this now" read aloud in Hindi | **Amazon Polly** (Kajal), browser fallback |
| 💬 | **WhatsApp.** Send the plan to family; share the helper link through the phone's share sheet | — |
| 🗣 | **Reads how people actually write:** "25000 kat gaye", "do baar", "OTP nahi diya", `कल`, bank names, "hacked", "15 Dec" | Deterministic, tested |
| 🎨 | **Bento redesign:** cream canvas, ink navigation, pastel tiles, a "days left" countdown | — |

Deploy notes: [`wapas/docs/FINALS_UPGRADE_DEPLOY.md`](wapas/docs/FINALS_UPGRADE_DEPLOY.md) · Strategy: [`finals/FINALS_PLAYBOOK.md`](finals/FINALS_PLAYBOOK.md)

## The guided recovery journey

| 1. Act now | 2. Confirm facts | 3. See the plan | 4. Resolve evidence | 5. Prepare documents |
|---|---|---|---|---|
| 1930 and bank reporting appear immediately | Amounts, dates and extracted fields remain unconfirmed until accepted | One next step, deadlines, routes and missing information | Conflicting values are evaluated separately | Complaint text, evidence index and reminders come from confirmed facts |

The main path accepts informal text such as `I lost 10k yesterday bro help me`, supports an “I don’t remember” date, offers a Hindi interface, and keeps advanced tools behind the recovery home.

## The signature moment: one value changes ₹6,000

Riya says she reported to her bank at **21:20**. The bank receipt says **14:00 the next day**. A second **₹6,000** debit sits between those times.

Wapas runs the same facts through the rule engine once for each candidate value:

- If Riya’s time is right, the ₹6,000 left after reporting and RBI 2017 paragraph 7(i) changes what she can claim.
- If the receipt’s time is right, that post-report route disappears.
- A separate ₹18,400 versus ₹20,000 amount conflict changes the letter, but not her current-law options.

Wapas does not choose which evidence is true. It shows both consequences, waits for the person to resolve the conflict, then updates the plan, complaint and history together.

<p align="center">
  <img src="wapas/artifacts/release/signature-conflict-desktop.png" alt="Decision-changing bank report-time conflict showing two outcomes for the later 6000 rupee debit" width="92%" />
</p>

## Why Wapas is different

| Alternative | What it does well | Wapas’s genuine difference |
|---|---|---|
| 1930, cybercrime.gov.in, the bank | Official reporting and possible fund freeze | Puts them first, then coordinates dates, evidence, replies and documents around one case |
| Manual research | An expert can read every circular | Selects the regime per transaction and keeps citations beside computed windows |
| General chatbot | Flexible conversation | Deterministic, repeatable outcomes from confirmed facts; raw text never decides rights |
| Complaint generator | Produces a letter quickly | Withholds material claims while facts conflict, then updates the plan and audit history |
| Recovery dashboard | Tracks tasks | Shows one immediate action before exposing the advanced workspace |

The innovation is not “more AI.” It is a controlled chain from uncertain evidence to a reproducible, cited outcome.

## Deployed AWS architecture

```mermaid
flowchart LR
  U["Person on phone or desktop"] -->|HTTPS /dev| A["Amazon API Gateway"]
  A --> L["AWS Lambda · Python 3.12"]
  L --> W["Allowlisted web app"]
  L --> R["Deterministic API + rule engine"]
  R --> D[("DynamoDB cases<br/>30-day TTL<br/>conditional revision writes")]
  R --> S[("Private S3 evidence<br/>2 MB cap · 1-day lifecycle")]
  L --> C["CloudWatch logs and metrics"]
  O["Browser-local Tesseract.js OCR"] -. proposals only .-> W
  W -->|user-confirmed facts| R
  H["Trusted helper"] -. one-time, read-only token .-> R
```

API Gateway, Lambda, DynamoDB, private S3, IAM and CloudWatch are live in `ap-south-1`. The finals branch adds **Amazon Bedrock (Nova)** and **Amazon Polly** behind switches (`UnderstandEnabled`, `SpeakEnabled`), each capped and with a fallback; they count as live only after the deploy checks in the finals deploy notes pass. Transcribe, CloudFront and SES are not claimed as working paths.

## Technology

- **Frontend:** semantic HTML, CSS, vanilla JavaScript, English/Hindi i18n
- **Decision engine:** TypeScript reference implementation with an exact Python port
- **Evidence intake:** manual entry, fixed-pattern typed-text parser, browser-local Tesseract.js OCR
- **Backend:** Python 3.12 Lambda behind API Gateway
- **Data:** DynamoDB conditional writes and TTL; private encrypted S3 evidence
- **Infrastructure:** AWS SAM / CloudFormation, IAM, CloudWatch
- **Verification:** Node/Python suites, Playwright journeys, security red team, holdouts and live AWS checks

## Verified results

These are release checks, not estimates or real-world recovery outcomes.

| Scope | Verified result | Evidence |
|---|---:|---|
| Live API, security and static host | **56/56** | [Live report](wapas/artifacts/live_aws_report.json) |
| Real DynamoDB concurrency | **16/16** simultaneous PATCHes retained | [Production evidence](wapas/artifacts/deploy/2026-11-30-production-verification.json) |
| Live browser features | **16/16** | [Feature report](wapas/artifacts/live_features_report.json) |
| Guided recovery + signature flow | **10/10** focused deployed checks | [Production evidence](wapas/artifacts/deploy/2026-11-30-production-verification.json) |
| Browser-local OCR | **3/3 fields** on one labelled synthetic receipt, 1,338 ms | [Feature report](wapas/artifacts/live_features_report.json) |
| Local regression | 169 engine tests, 59 API tests, 27 holdouts, 2,470 visual assertions | [Verification log](wapas/artifacts/local_verification.txt) |
| Production route latency | Root median 118.4 ms; case-load median 180.7 ms | [Production evidence](wapas/artifacts/deploy/2026-11-30-production-verification.json) |

Production application: `6757d535e39544243c43b3e3aecafc22f44a478a` · Submission checkpoint: `34e28443041e4aaf53c3a7e9330698134fc4628c`

## Run locally

Prerequisites: Node 22+, npm and Python 3.12+.

```bash
git clone https://github.com/ThatKJ/Wapas.git
cd Wapas/wapas
npm install --no-audit --no-fund
python3 -m pip install playwright requests pyyaml boto3
python3 -m playwright install chromium
npm run verify:all
python3 scripts/dev_server.py 8766
```

Open <http://127.0.0.1:8766/>. See the [complete setup and repository guide](wapas/submission/final-package/09_STARTUP_INSTRUCTIONS.md).

## Submission documents

- [Final judge dossier (PDF)](wapas/submission/final-package/WAPAS_JUDGE_DOSSIER.pdf)
- [Idea brief (PDF)](wapas/submission/final-package/01_IDEA_BRIEF.pdf)
- [Bharat Impact (PDF)](wapas/submission/final-package/02_BHARAT_IMPACT.pdf)
- [Verified AWS build summary (PDF)](wapas/submission/final-package/03_AWS_BUILD_SUMMARY.pdf)
- [Architecture (PDF)](wapas/submission/final-package/04_ARCHITECTURE.pdf)
- [Three-minute demo script](wapas/submission/final-package/05_THREE_MINUTE_DEMO_SCRIPT.md)
- [Technical documentation](wapas/README.md)

## Security, privacy and misuse safeguards

- Owner bearer tokens and cross-case authorization isolate saved cases.
- DynamoDB conditional revision checks prevent silent lost updates across Lambda executions.
- Helper invitations are single-use, short-lived and read-only; raw fragments are not sent in HTTP requests.
- Screenshot OCR runs in the browser; images are not uploaded for recognition.
- Extracted values are proposals until the user confirms them.
- Private S3 objects expire after one day; case records expire after 30 days.
- Request and evidence size caps, strict validation, source allowlists and deletion checks are tested.
- Wapas never requests an OTP, PIN or password and cannot file a complaint on the person’s behalf.

## Honest limitations

- No structured user study, real pilot, measured recovery rate or independent legal review has been completed.
- Free-text understanding uses fixed patterns and each guided case covers one payment.
- The advanced workspace is denser than the guided recovery home.
- The OCR result above is one synthetic sample, not a general accuracy claim.
- Wapas cannot authenticate evidence, freeze funds, guarantee recovery or decide liability.
- Optional Bedrock, Transcribe, CloudFront and SES paths were unavailable or not exercised.

---

<div align="center">

### Team CaffeineComplete

**Wapas helps a person act before a window closes—while keeping the bank, not the software, as the decision-maker.**

[Launch Wapas](https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/) · [Read the judge dossier](wapas/submission/final-package/WAPAS_JUDGE_DOSSIER.pdf)

</div>
