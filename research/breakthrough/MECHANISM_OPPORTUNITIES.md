# Mechanism screen (one pass: 4 data hypotheses → 3 real-data tests)

Data test = is the data downloadable **today**, with no partnership? First-user = does the first user get value alone?

| Mechanism → capability | Indian workflow | Data today? | First-user? | Verdict |
|---|---|---|---|---|
| Physics (WBGT) + optimisation → heat-safe shift plans | Outdoor construction/agri crews | **Yes** (Open-Meteo archive/forecast, no key, verified) | Yes (supervisor) | **Tested.** Failed the baseline test (see EXPERIMENT_RESULTS) |
| Spatial interpolation with uncertainty (GP/kriging) → borewell depth risk | Farmers drilling borewells | **No.** data.gov.in redirects; India-WRIS is a JS app; no file in hand | Yes | Dropped: data not obtainable inside the sprint |
| UPI RRN/UTR structure vs displayed timestamp → fake payment-screenshot check | Kirana merchants | Rule only (RRN format unverified) | Yes | Rejected: simplest alternative (bank app / soundbox) wins; trivially defeated once known |
| Accelerometer pothole sensing | Commuters/municipal | Needs crowd | No | Rejected: saturated, network effect |
| DEM flow accumulation → street waterlogging | Mumbai monsoon | 30 m DEM too coarse | Weak | Rejected: resolution; IITB's own iFLOWS-Mumbai is known prior art |
| Sparse GPS → bus headway/ETA | Delhi bus riders | OTD feed needs signup | Yes | Rejected: maps apps already consume the feed |
| CV crowd counting / rebar counting | Platforms / sites | — | — | Rejected: prior art abundant |
| Ambulance siting / VRP waste routes | Municipal | Institutional data | No | Rejected: first-user test |
| Temporal rules-as-data + counterfactual sweep (Wapas) | Fraud victims | **Yes** (primary RBI texts, read first-hand) | Yes | **Tested.** Survives, with modest novelty (see PRIOR_ART) |
