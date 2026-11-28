# 12 — Judge preparation (Wapas)

## 3-minute storyboard (same script for the video and the live demo)
| Time | Screen | Line |
|---|---|---|
| 0:00–0:20 | Phone: a "₹12,000 debited" SMS | "India logged 12.6 lakh UPI frauds last year (A-001). For a victim, the next 5 days decide whether the money comes back." |
| 0:20–0:40 | Wapas home → upload screenshot | "Riya, a student in Pune, uploads her payment screenshot. No login." |
| 0:40–1:10 | Fields confirmed → **Rights Clock** | "In seconds: UTR, amount, time. The engine applies the RBI rules for *her* dates. Verdict, the rupees at stake, and three clocks: report-by deadline, the date the bank must resolve by (90 days under 2017 rules, 45 from 2027), escalation date." |
| 1:10–1:40 | Tap → complaint PDF citing paras + NCRP field sheet + calendar | "A complete, paragraph-cited complaint to her bank. The 1930 form, pre-filled. Deadlines in her calendar." |
| 1:40–2:10 | **Regime toggle**: same case, date moved to Jan 2027 | "On 1 January, 15 days from now, the rules change. Even if she shared an OTP, she can get 85% back, up to ₹25,000. But only if she reported to *both* 1930 and the bank within 5 days. Watch the verdict flip." |
| 2:10–2:35 | Architecture strip (one line) + golden tests page | "The decisions come from rules, not AI: 20 public test cases, each citing the RBI paragraph. AI only reads the screenshot. Serverless on AWS: Lambda, DynamoDB, S3, EventBridge Scheduler for every legal deadline, Bedrock in India." |
| 2:35–3:00 | Impact line | "Pilot target: from hours of confusion to a complete complaint in under 10 minutes. Wapas means *back*." |

**Live-demo safeguards:**
- A pre-loaded case and a manual-entry form.
- An offline copy of the engine.
- A 2-minute demo schedule to show a reminder firing.
- A phone hotspot.

## Five hard questions
1. **"The new rules start in January. Who does this help today?"** Every victim today. Pre-2027 transactions get the 2017 circular verdict (zero liability for unauthorised transactions reported within 3 working days), plus the 1930 freeze and I4C restoration path, where under ₹50k needs no court order (X-007). From 1 Jan the engine switches automatically by transaction date. We built for the law as it is *and* as it will be.
2. **"Isn't this just a letter generator / ChatGPT wrapper?"** No. The verdict comes from a deterministic, versioned rule engine with public test cases that each cite an RBI paragraph. Turn the AI off and the product still works with manual entry. AI only reads the screenshot, and the user confirms every field.
3. **"What if your verdict is wrong? Legal liability?"** We state the rule and paragraph and say "the bank decides". Under 76K the burden of proof is on the bank, and under 76S a rejection must carry reasons. Wapas makes victims file correctly and on time. It never tells them to skip 1930 or the bank.
4. **"Why AWS?"** Every case creates real legal deadlines. EventBridge Scheduler gives durable one-time timers per case without a server. S3 with a 1-day lifecycle gives evidence handling that deletes by default. Bedrock in an India region does extraction. DynamoDB TTL handles data minimisation. The cost is about $0 idle and about $1 per 1,000 cases, behind hard caps.
5. **"How do you know it helps?"** We measure what we control: time to a complete complaint, missed required actions, and rights-statement correctness against golden cases. Describe the pilot honestly, give the number of participants, and never extrapolate it to India.

**Backup questions:**
- **Privacy:** images are deleted after extraction, no Aadhaar, card number or OTP is collected, and data expires after 30 days.
- **Low-literacy users:** a Hindi UI now, and voice for the finals.
- **Banks not covered:** RBI issued parallel directions for each bank type.
- **Competitors:** 1930/NCRP do intake. Nobody computes per-case rights (R-004).

## Never say
- "World's first".
- "Guaranteed refund".
- Invented user numbers.
- "AI decides your rights".
