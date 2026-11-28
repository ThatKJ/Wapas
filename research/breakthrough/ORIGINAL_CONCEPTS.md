# Serious concepts (only those with a concrete mechanism; no filler)

| | Problem | Mechanism | Input → Computation → Output | Baseline | Innovation tests | Status |
|---|---|---|---|---|---|---|
| A | Outdoor workers exposed to heat stress | WBGT physics + schedule optimisation | Hourly forecast + workload → WBGT + work-rest → shift plan | Fixed shifts; coolest-hours sort | **Fails** baseline + invention (E1: equals the sort). ChatGPT test passes, removal test passes, but the core is trivial | Rejected |
| B | Failed borewells | Gaussian-process interpolation of monitoring-well levels with uncertainty | Lat/long → GP posterior → depth ± σ, failure risk | Nearest-station value (leave-one-out) | Would pass invention/baseline **if** data existed | Dropped (data test) |
| C | Fake UPI screenshots defrauding merchants | RRN-structure vs timestamp consistency + layout forensics | Screenshot → parsed RRN/time → consistency verdict | Visual check | Fails simplest-alternative test (bank app/soundbox); RRN format unverified | Rejected |
| W | Fraud victims miss time-bound rights | Temporal rules-as-data interpreter + counterfactual sweep + Python/TS parity | Evidence + timestamps → regime-selected rule evaluation over date grid → verdicts, amounts, deadlines, traces | Static explainers; general LLM answers (not yet measured) | ChatGPT: not reliably (needs date-exact, regime-correct, cited output; to be measured). Removal: **passes** (no AI in the core). Invention: application-level. Demo: 30 s cliff. Reproducible: public fixtures. First-user: yes | **Survives** |
