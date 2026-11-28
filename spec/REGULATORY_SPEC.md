# Regulatory spec (sources read first-hand unless marked)

## Regime selection
- Regime is picked **by transaction date** (directions para 3(2): applies to EBTs on/after the effective date).
- `txn_date < 2027-01-01` → **R2017** (RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18, X-010; now consolidated in the RBC Directions).
- `txn_date ≥ 2027-01-01` → **R2027** (RBI RBC Third Amendment Directions 2026, issued 24 Jun 2026, X-003/X-004/X-011).
- Bank categories: commercial, SFB, payments, LAB, RRB, UCB and RCB each have parallel directions (X-003). Cite the direction by bank type. Paragraph numbers are verified for **commercial banks only**; others show "para numbering per your bank type's directions".

## Fault classes (user-declared; the bank decides, 76K burden on bank)
- `BANK`: bank deficiency (4(20B)).
- `THIRD_PARTY`: intermediary deficiency, e.g. TPAP/PG/telecom.
- `CUSTOMER`: credentials shared, intentionally or not (4(20C)).
- `UNSURE`: the engine shows all branches side by side. This is the default.

## Rules
| ID | Regime | Condition | Outcome | Cite |
|---|---|---|---|---|
| R17-1 | 2017 | BANK fault | Zero liability, irrespective of reporting | para 6(a) |
| R17-2 | 2017 | THIRD_PARTY, reported ≤3 **working days from receipt of bank alert** | Zero liability | para 6(b) |
| R17-3 | 2017 | THIRD_PARTY, 4–7 working days | Liability = min(txn value, Table 1 cap: ₹5k BSBD / ₹10k other SB, PPI, MSME CA, CA ≤₹25L, CC ≤₹5L / ₹25k others) | para 7(ii), Table 1 |
| R17-4 | 2017 | THIRD_PARTY, >7 working days | Per bank's board policy | para 7(iii) |
| R17-5 | 2017 | CUSTOMER fault | Customer bears loss until reported. Bank bears loss after reporting | para 7(i) |
| R17-6 | 2017 | Any reported case | Shadow reversal ≤10 working days of notification. Resolution ≤90 days | paras 9, 10 |
| R27-1 | 2027 | BANK fault | Zero liability + reversal, reported or not | 76L |
| R27-2 | 2027 | THIRD_PARTY, reported to bank ≤5 **calendar** days from occurrence | Zero liability + reversal | 76M |
| R27-3 | 2027 | THIRD_PARTY, >5 days | Per bank policy | 76M |
| R27-4 | 2027 | CUSTOMER fault, individual or sole proprietor, gross loss ≤₹50,000, reported to **NCRP/1930 AND bank** ≤5 calendar days, compensation not used before, bona fide | **Eligible for** min(85% × (gross − recoveries), ₹25,000), once per lifetime | 76N, 76T(1) |
| R27-5 | 2027 | Any | Bank response ≤45 days (domestic) / 60 (cross-border). Reversal value-dated. Rejection must state reasons. Loss after reporting borne by bank | 76Q, 76R, 76S, 76O |
| R27-6 | 2027 | Credit card | Shadow reversal ≤5 calendar days | 76Q (CC) |

## Representation
Rule packs are JSON, versioned, with no code in the rules:
```json
{"pack":"R2027-CB","effective_from":"2027-01-01","effective_to":null,"source":"RBI RBC (CB) 3rd Amend. Dir. 2026",
 "rules":[{"id":"R27-4","when":{"all":[{"fault":"CUSTOMER"},{"lte":["gross_loss",50000]},{"lte":["days_to_bank",5]},
  {"lte":["days_to_ncrp",5]},{"eq":["comp_used_before",false]},{"in":["holder_type",["individual","sole_prop"]]}]},
  "then":{"status":"COMPENSATION_ELIGIBLE","amount":"min(0.85*max(gross_loss-recovered,0),25000)"},
  "cite":"76T(1)","plain_hi":"…","plain_en":"…"}]}
```
- An interpreter in Python (Lambda) and TypeScript (browser) evaluates the **same JSON**. One shared fixture suite runs against both implementations.
- Money is integer paise. Compensation is rounded **down** to the rupee (rounding rule not specified by RBI, so the conservative choice is flagged in the UI).

## Wording guardrails (enforced by copy review + tests)
- Use "Likely eligible", "the bank decides", "based on the dates you entered". Never "you will get".
- **Missing a 5-day window never means "nothing can be done".** Always show remaining paths:
  - The bank's discretionary waiver (76P / para 9).
  - The 1930 freeze and restoration.
  - Police/NCRP case.
  - RBI Ombudsman after the bank's response or deadline.
  - Consumer forum.
- Act Now always comes first, regardless of eligibility.

## Not verified first-hand (show as "verify", not rules)
- MHA SOP (restoration of frozen sums under ₹50k without court order) and I4C Money Restoration Module (X-007, press only). Shown as **guidance with source link**, never computed.
- RBI Integrated Ombudsman Scheme 2026 waiting periods (D-010).
- Paragraph numbering in the consolidated RBC Directions for R2017 (cite the 2017 circular + "as consolidated").
- **Re-check before submit:** no RBI deferral of 1 Jan 2027.
