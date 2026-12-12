# Ranked action list after re-verification (10 Dec)

Evidence base: 16_VERIFICATION_ADDENDUM. Only actions that change a rubric score or remove a stage risk are listed. Effort is calendar time for the existing team, not paid work.

| # | Action | Why it moves the podium | Effort / dependency | Risk | Acceptance test |
|---|---|---|---|---|---|
| 1 | **Decide and, if permitted, deploy the finals build to the existing URL** — or consciously choose to demo the Round 1 live build and stop showing finals-only screens | Live URL is R1; its rules pack lacks 4(15A). Judges who open the URL see a different product than the stage. Working AWS (25) + Demo (20) | 2–3 h, requires: AWS re-login, organiser written permission, `UnderstandEnabled=0 SpeakEnabled=0` (Bedrock/Polly cannot run) | High: replacing the submitted build without permission could breach the rules | Asset SHA-1 of deployed `app.js`/`styles.css`/`workspace.js` equals `5a26967`; `/rules/packs.json` includes `fraudulentEbt`; health 200; rollback commit recorded |
| 2 | Get written organizer decisions on build replacement, room, equipment, slides and fallback recording | Release selection and stage reliability | Organizer response after approved outreach | Critical | Record written answers. Use R1 until upgrades are explicitly permitted. |
| 3 | **Run the paired usability study (8–12 people) and fill `study_results.csv`** | Bharat Impact is 30 points and currently has zero measured data. This is the largest unclaimed score | Two half-days + volunteers | Low technical, sampling bias; report honestly with denominators | ≥8 consented records, raw per-participant timings, failures retained, language mix stated |
| 4 | **Freeze the stage story on the verified differentiator and rehearse it three times, offline** | Demo (20). The amount-vs-time signature is proven (`signature_contradiction.py`: 0 changed outputs for ₹18,400/₹20,000; report-time change removes the ₹6,000 pathway). Everything else adds variability | 3 × 30 min + one venue/projector check | Low legal if framed as simulation; medium projection/Wi-Fi risk | Three clean 2:40–2:50 runs; signature visible by 0:45; works from a preloaded tab with network off |
| 5 | **Remove two trust defects: `amountPaise` leak in the complaint draft, and no CSP + CDN-dependent OCR** | Trust and Security; also protects the live demo from a venue-Wi-Fi failure | ~2 h (one-line label fix; vendor or preload Tesseract; add CSP header) | Low code risk; CSP must allow the OCR wasm | Draft shows "Amount", not "amountPaise"; page has a CSP; OCR works with network disabled after preload |

## Explicitly do not do before 17 Dec
- Do not pursue full Marathi/Kannada translation (~2,300 strings, no reviewer time). PR #2 remains a labelled landing-page preview at most.
- Do not add new AWS services, redesigns, or payout hooks.
- Do not claim Bedrock or Polly works: 0 successful invocations recorded.
- Do not quote ₹25,000/85% as a promise on stage; cite it as a simulation under the published 2026 directions.

## Rubric read after 16 (internal, not a prediction)
- Deployed: 65/100. Candidate if action 1 is approved and passes: ~66/100.
- Conditional ceiling with actions 1–5: ~80/100. The delta is mostly Bharat Impact (unmeasured) and Demo (unrehearsed), not code.

## Two optional product changes awaiting approval

1. Translate internal field names in the complaint. The live synthetic draft prints amountPaise. A bilingual label would improve comprehension at the final demo click. Estimate two hours; preserve the raw values and transaction ID, test English/Hindi draft output, then ask a participant to name the remaining dispute. Risk: a label maps to the wrong field.
2. Put the intervening debit time in the report-time comparison. Today a judge must look across cards to see why 11:05 falls between 21:20 and 14:00. Use the existing transaction record, then ask a first-time viewer to explain both outcomes within 45 seconds. Estimate half a day. Risk: grouping the wrong debit in a multi-transaction case. Require an exact transaction-ID fixture before adoption.
