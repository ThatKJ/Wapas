# Wapas redesign — visual reference and adaptation rationale

**Status:** local implementation complete; review gallery and verification evidence generated. The live AWS frontend has **not** been changed.

**Approved direction:** Direction B (Human-Centred Recovery) as the foundation, Direction A (Editorial Fintech) for hard rules, numbered actions and headline hierarchy, and Direction C (Modern Civic Utility) for explicit status labels, tabular numerals and counterfactual clarity. See [`../design-review/README.md`](../design-review/README.md) for the approval gate and direction previews.

## 1. Scope and method

- **Implemented locally only** in `wapas/web/index.html`, `wapas/web/styles.css` and `wapas/web/tests.html`.
- **Unchanged:** `wapas/web/app.js`, `wapas/web/tests.js`, `wapas/web/engine/`, `wapas/backend/`, `wapas/infra/`, `wapas/engine/rules/packs.json`, API contracts, regulatory engine, fixtures, browser selectors and staging allowlist.
- The Recovery Timeline enhancement is inline presentation code in `index.html`. It edits only the value of the existing `#daySlider` and dispatches its existing `input` event; it does **not** assess rules or calculate outcomes. Because no new asset file was introduced, `backend/public_assets.py` needed no change.
- **Pinterest constraint:** signed-out Pinterest browsing exposes no pin links in this environment. The canonical research therefore uses 33 search-indexed pin URLs plus original designer/portfolio links where credited. No thumbnail, photograph, icon set, brand mark or complete screen was copied. Every illustration in the redesign is an original inline SVG drawn for this composition. The references supplied principles only.

## 2. Design system decisions

| System layer | Decision | Reference basis |
| --- | --- | --- |
| Palette | Warm paper canvas (`#F4F0E6`), near-black green ink, pine green primary, rust urgency, ochre caution. No purple gradients or decorative colour washes. | 3, 9, 30, 31 |
| Typography | Editorial serif headline with Devanagari-first fallback; humanist body with `Devanagari` in the stack; tabular numerals for amounts, dates and day markers. | 30, 32, 25 |
| Composition | Chaptered single-page journey with numbered sections, hard horizontal rules, asymmetric head/illustration pair and explicit left-edge status marks. Repetitive card grids were deliberately avoided. | 2, 14, 30 |
| Motion | Short 160–180 ms state feedback on buttons, ticks and the timeline wash; `prefers-reduced-motion` reduces all transitions to near-zero. No decorative motion. | 33 |
| Accessibility | Skip link, visible focus ring, 44–48 px touch targets, ≥16 px body, ≥1.4 line-height, bilingual `html lang` switching, disabled controls in helper mode. | 24, 26, 29, 32 |

## 3. Screen-by-screen adaptation rationale

Each screen below names the reference principles used and explains what was actually drawn in Wapas rather than copied.

| Screen / capture | References | Adaptation rationale |
| --- | --- | --- |
| **01 Act first** — `desktop-act.png`, `mobile-act.png` | 1, 2, 6, 9, 10, 11, 12, 13, 31 | A restrained first impression without hero art (1, 2). The 1930 call is a single, unmistakable rust-led action row; the online report is a second row, not a competing card (6, 10, 12, 13). Safety actions are separated from the bank-block checklist and marked “do this now” (11). Calm, non-hype language and a visible not-government margin note carry the distressed-user tone (9, 31). The illustration is an original line drawing of a phone, route and checkpoint — not a borrowed emergency icon. |
| **02 Intake / case facts** — `desktop-intake.png`, `mobile-intake.png` | 18, 24, 25 | Scan, review and confirm are three distinct labelled columns (`A / case facts`, `B / evidence`, `C / paste`), following the staged document flow (18). Inline assistance text precedes the field instead of only failing after submission (24). Date and alert inputs remain native `datetime-local` with explicit labels to prevent high-cost factual errors (25). |
| **02b Field suggestions** — `desktop-intake-extraction.png`, `mobile-intake-extraction.png` | 19, 20, 24 | Scan guidance is visible as the offline/no-model explanation before the action (19). Suggested fields appear in a distinct rust-topped surface with confidence pills and per-field confirm buttons so a suggestion is never mistaken for an accepted fact (20). Validation help stays inline (24). |
| **03 Questions** — `desktop-questions.png`, `mobile-questions.png` | 7, 14, 15, 16, 17, 29 | A calm preamble precedes personal questions (7). Three numbered chunks replace an overwhelming single form (14, 15); compact radio rows keep regime-determining answers quick on a phone (16). Bank, account and fault questions are grouped without judgmental wording (17). “Not sure” is always available and labels/focus behaviour remain explicit (29). |
| **04 Recovery Timeline** — `desktop-timeline.png`, `mobile-timeline.png` | 3, 21, 22, 23, 27, 28, 30, 33 | The signature surface combines an editorial verdict panel, a legible event spine and a window band (3, 21, 22). The existing day slider is framed by custom −/+ steppers and a progress wash so progress is visible without consuming a page (23). Regime pills, counterfactual diff and all-path rows carry status labels and tabular numerals (27, 28). Swiss-style rules and asymmetric balance keep the data calm (30); the wash and steppers give short state-driven feedback (33). Clicking an event point jumps the slider, but the rule result still comes only from `app.js`. |
| **04b Counterfactual / day change** — `desktop-counterfactual.png`, `mobile-counterfactual.png` | 22, 23, 27, 28 | Moving the marker makes the 2017/2027 tradeoff explicit through the existing verdict and diff text (22, 27). The readout, band and steppers show the day change compactly on small screens (23, 28). |
| **04c 2017 rules** — `desktop-timeline-2017.png`, `mobile-timeline-2017.png` | 27, 28 | The regime toggle is presented as a comparison, not a hidden mode; dense result rows keep a two-part label/status shape that survives 320–430px widths (27, 28). |
| **04d Decision trace** — `desktop-trace.png`, `mobile-trace.png` | 3, 27, 30 | The RBI paragraph trace is a disciplined disclosure ledger beneath the verdict: warm field, small rust accents, mono rule IDs and hard rules between rows (3, 30). Comparison logic stays legible rather than decorative (27). |
| **05 Bank reply** — `desktop-bank.png`, `mobile-bank.png` | 8, 24, 27, 28 | The incoming letter and its reading are separate structured blocks, framed like reviewed evidence rather than an official determination (8). The textarea is introduced with help text and an example (24). Classification and next-step rows use explicit labels and stable small-screen structure (27, 28). |
| **05b Bank reply classification** — `desktop-bank-reply.png`, `mobile-bank-reply.png` | 24, 27, 28 | Result classes and reasons are shown as readable text with a rust left edge, never as an authoritative verdict (24). Two-column desktop logic collapses to a single ordered column on phones (27, 28). |
| **06 Evidence gaps** — `desktop-gaps.png`, `mobile-gaps.png` | 4, 5, 26 | A compact completeness strip and generous whitespace keep the phone view manageable (4). Related items are grouped under one numbered ledger instead of many cards (5). Missing evidence is locateable by number and rust marker, while satisfied items use pine (26). |
| **07 Case packet** — `desktop-packet.png`, `mobile-packet.png` | 4, 8, 26, 30 | The packet is a single ruled document sheet with a sticky file-it side rail on desktop (4, 30). Structured trust blocks and a repeated not-legal-advice note avoid implying official status (8). Missing items remain visible beside the finished document (26). |
| **08 Privacy** — `desktop-privacy.png`, `mobile-privacy.png` | 7, 8, 29 | Three plain promises replace a legal wall of text (7, 8). Reset, rule tests and read-only helper links are explicit, accessible actions rather than hidden settings (29). The original lock-and-key SVG reinforces “the key stays with you”. |
| **08b English** — `desktop-privacy-english.png`, `mobile-privacy-english.png` | 29, 32 | Language toggle changes `html lang`, keeps the same composition and preserves every label/focus behaviour (29). Devanagari spacing and the English fallback were checked together at phone widths (32). |
| **10 Helper view** — `desktop-helper.png`, `mobile-helper.png` | 7, 8, 29 | The read-only banner is prominent; fact inputs, ticks, slider, regime toggle, OCR/sample controls, bank controls and the new inline steppers are disabled. The helper invitation is introduced calmly before any personal data (7), with trust framing (8) and clear announcement/state (29). |
| **11 Rule tests** — `desktop-tests.png`, `mobile-tests.png` | 8, 26, 27, 28, 30 | The public fixture ledger uses the same studio system: a verification headline, summary verdict and result rows (8, 30). All fixtures pass; incomplete or failed rows would be locateable (26), and the comparison columns degrade cleanly on phones (27, 28). |
| **Edge states** — `invalid-amount`, `real-upload`, `bank-empty`, `reset` | 18, 19, 24, 26 | Invalid input, a real local upload, an empty reply and a cleared case are captured at both viewports. Guidance precedes validation, suggestions remain distinct, and the reset state is visually identical to a fresh case (18, 19, 24, 26). |

## 4. Complete reference coverage

Every one of the 33 curated references is accounted for. IDs are the canonical IDs in [`../design-review/references.json`](../design-review/references.json); the same URLs and designer credits remain there.

| ID | Theme | Where applied |
| ---: | --- | --- |
| 1 | Fintech trust | Act screen first impression; quiet privacy chip in masthead |
| 2 | Landing rhythm | Chapter-head spacing and single dominant CTA on Act |
| 3 | Warm editorial data | Verdict panel, timeline map, trace rows |
| 4 | Mobile overview | Gaps strip, packet side rail, compressed mobile density |
| 5 | Information density | Numbered gap ledger and grouped evidence states |
| 6 | Healthcare clarity | Emergency action order and disclaimer placement |
| 7 | Sensitive onboarding | Question preamble, privacy promises, helper introduction |
| 8 | Trust-driven platform | Case packet, bank reading, rule-test ledger, helper framing |
| 9 | Emotional tone | Crisis-safe copy and non-alarmist palette |
| 10 | Emergency action | 1930 rust-led action row |
| 11 | Emergency kit | Separation of call/report from bank-block checklist |
| 12 | Urgency without panic | Structure-led urgency; no alarmist decoration or motion |
| 13 | Emergency concept | Phone-first, single-tap action layout |
| 14 | Questionnaire | Three numbered question chunks and visible progress |
| 15 | Minimal questionnaire | Low-noise form surfaces and large touch targets |
| 16 | Mobile quiz | Compact radio answer rows for regime questions |
| 17 | Sensitive forms | Non-judgmental bank/account/fault grouping |
| 18 | Evidence intake | Distinct facts / evidence / paste stages |
| 19 | OCR guidance | Offline/no-model guidance before extraction |
| 20 | Field confirmation | Confidence pills and per-field confirm controls |
| 21 | Timeline spine | Recovery timeline event markers and axis |
| 22 | Timeline bands | 2017/2027 window band and counterfactual |
| 23 | Progress pattern | Day slider, steppers and progress readout |
| 24 | Accessible forms | Inline assistance across intake, bank reply and tests |
| 25 | Date inputs | Native labelled date/time fields and tabular numerals |
| 26 | Missing-state highlighting | Gap checklist, invalid state and evidence completeness |
| 27 | Comparison | Regime pill, counterfactual diff and status labels |
| 28 | Mobile tables | All-path rows and classification rows at 320–430px |
| 29 | Civic accessibility | “Not sure”, focus behaviour, bilingual labels, helper banner |
| 30 | Swiss typography | Grid, hard rules, asymmetric heads and numbering |
| 31 | Calm editorial tone | Warm neutral field and neutral crisis language |
| 32 | Devanagari craft | Hindi-first font stack and phone-width Hindi checks |
| 33 | Motion restraint | 160–180 ms state transitions and reduced-motion fallback |

## 5. Evidence and verification

- **Finished gallery:** [`gallery.html`](gallery.html) — 20 paired states, each with desktop 1440px and mobile 390px full-page captures in [`screenshots/`](screenshots/).
- **Capture report:** [`capture_report.json`](capture_report.json) — 40 screenshots, six-width responsive audit at 320/360/390/430/768/1440px, typography, touch targets, focus, contrast, console/page errors, timeline interactions, reduced-motion fallback and helper stepper isolation. **0 issues.**
- **Rule tests in browser:** 120 / 120 fixture cases pass on both desktop and mobile captures.
- **Timeline interaction evidence:** stepper moved day 2 → 3 → 2; readout followed (`दिन 3 / 10`); progress property `30%`.
- **Helper isolation:** `#dayEarlier` and `#dayLater` both disabled in helper mode.
- **Reduced motion:** `prefers-reduced-motion` matched; transition and animation durations reduced to `1e-05s`.
- **Before state:** [`../live_screenshots/`](../live_screenshots/) preserves the live “before” desktop and mobile screens for comparison.

The full functional, browser, UI, typecheck, infra, staging and eval verification is recorded in `wapas/artifacts/local_verification.txt` after `npm run verify:all`.

## 6. Explicitly not done

- No live AWS frontend replacement, CloudFront work, deployment or spend.
- No backend, engine, fixture, API-contract or test-selector rewrite.
- No new external font, script, image, Pinterest asset or copied interface.
- No push, PR or submission.
