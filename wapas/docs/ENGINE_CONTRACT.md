# Engine contract and interpretation rules (normative)

Types are in `engine/src/types.ts`. This document fixes **interpretation choices**, so that fixtures and the engine are written independently against the same rules.

## Sources (primary, read first-hand)
- **R2017**: RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18 (6 Jul 2017), paras 6, 7, 9, 10, Table 1. Extract: https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=11040&Mode=0
- **R2027**: RBI (Commercial Banks – Responsible Business Conduct) Third Amendment Directions, 2026 (24 Jun 2026). In force for EBTs **on or after 1 Jan 2027**. Paras 4(20B), 4(20C), 76K–76T. Local extract: `research/spikes/rbi_rbc_third_amendment_2026_extract.txt`.
- Parallel directions exist for SFB, payments, LAB, RRB, UCB and RCB (RBI PR 24 Jun 2026). Paragraph numbering is verified **only for commercial banks**.

## Regime selection
- Per transaction: the IST calendar date of `occurredAt` is before 2027-01-01 → R2017, otherwise R2027.
- A case may mix regimes. Each transaction is evaluated under its own regime.

## Calendar arithmetic
- All calendar dates are taken in IST (+05:30).
- **R2027, "within five calendar days from the date of its occurrence"**: within if `date(report) − date(occurrence) ≤ 5` days. Deadline `dueDate = date(occurrence) + 5`.
- **R2017, "within three working days of receiving the communication from the bank"**:
  - Elapsed working days = count of working days *d* with `date(alert) < d ≤ date(report)`.
  - Non-working days: Sundays, and 2nd and 4th Saturdays of the month. **Other bank holidays are not modelled.** Holidays can only *reduce* elapsed working days. So:
    - computed elapsed ≤ N means definitely within N;
    - **Holiday assumption (explicit, conservative): at most 2 unmodelled bank holidays fall inside any one window**, capped by the number of working days actually in the interval.
    - If `computed elapsed > N` but `computed elapsed − min(2, computed elapsed) ≤ N`, the result is **uncertain**. Example with N=3: elapsed 4 or 5 is uncertain, while elapsed 6 or more is definitely beyond the window. The same applies at N=7 (elapsed 8–9 uncertain).
    - An uncertain result makes the pathway `conditional`. **Every R2017 working-day deadline is always `approximate: true`.**
  - Deadline `R2017.report_bank` = the date on which the 3rd working day after the alert falls (approximate).
  - `R2017.limited_window` = the 7th working day.
  - If `bankAlertAt` is missing, use `occurredAt` as a bound. Alert ≥ occurrence, so elapsed-from-occurrence ≤ N means definitely within. Otherwise the result is `conditional`, with gap `missing.bankAlertAt`.
- Bank response deadlines:
  - `R2017.shadow_reversal` = 10 working days after `date(reportedToBankAt)`.
  - `R2017.resolution` = `date(reportedToBankAt) + 90`.
  - `R2027.bank_response` = `+45` (`+60` if any transaction under R2027 has `crossBorder: true`).
  - `R2027.cc_shadow_reversal` = `+5`, only for credit-card account types.
- When several transactions share a regime, **report windows are computed from the earliest transaction** in that regime (conservative).

## Money
- Integer paise throughout.
- Compensation = `floor(85 × net / 100)` paise, capped at 2,500,000 paise (₹25,000).
- Net = (sum of R2027 transaction amounts covered by 76N) − `recoveredPaise`, floored at 0.
- Gross-loss eligibility: sum of R2027 transaction amounts ≤ 5,000,000 paise (₹50,000).
- Table 1 cap (R2017 limited liability):

  | Account type | Cap |
  |---|---|
  | `bsbd` | 500,000 paise |
  | `savings`, `ppi`, `current_msme`, `current_individual_le25l`, `credit_card_le5l` | 1,000,000 paise |
  | `current_other`, `credit_card_gt5l` | 2,500,000 paise |

  Liability = min(transaction amount, cap). For `limited_liability`, `liabilityCapPaise` = that liability and `amountPaise` = transaction amount − liability. Computed **per transaction**; one pathway per transaction is allowed, with ids suffixed `#<txnId>` when there is more than one transaction.

## Pathway IDs and decision rules
Status vocabulary is in types.ts. "Bank decides" and "bona fide" are standing caveats, **not** conditions, so a pathway can be `likely`.

| Pathway id | Applies when | Status logic | Amount |
|---|---|---|---|
| `R2017.zero_liability.bank` | fault = bank (or unknown → conditional) | likely, irrespective of reporting (para 6(a)) | full amount |
| `R2017.zero_liability.third_party` | fault = third_party | reported to bank within 3 working days of alert → likely; uncertain (holidays/missing alert) → conditional; not yet reported and window open on `asOf` → conditional; window passed → window_closed | full amount |
| `R2017.limited_liability` | fault = third_party, elapsed 4–7 working days | likely (conditional if `accountType` unknown or holiday-uncertain) | amount − liability |
| `R2017.bank_policy` | fault = third_party, elapsed > 7 working days | likely (para 7(iii): per board policy) | none |
| `R2017.customer_liable` | fault = customer | likely: the customer bears the loss **until reported** (para 7(i)) | none |
| `R2017.post_report_reversal` | any R2017 transaction with `occurredAt` > `reportedToBankAt` | likely (para 7(i): loss after reporting borne by bank) | amount of those transactions |
| `R2027.zero_liability.bank` | fault = bank | likely (76L) | full amount |
| `R2027.zero_liability.third_party` | fault = third_party | reported to bank ≤ 5 calendar days → likely. Unreported and window open → conditional. Passed → window_closed (76M) | full amount |
| `R2027.bank_policy` | fault = third_party, reported > 5 days | likely (76M second sentence) | none |
| `R2027.customer_liable` | fault = customer | likely (76N): liable to the extent not eligible for compensation, until reported | none |
| `R2027.compensation` | fault = customer | All of: holderType ∈ {individual, sole_proprietor}; gross ≤ ₹50,000; reported to bank ≤ 5 days; reported to NCRP/1930 ≤ 5 days; compensationUsedBefore = false. Any unknown → conditional. Any false → not_applicable, or window_closed if only a 5-day window failed. Transactions occurring on or after **2028-01-01** → `unsupported` (mechanism in force one year from 1 Jan 2027, review pending) | floor(85% net), cap ₹25,000 |
| `R2027.post_report_reversal` | R2027 transactions with occurredAt > reportedToBankAt | likely (76O) | amount of those transactions |
| `R2017.bank_waiver` / `R2027.bank_waiver` | always, when any non-zero-liability outcome exists for that regime | `guidance` (para 9 / 76P discretionary) | none |
| `freeze_restoration` | always | `guidance`. Report to 1930/NCRP; frozen funds may be restored via the I4C Money Restoration Module (needs the 14-digit acknowledgement). Small amounts may be restored without a court order per MHA SOP (press-reported, not verified) | none |
| `ombudsman` | always | `guidance`. RBI Integrated Ombudsman after the bank's response or deadline (waiting periods not verified) | none |

- **fault = unknown**: emit the branches for bank, third_party and customer as applicable, each `conditional` with condition "Fault classification (the bank decides, 76K)" `met: null`, and add gap `missing.fault`.
- **bankCategory = unknown**: regulated pathways are still computed but `conditional`, with gap `missing.bankCategory`. A non-commercial category gives normal statuses with `citeVerified: false`.
- **holderType = other** under R2027 customer fault: compensation is `not_applicable`.
- **Never output a definitive "nothing can be done".** `freeze_restoration` and `ombudsman` are always present.

## Gap IDs
**Missing:**

| Gap id | Raised when |
|---|---|
| `missing.reportedToBankAt` | always, if absent |
| `missing.reportedToNcrpAt` | always, if absent |
| `missing.ncrpAckNumber` | NCRP reported but no acknowledgement |
| `missing.bankAlertAt` | R2017 third-party or unknown fault, and the alert is absent |
| `missing.accountType` | needed for an R2017 limited-liability outcome |
| `missing.bankCategory` | bank category unknown |
| `missing.fault` | fault unknown |
| `missing.holderType` | R2027 customer or unknown fault, holder unknown |
| `missing.compensationUsedBefore` | R2027 customer or unknown fault, value unknown |

**Conflicts:**

| Gap id | Raised when |
|---|---|
| `conflict.report_before_txn` | bank report earlier than the earliest transaction |
| `conflict.ncrp_before_txn` | NCRP report earlier than the earliest transaction |
| `conflict.alert_before_txn` | alert earlier than its transaction |
| `conflict.recovered_exceeds_loss` | recovered amount exceeds total loss |
| `conflict.duplicate_txn` | duplicate transaction id |
| `invalid.amount` | amount ≤ 0 or non-integer |

Any conflict or invalid input makes affected computed pathways `conditional` rather than throwing.

## Counterfactuals
- `simulate(base, patch, asOf)` returns an `Assessment` with `hypothetical: true` and a list of pathway status/amount changes.
- `base` is never mutated.
