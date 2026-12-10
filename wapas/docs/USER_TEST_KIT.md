# Timed user test kit (one afternoon, before 14 Dec)

Judges discount "friends said it's good". A small, honest, timed test is the cheapest concrete evidence for **Bharat Impact**. This kit makes it repeatable.

## Setup (5 minutes)

1. Open the app with `#study` at the end of the URL, for example `https://<your-url>/#study`. A small timer badge appears bottom-left once the guide opens. It records **when the first step was shown** and **when the full plan was ready**, measured from the moment the start screen appeared. Nothing is sent anywhere. The times stay on screen only.
2. Use a fresh incognito tab per person (or clear `sessionStorage`) so each run starts clean.
3. Have one phone in Hindi and one in English if you can.

## Who (8–10 people, with consent)

- At least 3 non-engineers.
- At least 2 who prefer Hindi.
- At least 1 aged 45 or over (a parent, mess staff, a security guard).
- Nobody uses real data. Everyone uses a synthetic card below.

## Case cards (print and hand one out per person)

| Card | Say to them |
|---|---|
| A (English) | "You lost ₹12,000 yesterday evening after a call from someone saying they were from SBI. You did not share any OTP." |
| B (Hindi) | "कल शाम SBI के नाम से एक कॉल आया और आपके खाते से ₹12,000 कट गए। आपने कोई OTP नहीं बताया।" |
| C (coercion) | "Someone pretending to be from the police said you'd be arrested unless you paid. You transferred ₹30,000 this morning." |
| D (OTP) | "You told a 'delivery agent' an OTP and ₹8,000 went from your account two days ago." |

Then say only: **"Use Wapas to find out what to do."** Don't help unless they're stuck for more than 60 seconds; note it if you do.

## What to record per person

| # | Card | Lang | Age band | First step shown (s) | Full plan ready (s) | Could they name the bank deadline afterwards? (Y/N) | Needed help? (Y/N) | One sentence of feedback |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |
| 4 | | | | | | | | |
| 5 | | | | | | | | |
| 6 | | | | | | | | |
| 7 | | | | | | | | |
| 8 | | | | | | | | |
| 9 | | | | | | | | |
| 10 | | | | | | | | |

## How to report it (honestly)

- Use the **median**, not the best run: "n = 9, median 2 min 40 s to a full plan, 8 of 9 could state their bank deadline afterwards."
- Don't extrapolate ("this will help crores of people") and don't round in your favour.
- Write the result, the date and a one-line consent note in `docs/HUMAN_FEEDBACK.md`. Put one line on the proof slide.
- If someone got confused, write down where. Fix it if it's quick, and say so in Q&A: "Person 4 didn't see the date question, so we moved it." Judges respect that.
