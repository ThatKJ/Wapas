# 00 — Verified competition constraints

Verified 2026-11-28 ~21:15 IST.
- **PS** = official problem-statement PDF, https://techfest.org/media/compiProbStatement/Campus_to_Cloud_Hackathon_sponsored_by_AWS.docx_2_compressed.pdf. 6 pages, PDF ModDate 2026-11-24. The local copy at `~/Hackathons/AWS-IITB/` is **byte-identical** (SHA-1 `90c9adc7…`). Text is in `spikes/problem_statement_extracted.txt`.
- **WEB** = https://techfest.org/competitions/aws, rendered via Playwright. Snapshot is in `spikes/techfest_aws_page_snapshot_2026-11-28.yml`.

| Constraint | Value | Source |
|---|---|---|
| Problem | Find a real everyday problem and build and deploy a working AWS solution that makes lives *measurably* better | PS p1 |
| Example systems | local trains, university campuses, govt portals, scholarship schemes, municipal water | PS p1 |
| Build platform | **AWS Free Tier** | PS p1, p4; WEB rule 6 |
| Live URL | Deployed on AWS and **accessible through Demo Day (17 Dec)** | PS p1; WEB rule 7 |
| Deliverables | Live URL, idea brief, build summary (AWS services + why), code repo (public "encouraged"), demo video **< 3 min** | PS p1–2; WEB |
| Video content | problem, who it helps, how it works, impact, "why should the majority of people care" | PS p1 |
| Submission mechanics | Everything goes in **one Google Drive folder**. That folder link goes in the 'Submission Link' field. **Team Leader only** | PS p2; WEB rule 8 |
| Submission form also asks for | Builder Center **alias**, idea, live project URL | PS p4 (Step 4) |
| Registration deadline | **30 Nov 2026 23:59 IST** (same as submission) | PS p5; WEB |
| R1 submission | **30 Nov 2026 23:59 IST** | PS p5; WEB |
| R1 results | by 5 Dec 2026 | PS p5; WEB |
| Finals | 17 Dec 2026, in person at IIT Bombay. 3-min live demo + 2-min Q&A | PS p3, p5; WEB |
| Advancement | Top 35 teams | PS p2; WEB |
| Eligibility | Students at any Indian institution, aged 18+. Solo or teams of up to 4 | PS p3; WEB |
| Win eligibility | **Every participant** needs a Builder Center account plus SheerID student verification | PS p5 rule 4; WEB rule 5 |
| Originality | Original team work. "Not protected by patents, copyrights, or publications" | PS p5 rules 3, 7 |
| Queries | Only through the portal's Doubt section. Email queries are ignored | PS p5 |
| Rubric (R1 and R2) | Bharat Impact 30 / Working AWS Build 25 / Innovation 25 / Demo & Storytelling 20 | PS p4 |
| Prizes | Top 3 get money via NEFT by May 2027. **Amount not stated** in PS or WEB | PS p6 |

## Discrepancies and ambiguities
1. **Prize amount** is not stated anywhere. It does not matter for the decision.
2. **Public repo**: the PS says "encouraged" but also lists it as a required deliverable. The safe reading is that a repo link is required and public is preferred.
3. **"Free Tier" vs credits**: the PS says "up to $200 credits". The newer AWS Free plan model (see `06_AWS_FEASIBILITY.md`) means "Free Tier" probably means a Free-plan account. Using Paid-plan-only services could be read as breaking rule 6. **Ask via the Doubt section if a Paid-plan service is needed.**
4. **Student verification**: the PS recommends verifying by **27 Nov**, which has already passed. It is a recommendation, not a cutoff, but SheerID review can take time. **This is the biggest administrative blocker. Every member must start now.**
5. The user's brief says "Top 35 teams advance". That matches the sources. No other conflicts were found between the brief, PS and WEB.

## Immediate admin blockers (human actions)
- [ ] Every member: Builder Center profile, alias, and SheerID verification **today**
- [ ] Team registration on techfest.org (Team ID) before 30 Nov 23:59
- [ ] AWS account (Free plan), budget alert, region decision
- [ ] Team Leader owns the final Google Drive submission
