# Wapas: Product Spec (FROZEN v1.0, 2026-11-28)

**Positioning:** An independent recovery companion for digital-fraud victims. *Act first, then understand your rights, then file a complete case, then never miss a deadline.* Not a government service and not a lawyer. It never guarantees money back.

**Primary persona.** Riya, 21, a student in Pune, uses UPI on a mid-range Android phone. She is comfortable in Hindi and English. She lost ₹18,500 to a "KYC update" scam and is panicking.
**Secondary persona.** Her father in Nashik, Marathi/Hindi speaker, lower digital literacy. He is often the actual victim, and Riya acts as **helper**.

## Core journey (the order is deliberate, per regulatory priority)
1. **Act Now (0–60 s, before anything else).** Tap-to-call 1930. "Block UPI/card in your bank app" steps for 10 major banks. Link to cybercrime.gov.in. The app records *when* each was done, because those timestamps drive the rights computation. No upload and no eligibility talk come first.
2. **Tell us what happened.** Upload a screenshot or SMS, speak in Hindi (P1), or type. AI extracts the fields and the user confirms every one.
3. **Recovery Timeline (signature).** The case is drawn as a timeline: transaction, bank alert, 1930 report, bank report. Legal windows appear as coloured bands for the applicable regime. The verdict, ₹ figures and the next deadline sit at the top. **Drag any event and the engine recomputes live**, showing what changes and why, each with an RBI paragraph.
4. **Evidence gaps.** A deterministic checklist covers the 14-digit NCRP acknowledgement, UTR, bank complaint reference, alert SMS timestamp and screenshots. Each gap shows its consequence (e.g. "Without the NCRP acknowledgement you cannot use the I4C restoration module").
5. **Case Packet.** A one-tap PDF with the bank complaint citing the applicable paragraphs, an NCRP field sheet, an evidence index with SHA-256 hashes, and the timeline.
6. **Follow-through.** Reminders for the bank's response deadline (45 days under 2027 rules, 90 days under 2017), escalation steps, and a **bank-reply analyser** (P1). Paste the bank's reply and it classifies the reply and gives the next step.

## Features and priorities
| Pri | Feature | Why |
|---|---|---|
| P0 | Act Now screen with timestamp capture | Regulatory priority; preserves rights |
| P0 | Intake: screenshot (Bedrock) or manual, field confirmation | Evidence understanding |
| P0 | Versioned rule engine: 2017 + 2027 regimes, bank categories, decision trace | Core correctness |
| P0 | **Recovery Timeline with what-if drag** | Signature |
| P0 | Evidence-gap detector (rules) | Turns verdict into action |
| P0 | Case Packet PDF with hash index | Ready-to-file artifact |
| P0 | Deadline reminders (EventBridge Scheduler → email) plus `.ics` | Event-driven follow-through |
| P0 | Hindi + English UI (Hindi-first copy, not machine translation) | Bharat inclusion |
| P1 | Hindi voice intake (Transcribe hi-IN) | Accessibility |
| P1 | Consent-based helper mode (scoped share link, revocable) | Adoption for low-literacy victims |
| P1 | Bank-reply analyser (classify reply, then next step: demand 76S reasons, Ombudsman) | Closes the loop |
| P1 | Evidence reconciliation (screenshot vs SMS vs statement: amount, time, UTR conflicts) | Catches errors before filing |
| P1 | Public `/tests` page that runs the golden cases in the browser | Judge-verifiable correctness |
| P2 | Marathi UI, Ombudsman complaint PDF, high-contrast mode | Polish |
| Finals | Timed peer pilot, I4C restoration SOP pack (after first-hand read), regional voice | Depth |

**Non-goals:** chatbot UI, fraud detection or prevention, contacting banks or police on the user's behalf, storing raw screenshots, any legal guarantee.
