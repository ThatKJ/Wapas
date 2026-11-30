# Bharat Impact — Wapas

## Framing

This is a **potential-impact explanation for a working prototype**, not a field-study report. No structured user study, pilot outcomes, or measured social benefit are claimed. Informal qualitative concept validation is described below; no scores or percentages are attached to it.

## Why this problem matters in India

Digital payments are everyday infrastructure, but the recovery process after an unauthorised transaction is procedural: multiple reporting channels, date-sensitive windows, bank-specific facts, and different rules before and after 1 January 2027. The burden falls hardest on people who are stressed, in a regional language, on a phone, and unsure whether to call the bank, 1930/NCRP, or both.

Wapas addresses that moment of confusion with a single public link that works from desktop and mobile browsers.

## Impact pathways

| Barrier | Wapas response | Honest boundary |
|---|---|---|
| “What do I do right now?” | Act Now screen puts immediate steps and reporting toggles before the form | It informs; it does not contact the bank or police |
| “Which rule applies?” | Per-transaction R2017/R2027 regime selection using IST date | Verified paragraph numbering is limited to commercial banks; other bank categories are marked `citeVerified: false` |
| “How long do I have?” | Deadline list with due dates, states, approximate flags and citations | R2017 working days exclude Sundays and 2nd/4th Saturdays only; other holidays are not modelled and results can be conditional |
| “I only have a screenshot” | Browser-local Tesseract.js OCR proposes fields; the image is not uploaded | The live measurement is 3/3 fields on one labelled synthetic receipt, not general OCR accuracy |
| “I speak/have Hindi text” | English-first UI with a Hindi toggle; deterministic typed-text parser handles Hindi/English/Hinglish | No Amazon Transcribe speech recognition; typed text only proposes fields |
| “Will I get money back?” | Shows conditional pathways, evidence gaps and the standing caveat that the bank decides | No guarantee; compensation ceilings come from the rules, e.g. ₹25,000 cap under the modelled R2027 compensation pathway |
| “I need something to submit” | Printable complaint packet with deadlines, citations, field source and SHA-256 evidence index | Not legal advice; the person must verify facts and file it themselves |
| “I may miss a date” | Downloadable `.ics` calendar reminders | Email reminders through SES were not exercised; no email was sent |

## Inclusion choices actually implemented

- English-first interface with a persisted Hindi toggle; both locales render through one i18n table.
- Manual entry always available; OCR and pasted text are optional shortcuts, not gates.
- Browser-local OCR avoids uploading screenshot images; the page states this explicitly.
- Helper mode gives a trusted person a read-only view via a one-time fragment invitation and short-lived scoped token.
- UI audit checks contrast, typography, touch targets, overflow and Devanagari rendering at 375/390/1440 px; recorded result: 0 issues.
- Case records expire after 30 days and evidence objects after one day.

## Informal concept validation

The owner shared the Wapas concept with 20 friends. Feedback was qualitatively positive, and friends expressed interest in using Wapas if they experienced fraud. This was **not** a structured usability study: no quotes, percentages, task timings, demographics, or recovery outcomes are claimed. The structured follow-up protocol in [`../../research/13_COMPETITIVE_REFINEMENT.md`](../../research/13_COMPETITIVE_REFINEMENT.md) §8 is prepared but not run. See [`../docs/HUMAN_FEEDBACK.md`](../docs/HUMAN_FEEDBACK.md).

## What would be needed before claiming real impact

- A consented pilot with real users and real devices.
- Measurement of task completion, comprehension, and time-to-complaint.
- Verified coverage of other RBI-regulated institution categories beyond commercial banks.
- Real OCR/speech accuracy measurement on representative, consented documents.
- Accessibility testing with assistive technology users, not only automated audits.

Until then, the defensible claim is narrower: Wapas demonstrates a technically verified, privacy-conscious way to make a date-sensitive rights process understandable and documentable using one AWS HTTPS URL.
