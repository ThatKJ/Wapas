# Final idea brief — Wapas

## One-line idea

Wapas is a single-link, rules-based recovery companion that helps a person in India turn an unauthorised digital payment into a clear rights timeline, a list of missing evidence, and a ready-to-file complaint packet — without promising a refund or allowing an AI model to decide the outcome.

## The problem

After an unauthorised UPI, card, or bank transaction, a person has to work out several things at once: whom to report to, how many days they have, which RBI regime applies, what the bank may decide, what evidence is missing, and how to write a complaint. The rules changed for electronic benefit transfers on or after 1 January 2027, so a single generic answer can be wrong.

The hard part is not generating text. It is keeping the decision tied to verified rules, dates, uncertainty, and the fact that the bank — not the app — decides.

## The insight

A useful product should be:

- **Action-first:** tell the person what to do now before asking for forms.
- **Rules-first:** compute outcomes from a versioned engine, not from a chatbot.
- **Honest about uncertainty:** show conditional pathways and evidence gaps instead of a fake verdict.
- **Low-friction:** accept manual entry, pasted Hindi/English text, or a browser-local screenshot OCR suggestion.
- **Portable:** produce a printable complaint packet and an `.ics` reminder file the person can take elsewhere.

## What was built

A browser app and JSON API served from one live AWS URL:

1. **Act Now** — immediate steps with toggles for “I called 1930” and “I told the bank”.
2. **Evidence intake** — manual fields, labelled synthetic sample, browser-local Tesseract.js OCR, or pasted Hindi/English/Hinglish text. Every suggested field is unconfirmed until the user explicitly confirms it.
3. **Questions** — bank category, account type, fault, holder type and prior compensation use.
4. **Rights timeline** — pathways, amounts, deadlines, citations, uncertainty, trace and day-by-day counterfactual.
5. **Bank reply, gaps and packet** — rule-only bank-reply classification, evidence gaps, printable complaint text with SHA-256 evidence index, and calendar export.

The rule engine has a TypeScript reference implementation and an exact Python port. The browser uses the generated TypeScript engine; the API uses the Python port. Both are checked against the same fixtures and 10,000 invariants per language.

## Regulatory basis and guardrails

- **R2017:** RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18, including paras 6, 7, 9, 10 and Table 1.
- **R2027:** RBI Commercial Banks – Responsible Business Conduct Third Amendment Directions, 2026, in force for EBTs on or after 1 January 2027, including paras 76K–76T.
- Regime is selected **per transaction** by IST date; a case can mix regimes.
- R2017 working-day windows are explicitly marked approximate; unmodelled bank holidays are handled conservatively.
- “Bank decides” and “bona fide” are standing caveats, not conditions that let the app promise success.
- The engine never says “nothing can be done”: freeze-restoration and ombudsman guidance are always shown.

## Why it is different

| Common approach | Wapas choice |
|---|---|
| Ask an LLM for a legal answer | Deterministic, versioned, testable engine; no model in the decision path |
| Promise refunds | Show conditional pathways and state that the bank decides |
| Force voice or high-bandwidth input | Manual entry, pasted text, and on-device OCR; audio upload is not required |
| Give only a chat transcript | Deadlines, evidence gaps, traceable citations, complaint packet and calendar file |
| Hide missing facts | Explicit gap IDs and conflicts; unconfirmed extracted fields never become facts |

## Verified status

- Live public URL: <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/>
- Final deployment: stack `wapas`, `UPDATE_COMPLETE`, region `ap-south-1`, URL preserved.
- Final cache-free production sanity: **25/25**.
- Local verification: `npm run verify:all` passed.
- Production commit: `6757d535e39544243c43b3e3aecafc22f44a478a`.
- Live API/static/security and real DynamoDB concurrency: **56/56**; live features: **16/16**; deployed guide/signature journey: **10/10**.
- Synthetic local evaluation: 12/12 cases and 72/72 fields for **structured-proposal validation and transcript-text parsing only**.
- Browser-local OCR: 3/3 exact fields on one labelled synthetic receipt in 1,338 ms; image never uploaded.
- Bedrock, Transcribe and CloudFront were unavailable on this account and are not in the live decision path.

## What is not claimed

No real-world pilot, structured user study, model accuracy, speech accuracy, screenshot-recognition benchmark, A/B/C LLM comparison, or cost measurement from API counts is claimed. The owner did informally share the concept with 20 friends; this is reported only as qualitative concept validation in [`../docs/HUMAN_FEEDBACK.md`](../docs/HUMAN_FEEDBACK.md). This is a verified working prototype, not a production legal service.

## Judges should remember

Wapas is not an AI-lawyer. It is a carefully engineered bridge between messy evidence and a small set of checkable rules. Its innovation is restraint: every uncertain statement is labelled, every extracted value needs confirmation, and every answer carries its rule trail.
