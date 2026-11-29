# UX and accessibility review — Wapas simplified journey

**Checkpoint:** `7311f94`  
**Date:** 2026-11-29  
**Method:** Real headless Chromium 156.0.8078.4 via Playwright against the existing preview at `http://127.0.0.1:8765/`. I clicked through the landing → synthetic demo → guided case flow, typed/selected conditional answers, pressed Tab through focus order, scrolled to 320/390/1440 px widths, toggled disclosures, and compared computed styles and rendered geometry with `prefers-reduced-motion: reduce`. Selector-only tests were read as context, not as proof.

**Machine evidence:** [`wapas/artifacts/ux_accessibility_review.json`](../artifacts/ux_accessibility_review.json)  
**Screenshots:** [`wapas/artifacts/ux-review/`](../artifacts/ux-review/)

This review does **not** propose a redesign. It checks the already-approved Direction B “Human-Centred Recovery” foundation with Direction A numbered actions/hard rules and Direction C status labels/tabular numerals. Recommendations below are local corrections to that direction.

## Strengths confirmed in the rendered app

- **One-click demo is genuinely one click and fast.** “Explore a synthetic demo” landed on the workspace in **101 ms** in the real browser. The resulting home shows one dominant action card (`1` hero action out of `3`), labelled **“DO THIS NOW”**, plus a plain-language situation verdict and a separate “You can also do now” block. Evidence: [`workspace-1440.png`](../artifacts/ux-review/workspace-1440.png), `checks.demo_workspace_1440`.
- **Guided hierarchy is mostly intact.** Landing has one H1; the workspace has one H1 (“Your recovery case”), status chips, tabular numerals, and no refund promise. The demo verdict says the bank decides and no refund is guaranteed. Evidence: `checks.demo_workspace_1440.nav.verdict`.
- **Contextual tools are present and bounded.** The overview surfaced four tools (“What if?”, “Important dates”, “My payments”, “Get family help”), not an unbounded menu. Evidence: `checks.demo_workspace_1440.nav.tools`.
- **Progressive disclosure works.** Eight `<details>` regions were present; three clicked summaries opened correctly (rules, one pathway, etc.). Evidence: `checks.progressive_disclosure_desktop`.
- **Conditional questions work with real interaction.** Selecting “Yes” for 1930 and bank reporting revealed both detail groups; selecting `third_party`/`unknown` revealed the account question. Evidence: `checks.guided_conditional_390`, `checks.conditional_extra_390`, [`questions-390-conditional.png`](../artifacts/ux-review/questions-390-conditional.png).
- **No page-level horizontal overflow** at 320, 390, or 1440 px (`scrollWidth === viewport width`). The fixed bottom nav did not overlap workspace text in the scrolled-to-bottom check. Evidence: `checks.mobile_320/390`, [`workspace-bottom-320.png`](../artifacts/ux-review/workspace-bottom-320.png).
- **Reduced motion is implemented correctly.** With `prefers-reduced-motion: reduce`, measured animation count was **0** on both landing and workspace (versus 6 landing animations normally). Evidence: `checks.reduced_motion_1440`, [`reduced-motion-1440.png`](../artifacts/ux-review/reduced-motion-1440.png).
- **Focus is visible for interactive controls.** Buttons/nav items showed a 3 px emerald focus outline; form fields showed a mint box-shadow. Evidence: `checks.keyboard_focus_1440`, `checks.guided_conditional_390.focus_order`.

## Material issues, ranked by severity

### High — Mobile workspace shows two simultaneous navigations, one of them horizontally hidden

At ≤900 px the code renders both a horizontally scrollable `.ws-nav` strip and a fixed five-item bottom nav. Measured at 390 px: `.ws-nav` displayed as `flex` with **11 buttons**, `scrollWidth 1550` versus `clientWidth 360`; the scrollbar is hidden. The bottom nav displayed as `grid` with the same five core destinations.

Keyboard Tab order from the skip link was: header → language → save → **11 module strip items** → main actions → four tool cards → four disclosures → **5 duplicate bottom-nav items**. Several module names (“What if?”, “Understand bank reply”, “Important dates”, “Get family help”, “Privacy & settings”) are not visible until the strip is scrolled sideways, yet they are early tab stops. This is a hidden affordance and touch-target/navigation conflict that selector tests can pass while the rendered experience is confusing.

Evidence: `checks.mobile_390.workspace_nav`, `checks.mobile_390.focus_order`, [`workspace-390.png`](../artifacts/ux-review/workspace-390.png), [`workspace-320.png`](../artifacts/ux-review/workspace-320.png).

**Minimal fix:** choose one mobile navigation model. Preferred small change: keep the fixed bottom nav, hide `.ws-nav` at ≤900 px, and expose the five “More tools” destinations through one “More tools” disclosure/button in the existing tools area. Do not add a third navigation pattern.

### High — Dominant CTA and several small utility labels fail contrast thresholds

Computed contrast from rendered pixels/styles:

- Primary button text “Start recovery”: **3.76:1** at **14.88 px** on `--emerald` (`#0D9668`) — below WCAG AA 4.5:1 for normal text. Same value appears on the workspace “Save” button and several arrow/check glyphs.
- Inactive module numbers in `.ws-nav-num`: **1.41:1** (`#D0D5DD` on `#F9FAFC`) at 11.52 px. Active number is 3.76:1. These are visible ordinal cues, not decorative-only content.

Evidence: `checks.landing_1440.audit.text.lowContrast`, `checks.demo_workspace_1440.audit.text.lowContrast`, [`landing-1440.png`](../artifacts/ux-review/landing-1440.png).

**Minimal fix:** darken only the foreground/background tokens used here: use `#087A55` for primary button backgrounds/text-on-white (≈5.35:1 on white) and `#667085` or darker for inactive `.ws-nav-num` (≈4.76:1 on `#F9FAFC`). No layout change required.

### Medium — Essential micro-labels are below readable text size on mobile

Rendered text below 12 px includes:

- `Required` / `Optional`: **10.56 px** on both question columns.
- `.ws-nav-group` “MORE TOOLS”: **10.88 px**.
- Step labels/dots and section labels: **11.2–11.84 px**.
- Workspace kicker “YOUR NEXT STEP”: **11.2 px**; “Example case · not your data”: 11.52 px.

“Required/Optional” changes what a user must answer, so 10.56 px is a substantive readability issue, not merely small styling. Evidence: `checks.guided_conditional_390.questions_audit.text.small`, `checks.demo_workspace_1440.audit.text.small`, [`questions-390-conditional.png`](../artifacts/ux-review/questions-390-conditional.png).

**Minimal fix:** raise these specific utility classes to at least **12 px** (13 px preferred on small screens). Keep the same hierarchy via weight/color, not smaller size.

### Medium — Motion exceeds the approved restrained timing, though it is not blocking

Normal-motion landing measured one-shot `hero-up` animations at **320 ms** and **400 ms with 120 ms delay**; screen transitions measured `screen-in` at **280 ms**. The approved direction calls for short **160–180 ms** state feedback and no decorative motion. These animations are one-shot, `pointer-events: auto`, and fully suppressed under reduced motion, so they do not block interaction — but they are longer and more staggered than the approved restraint. Infinite `scan`/`shimmer` animations exist in CSS for upload/skeleton states but were not active in the inspected landing/demo states.

Evidence: `checks.landing_1440.audit.animations`, `checks.demo_workspace_1440.audit.animations`, `checks.reduced_motion_1440`, `wapas/artifacts/redesign/DESIGN_RATIONALE.md`.

**Minimal fix:** reduce `hero-up` and `screen-in` durations to 160–180 ms and remove the 120 ms hero-visual delay. Keep the existing reduced-motion override.

### Low — Misleading label: “Open assessment” opens the case overview

The hero console button labelled **“Open assessment”** (`wapas/web/index.html:116`) was clicked in Chromium and landed on `body[data-screen="workspace"]` with title **“Your recovery case”** and heading **“YOUR NEXT STEP”**. It does not open the assessment questionnaire. A user expecting questions gets the overview instead. Evidence: `checks.ambiguous_label_check`, [`landing-1440.png`](../artifacts/ux-review/landing-1440.png).

**Minimal fix:** rename the button to **“See my next step”** (matching the workspace heading) or wire it to the questions screen if “assessment” is intended.

### Low — SPA module buttons misuse `aria-current="page"` and hero heading order skips a level

Workspace module buttons use `aria-current="page"` even though they do not navigate to a new page; the selected module should be conveyed as current-within-app or pressed, not as a page location. Also, the workspace outline goes H1 → H3 (“Report to your bank”) before the first H2 (“Where your case stands”), because the hero next-step title is a `<span>` while the action card uses `<h3>`.

Evidence: `checks.demo_workspace_1440.nav.wsNav.buttons`, `checks.demo_workspace_1440.audit.headings`.

**Minimal fix:** use `aria-current="true"` (or `aria-pressed`) on the selected module button, and render “YOUR NEXT STEP” as an `<h2>` so the first action card has a parent heading.

## Notes on what was checked and found acceptable

- Touch targets: no sub-24 px interactive targets in the mobile workspace; question radio inputs are 13 px but their wrapping `<label>` targets are 44–63 px tall, which is acceptable.
- ARIA/labels: no unnamed interactive controls in the rendered landing, workspace, intake, or questions screens once labels from `<label>` elements were resolved.
- Plain language: the dominant next step, verdict, and tools copy stay within the approved no-refund/no-legal-advice framing; no broad redesign is warranted.
- Navigation duplication is the only structural issue found; the rest are token/label/timing corrections inside the existing design.

## Files written

- `wapas/artifacts/ux_accessibility_review.json`
- `wapas/docs/UX_ACCESSIBILITY_REVIEW.md`
- `wapas/artifacts/ux-review/*.png` (11 screenshots)

No existing application file was modified; no commit, push, or deploy was performed.
