# Guided recovery ("Tell us what happened")

The landing page's primary action opens a guided flow. It is a thin, deterministic layer (`engine/src/guide.ts`, UI in `web/guide.js`) over the existing engine. There is no language model and no new backend call. The advanced workspace is unchanged, and "Prefer a form?" still opens the original intake.

## What it does

1. **Reads a statement with fixed rules.** Five situations are recognised by keyword rules in English and Hindi: lost money, unauthorised debit, bank rejected, paid a scammer, partial recovery. Anything else is "unknown", and the user is simply asked the questions. The screen says Wapas matches fixed patterns, not free conversation.
2. **Proposes, never decides.** Amount, date, UTR and acknowledgement number are read with the existing `parseEvidenceText`, plus "today / yesterday / N days ago". Each is shown as "Read from your words · not confirmed" until the user accepts it or types another value. A date without a time cannot be accepted; the user must add the time, and none is invented.
3. **Asks one question at a time, only when the rules use it.** Order: amount → time → fault → 1930 → bank → (recovered, partial only) → bank type → (account type, third-party or unknown fault only) → (holder and earlier compensation, 2027 payments only). Each question says why it is asked. The statement may *highlight* a fault reply; the user still chooses. Changing fault or date drops answers that no longer apply.
4. **Plans with the real engine after every answer.** `plan()` runs `assess` → `findContradictions` → `buildStrategy` → `nextAction`. The plan is labelled provisional until the last question. The finished guide opens the workspace on the same case; a bank-rejected case opens on the bank-reply module.
5. **Shows where each fact came from**: "From your words · confirmed", "You entered", or "Differs from what you wrote". A typed value that disagrees with the statement becomes an open contradiction in the workspace, not a silent overwrite.
6. **Keeps urgent steps first.** The 1930 / cybercrime.gov.in card shows before any question and stays until the user records the report.

The guide never submits complaints, contacts a bank, shares evidence, confirms a disputed fact or promises money. Nothing leaves the browser until the user saves the case in the workspace.

## Threat model

| Threat | Control | Evidence |
|---|---|---|
| Fabricated fraud claims | Wapas organises the user's own account of events; it does not verify or certify them. Drafts are based on confirmed answers, separate reported facts from rule outcomes, and say the bank decides. | `guide.test.ts`; existing draft tests |
| Fake or manipulated screenshots | Unchanged: OCR and extraction only propose values. Hashes record *which file* was used, not that it is authentic. The guide accepts no files. | `docs/SECURITY_RED_TEAM.md` |
| False reporting dates | Future dates, dates before the payment, and malformed instants are rejected. The engine also flags `conflict.report_before_txn`. Wapas cannot detect a plausible false date; the bank decides. | `guide.test.ts` abuse test |
| Complaint document misuse | No tool creates bank or government acknowledgements. Drafts are editable text the user must review. The synthetic demo stays labelled. | existing workspace tests |
| Prompt injection in text | No model reads the text. Keyword rules choose only the intent; injected instructions cannot set answers, confirm facts or skip questions. | `guide.test.ts`, `guide_journey.py` |
| Tampered session state | Stored guide state is re-validated on load. Proposals are re-read from the stored text, and every answer is replayed through validation. Any invalid field discards the whole state. | `guide.test.ts` persistence test |
| Cross-case access, helper abuse | Unchanged: bearer-only case and helper tokens, scoped helper sessions, revocation, compare-and-set case writes. | red team 19/19 |
| API spam, excess resource use | The guide makes no API calls. The text is capped at 2,000 characters. Existing body caps and AI budgets are unchanged. | `guide.test.ts`; `test_api.py` |
| Sensitive-information leakage | Guide state lives in this tab's `sessionStorage` only and is never sent anywhere. | `web/guide.js` |

## Limits

- Only the five situations above are recognised. Unusual wording falls back to plain questions, by design.
- One transaction per guided case. Add more in the workspace ("My payments").
- No bank alert time is asked. The engine reports it as a gap, and the workspace evidence step collects it.
