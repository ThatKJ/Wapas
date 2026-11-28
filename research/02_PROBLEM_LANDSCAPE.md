# 02 — Problem landscape (synthesis)

Full tables are in `agent_outputs/A.md` (17 domains), `B.md` (saturation), `D.md` (legal levers). IDs refer to `evidence.jsonl`.

## Domains investigated (18)
Scholarships/DBT, UPI/digital fraud, suburban rail, informal wages, MGNREGS, migrant/ONORC, PM-JAY/ABHA, consumer grievance, agri/mandi, MSME/GST, disability/UDID, municipal water & electricity, disaster alerts, govt documents, rental deposits, local-language access, campus admin, RTI/state public-service rights.

## Three patterns that matter (inference from the evidence)
1. **Late discovery of a fixable defect.** A record is subtly wrong (NPCI mapper, name mismatch, missing invoice) and the citizen finds out months later (A-004, A-007, B-008, X-009).
2. **Invisible legal clocks.** Citizens have time-bound rights they don't know about: RBI fraud windows, RTI, RTS, MGNREGA compensation. The clock runs out silently (D-005, D-006, D-008, D-009, X-004).
3. **No paper trail.** Examples: wages paid in cash with no contract (A-023), deposits, complaints. Disputes are lost for lack of dated evidence.

## Strongest single opportunity found: post-fraud recovery
- Scale: 12.64 lakh UPI fraud incidents and ₹981 cr in FY25 (A-001). NCRP financial-fraud complaints exceeded 65.89 lakh with over ₹55,050 cr reported in 2021-25 (X-006).
- **Speed is the lever.** CFCFRMS "saved" (froze) ₹11,158 cr across 32.8 lakh complaints by Jun 2026 (X-005). The money is held only if reporting is prompt. Restoration via the I4C module needs the 14-digit acknowledgement (X-007).
- **The rules just changed (verified primary).** The RBI directions of 24 Jun 2026, **effective 1 Jan 2027** (X-003, X-004), set these terms:
  - A 5-calendar-day zero-liability window.
  - For the first time, **compensation for "negligent" victims** (e.g. OTP shared): 85% of net loss, capped at ₹25k, for gross loss up to ₹50k, once in a lifetime, *only if reported to both 1930/NCRP and the bank within 5 days*.
  - Bank resolution within 45 days. The burden of proof is on the bank.
- Gap: Chakshu, 1930 and NCRP take reports but don't tell victims their rights or compute deadlines and entitlements. Bank apps have a "report fraud" button but no rights statement (B-011). Inference; to be confirmed by red-team competitor search.

## Evidence gaps (honest)
- No national rejection rate for NSP or PM-JAY.
- No rupee total for wage theft.
- No tenant-dispute frequency.
- No campus-admin evidence.
- Many A-lane numbers come from search summaries of Parliament/CAG pages, not the primary PDFs, so verify before using on slides.
- The "saved vs reported ≈ 15%" ratio mixes periods. Treat it as an indicator only.
