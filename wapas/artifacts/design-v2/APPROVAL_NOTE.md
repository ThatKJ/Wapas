# Wapas visual direction v2 — approval gate

**Status:** three polished local previews built. Six screenshots captured for visual approval. The shipped app, backend, engine and live AWS frontend are untouched.

**Rollback point:** `693d69f` remains intact. This preview work is additive only.

## What is included

1. `landing.html` — English-first public landing page with immediate 1930 / cybercrime reporting, product promise, how-it-works story, synthetic demo entry and honest no-refund/no-government framing.
2. `intake.html` — focused guided evidence screen with three methods, polished upload surface, preview, stage progress, editable extracted fields, rupee formatting and human-readable validation messages.
3. `timeline.html` — Recovery Timeline with real-case vs what-if separation, milestone journey, plain-language pathways, conditional outcomes, explicit not-guaranteed statement and expandable technical rule details.

All three share `design.css` and `design.js`. English is the default; Hindi is a prominent persistent switch. Static labels and dynamically rendered content both translate.

## Screenshots

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Landing | `screenshots/landing-desktop.png` | `screenshots/landing-mobile.png` |
| Evidence intake | `screenshots/intake-desktop.png` | `screenshots/intake-mobile.png` |
| Recovery Timeline | `screenshots/timeline-desktop.png` | `screenshots/timeline-mobile.png` |

Open `gallery.html` for the six-up review view.

## Local checks

- 6 screenshots captured at 1440×900 and 390×844.
- No horizontal overflow at 320, 360, 390, 430, 768 or 1440px.
- No console or page errors.
- English default confirmed on all three screens.
- Language selection persisted across reload; dynamic what-if label translated to `दिन 6 को रिपोर्ट`.
- See `capture_report.json`.

## Explicitly not done

- No changes to `wapas/web/`, `wapas/backend/`, `wapas/engine/`, tests or deployment configuration.
- No live AWS change, push, PR or submission.
- No visual system applied to remaining screens before approval.
