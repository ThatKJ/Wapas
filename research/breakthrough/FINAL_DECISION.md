# Final decision: **build Wapas now. Stop research.**

This sprint found no candidate that clears the "genuine technical invention" bar while also passing the data, first-user and deadline tests.
- The one testable breakthrough candidate (heat-scheduling) **failed its own baseline experiment**.
- The one with real invention potential (groundwater GP) **failed the data test** within the time left.
- Wapas survives as an honest *application-level* contribution: deterministic, primary-sourced, testable, demoable.

**Required sentence (targets marked):**
> We have developed a mechanism that takes **a fraud victim's transaction details and reporting timestamps** as input, computes **their regime-correct liability/compensation position, every statutory deadline, and how each changes with reporting date** using **an effective-date-versioned rules-as-data interpreter (identical Python and TypeScript implementations, each verdict traced to an RBI paragraph) swept over a date grid**, and achieves **[measured: 15/15 primary-cited checks; target: 100% on ≥50 fixtures]** compared with **general-purpose LLM answers and static explainers [target: measure LLM accuracy on the same fixtures before submission; no result claimed yet]**.

**Do not add features to "rescue" novelty.** Build the frozen P0 in `../../spec/`, with one change:
- Add the **LLM-baseline benchmark**: run the fixture set through a general LLM (Bedrock Nova Lite in our own account, about ₹0) and report its accuracy next to ours. That supplies the baseline judges will ask for. It takes about 1.5 h, inside the P1 budget.

**Judge-proof answers**
- *What did you invent?* A temporal rules-as-data engine for RBI fraud liability, plus a counterfactual sweep that exposes the day-level cliff.
- *Isn't this already available?* Rules-as-code exists (OpenFisca, Catala). This application, regime-versioned and per-case, wasn't found (weak negative).
- *Baseline?* The LLM-on-fixtures measurement.
- *If AI disappears?* The core is unaffected.

**Time:** about 49.5 h remain (now 22:27 IST, 28 Nov). Start M0 immediately per `spec/IMPLEMENTATION_PLAN.md`.
