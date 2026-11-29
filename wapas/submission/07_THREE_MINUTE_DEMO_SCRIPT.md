# Three-minute demo script — exact recording scenes

Use this script as-is. It shows only synthetic data and only the live public URL. Do not show real payment details, personal email addresses, or repository identifiers.

## Recording setup

- Browser: fresh profile or incognito; no extensions; 1440 × 900 viewport.
- URL: <https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/?_cb=DEMO_TIMESTAMP>
- Replace `DEMO_TIMESTAMP` with the current epoch milliseconds. Press hard refresh once before recording.
- Confirm `html lang="en"` on load. If a prior language choice persists, click the language toggle once to return to English.
- Use the built-in **Load synthetic sample** button; never upload a real screenshot or voice file.
- Record at 60 fps if possible; enable captions if narration is used.
- Keep mouse movement slow and deliberate; zoom browser to 100%.

---

## Scene 1 — Cold open and live URL (0:00–0:12)

**Scene:** Browser chrome visible with the full live URL. Land on the Act screen.

**Actions:**
1. Show the URL bar for 2 seconds.
2. Slowly scroll from the header to `#screen-act`.
3. Hover briefly over **Start recovery**.

**On-screen text to catch:** “Wapas”, “Five steps from panic to a plan”, “Start recovery”.

**Narration:** “This is Wapas, live on one AWS HTTPS link. It starts with what to do now, not with a form.”

**Acceptance:** URL readable; no console devtools open; English default visible.

---

## Scene 2 — Act Now (0:12–0:28)

**Scene:** `#screen-act` at full width.

**Actions:**
1. Click **✓ I called 1930** (`.tick[data-event="ncrp"]`).
2. Click **✓ I told the bank** (`.tick[data-event="bank"]`).
3. Hold 1 second on the timestamped ticks.
4. Click **Start recovery** (`#toIntake`).

**Narration:** “The first screen records the two immediate reports. The rest of the journey only begins after that.”

**Acceptance:** Both ticks visibly complete; intake screen appears.

---

## Scene 3 — Synthetic screenshot and field proposals (0:28–0:52)

**Scene:** `#screen-intake`, upload mode active.

**Actions:**
1. Click **Load synthetic sample** (`#loadSynthetic`). Hold on the preview showing `SYNTHETIC SAMPLE — NOT A REAL PAYMENT`.
2. Click **Suggest fields** (`#extractFields`).
3. Wait for six `[data-extract-field]` chips to render.
4. Point to `UTR: UPIREF123456789` and `Rs 18,500`.

**Narration:** “A labelled synthetic sample proposes six fields. These are suggestions only — the user checks every one.”

**Acceptance:** Six confirmable fields visible; no claim of OCR in this scene (it is the labelled sample path).

---

## Scene 4 — Browser-local OCR, optional (0:52–1:06)

**Scene:** Same intake card.

**Actions:**
1. Click **OCR the image (on device)** (`#ocrFields`).
2. Show the loading/result state for 6–8 seconds.
3. If the live run completes within the scene, hold on `UTR = UPIREF123456789`, `₹18,500 → 1850000 paise`, `2027-01-10T10:00`.
4. If it does not complete, cut after the loading state and say the recorded live evidence is 4340 ms / 3-of-3.

**Narration:** “When the user chooses OCR, Tesseract.js runs in the browser. The image is not uploaded.”

**Acceptance:** Do not call this an AWS integration or a general accuracy claim.

---

## Scene 5 — Confirmation boundary (1:06–1:18)

**Scene:** Suggestion chips and confirmation row.

**Actions:**
1. Click `#confirmFields`.
2. Show `#inUtr` populated with `UPIREF123456789`.
3. Check `#factsConfirmed`.
4. Click **Confirm details and continue** (`#toQuestions`).

**Narration:** “Only after confirmation do these values become facts for the rule engine.”

**Acceptance:** No unconfirmed suggestion is presented as a decision input.

---

## Scene 6 — Questions (1:18–1:34)

**Scene:** `#screen-questions`.

**Actions:**
1. Show the bank category, account type, fault, holder type and prior-compensation controls.
2. Keep the defaults: commercial bank, savings, customer fault, individual, no prior compensation.
3. Select the customer-fault radio if needed.
4. Click **See my rights** (`#toTimeline`).

**Narration:** “Five facts decide which pathways can apply. Unknown values are never invented.”

**Acceptance:** Timeline loads with at least five `.path-row` elements.

---

## Scene 7 — Rights timeline and counterfactual (1:34–1:58)

**Scene:** `#screen-timeline`.

**Actions:**
1. Hold on `#verdict` for 3 seconds.
2. Scroll slowly to `.path-row` list and `#deadlineList`.
3. Move `#daySlider` from day 2 to day 5, then back to day 2.
4. Hold on `#diff` showing the status/amount change.

**Narration:** “The engine shows the current position and a hypothetical: what changes if the report happened on a different day. It is still the bank's decision.”

**Acceptance:** Verdict text nonempty; pathways and deadline list visible; counterfactual text updates.

---

## Scene 8 — Regime switch and trace (1:58–2:14)

**Scene:** Same timeline.

**Actions:**
1. Click `#regimeToggle` once to show the 2017 rules view.
2. Point to the approximate deadline label.
3. Click **Show trace** (`#showTrace`) and hold on one `ruleId · cite` row.
4. Toggle back to 2027 rules.

**Narration:** “The regime is selected per transaction. Every result keeps its rule identifier and paragraph trail.”

**Acceptance:** `R2017` pill and approximate flag visible; trace opens.

---

## Scene 9 — Bank reply analyser (2:14–2:28)

**Scene:** `#screen-bank`.

**Actions:**
1. Click **Did the bank reply?** (`#toBank`).
2. Click **Fill sample reply** (`#bankSample`).
3. Click **Analyse reply** (`#analyseReply`).
4. Hold on the classified result and `bank_decides` caveat.

**Narration:** “A bank reply is classified by deterministic rules. The result is evidence and next steps, not a promise.”

**Acceptance:** `#bankReplyOut` populated; no model call shown or implied.

---

## Scene 10 — Gaps, packet and reminders (2:28–2:45)

**Scene:** `#screen-gaps` then `#screen-packet`.

**Actions:**
1. Click **Next: evidence** (`#toGaps`); hold on gap IDs/severities.
2. Click **Build the case packet** (`#toPacket`).
3. Show the complaint text for 4 seconds.
4. Point to the truncated SHA-256 line in `#hashInfo`.
5. Click **Calendar file (.ics)** (`#downloadIcs`); show the download chip.

**Narration:** “Missing evidence is explicit. The packet carries deadlines, citations and an evidence hash, with a calendar file for follow-up.”

**Acceptance:** Packet text and hash line visible; ICS download triggered.

---

## Scene 11 — Privacy and language (2:45–2:55)

**Scene:** `#screen-privacy`.

**Actions:**
1. Open privacy view via the bottom nav `/` or `data-go="privacy"`.
2. Show the three statements: screenshot stays on device, typed text only goes to the deterministic parser, helper links create a short-lived session.
3. Click the language toggle once to Hindi, then back to English.

**Narration:** “The privacy boundary is visible in the product: on-device images, parser-only text, and short-lived helper access.”

**Acceptance:** Both languages render; return to English for the final card.

---

## Scene 12 — Final card (2:55–3:00)

**Scene:** Static end card or browser tab on the Act screen.

**Text on card:**

```text
Wapas — rules, not guesses.
https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/
Synthetic demo · bank decides · not legal advice
```

**Narration:** “Wapas: a calm path from a confusing payment to a checkable plan.”

**Acceptance:** URL visible for at least 2 seconds; no unverifiable claim on screen.

---

## Post-recording checklist

- [ ] Duration is 3:00 ± 5 seconds.
- [ ] Full URL visible at start and end.
- [ ] No real PII, real payment data, or sensitive identifiers.
- [ ] “Bank decides” and “not legal advice” stated or visible.
- [ ] No claim that OCR/AI/speech is 100% accurate.
- [ ] No claim that Bedrock, Transcribe, CloudFront or SES are working.
- [ ] Demo uses the 2027 customer-fault sample consistently.
- [ ] Captions checked; audio not clipping.
- [ ] Final file stored locally; no public upload without approval.
