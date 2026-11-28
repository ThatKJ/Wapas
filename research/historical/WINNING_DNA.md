# Historical teardown and winning DNA

**Sample.**
- 10 competitions or editions were examined.
- About 13 verified winning projects were identified.
- Only **1 deep teardown** has public artifacts (BimaSathi).
- 5 more winners have article-level detail only.
- **No previous edition of Campus to Cloud exists.** Techfest 2025 hackathon winners had no AWS or tech details (CtrlAltWin, Pune). They are not comparable.
- **No non-winning entries** with comparable artifacts were found, so survivorship bias is unresolved. The SocraticDev repo README says "backend is not hosted right now… requires heavy compute", but it is not verified as the winning team's repo, so it is weak evidence at best.
- The sample falls short of the brief's target (about 20 winners, 6–8 teardowns). Further searches returned names without artifacts, so the decision value of more searching was low.

## Deep teardown: BimaSathi (AWS AI for Bharat, 1st Student Track, H-002, H-003)

| Aspect | Finding |
|---|---|
| Problem | PMFBY farmers failing to complete crop-insurance claims under deadline pressure after a loss |
| Key insight | The farmer's real blocker is the **claim workflow itself** (forms, evidence, deadlines, appeals), not information. It meets the farmer on WhatsApp and voice in 7 languages |
| Signature | A conversation produces verified evidence, which produces an insurer-ready claim pack on the **real insurer PDF forms** (SBI, ICICI Lombard) |
| Supporting | SHA-256 tamper hashes, GPS validation, a deadline engine (hourly EventBridge scan sending reminders at 48/24/6/1 h), an appeal generator, and a CSC operator dashboard for assisted filing |
| AWS | Wide but purposeful: Bedrock Nova Pro, Rekognition, Transcribe, Polly, Textract, Lambda ×14, Step Functions, DynamoDB, S3, Cognito, EventBridge, all on SAM IaC |
| Effort | Repo was created 27 Feb and last pushed 9 Mar 2026: about 10 days, 4 people, 12 commits. No real test suite. Debug logs were committed. **Breadth was favoured over polish** |
| Non-AWS dependency | Twilio WhatsApp/Verify (paid). That isn't open to us under Free Tier with zero spend |
| Why it may have won | Documented: "helping farmers successfully complete claims processes during periods of loss" (H-001). Observable: an end-to-end workflow with real artifacts, vernacular voice, and an assisted channel. Inferred: the deadline + evidence + appeal combination looked like a "complete product" |

## Winning DNA (classified)

| # | Pattern | Class | Strategy change for us |
|---|---|---|---|
| 1 | **Complete a painful official workflow end to end, ending in a real artifact** (claim pack, appeal), not advice | Competition-specific, strong (BimaSathi; also matches the AIdeas "execution" emphasis in D-002) | P0 must end in the user holding a *filed-ready* artifact on the real format, plus a tracked next step |
| 2 | **Linguistic and cultural inclusion is a stated tipping factor** ("not simple translation", "accessibility over complexity") | Weak-to-strong recurring (3 of 6 AI for Bharat winners, H-001) | Hindi plus one regional language as a **first-class** path (voice intake via Transcribe, Hindi-native copy), not a translate toggle |
| 3 | **Assisted channel for low-literacy users** (CSC operator dashboard) | Competition-specific (BimaSathi) | Add a "helper mode": a family member, cyber-cell desk or bank help desk files for the victim. This answers the adoption question |
| 4 | **Serverless multi-service AWS with IaC is table stakes.** Winners used 6–12 services | Strong recurring within AI for Bharat | Keep services purposeful (about 6–7) and present the event-driven deadline machinery as the AWS story. Service count alone won't differentiate |
| 5 | **A twist on how AI is used beats "AI answers"** (Socratic rather than passive help, cultural adaptation rather than translation) | Weak recurring, inference | Position as "rules decide, AI only reads". Make the deterministic, testable verdict the twist |
| 6 | Winners target underserved users. A non-public prototype was a recurring gap | Prior evidence (D-002) | Keep the URL public, stable and cheap through 17 Dec |
| ✗ | Counterexample: technical depth alone doesn't carry it. The agri winner was praised for accessibility over complexity. No hard counterexample of a complex project losing was found | Inferred | Don't add ML or graphs for show |

## Blueprint: what a winning entry here looks like
- One painful, deadline-bound **official process**.
- A vernacular, accessible entry path, including an assisted mode.
- A deterministic core that produces a **real, submit-ready artifact**.
- An event-driven follow-through (deadlines, escalation).
- Evidence integrity.
- 6–7 purposeful AWS services on IaC.
- A public live URL.
- A 3-minute arc that runs loss → artifact → tracked outcome.
