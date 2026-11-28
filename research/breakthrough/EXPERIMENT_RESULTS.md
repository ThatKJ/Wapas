# Experiments (all measured locally; no fabricated numbers)

## E1: Heat-safe shift optimiser (REAL data)
- **Hypothesis:** forecast-driven shift optimisation yields more compliant productive work than fixed shifts.
- **Inputs:** Open-Meteo hourly archive, Ahmedabad, May 2026 (31 days, peak 44.6 °C), file `openmeteo_ahmedabad_2026-05.json`.
- **Model:**
  - BoM shade WBGT approximation. This *underestimates* sun exposure, which favours the baselines.
  - Illustrative graded work-rest table. The limit L is configurable, defaulting to 28 °C.
- **Baselines:** standard 08–17 shift; state-advisory style 07–12 plus 15–18.
- **Mechanism:** exhaustive 2-block schedule search, optimal for the model (`heat_schedule_experiment.py`).

| Schedule (L=28) | Compliant productive h/day | Over-limit min/day if worked fully |
|---|---|---|
| Standard 08–17 | 0.15 | 471 |
| Advisory 07–12 + 15–18 | 0.37 | 458 |
| Optimiser | 1.09 | 0 |
| **Naive "coolest 11 h in 05–19"** | **1.09** | 0 |
| Coolest 11 h including night | 2.90 | 0 |

At L=26 °C the optimiser reaches 0.19 h/day.

- **Result: failed the baseline test.** The optimiser equals a one-line sort. A full 8 h compliant day is achievable on **0/31 days** under any schedule.
- **Real finding:** under this model, May daytime outdoor moderate work in Ahmedabad cannot be made safe by rescheduling alone. That is a policy insight, not a product mechanism.
- **Limitations:** approximate WBGT; illustrative thresholds (the ISO 7243 primary table wasn't obtained, and press values conflict at 25, 26 and 28 °C); one city and month.
- **Implication: reject candidate A.**

## E2: Wapas counterfactual date-sweep (SYNTHETIC case, primary-text rules)
- `../spikes/c01_rule_engine_spike.py` passes 15/15 checks.
- `../spikes/c01_counterfactual_sweep_output.txt` shows the eligibility cliff at day 5 → 6 (₹17,000 → ₹0) for a ₹20,000 customer-fault case under the 2027 rules.
- **Not yet run:** an LLM-baseline accuracy comparison on the fixtures. It is a **planned** measurement (see FINAL_DECISION).
