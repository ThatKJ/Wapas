# 14 · What W.A.P.A.S. does that others don't (finale, 17 Dec 2026)

Every claim here points to code or a test in this repository. Numbers marked **calculated** are arithmetic from the deployed settings, not measurements. We have not run a load test.

> **One line:** Most fraud tools stop at "don't get scammed" or "call 1930". W.A.P.A.S. protects on the device before the money goes, and after it goes it runs the RBI rules for *your* case, so you know what waiting costs and what the bank owes you an answer on.

## 1. The X-factor, in five points

1. **Before *and* after the fraud, in one product.**
   - *Before:* the Network warns on the phone, in Chrome and on the web.
   - *After:* the recovery engine works out the person's liability under the RBI 2017 circular, and under the directions in force from 1 January 2027 where they apply. It shows what each day of delay costs, checks the bank's reply against what the rules say it must contain, and fills in RBI's own compensation form.
   - The field we surveyed (31 public Round 1 repos, see `FINALS_PLAYBOOK.md` §3) does one side or the other.
2. **AI reads, rules decide.**
   - No model decides a right, a deadline or a risk level. The recovery engine and the Network risk rules are deterministic and labelled "Rule-based · not AI" on screen.
   - **Live AI, since 17 Dec:**
     - **Amazon Rekognition reads scam screenshots** on the website (Network → Check → Screenshot) and in Android 0.7.1 ("Check a screenshot (AI)", or share a screenshot from WhatsApp or Gallery). The AI only turns the picture into text. The same rules then rate it, so a screenshot and pasted text get the same result. The picture is never stored, and OTP-like numbers are hidden in what comes back.
     - **Amazon Polly reads the next step aloud** in a neural Hindi/English voice ("Kajal"). The browser's own voice is the fallback.
     - **Our own trained model** gives a second opinion on every message and screenshot check: "94% scam-like", plus the words that pushed it. It is logistic regression trained by us on 26,000 SMS, including Indian data: the CloveAI India SMS set, ScamShield-IN, and 80 examples we wrote. On 577 independently labelled Indian SMS it never trained on, it scores 85.8%. Together with our rules it scores 91.3% on our own Indian examples. It understands Hinglish and SMS spelling ("Ur a/c will b blokd 2day"), runs in our Lambda in 0.1 ms, and uses no paid AI service. It is a second opinion only: the rules set the warning, and a test proves the model never changes them. `wapas/ml/README.md` has every figure and its limits.
     - All of these are labelled as AI or machine learning on screen, capped per day where AWS is called, and fall back safely if anything fails.
     - Tested live: a WhatsApp-style KYC scam screenshot came back High 100/100 (urgency, look-alike bank link, OTP request).
     - Two things the tests caught and we fixed: the AI read "OTP" with look-alike Russian letters (ОТР), and links that wrapped onto a second line were split in half.
   - Honest limits: Rekognition reads Latin script (English, Hinglish, numbers, links), not Devanagari, and about 100 words per image. Bedrock (Amazon Nova) code exists for reading the free-text story, but this AWS account is on the Free plan, which blocks Bedrock, so it is off.
   - The recovery engine exists twice, in TypeScript (browser) and Python (server), and both are checked against the same cases plus a frozen holdout set.
3. **Protection runs on the device, not in our cloud.**
   - Chrome redirects a reported site to the warning page *before the request is sent*, using `declarativeNetRequest` rules built from the cached feed.
   - Android warns on an incoming call from a reported number using the same local cache. There is no network call in the screening path, the app never accesses call audio, and it never blocks a call.
   - The new Link X-ray checks a hovered link offline. A test proves it sends no request.
4. **One report never warns anyone.**
   - A single account's report stays "unverified". Devices are warned only when separate accounts report the same thing within 90 days: 2 accounts make it *suspicious* (or *high risk* if the rule-based check also rates it high), and 3 or more make it *high risk*.
   - Each "not a scam" dispute from another account subtracts one. The "verified malicious" list is curated by the operator, not by votes.
   - Other devices see only the number, link or UPI ID, never who reported it.
   - **One person can't fake a crowd (live since 17 Dec).** *High risk* also needs reporters on at least 2 different networks. Any number of accounts on one network (one person's phone and laptop, one office) stays at *suspicious*. The server keeps only a salted fingerprint of the network, never the IP address, and never returns it. Checked live: 3 accounts from one network stopped at *suspicious*, with the reason shown.
   - **Official sites can't be weaponised.** Votes can never send a known bank, government or payment-app site to devices; those reports are held for operator review.
   - **An operator can clear a false flag.** Devices drop it on their next sync. Checked live: the phone's saved list went from 2 to 0, and the cleared number called again with no warning.
   - **New accounts can't do it either (live since 17 Dec).** High risk also needs at least 2 reporters whose accounts were over a day old when they reported.
   - **New accounts can't bury a real warning.** "Not a scam" votes count once per network and only from accounts over a day old.
   - **Anyone caught making a false report stops counting** for 90 days, and devices get the downgrade on their next sync.
   - **The network can't be forged.** The server ignores any client-sent address header and uses only what API Gateway saw.
   - Honest limit: someone with two networks who prepares accounts a day ahead can still reach *high risk*. Play Integrity device checks are the next step.
5. **One network, three surfaces, no identity.**
   - Web, Android app and Chrome extension link with a one-time 8-character code. No name, phone number or email is asked for.
   - Device tokens are stored only as SHA-256 hashes on the server, and in the Android Keystore on the phone.

6. **It reads real Indian payment screenshots (17 Dec).**
   - GPay, PhonePe, Paytm and bank SMS print the UTR label on one line and the number on the next, "7:10 pm" after the date, and a ₹ sign that text recognition reads as "3". Before the fix, the website proposed the word "transaction" as the UTR and missed amounts and times on realistic receipts. Now all three test receipts come out right.
   - It still never guesses a cut-off time, never picks between conflicting values, and ignores instruction-like text in an image. Benchmark with real Tesseract in a real browser, 14 cases: 83 of 84 fields right, 0 wrong values (`wapas/docs/OCR_BENCHMARK.md`).
7. **Show, don't tell: `/inside` and `/v1/stats` (17 Dec).**
   - The **Inside W.A.P.A.S.** page (English and Hindi, at `/inside`, linked from the home page footer and the Network page header) explains the six things we built, and each claim names its test or a dated measurement.
   - Its live numbers come from `GET /v1/stats`: network feed counts by status, the trust thresholds in force, the RBI rule sets, the rule count and the model's stored measurements. Aggregate only: no indicator values, accounts or reports. Judges can open the raw JSON.

## 2. Tech choices that differ from the usual entry

| Most entries | W.A.P.A.S. | Where to see it |
|---|---|---|
| An LLM answers "is this a scam?" | Deterministic rules with a score and the matched phrase quoted. The same rules run for web, Android and Chrome | `wapas/backend/network_rules.py`, `POST /v1/analyze/message` |
| Server checks every URL or call | Devices sync a small incremental feed (`GET /v1/intel/feed?since=`) and check locally | `apps/extension/src/background.ts`, `apps/android/.../FeedSync.kt` |
| Warning after the page loads | Pre-request redirect for high-risk sites; best-effort redirect for suspicious ones, and the page says which | `apps/extension/src/lib/rules.ts` |
| Generic "report within the deadline" | The same facts run day by day to show how much each day of waiting costs | `wapas/engine/src` |
| A complaint letter | A check of the bank's *reply* against the paragraphs it must satisfy, and RBI's Annex compensation form | `wapas/backend/bank_reply.py` |
| Screenshots as proof | An evidence capsule: SHA-256 of each item. The capsule itself says a hash shows the item is unchanged, not that the fraud happened | `wapas/backend/network.py` (`CAPSULE_STATEMENT`) |
| Store everything | Cases expire after 30 days and pairing codes after 10 minutes (DynamoDB TTL). Reports count towards a status for 90 days. Pasted messages are checked and not saved | `wapas/infra/template.yaml`, `network.py` |

### New in the extension tonight (0.3.0)
- **Link X-ray:** hover any link to see the site it really opens, with the part that matters highlighted. It flags links whose text names one site but open another (the classic bank-phishing trick). It runs offline.
- **Check a message:** paste an SMS in the popup and get the rule-based result, in English or Hindi.
- **Right-click "Check with W.A.P.A.S."** on any link or selected text.
- **Golden hour:** a timer on the toolbar icon from when the money left, with the 1930, bank, cybercrime.gov.in and evidence steps. W.A.P.A.S. never contacts the bank or files anything itself.
- **Counters** of warnings shown, links flagged and reports sent, kept on the device only.
- **English/Hindi switch** that applies without restarting Chrome.
- **Tests:** 20 end-to-end steps against a real backend, 6 of them new.

## 3. Scalability, said honestly

**Why it scales:** the expensive work happens on the devices.
- Server load grows with *how many devices sync*, not with how many pages people open or calls they receive.
- A Chrome extension syncs every 15 minutes, and only changes since its last cursor. That is 96 feed requests a day per always-on browser.
- Browsing and incoming calls are checked against the local copy.

**Stack:**
- API Gateway, one Lambda function, and DynamoDB on-demand in a single-table design (`pk`/`sk`), with TTL expiry.
- Nothing runs between requests. Four CloudWatch alarms (errors, 5xx, 4xx surge, throttles) and a dashboard are live, and each alarm emails all 4 team members (since 17 Dec; each address has to confirm its subscription first).
- Both DynamoDB tables have point-in-time recovery on since 17 Dec: they can be restored to any second in the last 35 days.

**Measured on live AWS, 17 Dec (read-only endpoints and the message check; it stores nothing):**

| Load | Requests | Succeeded | Median | 95th percentile |
|---|---|---|---|---|
| 5 per second for 30 s | 150 | 100% | 48 ms | 123 ms (one cold start: 991 ms) |
| 10 per second for 30 s | 300 | 100% | 47 ms | 60 ms |
| 18 per second for 30 s | 540 | 100% | 46 ms | 59 ms |
| 8, 10 and 16 requests at the same instant | 34 | 100% | 70–100 ms | 104 ms |

- That was a gentle test on the day of the finale, not a stress test. We stayed under the stage throttle of 20 requests/s steady and 40 burst.
- **Today's ceiling (calculated from that throttle):** about 1.7 million requests a day, or roughly 18,000 always-on extension devices syncing every 15 minutes. Raising it is one parameter change.
- **A second, tighter limit, found on 16 Dec:** this AWS account allows only 10 Lambda functions to run at the same moment (the default for new accounts).
  - The live check that sends 16 edits to one case at once got 6 HTTP 500s. CloudWatch counted exactly 6 Lambda throttles. No edit was lost, and a re-run passed 76/76.
  - Reads take about 50 ms, so 16 simultaneous reads all succeeded in the load test. The limit bites on slow writes (0.3–2 s each), which hold a slot longer. A crowd saving cases in the same second would see errors until AWS raises the quota.
  - We asked AWS on 16 Dec for the standard 1,000 (a free Service Quotas request). AWS opened a support case; until it is approved the limit stays at 10. Check before quoting it: `aws lambda get-account-settings`.

**Known hot spot and the next step:**
- Every feed read today queries one DynamoDB partition and filters by time in code. That is fine at demo size, and it is the first thing to change as users grow.
- The feed is the same for every user, so the next steps are:
  1. a sort key or index on `updated_at`, so a sync reads only what changed;
  2. publishing the feed as a snapshot behind CloudFront, so most syncs never reach Lambda.
- The CloudFront resources are already in the template, kept off (`IncludeCloudFront=false`) until a test distribution proves authorised requests work through it.

## 4. Mobility

- **Android app:**
  - Share any SMS, WhatsApp message or link into W.A.P.A.S. to check it (Android share sheet).
  - Open a `upi://` payment link with W.A.P.A.S. to look up the UPI ID before you pay.
  - Get call warnings from the local cache, through Android's call-screening role.
  - The app deliberately does **not** request SMS, call-log, phone or microphone permissions (see the comment in `AndroidManifest.xml`).
  - The device key is kept in the Android Keystore.
- **Phone-first web:**
  - Every screen is tested at 390 px wide in English and Hindi.
  - "Call 1930" is visible in 2.9 s on a simulated slow phone (`07-performance-and-security.md`; simulated, not a field test).
  - An offline emergency card is available.
- **One account everywhere:** start on the web, pair the phone and the browser, and warnings follow you. Family helpers can view a case, never edit it.
- **Languages:** English and Hindi throughout the recovery path and all three apps. Marathi and Kannada are homepage previews only.

## 5. What we do not claim

- No stress test beyond the gentle one above, and no outside security review. Our own checks, 17 Dec:
  - Security red-team 19/19.
  - Bandit over 3,466 lines of backend Python: 0 high, 0 medium, 5 low (empty except blocks, one assert, one regex flagged as a "password").
  - npm audit: 0 known vulnerabilities in the website and the extension.
  - detect-secrets over every tracked file: 35 hits, all reviewed as false positives (test strings, commit IDs, integrity hashes).
- No evidence yet that people recover more money. The engine shows what the rules say; it never promises a refund.
- W.A.P.A.S. never contacts a bank, blocks a card or files a police report.
- The apps are not on the Play Store or the Chrome Web Store. Both are installed from the GitHub release.
- Bedrock (Amazon Nova) is off: this AWS account is on the Free plan, which blocks Bedrock, Comprehend, Translate, Textract and Transcribe. Rekognition and Polly are on. The core flow never depends on any AI.

## 6. Three sentences for Q&A

- "Everyone here can tell you to call 1930. W.A.P.A.S. tells you, in rupees and from the RBI paragraph, what waiting one more day costs, and checks the bank's reply against what it had to contain."
- "We don't send your browsing or your calls to the cloud. Your phone and browser carry the network's warnings and check locally, which is why it's private and why it scales with devices, not with clicks."
- "One report never warns anyone. Two separate accounts make it suspicious, three make it high risk, and nobody ever sees who reported."
- If asked "can't I just make three accounts?": "You can make them, but from one network they stop at *suspicious*. High risk needs a second network and accounts that are over a day old. Fresh accounts can't bury a warning either. Official bank and government sites can't be pushed by votes at all, and an operator can clear a false flag from every device on the next sync."
- If asked "where is the AI?": "Amazon Rekognition reads the scam screenshot, because that's how scams are forwarded on WhatsApp. Then our rules decide, so the AI can never invent a warning or hide one. Amazon Polly reads the next step aloud in Hindi. And we trained our own scam model on Indian SMS: 85.8% on 577 independently labelled Indian messages it never saw. That's useful, but not good enough to decide anything alone, so it is a second opinion and the rules decide."
- If asked "why not 95%?": "We could print 99.8% by testing on renamed copies of training messages; we split by pattern instead, and the public Indian datasets are small or noisy. Confirmed W.A.P.A.S. Network reports, with victims' details removed, are how it gets better."
- If asked "what did you actually build, beyond calling AI?": "Open /inside. A scam network one person can't poison, the RBI rules as code in two languages checked against each other, a receipt reader that leaves a field blank rather than guess, and a serverless backend we fuzzed with 14,731 bad requests. The numbers on that page come live from the running system."
- "Our Android app can't read your SMS or hear your calls, by design. You share a message into it when you want a check, and before paying you can open the UPI link in W.A.P.A.S. first."
