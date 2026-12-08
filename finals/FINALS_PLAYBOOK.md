# Wapas: finals playbook (Campus to Cloud × Techfest, IIT Bombay, 17 Dec 2026)

**Format:** 3-minute live demo, then 2-minute Q&A, in person, before AWS and Techfest judges.
**Rubric (same as R1):** Bharat Impact 30 · Working AWS Build 25 · Innovation 25 · Demo & Storytelling 20.
**Written:** 8 Dec 2026. Nine days left. Code changes are on branch `finals-upgrade`; see `wapas/docs/FINALS_UPGRADE_DEPLOY.md`.

---

## 1. The one-line identity (memorise it)

> **"Wapas is the 5-day clock for fraud victims. Tell it what happened, in Hindi or English, by voice or text. AI reads it, RBI rules decide it, and you get the next right action, your deadlines and a cited complaint. Before the window closes."**

Hook to open with, because no other team has it:

> "On 1 January, fifteen days from today, RBI's new rules give digital-fraud victims zero liability, or up to ₹25,000 compensation, **but only if they report to 1930 *and* their bank within 5 days.** Almost nobody knows. Wapas is that clock."

(Verified 8 Dec: the RBI 24 Jun 2026 Amendment Directions apply to EBTs on or after **1 Jan 2027**. No deferral found. Para 76T: 85% of net loss, capped at ₹25,000, gross loss up to ₹50,000, once in a lifetime, both reports within 5 days.)

---

## 2. Where we stand against the rubric

| Criterion | R1 position | Gap judges will see | What we changed or must do |
|---|---|---|---|
| **Bharat Impact (30)** | Strong problem with real stakes; Hindi toggle; helper mode | No user evidence ("20 friends, informal"). Voice and WhatsApp absent. Hindi typed input was read badly (`कल` was never read as yesterday) | ✅ Hindi/English **voice input** · ✅ **Polly read-aloud** · ✅ **WhatsApp plan share** · ✅ Hinglish/Hindi reader fixes · ⏳ **Run a timed 8–10 person test before 14 Dec** (§7). This is the cheapest big jump left |
| **Working AWS Build (25)** | Live on API Gateway, Lambda, DynamoDB, S3, CloudWatch; 56/56 live checks | "Bedrock/Transcribe denied" reads as *AWS AI not used*. Competitors show Nova, Polly and Textract | ✅ Bedrock **Nova Micro** reader + **Polly** voice, both capped and with fallbacks · ✅ IAM fixed for the APAC inference profile (likely cause of the denial) · ⏳ **Deploy and run the live checks** (owner's account) · ⏳ Show a CloudWatch dashboard and Budget alarm on stage |
| **Innovation (25)** | Deterministic RBI engine; decision-changing evidence conflict | Some judges may still call it a "letter generator" | Pitch **"AI reads, rules decide"**: Nova can only *propose* allowlisted values, and it cannot invent a right. Lead with the signature conflict (₹6,000 changes with one timestamp) |
| **Demo & Storytelling (20)** | Polished 2:55 video script | Live is riskier than video; the R1 script opens with statistics | New live script (§5) opens on the deadline hook, then voice in Hindi. Statistics come in only once. Backup video ready |

---

## 3. Who we're up against (public R1 repos; none confirmed as finalists)

About 50 public "Campus to Cloud" repos exist on GitHub. The common pattern: SAM IaC, a live URL in ap-south-1, a deterministic rules core with optional Nova Lite, English/Hindi/Marathi, "honest limits" sections, and test counts. **Our differentiation has to be explicit.**

| Team / repo | What it does | How we beat it in one sentence |
|---|---|---|
| **PayRakshak** (vishesh-017/payrakshak) | Scam-wave clustering, mule graph, "1930 Victim Recovery Desk" checklist | "A checklist tells everyone the same thing. Wapas computes *your* liability and *your* deadlines from RBI paragraphs, per transaction." |
| **SatarkAI** (RameshwariS/SatarkAI) | Investment-scam checker plus first-hour help; Textract, Nova, Translate, Polly | "They check *before* you pay. Wapas is for *after*: the 5-day window, the bank's 45-day clock, the ombudsman." |
| **ScamShield**, **Kagaz Saathi**, **FRAUDGRAPH** | Message/link checkers, mule graphs, alerts | Same line: prevention vs. recovery. We're the only one modelling the 2017 and 2027 liability regimes |
| **ClaimKavach** and other "rules engine + letter" entries | IRDAI bill audit, scholarships, etc. | Deeper: per-transaction regime switch, evidence-conflict detection that shows *which* disagreement changes money, 170+ engine tests, TS↔Python parity |

**Line to use if asked about competitors:** "Most fraud tools stop at *don't get scammed* or *call 1930*. The hard part starts after the call: the bank's rules, the windows, the written complaint. That's the part nobody automates, and it's where money is actually won or lost."

---

## 4. What past AWS-backed winners had in common, and our proof for each

Sources: AWS AI for Bharat (BimaSathi, 1st Student Track; Kisan Mitra; Content Room), AWS 10,000 AIdeas (NeuroVoice, AgriNexus, MaatriSahayak), WeMakeDevs × AWS First Commit judging notes.

| Winner pattern | Our proof on stage |
|---|---|
| A concrete underserved user, not "everyone" | "Riya, a student in Pune" (synthetic) and her parents; low-literacy users via voice and read-aloud |
| Vernacular / voice / WhatsApp channel | 🎙 Speak in Hindi → plan; 🔊 Polly reads the next step; WhatsApp plan share |
| End-to-end workflow ending in an artifact | Plan → cited complaint → evidence index → `.ics` reminders → helper link |
| "Decision support, not decision" framing | "The bank decides." Nova only proposes; the person confirms every value |
| Measured system numbers plus cost per user | 56/56 live checks, 16/16 concurrent writes, ~118 ms median; cost per case well under ₹1 (Nova Micro + Lambda + DynamoDB) |
| "Working beats polished; one flow that runs beats five that almost do" | One victim, one journey, live |

**Ways teams lose (avoid all of these):** opening with market size; no one-line identity; demoing parts that half-work; talking about stack choices; slides instead of the product; going over 3:00; no offline backup.

---

## 5. Live 3-minute script (finals version)

Phone (Chrome, mic permission already granted) mirrored to the projector. Desktop tab pre-opened on "See a conflict change the plan". **One speaker** owns the script; a second drives the device.

| Time | Screen | Say |
|---|---|---|
| 0:00–0:20 | Wapas landing on phone | The hook from §1. Then: "Riya's ₹25,000 went last night. She's panicking, and she's more comfortable in Hindi." |
| 0:20–0:45 | Tap **हिन्दी** → 🎙 **बोलकर बताएँ** → speak: *"कल रात SBI कस्टमर केयर बनकर किसी ने कॉल किया, मेरे खाते से पच्चीस हज़ार कट गए, मैंने कोई OTP नहीं दिया"* → **मेरी योजना दिखाएँ** | "She just talks. Before a single question, Wapas shows the one thing that matters: call 1930." Tap 🔊: Polly reads it aloud in Hindi |
| 0:45–1:10 | Answer the questions; point at the highlighted ₹25,000, "yesterday", SBI and "without me sharing anything" | "It read the amount, the date, the bank, and that she shared no OTP. That last one decides liability. But it only *highlights*; Riya confirms. **AI reads, rules decide.** Amazon Nova on Bedrock fills gaps; it can't invent a right." |
| 1:10–1:25 | Recovery home: dates → **Send my plan on WhatsApp** | "Her dates in plain words. And one tap sends the plan to her family on WhatsApp, because in India recovery is a family job." |
| 1:25–2:05 | Desktop: **See a conflict change the plan** → report-time card | "Days later: Riya says she called the bank at 9:20 pm. The bank's receipt says 2 pm next day. A ₹6,000 debit sits between. Wapas runs RBI's rules both ways. If 9:20 is right, that ₹6,000 is the bank's loss, paragraph 7(i). It doesn't pick a side. It shows what each one means, and waits for her." Resolve → complaint updates |
| 2:05–2:30 | Architecture strip (one slide or the README diagram) | "Serverless in Mumbai: API Gateway, Lambda, DynamoDB with conditional writes, private S3 that deletes evidence in a day, **Bedrock Nova** to read, **Polly** to speak. Every AI step is capped and has a fallback; the rules engine also runs offline in the browser." |
| 2:30–2:50 | Proof slide | "170+ engine tests, 27 holdouts, 56 of 56 live checks. *[If §7 is done:]* We tested with N people: median X minutes from first message to a complete complaint." |
| 2:50–3:00 | Close | "From 1 January, five days decide whether the money comes back. Wapas makes sure people don't lose those days. *Wapas* means *back*." |

**Rehearse to 2:45.** Hard stop at 3:00. If voice fails, type the same sentence: the reader handles it. Say "voice works on most phones; here's the typed path" and keep moving.

### If a judge wants to try it (Q&A)
Hand over the phone: "Type or say what happened, any way you like." Reader coverage now includes "25k", "do baar" (twice), "OTP nahi diya", "8,000 got debited", "कल", "15 Dec", bank names and "hacked". If something isn't read, say: "It falls back to plain questions by design. It never guesses."

---

## 6. Q&A bank: additions for the finals

0. **"What about 'digital arrest' scams? The victim paid."** RBI's 2026 directions, para 4(15A), count an approval given "under coercion or duress" as a fraudulent transaction, so the victim is in the 76N/76T compensation route, not simply "at fault". Wapas asks the question, cites the paragraph, and still never promises: the bank classifies under 76K. A payment made freely (a fake seller) is not named in 4(15A), so we show no amount there.

The 50 core answers are in `wapas/submission/final-package/06_JUDGE_Q_AND_A.md`. New ones:

1. **"You said AI isn't in the decision. Then why Bedrock at all?"** People don't write "₹25,000 on 2026-12-07 22:30". They say "kal raat 25 hazaar kat gaye". Nova turns that into proposed values. The server and the browser both drop anything outside an allowlist. Every value is shown for confirmation, and the rules compute rights from confirmed facts only. A prompt-injection test is in `backend/test_understand.py`.
2. **"Does data leave India?"** The app, DynamoDB and S3 are in ap-south-1. Nova in Mumbai runs through AWS's APAC cross-Region inference profile, so the *text of the statement* may be processed in another APAC Region. Nothing is stored by Bedrock. That's why it's optional and off by default, and why we send only the statement, never identifiers. Production path: an India-only model when one is available in-Region.
3. **"Why browser speech for voice input, not Transcribe?"** Transcribe is Paid-plan only and the rules require Free Tier. Browser speech is instant and free, the text stays editable, and a Transcribe hi-IN path is already written (`backend/voice.py`).
4. **"How is this different from PayRakshak / SatarkAI / a 1930 checklist?"** §3 line.
5. **"What breaks first?"** (Name real weaknesses; it earns credibility.)
   - The reader handles one payment at a time; multiple debits are flagged, not merged.
   - Bank discretion on "customer negligence" after day 5.
   - 76T compensation only covers frauds up to one year after 1 Jan 2027.
   - RBI amendments need a new rule-pack version; packs are versioned and fingerprinted.
6. **"RBI just proposed a Stop Switch and a Trusted Person (draft Fifth Amendment, comments due 14 Dec)?"** Our helper mode is already a scoped, read-only, revocable trusted person. If the draft is notified, the Trusted Person maps directly onto it. A Stop Switch would become step 1 in "Do this now". *(Source: MediaNama, Nov 2026. Check the RBI draft before quoting.)*
7. **"Who pays for this at scale?"** Running cost per case is far below ₹1. Natural partners: banks (fewer complaints to the ombudsman, and the 2027 rules put the burden of proof on them), state cyber cells, CSCs. The core rules engine is open.
8. **"Is it legal advice?"** No. Procedural information with citations. The person files. The bank decides.
9. **"What about the I4C Money Restoration Module?"** It restores *frozen* money after police and bank verification; under ₹50,000 needs no FIR. Wapas points people there after 1930. We don't replace official channels; we sequence them.

---

## 7. The single most valuable thing left: a real timed test (by 14 Dec)

**Ready to run:** printable case cards, the results table and the honest-reporting rules are in `wapas/docs/USER_TEST_KIT.md`. Open the app with `#study` and a local timer shows "first step shown" and "full plan ready" for each person.

Judges discount "20 friends said it's good". A small, honest, timed test is concrete Bharat-Impact evidence and costs one afternoon.

- **Who:** 8–10 people. Include at least 3 non-engineers, 2 who prefer Hindi, and 1 aged 45 or over (parents, mess staff, a security guard, with consent).
- **Task:** hand them a **synthetic** case card ("You lost ₹12,000 yesterday after a call from 'SBI'. You didn't share an OTP.") and say "Use Wapas to find out what to do."
- **Measure:**
  1. Seconds until they see "Call 1930".
  2. Minutes to a complete plan.
  3. Whether they could name their bank-reporting deadline afterwards (yes/no).
  4. One sentence of feedback.
- **Report honestly:** "n = 9, median 2 min 40 s to a full plan, 8 of 9 could state their deadline." No extrapolation. No real victim data.
- Log it in `wapas/docs/HUMAN_FEEDBACK.md` with the date and consent note. Put one line on the proof slide.

Optional extra if anyone has a contact: a 10-minute call with a college or district **cyber-cell** officer or a bank branch grievance officer. Even one sentence ("this is the information people ask us for") is gold. Never claim a partnership that doesn't exist.

---

## 8. Nine-day plan

| Date | Must happen | Owner (assign) |
|---|---|---|
| **8–9 Dec** | Review and merge `finals-upgrade`. Account owner runs the Bedrock/Polly checks and deploys (`docs/FINALS_UPGRADE_DEPLOY.md`). Re-run `verify_live.py`. Ask the Techfest **Doubt** section if Bedrock needs a Paid plan | Lead + AWS owner |
| 9–10 Dec | Rehearse the §5 script 5 times with a stopwatch. Record a **backup video** of the same flow on the deployed URL | Speaker + driver |
| 10–13 Dec | Timed user test (§7). Update the proof slide | Two members |
| 11 Dec | ~~Legal check 4(15A)~~ done and built (§10.1). Rehearse the "digital arrest" line in Q&A | Rules owner |
| 12–14 Dec | Polish: phone hotspot plan, mic permission, Chrome on the demo phone, printed synthetic case cards, one-slide architecture, one-slide proof | Everyone |
| 15 Dec | Freeze. No deploys after this. Budget alert confirmed. URL checked from mobile data | AWS owner |
| 16 Dec | Travel. Two full rehearsals at the venue if possible. Check `/health` that night | Everyone |
| **17 Dec** | Check `/health` and load the guide once on the venue network an hour before. Keep the backup video and screenshots offline on two devices | Everyone |

## 9. Demo-day risk checklist

- [ ] Live URL loads on mobile data (not only venue Wi-Fi). Phone hotspot charged.
- [ ] Mic permission granted for the site in Chrome on the demo phone. Tested in the room (noise).
- [ ] Polly and Nova on (`/health` shows `"understand": true, "speak": true`). If not, the browser voice and rules reader still work: rehearse that path too.
- [ ] `sessionStorage` cleared before going on stage (or use a fresh incognito tab).
- [ ] Backup video (≤ 3:00) on a laptop **and** a phone, offline.
- [ ] AWS Budget alarm on; no deploys after 15 Dec; the R1 commit noted for rollback.
- [ ] Every member's Builder Center and SheerID verification is done (required to *win*).
- [ ] Never say: "guaranteed refund", "AI decides", "world's first", invented user numbers.

## 10. Open items to verify (don't quote until checked)

1. ✅ **Coercion clause, RBI 2026 directions, 4(15A): verified and built.** The notified text (RBI/2026-27/167, 24 Jun 2026) defines a "fraudulent EBT" as one executed with credentials "obtained from the customer through fraudulent means" or "by granting approval under coercion or duress", and/or an unauthorised EBT (4(26B)). Those fall under 76N and are eligible for 76T compensation. A payment approved *freely* is not named. Wapas now asks how it happened ("I was threatened or forced", "I shared an OTP", "I paid myself"), cites 4(15A) on the compensation pathway, and **never shows a compensation amount for a freely approved payment**: it tells the person the bank classifies it under 76K. This is our strongest new finals line: *"From 1 January, a 'digital arrest' victim isn't just negligent in RBI's eyes. Wapas is the only tool that knows that."* No paragraph expressly gives coerced or deceived customers zero liability, so we don't claim it.
2. Cyber-fraud loss figures conflict (₹22,495 cr NCRP 2025 per ThePrint vs ₹19,813 cr I4C per Indian Express). Say "about ₹20,000 crore in 2025" or use the Lok Sabha UPI figure: **FY25: 12.64 lakh UPI fraud incidents, ₹981 crore** (FY26 to Nov: 10.64 lakh, ₹805 crore).
3. Bedrock on the Free plan: the doc says "cross-region features not supported", but other teams report Nova Lite working from ap-south-1. Test on our account (step 1 of the deploy doc).
4. No public finalist list yet. Re-check LinkedIn and techfest.org around 12–16 Dec and update §3.

---

*Prize: ₹1.5 lakh pool for the top 3 per Unstop/Internshala listings (not in the official problem statement). Research sources are listed in the session report; the key ones are the RBI notification (Id 13543), RBI press release prid 63011, the AWS Bedrock Region table, the AWS Free plan supported-services list, YourStory's AI for Bharat winners and AWS Builder Center's AIdeas winners.*
