# Wapas design review — Phase 1–2 evidence and visual approval gate

**Status:** ready for your visual approval. No production redesign has been implemented.

## 1. Phase 1 — what I understood before designing

- **Product:** Wapas is a Hindi-first financial-fraud recovery companion for a distressed Indian user. It must give the user a fast first action, then restore a sense of order and control.
- **Current frontend:** `wapas/web/index.html` is a single-page flow with these surfaces: emergency **Act Now**, evidence **Intake/OCR**, **Questions**, **Timeline**, **Bank-reply analyser**, **Gaps**, **Case packet**, **Privacy**, plus a read-only **helper** banner.
- **Current visual system:** `wapas/web/styles.css` uses a warm paper background, teal primary, amber/brick status colors and card-based layout. This is a functional baseline, not a complete design system.
- **Boundaries I am preserving:** deployed backend and regulatory engine in `wapas/backend/` and `wapas/engine/`, existing tests, and the live prototype at `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev`.
- **Research guidance used:** `ui-ux-pro-max` design-system search returned Minimalism & Swiss Style with low motion and standard density for this product; accessibility searches confirmed focus visibility, error summaries and inline field errors. Apple HIG principles were applied as cross-platform guidance: clarity, deference to content, accessibility and user control.

## 2. Phase 2 — Pinterest research, with access limitation stated

Direct Pinterest browsing is blocked for signed-out sessions in this environment:

- `webfetch` on Pinterest search returned only `Pinterest`.
- Playwright reached HTTP 200, title `Pinterest`, showed a sign-in modal and body text `You are signed out`, and found **0 `a[href*="/pin/"]` links**.

I therefore used the explicit fallback: search-engine indexed Pinterest pin URLs, plus original designer/portfolio URLs where the indexed result named a designer. **33 real pin URLs** were collected. No thumbnails are embedded because no permitted, verified image URL was exposed by the signed-out session. No pin artwork, photograph, icon set or complete interface was copied.

- Full moodboard: [`moodboard.html`](moodboard.html), rendered as [`moodboard-desktop.png`](moodboard-desktop.png) and [`moodboard-mobile.png`](moodboard-mobile.png)
- Machine-readable references: [`references.json`](references.json) and [`references.csv`](references.csv)

### Component mapping summary

| Wapas surface | Reference IDs used as principles |
| --- | --- |
| Landing and first-impression trust | 1, 2, 9, 31 |
| Emergency reporting | 6, 10, 11, 12, 13 |
| Evidence intake / OCR | 18, 19, 20, 25 |
| Questionnaire | 14, 15, 16, 17, 29 |
| Assessment / recovery timeline / counterfactual | 3, 21, 22, 23, 27, 28 |
| Bank-reply analyser | 24, 27, 28 |
| Gaps / case packet / case overview | 4, 5, 26 |
| Helper mode and privacy framing | 7, 8, 29 |
| Hindi-first typography | 30, 32 |
| Motion restraint | 33 |

## 3. Three visual directions with actual rendered previews

Each preview shows three real screens: emergency report (desktop/tablet), recovery timeline (390px) and evidence intake (390px).

### A — Editorial Fintech

![Direction A desktop](direction-a-desktop.png)

Warm paper, black rules, rust action color and newspaper-like hierarchy. Authority comes from typography and order.

- Preview HTML: [`direction-a.html`](direction-a.html)
- Mobile render: [`direction-a-mobile.png`](direction-a-mobile.png)

### B — Human-Centred Recovery

![Direction B desktop](direction-b-desktop.png)

Calm teal, warm paper, stepwise progress and explicit confirmation. The interface behaves like a steady companion rather than a bank dashboard.

- Preview HTML: [`direction-b.html`](direction-b.html)
- Mobile render: [`direction-b-mobile.png`](direction-b-mobile.png)

### C — Modern Civic Utility

![Direction C desktop](direction-c-desktop.png)

High-contrast navy, signal orange, tabular numerals, form-forward tables and a visible “not a government service” disclaimer.

- Preview HTML: [`direction-c.html`](direction-c.html)
- Mobile render: [`direction-c-mobile.png`](direction-c-mobile.png)

## 4. Comparison

Scores are 1–5, judged for this specific product and audience.

| Criterion | A Editorial Fintech | B Human-Centred Recovery | C Modern Civic Utility |
| --- | ---: | ---: | ---: |
| Originality | 4.5 | 3.5 | 4.0 |
| Trust | 4.5 | 4.0 | 4.5 |
| Mobile usability | 4.0 | 4.5 | 4.0 |
| Accessibility | 4.5 | 4.5 | 5.0 |
| Emotional fit for distress | 3.5 | 5.0 | 3.5 |
| Demo memorability | 5.0 | 4.0 | 4.0 |
| Feasibility in existing stack | 4.5 | 4.5 | 4.0 |

**Risks and mitigations**

- **A** is memorable but can feel formal at the moment of panic. Mitigation: keep the reassuring copy and two-step emergency structure.
- **B** has the best emotional fit but risks looking like a generic wellness template. Mitigation: borrow A's hard rules and typographic hierarchy, and keep C's explicit legal/counterfactual content.
- **C** is clearest but can be mistaken for an official government service. Mitigation: repeat the truthful not-government disclaimer and keep the tone service-like, not state-like.

## 5. Recommendation

**Approve Direction B as the foundation**, with two disciplined borrowings:

1. **From A:** hard horizontal rules, numbered actions and editorial headline hierarchy — to prevent B from becoming a soft generic card stack.
2. **From C:** explicit status labels, tabular numerals and the counterfactual comparison table — to keep the regulatory reasoning legible on a cheap phone.

This hybrid best fits the user state: urgent first, calm second, always in control, never misled.

## 6. Verification already completed for the previews

- 8 screenshots rendered locally (4 pages × desktop/mobile).
- 0 horizontal overflow failures at 320, 360, 390, 430, 768 and 1440px: [`preview-render-report.json`](preview-render-report.json).
- All proposed foreground/background pairs pass WCAG AA 4.5:1; minimum measured ratio **5.25:1**: [`contrast-report.json`](contrast-report.json).
- No external image, font download or third-party script is used in the previews.

## 7. Approval gate and next steps

I will not touch `wapas/web/index.html`, `app.js`, `styles.css`, backend, engine, deployment, git remotes, PRs or submissions until you approve.

After approval, I will:

1. create a local rollback checkpoint;
2. build the full custom token/component system from the approved direction;
3. redesign every screen listed in Phase 1, preserving behavior, IDs and API contracts;
4. run existing local TS/Python/browser/UI tests plus 320/360/390/430/768/desktop checks;
5. capture before/after screenshots;
6. redeploy only after local verification passes.

**Please reply with `A`, `B`, `C`, or “B with A/C borrowings” (recommended), plus any changes you want.**
