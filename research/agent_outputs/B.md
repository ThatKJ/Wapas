# Lane B: Saturation vs. whitespace (Indian civic/consumer tech)
Method: ~14 searches/fetches, 28 Nov 2026. No official hackathon winner datasets exist publicly; saturation levels are **estimated proxies** (inference from SIH PS lists, idea listicles, and my prior of typical hackathon output), not counts. Evidence in B_evidence.jsonl.

## 1. Saturation table (estimated proxy; label = inference)
| Archetype | Examples / signal | Sat. |
|---|---|---|
| Govt scheme chatbot / FAQ bot | SIH FAQ-chatbot PS (B-001); myScheme exists (B-006); listicle "scheme eligibility checker" (B-002) | H |
| Crop advisory / disease detector / price predictor | SIH25 Punjab crop advisory (B-001); listicle (B-002) | H |
| Mental-health chatbot (regional) | listicle (B-002) | H |
| Fake news / deepfake detector | RAKSHAM theme (B-004); not seen as SIH recurring (B-001) | M-H |
| UPI/SMS fraud classifier | RAKSHAM fraud focus (B-004); Chakshu exists (B-011) | H |
| Pothole / waste / smart parking / AQI dashboards | listicle (B-002) | H |
| Grievance bot ("file complaint via chat") | farmer grievance bot (B-002); CPGRAMS, NCH (B-009,B-010) | H |
| Hospital bed / medicine verifier / health screening | listicle (B-002) | M |
| RTI assistant | listicle (B-002) | M |
| Train live status / crowding | Where is my Train third-party, RailOne (B-012) | M |
| Document-to-action workflow agents (rejection prevention, evidence packs) | few signs | L |
| Deadline/limitation-clock trackers for citizens | none seen | L |

Judge signals (B-002 blog rubric, unofficial): problem understanding with real users 30%, innovation 20%. RAKSHAM expected testable, reliable, privacy-respecting solutions (B-004). AI for Bharat: ~96k registrations, >1,400 prototypes (B-003, unverified) so generic ideas drown. No public Techfest "Campus to Cloud" winner info found (B-005).

## 2. Existing platforms and known gaps
| Area | Existing | Gap evidence |
|---|---|---|
| Scheme discovery | myScheme, Haqdarshak, Jan Samarth | Discovery only; ~20% exclusion from documentation (self-reported) (B-006,B-007); errors surface months after rejection (B-008) |
| Consumer grievance | NCH, e-Daakhil, CPGRAMS | e-Daakhil admitted 1.10 lakh vs disposed 34k (B-010); 35% state cases >3 yrs; closure/appeal mechanics are citizen-opaque (B-009) |
| Fraud | Chakshu, 1930, NCRP | Chakshu gives no case feedback; post-loss steps (bank written follow-up, FIR) are scattered (B-011) |
| Commuting | RailOne (replaced UTS Mar 2026), WIMT | Migration churn, payment-failure complaints (B-012) |
| Labour | e-Shram | 31 cr registered, 14 schemes mapped, self-declared (B-013) |
| MSME | Khatabook/Vyapar, GST tools | Supplier non-filing blocks ITC; conflicts with MSMED payment clock (B-014) |
| Tenancy | none official | Deposit/HRA evidence is the user's burden (B-015) |
| Accessibility | Sugamya Bharat | ~1,400 complaints in 3 yrs, narrow categories (B-016) |

## 3. Whitespace: workflow gaps (hypotheses unless noted)
1. **Pre-submission rejection checker for scheme/scholarship applications**: user uploads document photos; Textract + rules flag name/DOB/Aadhaar mismatches before applying. Evidence: B-007, B-008. Fact: rejections appear late; inference: pre-check is unserved.
2. **Rejection-letter decoder + appeal drafter** (scheme/scholarship/loan rejection to specific cure steps and appeal letter). B-008, B-009.
3. **Post-fraud "first 24h" case file**: ordered checklist (1930, bank written notice, NCRP, evidence screenshots/transaction ID bundle, deadlines), plus status clock. B-011.
4. **Complaint-evidence bundler for consumer disputes**: turns bills/chats/emails into a dated legal-notice-ready file and tracks escalation ladder (NCH, then e-Daakhil). B-010.
5. **Grievance escalation clock**: tracks CPGRAMS/ticket timelines, interim replies, and when appeal/reopen is allowed. B-009.
6. **Tenant deposit evidence vault**: move-in photo diff vs move-out, rent trail from UPI/bank statements, auto HRA receipts, deduction-dispute letter. B-015.
7. **GST supplier-risk and ITC-deadline alert for small buyers**: upload purchase list, flag invoices not in 2B near s16(4) cutoff and generate supplier nudge messages. B-014 (verify law).
8. **Informal worker benefit-to-registration mapper**: e-Shram registrant checks which of 14 mapped schemes they actually qualify for, and what documents are missing. B-013.
9. **Station-level accessibility reality log**: PwD travellers get a pre-trip checklist (lift, ramp, tactile) and a one-tap structured Sugamya complaint. B-016. Weak: needs data; crowd-sourced, so single-user MVP is a complaint generator only.
10. **Scam-message-to-action explainer for assisted users (family-delegate mode)**: forwards suspicious message, returns explanation in vernacular plus how to report to Chakshu; differs from classifiers by action orientation. B-004, B-011. Medium saturation risk.
11. **MSME late-payment (MSMED 45-day) demand notice generator with interest computation**. B-014. Hypothesis, verify statute.
12. **Document-photo to eligibility-gap list for first-gen applicants (scholarship docs: income, caste, domicile cert expiry)**. B-007.

## 4. Coordinator guidance (inference)
- Avoid: bare chatbots, classifiers, dashboards (hard gates + saturated).
- Strongest pattern: unstructured user documents in, deterministic checks + dated action plan out (fits Textract/Bedrock + Lambda/DynamoDB on free tier; no govt integration).
- Caveat: all "gaps" are inferred from absence of evidence; competitor tools (Haqdarshak assisted agents, bank apps) may partially cover them.
