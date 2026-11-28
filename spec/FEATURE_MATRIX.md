# Feature matrix (scores 1–5)

| Mechanism | User value | Novelty | Effort (h) | AWS role | Demo | Decision |
|---|---|---|---|---|---|---|
| Versioned regulatory engine | 5 | 4 | 4 | Lambda | 3 | **P0 core** |
| Counterfactual simulator | 4 | 5 | 2 (sweep over engine) | Lambda | 5 | **P0, merged into Timeline** |
| Fraud recovery timeline | 5 | 4 | 5 | — | 5 | **P0 SIGNATURE** (timeline + counterfactual + provenance in one view) |
| Explainable decision provenance | 4 | 4 | 1.5 | — | 4 | **P0** (tap a verdict to see its trace) |
| Evidence-gap detection | 5 | 3 | 1.5 | — | 3 | **P0** |
| Ready-to-file packet | 5 | 2 | 3 | S3 | 4 | **P0** |
| Event-driven deadlines | 4 | 3 | 2 | EventBridge Scheduler, SES | 3 | **P0** |
| Evidence integrity (SHA-256 index) | 3 | 3 | 1 | S3 | 2 | **P0** (cheap, credibility) |
| Multimodal reconciliation | 3 | 4 | 3 | Bedrock | 3 | P1 |
| Bank-reply analysis | 4 | 4 | 3 | Bedrock + rules | 4 | P1 |
| Hindi voice workflow | 4 | 3 | 3 | Transcribe | 4 | P1 |
| Helper mode | 4 | 3 | 2.5 | DynamoDB | 3 | P1 |
| Fraud detection / scam classifier | — | 1 | — | — | — | **Rejected** (saturated, off-mission) |
| Chat interface | — | 1 | — | — | — | **Rejected** (gate) |
| Mule-account graph | — | — | — | — | — | **Rejected** (private data) |

**One signature:** the Recovery Timeline. Supporting cast: the engine (its brain), the gap detector and packet (its output), and reminders (its follow-through).
