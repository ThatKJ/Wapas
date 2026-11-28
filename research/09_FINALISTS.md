# 09 — Finalist dossiers (post red-team revision)

---
## F1 · C01 **Wapas** (वापस): "Your rights, your deadlines, your complaint, in the first 5 minutes after a fraud."

1. **Problem.** In the first days after a UPI or net-banking fraud, victims don't know which rights apply to their dates. They miss the 5-day windows and file incomplete complaints. Money that 1930 could have frozen gets withdrawn.
2. **Evidence.**
   - 12.64 lakh UPI fraud incidents and ₹981 cr in FY25 (A-001).
   - 65.89 lakh NCRP financial-fraud complaints in 2021-25 (X-006).
   - Prompt reporting froze ₹11,158 cr (X-005).
   - From 1 Jan 2027, compensation for "negligent" victims depends on reporting to *both* 1930/NCRP and the bank within 5 calendar days (X-004, primary).
3. **Existing solutions and gap.** See `05`. Intake and freezing exist. Per-case rights computation and a paragraph-cited complaint do not (R-001, R-004).
4. **Core mechanism.** A **regime-aware statute-as-code engine**. Rule packs are versioned by effective date (2017 circular / 2026 Directions per bank type). It turns facts into a verdict, paragraph citations, a ₹ amount and deadlines. It is deterministic, unit-tested, and has no LLM in the decision.
5. **USP.** It is the only tool found that tells a victim, from their own timestamps, what they are owed, by whom, by when, and why (with the paragraph).
6. **Signature feature: the Rights Clock.**
   - The user uploads a txn screenshot. The fields are confirmed, and a live screen appears showing the verdict, a ₹ figure, and three countdowns: report window, bank's 45-day duty, Ombudsman escalation.
   - A one-tap complaint PDF cites the RBI paragraphs.
7. **Supporting features.**
   - 1930/NCRP field sheet (copy-ready).
   - Restoration guide (under ₹50k needs no court order, X-007).
   - `.ics` + email reminders.
   - Hindi/English.
   - Delete-my-case.
   - **Public golden-test table** (about 20 cases).
8. **User journey (before → after).**
   - *Before:* panic. Googles blogs, calls 1930, visits the branch the next day, gets a verbal reply, and never learns about the compensation route or the bank's 45-day duty.
   - *After:* within 5 minutes they have 1930 done (with acknowledgement saved), a complaint emailed to the bank citing paras 76M/76T, deadlines in their calendar, and an escalation letter auto-prepared for day 46.
9. **AWS.** CloudFront+S3 SPA → Lambda (HTTP API) → Bedrock Nova Lite (field extraction only) → rule engine → DynamoDB (TTL) + S3 (images deleted after extraction) → EventBridge Scheduler → SES/`.ics`. See `06`.
10. **Data.**
    - Primary RBI texts are already extracted (`spikes/`).
    - The MHA SOP still needs a first-hand read.
    - Demo screenshots are synthetic and labelled. No external API is needed.
11. **Difficulty.** Medium. The hard parts are correct rule encoding and robust screenshot extraction across UPI apps.
12. **Measurable impact (targets, not results).**
    - Time to a complete complaint: from hours to days (baseline to be measured) down to under 10 minutes.
    - Share of test cases where the user's report lands inside the 5-day window.
    - Extraction field accuracy on a labelled synthetic set (target ≥ 95% after user confirmation).
13. **Validation.** See `11` §Validation. The protocol is a timed task with 5 peers using the existing method versus Wapas, plus a review of 20 golden cases by a law student or bank-ops person *if the team has one*. No one is contacted without authorization.
14. **Privacy.**
    - Images are deleted after extraction.
    - No Aadhaar, card number or OTP is collected.
    - Magic-link cases, TTL of 30 days, and a DPDP-style consent line.
15. **Failure handling.**
    - If AI extraction is wrong, the user confirms every field.
    - If Bedrock is down, manual form entry.
    - If Wi-Fi fails, the engine also runs client-side.
    - If email fails, `.ics` reminders.
16. **Demo storyboard.** See `12`.
17. **Judge Q&A.** See `12`.
18. **MVP (P0).**
    - Upload or manual entry, then the verdict.
    - Both regimes (commercial banks; other bank types cited by direction name).
    - Complaint PDF, NCRP sheet, `.ics`, Hindi toggle, golden tests page.
19. **Stretch.**
    - Hindi voice intake (Transcribe).
    - Escalation letters (Ombudsman).
    - Family-delegate mode (C31).
    - RTI/RTS rule packs post-finals (C09/C10).
20. **Score.** Base 85 rubric, risk 6, adjusted 79. Pessimistic 64, optimistic 88.
21. **Why it could lose.**
    - Judges see it as a "letter generator".
    - The new rights only start 1 Jan 2027, so the "₹25k" headline doesn't apply to today's victims.
    - A wrong verdict means legal-advice risk.
    - Email reach for low-literacy users is weak.

---
## F2 · C03 **Hisaab**: "A wage diary that speaks your language and stands up in a claim."
- **Mechanism.** A Hindi voice log feeds the Transcribe→Nova normaliser, which writes to an append-only hashed ledger. That ledger is checked against one state's minimum-wage table and produces a Code on Wages claim packet.
- **Revision applied.** Hindi only, offline-first PWA, one state, no employer link.
- **Signature.** Speak "aaj 9 ghante kaam, 400 mile". At month end the app shows ₹ owed against minimum wage, and a dated claim PDF.
- **Score.** 70 rubric, risk 11, adjusted 59 (pessimistic 50, optimistic 72).
- **Why it could win.** Low cliché, high Bharat-impact story, no competitor found (R-007, R-008).
- **Why it could lose.**
  - Adoption and the evidential weight of a self-recorded log are unproven.
  - Live voice in a noisy hall is fragile.
  - No national ₹ figure.
  - Min-wage data is fragmented.

## F3 · C02 **Atka**: "Why your scholarship didn't arrive, and the exact letter that fixes it."
- **Mechanism (revised per red team).** It no longer OCRs Aadhaar. The input is the PFMS/BASE status text. A failure taxonomy maps that status to the fix, and the app pre-fills the bank mapper/seeding letter plus the institute verification request. Cross-script name match (Devanagari↔Latin) handles name mismatch.
- **Score.** 67 rubric, risk 8, adjusted 59 (pessimistic 49, optimistic 70).
- **Why it could win.** It directly matches the official example "scholarship schemes", and IIT judges relate to students.
- **Why it could lose.** The official NPCI BASE and PFMS tools already give the cause (R-003), so the gap is thin and risks the "aggregation" gate.
