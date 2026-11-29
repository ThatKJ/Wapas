# Guided recovery ("Tell us what happened")

The landing page's primary action opens a guided flow. It is a thin, deterministic layer (`engine/src/guide.ts`, UI in `web/guide.js`) over the existing engine. There is no language model and no new backend call. The advanced workspace is unchanged, and "Prefer a form?" still opens the original intake.

## What it does

1. **Reads one sentence with fixed rules.** Recognised situations: lost money, unauthorised debit, bank rejected (including "the bank says it's my fault"), paid a scammer, partial refund. Wording is understood in English, Hindi and common Hinglish ("Mere 10000 rupaye chale gaye"). Anything else gets plain questions.
2. **Proposes, never decides.** Amounts are read including "10k", "1.5 lakh" and "rupaye". Money "back" is kept apart from money lost. If several amounts appear, the user picks one; Wapas never guesses. Dates come from "today / yesterday / N days ago" or explicit dates. A date that follows "reported", "complained" or "told the bank" is not offered as the payment date. Every value shows as unconfirmed until the user accepts or replaces it. A date without a time cannot be accepted, and "I don't remember" keeps the date unknown.
3. **Plans immediately.** The engine runs on whatever is confirmed, even nothing. Before any answer it already shows "Do this now: report to 1930" with call and report buttons, names what is still missing (amount, when), and gives no liability or deadline it cannot compute.
4. **Asks the most urgent question next, in plain words.** Order: reported to 1930? → told the bank? → amount → when → how did the money go? → which bank → (account type, only when it changes the liability cap) → (2027 questions, only for 2027 payments). "How did the money go?" offers factual options, and the engine's fault category is derived from them. It warns that Wapas never asks for an OTP, PIN or password.
5. **Recovery home.** After the questions the user stays in the guide. It shows the amount, one next action and why, the rest of the list, important dates in plain words, and "Something new?" updates: reported to 1930, told the bank, money came back, the bank replied, a screenshot, another payment, a complaint letter. Updates the guide owns are asked as questions. The others open the matching workspace step, which needs the amount and date first. The workspace stays under "More tools".
6. **One case, kept in sync.** The first move to the workspace creates the case there. Later guide updates are applied to that same case as history entries ("Case details changed"), so bank replies, files and drafts made in the workspace are kept.
7. **Evidence that can change the outcome.** "I have a screenshot or SMS" opens Check my evidence. There, a "Bank complaint receipt" source turns the receipt's date into an unconfirmed "Reported to bank" value. If it disagrees with the user's time, the engine assesses both values. It marks the conflict as decision-changing only when it is (for example, when a later debit falls between the two times, RBI 2017 para 7(i)).
8. **Shows where facts came from**: from your words, you entered, or differs from what you wrote. A differing value becomes an open contradiction in the workspace.

The guide never submits complaints, contacts a bank, shares evidence, confirms a disputed fact or promises money.

## Threat model

| Threat | Control | Evidence |
|---|---|---|
| Fabricated fraud claims | Wapas organises the user's own account of events; it does not verify or certify them. Drafts are based on confirmed answers, separate reported facts from rule outcomes, and say the bank decides. | `guide.test.ts`; existing draft tests |
| Fake or manipulated screenshots | Unchanged: OCR and extraction only propose values. Hashes record *which file* was used, not that it is authentic. The guide accepts no files. | `docs/SECURITY_RED_TEAM.md` |
| False reporting dates | Future dates, dates before the payment, and malformed instants are rejected. The engine also flags `conflict.report_before_txn`. Wapas cannot detect a plausible false date; the bank decides. | `guide.test.ts` abuse test |
| Complaint document misuse | No tool creates bank or government acknowledgements. Drafts are editable text the user must review. The synthetic demo stays labelled. | existing workspace tests |
| Prompt injection in text | No model reads the text. Keyword rules choose only the intent; injected instructions cannot set answers, confirm facts or skip questions. | `guide.test.ts`, `guide_journey.py` |
| Tampered session state | Stored guide state (v2) is re-validated on load. Proposals are re-read from the stored text; answers and the last-synced snapshot are replayed through validation; unknown keys discard the whole state. | `guide.test.ts` persistence test |
| Cross-case access, helper abuse | Unchanged: bearer-only case and helper tokens, scoped helper sessions, revocation, compare-and-set case writes. | red team 19/19 |
| API spam, excess resource use | The guide makes no API calls. The text is capped at 2,000 characters. Existing body caps and AI budgets are unchanged. | `guide.test.ts`; `test_api.py` |
| Sensitive-information leakage | Guide state lives in this tab's `sessionStorage` only and is never sent anywhere. | `web/guide.js` |

## Limits

- Only the five situations above are recognised. Unusual wording falls back to plain questions, by design.
- One transaction per guided case. Add more in the workspace ("My payments").
- No bank alert time is asked. The engine reports it as a gap, and the workspace evidence step collects it.
- Bank names cover the largest banks and payments banks; any other bank is "unknown", which only marks citations as unverified.
