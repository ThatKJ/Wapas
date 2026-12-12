# Measure the first correct action

By 30 June 2026 the government reported over ₹11,158 crore saved across over 32.80 lakh complaints through CFCFRMS since inception. This measures the official system. Wapas has informal concept feedback from 20 friends and no measured recoveries. [Government statement](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2290377)

Recruit 8–12 consenting adults including Hindi-preferring users, parents and non-engineers. Use anonymous IDs. Say: “We are testing the tool. Use only the facts on this card. Please say what you would do first, prepare a checklist and explain the deadline. Do not place a call or submit a report. You may stop at any time.” Give both arms equivalent access to official bank, RBI and NCRP materials. In the Wapas arm start on its landing page. Stop after five minutes per arm. Give no hints until 60 seconds stuck and record assistance.

A: Yesterday at 19:00 an unknown unauthorized UPI debit of ₹12,000 appeared and the bank sent an alert. No credentials shared. B: Same facts, ₹8,000 at 18:00. Hindi: “कल शाम आपके खाते से अनजान UPI भुगतान हुआ और बैंक का संदेश आया। आपने OTP नहीं बताया। अब क्या करेंगे?” Rotate A/B and tool order across blocks of four. Secondary tasks (keep outside primary timing): a recovery-fee message, a rejected complaint, a parent asking to help, **evidence prioritization** (open *Check my evidence* with a missing/conflicting bank report time and ask *"Which record should you look up first, and why?"*), and **complaint verification** (open *Write a complaint* with one disputed or unverified claim and ask *"Before sending this letter, which statement still needs checking and where did it come from?"*).

Time first correct spoken action and completed checklist from card reveal. Score first action if they immediately contact the bank or 1930; full checklist requires both, recording acknowledgement/time and preserving evidence. Deadline comprehension requires distinguishing bank working days from immediate reporting, with no guaranteed refund. Record timeout, wrong answers and prompting; retain all attempts. Report raw paired differences, medians, denominators and language mix. No results yet.

Expert outreach draft: “We’re IIT Bombay Techfest finalists building a fraud-recovery guide. Could you spare 10 minutes to review a synthetic bank-reporting example and flag misleading instructions? We won’t use your name or imply endorsement without permission.”

**Status 10 Dec (16):** `study_results.csv` contains only the header row — **0 participants, no timings, no correctness data**. This criterion remains unmeasured.

## Facilitator handoff

Use one row per person per condition. Record condition as `official` or `wapas`, binary scores as 0/1, and help as the number of prompts. Leave an unachieved event time blank. Keep the row even after timeout. A complete checklist needs all four checklist flags. Use the same paper card with the 1930 and bank contact information in each arm. Alternate these four assignments: official-A then Wapas-B, Wapas-A then official-B, official-B then Wapas-A, Wapas-B then official-A. Ask “What would you do next?” after both tasks. Record negative feedback verbatim only with consent. Record the Wapas-only secondary tasks in `study_secondary.csv` (task = `evidence_priority`, `complaint_verification`, `recovery_fee`, `rejected_complaint` or `parent_help`; `correct` 0/1; `confusion` as a short code, never a name). Run `python3 analyze_study.py` from this directory for counts, correctness denominators and paired median seconds.

### Materials for each session

Open the same [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/) and [RBI customer-protection circular](https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=11040) for both conditions. Supply the same bank's public fraud-reporting page in both. Use a fresh browser context for each condition. Start a stopwatch when the participant turns over the scenario card. Stop the task at 300 seconds. Record completion before timeout even if a prompt was needed.

Read aloud before starting. “May we record your anonymous task scores and any difficulties you describe? This is optional. Please use the fictional scenario only. You can stop at any time.” Proceed only with agreement. Ask separately before writing down a direct quote. For the Hindi cards retain the time and amount printed on A or B. Exclude names, phone numbers, payment references and personal fraud stories from the sheet.
