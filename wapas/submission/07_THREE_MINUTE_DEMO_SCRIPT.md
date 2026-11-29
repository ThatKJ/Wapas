# Three-minute demo script (final)

One victim, one journey. Every outcome on screen is computed by the engine from the facts shown. Both cases are **synthetic and labelled**; no real person, bank record or recovery is shown.

**Record on:** the deployed URL `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/?_cb=DEMO_TIMESTAMP` **after** the approved redeploy (`docs/RELEASE_RUNBOOK.md`). Until then, record the local preview (`python3 scripts/dev_server.py 8766`) and say "local build" in the caption. Phone viewport 390×844 for the first half; desktop for the signature moment.

## 15-second explanation

> When UPI money is stolen, the 1930 helpline can freeze it — but then victims are on their own with rules, deadlines and bank replies. Wapas turns one sentence like "I lost 10k yesterday" into an immediate, rule-based recovery plan, and tells you when your evidence disagrees in a way that changes what you can claim.

## 30-second elevator pitch

> Parliament data reported for FY25 counts 12.64 lakh UPI fraud incidents and ₹981 crore lost. Reporting fast to 1930 is what makes freezes possible; what happens next — the bank's liability rules, working-day windows, written complaints, the Ombudsman — is where people give up. Wapas is a free, bilingual recovery companion. You type what happened in your own words; it shows the next step at once and asks only questions that change the outcome. Its deterministic engine encodes the RBI rules with paragraph citations, compares every piece of evidence, and flags only the conflicts that matter. It never asks for your OTP, never files anything for you, and never promises money back.

## Timed script (2:55)

| Time | Screen | Narration |
|---|---|---|
| 0:00–0:12 | Landing on a phone | "Riya approved a fake 'refund' request. ₹10,000 gone. She types what anyone would type." |
| 0:12–0:30 | Types `I lost 10k yesterday bro help me.` → **Get my plan** | "Before a single question, Wapas shows the one thing that matters now: report to 1930, with a call button. It read '10k' and 'yesterday', but it shows them for Riya to confirm instead of assuming." |
| 0:30–0:50 | Answers: Not yet → Not yet → **Yes, that's right** (₹10,000) → time → **How did the money go?** → "I made the payment myself" → SBI | "Six short answers, most of them one tap, in order of urgency. It asks what happened, not whose fault it was — and it says it will never ask for an OTP. A date she can't remember stays unknown; nothing is invented." |
| 0:50–1:02 | **Your recovery** home | "Now it's a recovery home: one next step, the rest of her list, and the dates she must meet in plain words. Anything new — a bank reply, money back, another payment — goes in here." |
| 1:02–1:12 | Tap **हिन्दी**, then back | "Everything works in Hindi too, because the people hit hardest aren't always reading English." |
| 1:12–1:22 | Desktop: landing → **See a conflict change the plan** | "Here is a case a few days on — same kind of fraud, labelled synthetic. A second ₹6,000 went the next morning, and the bank's complaint receipt has arrived." |
| 1:22–1:50 | **Check my evidence**: the *Reported to bank* card | "Riya says she called the bank at 9:20 that night. The bank's receipt says 2 pm the next day. Wapas runs the rules both ways. If 9:20 is right, the ₹6,000 taken after her report is the bank's loss — RBI's 2017 rules, paragraph 7(i). If 2 pm is right, it isn't. That conflict changes what she can claim." |
| 1:50–2:00 | The *Amount* card | "The ₹18,400-versus-₹20,000 mismatch is flagged too — but it changes nothing, so Wapas says so. It separates consequential conflicts from harmless ones." |
| 2:00–2:15 | Click **Use 26 Nov, 21:20** (her call log) → **Use ₹18,400** → **Write a complaint** | "Wapas never decides which is true. Riya checks her call log and chooses. The complaint draft unlocks, quotes her report time, lists the ₹6,000 debited after it and cites the paragraph. She reviews and sends it herself." |
| 2:15–2:22 | Overview → **Case updates** | "Every resolution is recorded, with what changed and when." |
| 2:22–2:40 | Architecture slide | "On AWS: API Gateway and one Lambda serve the app and API; DynamoDB stores saved cases with conditional writes so two edits can't overwrite each other; S3 keeps evidence for one day. The rule engine also runs in the browser, so screenshots stay on the phone. Bedrock and Transcribe were denied on our account — every AI step has a working manual fallback." |
| 2:40–2:52 | Evidence slide | "169 engine tests, 27 independent holdout cases, a 19-check security red team, 60 guided-journey checks on desktop and mobile. Twenty friends gave informal positive feedback; a structured five-user test is ready to run." |
| 2:52–2:55 | Closing card | "Wapas. Tell us what happened — we'll help you take it back. Administrative help, not legal advice. The bank decides." |

### On-screen rules

- Keep "Synthetic demo case — not real data" visible during the signature segment.
- Never say Wapas recovers money, confirms liability, or files anything.
- Name the paragraph only where the screen shows it (para 7(i) appears in the draft's citation).
- If recording before redeploy, caption "Local build of commit <final SHA>".

## Two-minute live challenge (finals)

Hand a judge a phone with the app open and say: "Type what happened, any way you like." Then:

1. Whatever they type, point to "Do this now" before any question (it is always the 1930 step until they say they've reported).
2. If they include an amount like "5k" or "2 lakh", show it offered for confirmation; if they give two amounts, show that Wapas asks which one.
3. Ask them to tap "I don't remember" for the date and show that no deadline is invented.
4. Open **See a conflict change the plan** and let the judge pick either report time; the plan, draft and history change according to their choice.

Do not script the judge's words. If an input isn't understood, say so: Wapas falls back to plain questions by design.

## Physical evidence kit

`demo/demo-kit.html` prints a synthetic case summary, SMS and acknowledgements, all marked SYNTHETIC. For the live challenge, any bank message containing a date and time (for example `Your complaint has been registered on 27-11-2026 14:00`) can be pasted into **Check my evidence** with the source "Bank complaint receipt"; its time becomes an unconfirmed "Reported to bank" value.

## Prototype evolution

Real screenshots in `wapas/artifacts/release/`: `before-10k-mobile.png` (guided flow as of `be12bcf`), `after-10k-mobile.png`, `after-recovery-home-desktop.png`, `after-home-mobile-hindi.png`, `signature-conflict-desktop.png`. Earlier stages are in `demo/evolution.html`.
