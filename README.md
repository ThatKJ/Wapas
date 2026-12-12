<img src="wapas/web/wapas-mark.svg" alt="" width="64" height="64">

# Wapas

**A recovery workspace for people dealing with UPI or card fraud in India.** Wapas helps you prepare a bank call, check a suspicious message, organise payment evidence and build a complaint in English or Hindi. Start with what you remember. You can correct details as you go.

![Wapas home page with an interactive sample receipt](wapas/docs/images/home.png)

## If money has just gone missing

Contact your bank using the number in its app or on your card. You can also report financial cyber fraud on **1930** or through the [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/). Reporting goes through those official channels. Opening a case in Wapas creates your own working file.

## Why use Wapas alongside your bank?

| When you need to… | What Wapas gives you |
| --- | --- |
| Make the first call | Choose an unfamiliar debit, a payment made under pressure, or a follow-up call. Read the matching script and copy or download the complaint number and next follow-up date with it. |
| Understand a possible outcome | Compare reporting dates and change the payment details in the calculator. The versioned rules produce a conditional estimate. Your bank investigates the payment and handles the complaint. |
| Put a case together | Enter details, paste a message or read a screenshot in the browser. Review the suggested fields before using them. The workspace connects each transaction with its evidence and deadlines. |
| Respond to the bank | Review the reply, see what information is missing and prepare a follow-up. Download the complaint packet or add deadlines to your calendar. |

## Everything on the home page

| Tool | What it does for you |
| --- | --- |
| **Call 1930 · Report fraud** | Always on the first screen. On phones, a bar with **Call 1930** and **Start recovery** follows you once you scroll. |
| **Inspect the receipt** | A sample debit slip prints in. Tap Reference, Time or Amount to see exactly what to save from your bank alert. |
| **What changes if you wait?** | Step through reporting days and watch the amount you can claim change, then open the calculator for your own amount, date and situation. |
| **What to say to your bank** | A call script for three situations, notes for the complaint number and follow-up date, and a copy or download in English or Hindi. |
| **Your bank vs. with Wapas** | Side by side: what the bank handles, and the gaps Wapas fills. |
| **Stop the next debit** | Five things to do in the first minutes. Tick **Block your card and UPI** and the card on screen turns to *blocked*. |
| **“Not genuine.” Is that enough?** | Shows how Wapas checks a bank's reply against what RBI says it must contain. |
| **Who sent that message?** | Paste a follow-up SMS or call script. Wapas marks the words that give a scam away, on your phone, without sending anything. |
| **How to build your case** | The eight documents a recovery needs, grouped by step. Open one to see what Wapas writes for you. |
| **Questions people ask first** | Straight answers: what to do first, whether the money comes back, OTPs, privacy, and what to do after a rejection. |

Every screen works in English and Hindi, has a larger-text switch, works with a keyboard alone, and stays still when your device asks for reduced motion.

## Try a case in two minutes

1. Select **Inspect the receipt**. Switch between reference, time and amount to see what to keep from a bank alert.
2. Open **Estimate your recovery**. Select a reporting day, then change the amount or circumstances in the calculator.
3. In **What to say to your bank**, choose a reason for calling. Expand the notes to add a complaint number and follow-up date. **Download .txt** gives you the script and your notes together.
4. Select **See a sample case** to explore a populated workspace. To start with your own facts, use **Tell us what happened** on the home page. The language and text-size controls are in the header.

## Run locally

The checkout includes the browser app and compiled engine. For a local preview with the API, you need Python 3.11 or later. From the repository root:

```sh
cd wapas
python3 scripts/stage_public.py
python3 scripts/dev_server.py 8786
```

Open [Wapas on this computer](http://127.0.0.1:8786/). The preview binds to loopback and uses in-memory case storage with the default environment. Re-run the staging command after changing frontend files. Restart the server after changing Python code or the public asset list.

For engine development, use Node.js 24 and run these commands inside `wapas/`:

```sh
npm ci
npm run typecheck
npm test
npm run build:engine
npm run stage:public
```

For the browser journeys, install Playwright in a virtual environment:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install playwright requests pyyaml boto3
python -m playwright install chromium
npm run test:browser
npm run test:guide
npm run test:bank-call
npm run test:workspace-journey
npm run test:visual
```

## Where things live

| Path | Purpose |
| --- | --- |
| [Browser app](wapas/web/) | Landing page, bilingual guide, case workspace and evidence tools. |
| [Rule engine](wapas/engine/) | TypeScript source, dated rule packs, fixtures and tests. The build produces the browser copy. |
| [Backend](wapas/backend/) | Python engine, case API, reminders and the explicit list of public files. |
| [Browser journeys](wapas/tests/) | End-to-end flows, keyboard checks and responsive layout coverage. |
| [Infrastructure](wapas/infra/) | SAM template for the AWS deployment. Cloud integrations require their own configuration. |
| [Engine contract](wapas/docs/ENGINE_CONTRACT.md) · [Guided recovery](wapas/docs/GUIDED_RECOVERY.md) | How confirmed facts, dates and evidence become a recovery plan. |

## Privacy and limits

- The bank-call sheet stays in the current tab. Copying or downloading puts a copy under your control. Reloading clears the sheet.
- Screenshot OCR runs in the browser and may download its reading software and language data. Review the extracted amount, date and reference against the original.
- Pasted messages can be sent to the API to suggest fields. Saving or sharing a case also uses the backend. The in-app **Privacy** screen explains those choices.
- The calculator applies the rule pack for the transaction date and the facts supplied. Its result is an estimate. Wapas cannot freeze an account, file the official report on your behalf or guarantee repayment.

Built by team **Caffeine** for Campus to Cloud, AWS × Techfest IIT Bombay: Kirtan ([@ThatKJ](https://github.com/ThatKJ)), Ishan ([@ishan-one8](https://github.com/ishan-one8)), Het ([@Cyberhet](https://github.com/Cyberhet)) and Aryan ([@aryangetsreal](https://github.com/aryangetsreal)).
