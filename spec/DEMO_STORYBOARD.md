# 3-minute demo (live. A recorded backup video is shown only if the network fails, and we say so)

| t | On screen | Input | Computed | Line |
|---|---|---|---|---|
| 0:00–0:15 | SMS: "₹18,500 debited" (SAMPLE) | — | — | "Riya just lost ₹18,500 to a fake KYC call. 12.6 lakh UPI frauds were reported last year (A-001). What she does in the next few days decides what comes back." |
| 0:15–0:30 | Act Now screen | Taps "Called 1930", "Blocked in app" | Timestamps saved | "Wapas starts with action, not forms: 1930 and her bank first. Those timestamps become legal evidence." |
| 0:30–0:55 | Upload → Confirm | Screenshot (SAMPLE) | UTR, amount, time (Bedrock). Image deleted | "AI reads the screenshot. She confirms every field. The AI never decides." |
| 0:55–1:40 | **Recovery Timeline** | Answers "Shared OTP? Yes". Then **drags the bank-report pin from day 2 to day 6** | Verdict flips: "Likely eligible up to ₹15,725" → "Not eligible for compensation: reported day 6 > 5 (76T)". Other paths stay visible | "Every day matters, and Wapas shows exactly how. Same facts, one day later, ₹15,725 of eligibility gone. Not a guess: RBI paragraph 76T, here." |
| 1:40–2:00 | Regime toggle + "Why?" sheet | Toggle "before 1 Jan 2027" | 2017 verdict: customer-fault case → freeze path; trace shown | "Today, the 2017 rules apply. From 1 January, 15 days from now, new RBI rights begin. Wapas runs both, chosen by the transaction date." |
| 2:00–2:20 | Gaps → Case Packet PDF | Tap | Packet with paragraph-cited complaint, NCRP sheet, SHA-256 evidence index; reminders scheduled | "In under five minutes: a complete, correctly-timed case, with deadlines in her calendar." |
| 2:20–2:40 | Architecture strip + `/tests` page | Run tests | 50+ cases green | "Deterministic rules with public test cases. AWS: Lambda, DynamoDB, S3, EventBridge Scheduler timing every legal deadline, Bedrock in Mumbai." |
| 2:40–3:00 | Close | — | — | "Pilot: [real measured number, or omit]. Fraud ho gaya? **Wapas.**" |

**Failure handling:**
- Extraction fails: say "the AI couldn't read it, and that's why manual entry exists", then type it in.
- Network fails: the timeline still runs locally (the engine is in the browser).
- Never fake a live interaction.
