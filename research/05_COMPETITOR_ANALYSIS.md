# 05 — Competitor analysis

Saturation is an **estimated proxy** from public search, not a count of actual competition entries. Archetype saturation is in `agent_outputs/B.md`. Search depth: about 8 red-team searches plus lane B. A competitor we didn't find may still exist.

## C01 Wapas: nearest solutions
| Existing solution | Target user | Main capability | Strength | Limitation | Overlap | Wapas differentiation | Source |
|---|---|---|---|---|---|---|---|
| 1930 helpline / NCRP / CFCFRMS | Fraud victims | Report; freeze funds in mule accounts | Official; real freezes (₹11,158 cr) | Doesn't tell victims their bank-side rights, deadlines or compensation eligibility | Reporting step | Wapas *routes* to 1930/NCRP (needed for 76T eligibility) and covers the bank, Ombudsman and restoration legs | X-005, X-007 |
| I4C Money Restoration Module | Victims with frozen funds | Online restoration request | Official, under ₹50k without a court order | Needs the 14-digit acknowledgement. Only for frozen funds | Post-freeze step | Wapas tracks the acknowledgement and tells the user when and how to apply | X-007 |
| Chakshu (Sanchar Saathi) | Recipients of suspicious communication | Report suspected fraud | Official | No per-case feedback | Low | Wapas covers post-loss recovery, not pre-loss reporting | B-011 |
| Bank apps "report fraud" | Bank customers | Raise a ticket | Direct to the decision-maker | No rights statement. Bank is the counterparty | Medium | Independent rights computation citing the RBI paragraph. Bank's 45-day clock tracked | X-004 |
| Police chatbots (Surat Cyber Mitra, Bhandara Cyber Bot) | Local victims | Guidance, report routing | Police-backed, WhatsApp reach | Local. No bank letter. No liability computation found | Guidance layer | Regime-aware computation plus generated complaint | R-005 |
| Explainer blogs (Paytm, Moneyview, RTI Wiki, press) | General public | Static guidance, worked examples | SEO reach | Static and sometimes inconsistent. No per-case dates | Information | Per-case verdict and clocks from the victim's own dates | R-001, R-004 |
| CyberBridge AI (GitHub page) | Victims | Claims to link reports to banks and police | — | Self-published, unverified | Possibly high | Treat as a possible similar student project. Wapas's edge is the verified statute engine plus golden tests | R-006 |

**Nearest three:** 1930/NCRP, bank-app fraud reporting, police chatbots.
- **What they solve:** intake and freezing.
- **What they don't:** they don't tell a victim which rights apply on *their* dates, what they're owed, or what the bank owes them by when. They don't produce a paragraph-cited complaint or track escalation.

## C02 Atka: nearest three
1. NPCI BASE "Aadhaar mapped status" (official, OTP) (R-003).
2. PFMS "Know Your Payment" (official) (R-003).
3. Buddy4Study / RTI Wiki guides (static).

The official tools already return the failure cause. Atka's remaining value is the fix-letter plus cross-script name match. The gap is thin, and that's why it ranks third.

## C03 Hisaab: nearest three
1. Employer-side attendance and wage apps: WorkPe, HajariBook, The Hajiri App (R-007).
2. GigSaathi and Dhiyo voice employer-review projects (R-008).
3. NGO and labour-office paper diaries.

None is a worker-owned ledger that produces a claim packet. The gap is real, but adoption is the problem.
