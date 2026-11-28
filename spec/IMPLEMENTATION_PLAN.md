# Implementation plan

- Now 28 Nov ~22:20 IST. Deadline 30 Nov 23:59, so **about 49.5 h** remain.
- **Feature freeze Mon 30 Nov 17:00. Submit by 21:00** (3 h buffer after submit target, 7 h after freeze).
- **Team capacity is unconfirmed.** The plan assumes 2–4 people. Solo: drop all P1 except the Hindi copy.

## Critical path
```
Account checks (H0-1) → rule packs + fixtures (H1-6) → engine.py/engine.ts parity (H4-8)
     → /assess API + Timeline screen (H8-16) → FIRST DEPLOY (Sun 23:00) → packet + reminders → video
Extraction (parallel, H2-12) and Act Now/intake screens (parallel) join at the Timeline.
```

## Workstreams and file ownership (shared interface = `rules/packs/*.json` + `API_CONTRACT.md`, frozen at H2)
| Owner | Files | P0 hours |
|---|---|---|
| A: rules | `rules/`, `backend/engine.py`, `frontend/src/engine.ts`, fixtures | 7 |
| B: backend/AWS | `template.yaml`, `backend/app.py`, `extract.py`, `remind.py`, `packet.py` | 8 |
| C: frontend | `frontend/src/screens/*`, Timeline component | 9 |
| D: content/QA | `i18n/hi.json`, synthetic screenshots (30), docs, video, benchmark runs | 6 |
| | **P0 total ≈ 30 person-hours** (≈ 12–15 h wall-clock with 3–4 people) | |

## Milestones
| When (IST) | Milestone | Exit criterion |
|---|---|---|
| Sat 28, 23:30 | M0 | Free-plan account. Bedrock Nova Lite invoke OK in ap-south-1. SES verified addresses. Builder Center verification done for all members. Repo scaffolded |
| Sun 29, 11:00 | M1 | Rule packs + G/B fixtures pass in Python **and** TS |
| Sun 29, 18:00 | M2 | Extraction ≥ 90% on the synthetic set. `/assess`, `/extract` working locally |
| **Sun 29, 23:00** | **M3: first AWS deploy** | Public URL. Act Now → manual intake → Timeline works on a phone over 4G |
| Mon 30, 12:00 | M4 | Packet PDF, reminders + `.ics`, gaps, Hindi copy. All benchmark suites G/B/C/P/I/S green |
| Mon 30, 15:00 | M5 | P1 picks (voice → helper → bank-reply, in that order, only if M4 is green) |
| Mon 30, 17:00 | Freeze | Smoke test. Record video (2 takes). Brief + build summary |
| Mon 30, 21:00 | Submit | Drive folder (brief, build summary, URL, repo link, video). Builder alias. Team Leader submits. Screenshot of confirmation |

**Finals (by 17 Dec):**
- Timed peer pilot.
- Voice in 1–2 more languages.
- I4C restoration pack after reading the SOP first-hand.
- Ombudsman letter.
- Load test.
- Re-verify the RBI date.

## Execution status (2026-11-28, local only)

| Milestone | Status | Evidence / gap |
|---|---|---|
| M0 | Partial | Rule packs and code scaffold exist; no Free-plan account, Bedrock/Transcribe/SES checks, Builder Center verification or public URL |
| M1 | Done locally | `wapas/engine/test/engine.test.ts` 63/63; `wapas/backend/test_engine.py` 4/4 including Python–TypeScript parity over all 60 fixtures |
| M2 | Partial | `/assess` works locally; `/uploads` + `/extract` are wired with 2 MB/type limits, AI budget counters and a deterministic manual fallback. Extraction ≥90% is unverified: no synthetic screenshots were run |
| M3 | Not started | Sam scaffold validates offline, but no deploy was attempted; approval and account are still required |
| M4 | Partial | Evidence gaps, `.ics` reminders, hashed packet and Hindi UI exist; SES/bank-ready PDF and scheduled-email path need AWS |
| M5 | Built locally, unverified on AWS | Hindi Transcribe job flow, scoped/revocable helper tokens with read-only web view, and rule-only bank-reply classifier are implemented. Real hi-IN accuracy, SES/Transcribe access and the helper UI against a deployed case remain untested |

Local verification commands: `npm test`, `npm run test:api`, `npm run typecheck`, `npm run build:engine`, `npm run validate:infra`. `sam` is not installed; `aws cloudformation validate-template` was deliberately not called because it would contact AWS. The browser demo is served at `http://127.0.0.1:8765/` while that local server is running. No outcome claims depend on a deployed service.
