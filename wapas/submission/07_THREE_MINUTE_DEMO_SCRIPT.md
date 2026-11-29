# Wapas — under-three-minute demo script

This is the final recorded-demo beat sheet. The run uses the current-law “Meera” case from `wapas/artifacts/workspace/DEMO_SCENARIO_V2.md`, in the browser at `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/?_cb=DEMO_TIMESTAMP` (replace `DEMO_TIMESTAMP` on recording day). Target: exactly 2 minutes 40 seconds of screen action plus a closing card, leaving headroom inside the three-minute limit.

**Do not present this recording as a legal opinion.** Wapas is an administrative organiser. It does not promise a refund, does not determine liability, and tells the user the bank decides. The narration says “current RBI rules”, not a regulation year or section.

## Timing at a glance

| Time | Beat | What the viewer sees | Why it is in the demo |
|---|---|---|---|
| 0:00–0:15 | Landing and emergency strip | Landing page, the emergency helpline strip, `Start recovery` | Immediate safety-first framing; money-loss problem |
| 0:15–0:35 | Sample and confirm | `Load synthetic sample` → labelled sample → `Show fields to check` → `I confirm these fields` | Fast input from a complaint screenshot, with a human confirmation gate |
| 0:35–0:50 | Manual correction | `Enter manually`, amount `20000`, `Continue` | Creates the realistic memory-vs-evidence discrepancy |
| 0:50–1:07 | Current-law questions | `I shared an OTP/PIN or approved a request`; `Yes`; `T−3 21:05`; ack `31511260012345`; `See my next step` | Deterministic current-law routing; no future-rule selector |
| 1:07–1:25 | Workspace verdict | “You bear the loss until you tell the bank”; `Current RBI rules`; `Synthetic demo case — not real data` | Shows the issue in one sentence, not a law lecture |
| 1:25–1:42 | Contradiction and blocked action | `Check my evidence` shows the two amounts; `What to do next` shows `Report to your bank` with `Resolve disputed facts first` | Proves constraints are enforced, not decorative |
| 1:42–1:52 | Resolve the amount | `Use ₹18,400` → `Disputed fact resolved` in history | Shows self-correction with an audit trail |
| 1:52–2:07 | Strategy and future twin | `What to do next`; set holder/compensation; tick future 2027; see `Part-compensation: 85%, up to ₹25,000`, ₹15,640, “Not your current legal position”; day 6 “Time limit passed” | Shows the current-law lane and the future lane side by side, with a non-legal warning |
| 2:07–2:25 | Bank reply and appeal | `Understand bank reply` → `Fill sample reply` → `Classify and record reply`; `Ask for written reasons`; `Request written reasons` tab; `Save case securely` | Adapts to the counterparty's reply; no invented section or ombudsman advice |
| 2:25–2:36 | Helper and packet | `Get family help` creates a read-only link; MRM-readiness checklist; `Important dates` `.ics`; `My documents` packet | Shows a shareable, inspectable outcome |
| 2:36–2:40 | Closing card | Wapas name; “Administrative organiser — not legal advice. The bank decides.” | Ends inside three minutes with the boundary explicit |

`T−3` means three days before the recording date. Enter the date as `YYYY-MM-DD` using the browser's local date input; use the same day three days earlier for the 1930 report. Across the whole recording, display no hardcoded calendar date from an older demo.

## Narrated script

### 0:00–0:15 — Landing and emergency strip

**Say:** “Unauthorised UPI collect requests are a paperwork problem as much as a money problem. Wapas is an administrative organiser for that paperwork. It first puts the emergency strip on screen, then asks for the facts.”

**Do:** Load `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/?_cb=DEMO_TIMESTAMP`. Show the header and emergency strip. Click `Start recovery` (`#toIntake`). On a build from `be12bcf` or later, the same `#toIntake` control is the link “Prefer a form? Enter the details yourself”; the primary button `Tell us what happened` (`#toGuide`) opens the guided flow (see `docs/GUIDED_RECOVERY.md`). The deployed `/dev` URL still runs the earlier build until it is redeployed with approval. Do not stay on the landing page longer than ten seconds.

### 0:15–0:35 — Sample and confirm

**Say:** “I will use a labelled synthetic sample: a customer-fault collect of eighteen thousand four hundred rupees at seven ten PM, and a later collect of one thousand nine hundred thirty rupees. The sample's fields are suggested in the browser, and the user confirms them.”

**Do:** Click `Load synthetic sample` (`#loadSynthetic`). Show the synthetic note and prefilled fields. Click `Show fields to check` (`#extractFields`) and then `I confirm these fields` (`#confirmFields`). Do not claim OCR ran in this recording — the sample is pre-extracted and labelled.

### 0:35–0:50 — Manual correction

**Say:** “People remember round numbers. Here Meera remembers twenty thousand, while the evidence says eighteen four.”

**Do:** Choose `Enter manually` (`[data-intake-mode="manual"]`), clear `Amount lost (₹)` (`#inAmount`) and type `20000`. Leave the other confirmed fields as they are. Do not submit this amount to a backend; it is browser state until the confirmed case is saved later.

### 0:50–1:07 — Current-law questions

**Say:** “Three current-law questions decide the administrative path: what happened, whether this was reported to the national helpline, and when.”

**Do:** Click `Continue` (`#toQuestions`). Keep `I shared an OTP/PIN or approved a request` selected (`input[name="fault"][value="customer"]`, the default). Set `Have you reported it to 1930 or cybercrime.gov.in?` to `Yes` (`input[name="didNcrp"][value="yes"]`). Set `When did you report it?` (`#inNcrpAt`) to `T−3 21:05`. Enter acknowledgement `31511260012345` (`#inAck`). Click `See my next step` (`#toWorkspace`).

### 1:07–1:25 — Workspace verdict

**Say:** “The workspace gives a plain verdict under current RBI rules: ‘You bear the loss until you tell the bank.’ Nothing here promises recovery; the bank decides.”

**Do:** Show the overview verdict, the `Current RBI rules` chip and the `Synthetic demo case — not real data` badge. Do not mention a 2027 section on this screen.

### 1:25–1:42 — Contradiction and blocked action

**Say:** “Evidence check catches the conflict. The complaint draft cannot go out with a disputed amount — Wapas marks the bank report as blocked while leaving the other routes open.”

**Do:** Open `Check my evidence` (`#wsNav [data-module="evidence"]`). Show the contradiction card with values `₹18,400` from the sample and `₹20,000` entered manually, and the impact line “Your options stay the same”. Then open `What to do next` (`#wsNav [data-module="strategy"]`) and show the `Report to your bank` action with `Resolve disputed facts first` and class `Do another step first`. Do not click `Save` (`[data-record-save="report_bank"]`) or mark completion. Keep this beat under twenty seconds.

### 1:42–1:52 — Resolve the amount

**Say:** “Choosing the evidence value resolves the conflict and records who changed it and when.”

**Do:** Return to `Check my evidence`, click `Use ₹18,400` in the contradiction card (`.ev-card [data-resolve][data-value="1"]`), then open `Change my answers` history and show `Disputed fact resolved`. Do not claim automated OCR correction happened here.

### 1:52–2:07 — Strategy and future twin

**Say:** “Strategy separates what is available now from a clearly labelled future simulation. For the current case Wapas keeps the 1930 and bank routes. In the future lane, it shows a possible part-compensation — ₹15,640, eighty-five percent of eighteen four — and prints the warning: ‘Not your current legal position.’ Day six is flagged as a passed time limit.”

**Do:** Open `What to do next` (`#wsNav [data-module="strategy"]`) and show 1930 and bank reporting remain available. Then open `What if?` (`#wsNav [data-module="twin"]`). Set `Account holder` (`[data-twin-field="holderType"]`) to `Individual` and `Claimed 2027 compensation before?` (`[data-twin-field="compensationUsedBefore"]`) to `No`. Tick `Same facts under the 2027 Directions` (`[data-twin-field="future2027"]`) and read the sub-label `Future regulatory simulation`. Show `Part-compensation: 85%, up to ₹25,000`, ₹15,640, and the warning “Not your current legal position” in `If things were different`; show `Your real case` still under current rules. Open day `6` (`.tw-day[data-day="6"]`) and show `Time limit passed` with `Reported to the bank within 5 calendar days`. Never present ₹15,640 as money this user is owed today.

### 2:07–2:25 — Bank reply and appeal

**Say:** “When the bank rejects, Wapas turns the reply into the next administrative step: ask for written reasons, check the ombudsman's current waiting time, and prepare a draft from the facts already in the case.”

**Do:** Open `Understand bank reply` (`#wsNav [data-module="bank"]`), click `Fill sample reply` (`#bankSample`) and `Classify and record reply` (`#analyseReply`). Show `Rejected`, `The bank decides.`, `Ask for written reasons` as an available next step, and the ombudsman step with “Check RBI's current waiting time before you file — Wapas does not confirm it.” Open `Write a complaint` (`#wsNav [data-module="appeals"]`), select `Request written reasons` (`[data-kind="reasons"]`), confirm `UPI634100218893` appears, then click `Save case securely` (`#wsSaveBtn`). Do not read out a regulation number; do not say Wapas confirms ombudsman eligibility.

### 2:25–2:36 — Helper and packet

**Say:** “A helper can see the case without the user's login; the case owner controls the link. Then the packet and calendar reminder make the work finishable offline.”

**Do:** Open `Get family help` (`#wsNav [data-module="family"]`), click `Create read-only link` (`#fmCreate`), show the URL (`#fmUrl`) briefly without lingering on the token. Open `What to do next` (`#wsNav [data-module="strategy"]`) and show the MRM-readiness checklist under the frozen-money action: 14-digit acknowledgement number, PAN, refund bank details, indemnity bond, `cybercrime.gov.in` link. Open `Important dates` (`#wsNav [data-module="deadlines"]`) and click `Add to calendar (.ics)` (`#downloadIcs`). Open `My documents` (`#wsNav [data-module="packet"]`) and click `Download .txt` (`#downloadPacket`). Do not display a token in a saved screenshot or say the helper link never expires.

### 2:36–2:40 — Closing card

**Say:** “Wapas does not decide who is liable. It keeps the facts, rules, deadlines and next actions in one place, so a person can act before a window closes.”

**Do:** Hold the closing card: **Wapas — administrative organiser, not legal advice. The bank decides.**

## Pre-recording checklist

1. Use the cache-busted URL above and confirm the current UI loads (not a cached old build).
2. Set the browser date input to `T−3` relative to the recording day; do not type a date from this script.
3. Keep the browser at a readable zoom; no terminal, code editor or backend console appears in the recording.
4. Confirm the synthetic badge is visible whenever sample data is on screen.
5. Confirm the future warning is visible whenever part-compensation is on screen.
6. Keep the helper token off screen after creation; do not put it in the final PDF or screenshots.
7. Stop at or before 2:40. The closing card is the last frame.
8. Do not commit, push or deploy as part of recording preparation.

## Guardrails for the recorded narration

- Say “current RBI rules”; never cite a section number in the main recording.
- Say “possible under a future regulatory simulation”; never say “you will get 85%”.
- Say “the bank decides”; never say “we recover your money” or “guaranteed refund”.
- Say “labelled synthetic sample”; never imply a real customer case is shown.
- Say “admin checks passed” only when quoting evidence outside the recording; the demo itself stays on product behaviour.
