# UI/UX spec

**Direction: "calm ledger".** It should feel like a trustworthy independent recovery companion, not a government portal and not a chatbot.
- Principles borrowed from public design systems:
  - GOV.UK Design System: one thing per page, plain language.
  - WCAG 2.2 AA.
  - Fintech receipt patterns: hierarchy of amount, date and status.
- **Visual:**
  - Warm off-white background (#FAF8F3) with ink text (#1D1B16).
  - One trust accent, deep teal #0F5E5A. Amber #B4690E means a deadline is near. Brick #A33A2B means a window has closed. **Colour is never the only signal.**
  - Type: Noto Sans + Noto Sans Devanagari, with a Hindi base size of 18 px.
  - Tabular figures for ₹ and dates.
  - No gradients, no glassmorphism, no decorative charts, no avatar bots.
- **Tone:** Hindi-first, written natively ("घबराइए मत — पहले ये दो काम करें"). English is a mirror.

## Screens (mobile-first, 360 px; desktop = centred 480 px column + timeline wide)
| # | Screen | Content | Empty | Loading | Error |
|---|---|---|---|---|---|
| 1 | **Act Now** (landing) | Big "Call 1930" button (tel:), "Block in bank app" (bank picker → 3 steps), "Report online" link. "I did this" ticks record timestamps | — | — | Offline: still works (static) |
| 2 | What happened | 3 choices: Upload screenshot / Speak (P1) / Type it | — | — | — |
| 3 | Confirm details | Extracted fields as editable rows with confidence dot ("check this") | "Couldn't read it — enter manually" form | Skeleton rows + "Reading your screenshot (image is deleted after)" | AI down → manual form, no dead end |
| 4 | A few questions | Bank type, account type, "Did you share an OTP/PIN?" (Yes/No/Not sure) | — | — | Inline validation |
| 5 | **Recovery Timeline** (signature) | Horizontal timeline with draggable event pins (Alert, 1930, Bank). Regime-coloured window bands. Verdict card ("Likely eligible: up to ₹15,725 · bank decides"). Next-deadline countdown. **Drag a pin and the verdict animates through the state change (≤50 ms, client-side), with a "because 76T(1): reported on day 6 > 5" chip.** Toggle: "What if this had happened on/after 1 Jan 2027?" | — | Instant (local engine) | Contradictory inputs → banner + gap |
| 6 | Why? (decision trace sheet) | Conditions with ✓/✗, inputs, paragraph text excerpt, source link | — | — | — |
| 7 | Evidence gaps | Ordered checklist with consequence + "fix" action | "All set" state | — | — |
| 8 | Case Packet | Preview thumbnails → Download PDF / Share / email reminders / Add to calendar | — | "Building your packet…" | 409 → jump to missing field |
| 9 | Follow-up (P1) | Paste bank reply → classification + next step. Helper invite | — | — | — |
| 10 | Privacy | What we store, delete case button | — | — | — |

**Accessibility:**
- 48 px targets. The timeline is keyboard-operable (pins are sliders with `aria-valuetext` that reads the date and verdict).
- Every number is announced. Works at 200% zoom. Hindi screen-reader labels.

**Signature interaction spec:** the pin drag snaps to days. The window bands are drawn from engine deadlines, not hardcoded. The verdict card shows the diff (old → new amount) for 2 s. The "why" chip links to the trace. This makes the engine visible.
