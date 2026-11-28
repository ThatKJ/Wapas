"""Deterministic bank-reply classifier — no model call, no liability decision.

The bank always decides. This only routes the next step using the reply's words
and the already-computed deadline, with a rule-only fallback for anything else.
"""
from __future__ import annotations

import re
from typing import Any

import engine

CITE_BANK = "RBI RBC (CB) 3rd Amendment Directions 2026, paras 76K and 76Q"
CITE_2017 = "RBI circular 2017, paras 9 and 10"

NEGLECTION = ("negligen", "otp", "pin shared", "customer fault", "customer's fault",
              "shared the otp", "गलती", "ओटीपी", "लापरवाही")
REJECTION = ("reject", "declined", "not accepted", "अस्वीकृत", "खारिज")
PARTIAL = ("partial", "part payment", "आंशिक", "कुछ राशि")
RESOLVED = ("credited", "refunded", "reversed", "full refund", "वापस", "क्रेडिट", "पूरी राशि")
REASON = ("because", "reason", "under para", "according to", "कारण", "पैराग्राफ")


def _deadline(facts: dict, as_of: str) -> tuple[str | None, str | None]:
    result = engine.assess(facts, as_of)
    today = engine.ist_date(as_of)
    candidates = [d for d in result["deadlines"] if re.search(r"response|resolution|bank", d["id"])]
    for d in candidates:
        if today and d["dueDate"] and today > d["dueDate"]:
            return d["dueDate"], d["cite"]
    for d in candidates:
        if d["dueDate"]:
            return d["dueDate"], d["cite"]
    return None, CITE_2017 if "R2017" in [r["regime"] for r in result["regimes"]] else CITE_BANK


def classify(text: str, facts: dict, as_of: str) -> dict[str, Any]:
    low = (text or "").lower()
    due, cite = _deadline(facts, as_of)
    if not low.strip():
        kind = "SILENT_PAST_DEADLINE" if due and engine.ist_date(as_of) and engine.ist_date(as_of) > due else "NO_REPLY_YET"
        steps = ["Send a written reminder to the bank quoting the deadline and ask for a reasoned decision.",
                 "Keep the delivery proof. Escalate to the RBI Ombudsman after the applicable waiting period."]
        return {"class": kind, "deadline": due, "next_steps": steps, "cite": cite, "bank_decides": True}
    if any(word in low for word in PARTIAL):
        kind = "PARTIAL"
        steps = ["Keep the credit and record the exact amount and date.",
                 "Ask in writing for the balance under the cited paragraph and for reasons for the short payment."]
    elif any(word in low for word in RESOLVED):
        kind = "RESOLVED"
        steps = ["Confirm the full amount in your account statement and keep the bank message.",
                 "Cancel unused reminders, but keep the case packet until the statement arrives."]
    elif any(word in low for word in NEGLECTION) and any(word in low for word in REJECTION):
        # A customer-fault finding is a kind of rejection: require a rejection
        # cue so "OTP verification pending" is not mis-routed.
        kind = "REJECTED_NEGLIGENCE"
        steps = ["Ask the bank to state the specific paragraph and evidence for its customer-fault finding.",
                 "Reply with your timeline and 1930 acknowledgement; the bank decides, but must give reasons."]
    elif any(word in low for word in REJECTION):
        kind = "REJECTED_NO_REASON" if not any(word in low for word in REASON) else "REJECTED_WITH_REASON"
        steps = ["Ask for the missing written reasons and the paragraph the bank relied on.",
                 "If the reply is late or unreasoned, escalate to the RBI Ombudsman with the case packet."]
    else:
        kind = "UNCLASSIFIED_RULE_ONLY"
        steps = ["Do not send this reply to a language model for a decision; treat it as evidence.",
                 "Enter the bank's date and reasons manually, then re-run the timeline."]
    return {"class": kind, "deadline": due, "next_steps": steps, "cite": cite, "bank_decides": True}
