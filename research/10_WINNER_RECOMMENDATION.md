# 10 — Recommendation: build **C01 Wapas**

## Decision
Build Wapas, a regime-aware fraud-recovery rights engine.

## Why it beats the alternatives
1. **It leads on every axis, and the lead survives the downside case.** Its pessimistic score (64) is above both runners-up's *base* score (59). The ranking holds under judge disagreement of ±4 per axis.
2. **The core is deterministic and verified against the primary RBI text** (X-004). The spike passes 14/14 checks. It does not depend on Bedrock, so it survives the Free-plan and quota risk and AI-wrong attacks.
3. **Timing is strong, not just a weakness.** New rights take effect 15 days after Demo Day. The pitch: "On 1 Jan 2027 every fraud victim in India gets new rights, but only if they act within 5 days and report to two places. Nobody will know. Wapas does it." Today's victims are still served by the 2017 rules and the 1930 freeze/restoration path.
4. **The demo payoff is instant and visual:** a screenshot becomes a ₹ verdict, three countdowns and a cited complaint in under 30 seconds.
5. **AWS is load-bearing.** Durable per-case timers (EventBridge Scheduler), a secure evidence store, managed multimodal extraction in an India region, and serverless cost of about $0 idle.

## Must validate before or at the start of implementation (hour 0–2)
- [ ] Bedrock Nova Lite access works in the Free-plan account via the India geo profile. If not, use Textract plus manual entry.
- [ ] Read the MHA restoration SOP first-hand (X-007 is press only).
- [ ] Re-read the 2017 circular paras 6–7: the 3 working days run **from the bank's communication**, not the transaction (fix the spike assumption).
- [ ] Confirm the SFB, PB, RRB and UCB directions use the same paragraph content as the commercial-bank directions, or cite the direction names only.
- [ ] Check that SES sandbox limits are acceptable for the demo (verified addresses plus `.ics`).
- [ ] Every team member's Builder Center and SheerID verification is in progress (admin blocker, `00`).

## When the runner-up becomes preferable
- **Choose C03 Hisaab** if someone on the team has direct access to daily-wage workers who can be filmed using it before 30 Nov (real users beat everything on Bharat Impact), **and** a Hindi speaker can own the voice UX.
- **Choose C02 Atka** if the team cannot accept financial-PII handling at all, or if a judge-facing campus/student story is mandatory.
- **Abandon C01** if RBI defers the 1 Jan 2027 date before submission (the re-check takes 1 minute) **and** the team judges the 2017 regime too weak to carry the story.

## Confidence: moderate-high on the *relative* ranking, moderate on absolute success
- **Higher confidence:** the problem scale and legal rules are primary-sourced, the core spike runs, and no direct competitor was found.
- **Lower confidence:**
  - The competitor search was shallow (about 11 searches).
  - No real-user validation has been done.
  - Several A-lane statistics need primary checks.
  - Judging preferences are inferred, not documented.
- **No win probability is claimed.**
