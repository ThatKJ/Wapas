"""Wapas deterministic engine — Python port of engine/src/index.ts.

The rule parameters come from the same engine/rules/packs.json. Fixtures in
engine/test/fixtures/cases.json run against this file and the TypeScript engine.
Money is integer paise; dates are IST calendar dates.
"""
from __future__ import annotations

import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

IST = timezone(timedelta(hours=5, minutes=30))
ENGINE_VERSION = "1.0.0"
REGIME_CUTOVER = date(2027, 1, 1)
_HERE = Path(__file__).resolve().parent
_PACK_PATH = next((p for p in (_HERE / "rules" / "packs.json", _HERE.parent / "engine" / "rules" / "packs.json")
                   if p.exists()), _HERE.parent / "engine" / "rules" / "packs.json")
PACKS = json.loads(_PACK_PATH.read_text())


def instant_ms(value: str) -> float:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp() * 1000


def ist_date(value: str | None) -> str | None:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(IST).date().isoformat()
    except ValueError:
        return None


def d(value: str) -> date:
    return date.fromisoformat(value)


def add_days(value: str, n: int) -> str:
    return (d(value) + timedelta(days=n)).isoformat()


def diff_days(a: str, b: str) -> int:
    return (d(b) - d(a)).days


def inr(paise: int | None) -> str:
    if paise is None:
        return "unknown"
    return f"₹{paise // 100}.{paise % 100:02d}"


def json_inputs(values: dict) -> dict:
    """Match JSON.stringify: keys whose value is undefined are omitted."""
    return {k: v for k, v in values.items() if v is not None}


def is_working_day(value: str) -> bool:
    day = d(value)
    if day.weekday() == 6:
        return False
    if day.weekday() == 5:
        ordinal = (day.day - 1) // 7 + 1
        return ordinal not in (2, 4)
    return True


def working_days_after(start: str, end: str) -> int:
    if diff_days(start, end) <= 0:
        return 0
    return sum(1 for i in range(1, diff_days(start, end) + 1) if is_working_day(add_days(start, i)))


def nth_working_day_after(start: str, n: int) -> str:
    seen, i = 0, 0
    while seen < n:
        i += 1
        if is_working_day(add_days(start, i)):
            seen += 1
    return add_days(start, i)


def working_window(start: str, report: str, limit: int, uncertainty: int) -> tuple[bool, bool, int]:
    elapsed = working_days_after(start, report)
    if elapsed <= limit:
        return True, False, elapsed
    return False, elapsed - min(uncertainty, elapsed) <= limit, elapsed


def regime_for(txn: dict) -> str:
    txn_date = ist_date(txn.get("occurredAt"))
    return "R2017" if not txn_date or txn_date < REGIME_CUTOVER.isoformat() else "R2027"


def citation_prefix(bank_category: str) -> str:
    if bank_category in ("commercial", "unknown"):
        return "RBI RBC (CB) 3rd Amendment Directions 2026"
    names = {"small_finance": "Small Finance Banks", "payments": "Payments Banks", "local_area": "Local Area Banks",
             "regional_rural": "Regional Rural Banks", "urban_coop": "Urban Co-operative Banks",
             "rural_coop": "Rural Co-operative Banks"}
    return f"RBI RBC Directions for {names.get(bank_category, bank_category)}"


def make_citer(bank_category: str):
    def cite(regime: str, _key: str, fallback: str) -> str:
        if regime == "R2017":
            return f"RBI circular 2017 (DBR.No.Leg.BC.78/09.07.005/2017-18), {fallback}"
        if bank_category in ("commercial", "unknown"):
            return f"{citation_prefix(bank_category)}, {fallback}"
        return f"{citation_prefix(bank_category)}, paragraph numbering per your bank type's directions ({_key})"
    return cite


class Context:
    def __init__(self, facts: dict, as_of: str):
        self.facts = facts
        self.as_of = ist_date(as_of) or as_of[:10]
        self.gaps: list[dict] = []
        self.trace: list[dict] = []
        self.bad: set[str] = set()
        self.cite = make_citer(facts.get("bankCategory", "unknown"))

    def gap(self, gid: str, severity: str, message: str, field: str | None = None) -> None:
        if any(g["id"] == gid for g in self.gaps):
            return
        item = {"id": gid, "severity": severity, "message": message}
        if field:
            item["field"] = field
        self.gaps.append(item)

    def add_trace(self, rule_id: str, cite: str, inputs: dict, result: str) -> None:
        self.trace.append({"ruleId": rule_id, "cite": cite, "inputs": inputs, "result": result})

    def path(self, **kwargs) -> dict:
        kwargs.setdefault("citeVerified", self.facts.get("bankCategory") == "commercial")
        return kwargs

    def conflict(self, ids: list[str]) -> bool:
        return any(i in self.bad for i in ids)


def cond(text: str, met: bool | None, cite: str | None = None) -> dict:
    out = {"text": text, "met": met}
    if cite:
        out["cite"] = cite
    return out


def due_state(due: str, event: str | None, as_of: str) -> str:
    if not due:
        return "pending_event"
    if event:
        return "met" if event <= due else "missed"
    return "missed" if as_of > due else "upcoming"


def deadline(ctx: Context, ident: str, regime: str, due: str, label: str, cite: str,
             event: str | None, approximate: bool = False) -> dict:
    out = {"id": ident, "regime": regime, "dueDate": due, "label": label, "cite": cite,
           "state": due_state(due, event, ctx.as_of)}
    if approximate:
        out["approximate"] = True
    return out


def sum_amounts(txns: list[dict]) -> int:
    return sum(t["amountPaise"] for t in txns
               if isinstance(t.get("amountPaise"), int) and t["amountPaise"] > 0)


def build_2017(ctx: Context, txns: list[dict]) -> tuple[list[dict], list[dict]]:
    facts, p = ctx.facts, PACKS["regimes"]["R2017"]
    c = lambda key, fallback: ctx.cite("R2017", key, fallback)
    pathways: list[dict] = []
    deadlines: list[dict] = []
    valid = all(isinstance(t.get("amountPaise"), int) and t["amountPaise"] > 0 for t in txns)
    total = sum_amounts(txns)
    earliest = sorted(filter(None, (ist_date(t.get("occurredAt")) for t in txns))) or [ctx.as_of]
    alerts = sorted(filter(None, (ist_date(t.get("bankAlertAt")) for t in txns)))
    alert = alerts[0] if alerts else None
    start = alert or earliest[0]
    reported = ist_date(facts.get("reportedToBankAt"))
    reported_ms = instant_ms(facts["reportedToBankAt"]) if facts.get("reportedToBankAt") else None
    zero_limit, limited_limit = p["windows"]["zeroLiabilityWorkingDays"], p["windows"]["limitedLiabilityWorkingDays"]
    uncertainty = p["windows"]["holidayUncertaintyDays"]
    inputs = {"earliest": earliest[0], "alert": alert, "reported": reported, "asOf": ctx.as_of}
    conflicting = ctx.conflict(["conflict.report_before_txn", "conflict.alert_before_txn",
                                "invalid.amount", "conflict.duplicate_txn"])

    def adjust(status: str, force: bool = False) -> str:
        if force:
            return "conditional" if status == "likely" else status
        if conflicting and status in ("likely", "window_closed", "not_applicable"):
            return "conditional"
        return status

    if facts.get("bankCategory") == "unknown":
        ctx.gap("missing.bankCategory", "important", "Bank type is unknown; paragraph numbering is verified for commercial banks only.", "bankCategory")

    report_due = nth_working_day_after(start, zero_limit)
    limited_due = nth_working_day_after(start, limited_limit)
    response_event = ist_date(facts.get("bankRespondedAt"))
    deadlines.append(deadline(ctx, "R2017.report_bank", "R2017", report_due,
                              "Report to the bank (3 working days from its alert)", c("zeroThirdParty", "para 6(b)"), reported, True))
    deadlines.append(deadline(ctx, "R2017.limited_window", "R2017", limited_due,
                              "Last day of the 4-7 working day limited-liability window", c("limited", "para 7(ii)"), reported, True))
    deadlines.append(deadline(ctx, "R2017.shadow_reversal", "R2017",
                              nth_working_day_after(reported, p["bankDeadlines"]["shadowReversalWorkingDays"]) if reported else "",
                              "Bank should complete shadow reversal (10 working days)" if reported
                              else "Shadow reversal: starts when you report to the bank",
                              c("shadowReversal", "para 9"), response_event if reported else None,
                              bool(reported)))
    deadlines.append(deadline(ctx, "R2017.resolution", "R2017",
                              add_days(reported, p["bankDeadlines"]["resolutionCalendarDays"]) if reported else "",
                              "Bank resolution deadline (90 days)" if reported
                              else "Resolution: starts when you report to the bank",
                              c("resolution", "para 10"), response_event if reported else None))

    def zero_conditions() -> list[dict]:
        return [cond("Unauthorised electronic transaction", True),
                cond(f"Reported within {zero_limit} working days of the bank's alert",
                     working_window(start, reported, zero_limit, uncertainty)[0] if reported else None,
                     c("zeroThirdParty", "para 6(b)")),
                cond("Bank confirms third-party deficiency", None, "The bank decides (para 6)")]

    def emit_limited(status: str, reasons: list[str]) -> None:
        if facts.get("accountType") == "unknown":
            ctx.gap("missing.accountType", "important", "Account type sets the ₹5,000/₹10,000/₹25,000 cap.", "accountType")
        for t in txns:
            cap = p["liabilityCapsPaise"].get(facts.get("accountType")) if facts.get("accountType") != "unknown" else None
            liability = None if cap is None else min(t["amountPaise"], cap)
            ident = f"R2017.limited_liability#{t['id']}" if len(txns) > 1 else "R2017.limited_liability"
            pathways.append(ctx.path(id=ident, kind="limited_liability", regime="R2017",
                                     status=adjust(status) if liability is not None else "conditional",
                                     txnIds=[t["id"]],
                                     amountPaise=None if liability is None else t["amountPaise"] - liability,
                                     liabilityCapPaise=liability,
                                     conditions=[cond("Reported in working days 4-7", True, c("limited", "para 7(ii)"))]
                                     + [cond(r, None) for r in reasons],
                                     cite=c("limited", "para 7(ii) and Table 1"),
                                     note="Cap depends on your account type." if liability is None
                                     else f"{inr(liability)} is the table cap for this account type."))

    def branches(force: bool) -> None:
        fault = facts.get("fault", "unknown")
        if fault in ("bank", "unknown"):
            pathways.append(ctx.path(id="R2017.zero_liability.bank", kind="zero_liability", regime="R2017",
                                     status=adjust("likely", force), txnIds=[t["id"] for t in txns],
                                     amountPaise=total if valid else None,
                                     conditions=[cond("Bank deficiency", True if fault == "bank" else None, c("zeroBank", "para 6(a)"))],
                                     cite=c("zeroBank", "para 6(a)"), note="Reporting time does not affect this pathway."))
        if fault in ("third_party", "unknown"):
            if not alert:
                ctx.gap("missing.bankAlertAt", "important", "Under the 2017 rules the clock starts at the bank's alert, not at the transaction.", "bankAlertAt")
            status, window = "conditional", None
            if alert and reported:
                window = working_window(start, reported, zero_limit, uncertainty)
                status = "likely" if window[0] and not window[1] else ("conditional" if window[0] else "window_closed")
            elif not reported and alert:
                status = ("conditional" if diff_days(start, ctx.as_of) <= zero_limit
                          and is_working_day(ctx.as_of) else "window_closed")
            ctx.add_trace("R17-window", c("zeroThirdParty", "para 6(b)"), inputs,
                          (f"{window[2]} working days elapsed; "
                           f"within={str(window[0]).lower()}; uncertain={str(window[1]).lower()}") if window
                          else "no report or alert recorded")
            pathways.append(ctx.path(id="R2017.zero_liability.third_party", kind="zero_liability", regime="R2017",
                                     status=adjust(status, force), txnIds=[t["id"] for t in txns],
                                     amountPaise=total if (valid and (status == "likely" or (status == "conditional" and not reported))) else None,
                                     conditions=zero_conditions(), cite=c("zeroThirdParty", "para 6(b)"),
                                     note="Unmodelled bank holidays may move this boundary." if window and window[1] else None))
            if fault == "third_party":
                limited = working_window(start, reported, limited_limit, uncertainty) if reported and alert else None
                if limited and limited[0]:
                    emit_limited("conditional" if limited[1] else "likely",
                                 ["A bank holiday may change the working-day count"] if limited[1] else [])
                elif not reported and diff_days(start, ctx.as_of) <= limited_limit:
                    emit_limited("conditional", ["Still inside the 4-7 working day window if you report now"])
                else:
                    pathways.append(ctx.path(id="R2017.bank_policy", kind="bank_policy", regime="R2017",
                                             status=adjust("likely"), txnIds=[t["id"] for t in txns],
                                             conditions=[cond("Reported after 7 working days", True, c("bankPolicy", "para 7(iii)"))],
                                             cite=c("bankPolicy", "para 7(iii)"),
                                             note="Outcome depends on the bank's board-approved policy."))
        if fault in ("customer", "unknown"):
            pathways.append(ctx.path(id="R2017.customer_liable", kind="customer_liable", regime="R2017",
                                     status=adjust("likely", force), txnIds=[t["id"] for t in txns],
                                     conditions=[cond("Customer authorised or shared credentials", True if fault == "customer" else None,
                                                      c("customer", "para 7(i)"))],
                                     cite=c("customer", "para 7(i)"), note="The customer bears the loss until the bank is notified."))

    if facts.get("fault") == "unknown":
        ctx.gap("missing.fault", "important", "Tell us who was at fault if you know; the bank makes the final decision.", "fault")
    branches(facts.get("fault") == "unknown")

    after = [t for t in txns if reported_ms and instant_ms(t["occurredAt"]) > reported_ms]
    if after:
        pathways.append(ctx.path(id="R2017.post_report_reversal", kind="post_report_reversal", regime="R2017",
                                 status=adjust("likely"), txnIds=[t["id"] for t in after],
                                 amountPaise=sum_amounts(after) if valid else None,
                                 conditions=[cond("Transaction occurred after you reported", True, c("postReport", "para 7(i)"))],
                                 cite=c("postReport", "para 7(i)")))
    if any(x["kind"] not in ("zero_liability", "post_report_reversal") for x in pathways):
        pathways.append(ctx.path(id="R2017.bank_waiver", kind="bank_waiver", regime="R2017", status="guidance",
                                 txnIds=[t["id"] for t in txns],
                                 conditions=[cond("Ask the bank to consider a discretionary waiver", True)],
                                 cite=c("waiver", "para 9"), note=PACKS["guidance"]["waiver"]["body"]))
    return pathways, deadlines


CUSTOMER_ACTION = {
    "shared_credentials": ("Your card, OTP or PIN details were obtained by fraud (a fraudulent EBT)", True),
    "coerced": ("You approved the payment under coercion or duress (a fraudulent EBT)", True),
    "voluntary": ("A payment you approved freely may not count as a fraudulent EBT", None),
}
VOLUNTARY_NOTE = ("Para 4(15A) names credentials obtained by fraud and approvals given under coercion or duress. "
                  "A payment you approved freely is not named, so no amount is shown. "
                  "The bank classifies your complaint (para 76K); ask it in writing.")


def build_2027(ctx: Context, txns: list[dict]) -> tuple[list[dict], list[dict]]:
    facts, p, comp = ctx.facts, PACKS["regimes"]["R2027"], PACKS["regimes"]["R2027"]["compensation"]
    c = lambda key, fallback: ctx.cite("R2027", key, fallback)
    pathways: list[dict] = []
    deadlines: list[dict] = []
    valid = all(isinstance(t.get("amountPaise"), int) and t["amountPaise"] > 0 for t in txns)
    total = sum_amounts(txns)
    earliest = sorted(filter(None, (ist_date(t.get("occurredAt")) for t in txns))) or [ctx.as_of]
    reported = ist_date(facts.get("reportedToBankAt"))
    ncrp = ist_date(facts.get("reportedToNcrpAt"))
    days_bank = diff_days(earliest[0], reported) if reported else None
    days_ncrp = diff_days(earliest[0], ncrp) if ncrp else None
    report_days = p["windows"]["reportCalendarDays"]
    report_due = add_days(earliest[0], report_days)
    cross_border = any(t.get("crossBorder") is True for t in txns)
    conflicting = ctx.conflict(["conflict.report_before_txn", "conflict.ncrp_before_txn", "invalid.amount",
                                "conflict.duplicate_txn", "conflict.recovered_exceeds_loss"])

    def adjust(status: str) -> str:
        # R2027 conflict handling downgrades only "likely"; closed/unsupported
        # windows keep their status (unlike the R2017 conflict helper).
        if conflicting and status == "likely":
            return "conditional"
        return status

    if facts.get("bankCategory") == "unknown":
        ctx.gap("missing.bankCategory", "important", "Bank type is unknown; paragraph numbering is verified for commercial banks only.", "bankCategory")
    response_days = p["bankDeadlines"]["crossBorderResponseCalendarDays"] if cross_border else p["bankDeadlines"]["responseCalendarDays"]
    response_event = ist_date(facts.get("bankRespondedAt"))
    deadlines.append(deadline(ctx, "R2027.report_bank", "R2027", report_due,
                              f"Report to the bank within {report_days} calendar days", c("zeroThirdParty", "para 76M"), reported))
    deadlines.append(deadline(ctx, "R2027.report_ncrp", "R2027", report_due,
                              f"Report to 1930 / NCRP within {report_days} calendar days", c("compensation", "para 76T(1)"), ncrp))
    deadlines.append(deadline(ctx, "R2027.bank_response", "R2027", add_days(reported, response_days) if reported else "",
                              f"Bank response deadline ({response_days} days{', cross-border' if cross_border else ''})",
                              c("response", "para 76Q"), response_event if reported else None))
    if str(facts.get("accountType", "")).startswith("credit_card_"):
        deadlines.append(deadline(ctx, "R2027.cc_shadow_reversal", "R2027",
                                  add_days(reported, p["bankDeadlines"]["creditCardShadowReversalCalendarDays"]) if reported else "",
                                  "Credit-card shadow reversal (5 calendar days)", c("ccResponse", "para 76Q"),
                                  response_event if reported else None))

    def branches(force: bool) -> None:
        fault = facts.get("fault", "unknown")
        # Contract line 70: fault=unknown makes every computed fault branch
        # conditional, even when a reporting window has closed. Guidance and
        # verified-abstention ("unsupported") statuses are unchanged.
        def a(status: str) -> str:
            if force:
                return "conditional" if status in ("likely", "window_closed", "not_applicable") else status
            return adjust(status)

        if fault in ("bank", "unknown"):
            pathways.append(ctx.path(id="R2027.zero_liability.bank", kind="zero_liability", regime="R2027",
                                     status=a("likely"), txnIds=[t["id"] for t in txns],
                                     amountPaise=total if valid else None,
                                     conditions=[cond("Bank deficiency", True if fault == "bank" else None, c("zeroBank", "para 76L"))],
                                     cite=c("zeroBank", "para 76L"), note="Reporting time does not affect this pathway."))
        if fault in ("third_party", "unknown"):
            status = "conditional"
            if reported and days_bank is not None:
                status = "likely" if days_bank <= report_days else "window_closed"
            elif not reported and ctx.as_of > report_due:
                status = "window_closed"
            ctx.add_trace("R27-window", c("zeroThirdParty", "para 76M"),
                          json_inputs({"earliest": earliest[0], "reported": reported,
                                       "daysBank": days_bank, "reportDue": report_due}),
                          f"zero-liability window: {status}")
            pathways.append(ctx.path(id="R2027.zero_liability.third_party", kind="zero_liability", regime="R2027",
                                     status=a(status),
                                     txnIds=[t["id"] for t in txns],
                                     amountPaise=total if (valid and (status == "likely" or (status == "conditional" and not reported))) else None,
                                     conditions=[cond(f"Reported to the bank within {report_days} calendar days",
                                                      None if days_bank is None else days_bank <= report_days,
                                                      c("zeroThirdParty", "para 76M"))],
                                     cite=c("zeroThirdParty", "para 76M")))
            if reported and days_bank is not None and days_bank > report_days:
                pathways.append(ctx.path(id="R2027.bank_policy", kind="bank_policy", regime="R2027",
                                         status=a("likely"), txnIds=[t["id"] for t in txns],
                                         conditions=[cond("Reported after 5 calendar days", True, c("bankPolicy", "para 76M"))],
                                         cite=c("bankPolicy", "para 76M"), note="Outcome depends on the bank's board-approved policy."))
        if fault in ("customer", "unknown"):
            pathways.append(ctx.path(id="R2027.customer_liable", kind="customer_liable", regime="R2027",
                                     status=a("likely"), txnIds=[t["id"] for t in txns],
                                     conditions=[cond("Customer shared credentials or authorised the payment",
                                                      True if fault == "customer" else None, c("customer", "para 76N"))],
                                     cite=c("customer", "para 76N"), note="Liable only to the extent not eligible for compensation, until reported."))
            if facts.get("holderType") == "unknown":
                ctx.gap("missing.holderType", "important", "Compensation depends on whether the holder is an individual or sole proprietor.", "holderType")
            if facts.get("compensationUsedBefore") is None:
                ctx.gap("missing.compensationUsedBefore", "important", "Compensation under 76T is available once in a lifetime.", "compensationUsedBefore")
            conditions = [
                cond("Holder is an individual or sole proprietor",
                     None if facts.get("holderType") == "unknown" else facts.get("holderType") in comp["eligibleHolders"],
                     c("compensation", "para 76T(1)")),
                cond("Gross loss is at most ₹50,000", total <= comp["grossLossCapPaise"] if valid else None, c("compensation", "para 76N")),
                cond(f"Reported to the bank within {report_days} calendar days",
                     None if days_bank is None else days_bank <= report_days, c("compensation", "para 76T(1)")),
                cond(f"Reported to 1930 / NCRP within {report_days} calendar days",
                     None if days_ncrp is None else days_ncrp <= report_days, c("compensation", "para 76T(1)")),
                cond("Compensation not claimed before",
                     None if facts.get("compensationUsedBefore") is None else facts["compensationUsedBefore"] is False,
                     c("compensation", "para 76T(1)")),
            ]
            # Para 4(15A): is this a "fraudulent EBT" at all? Only read for customer fault.
            action = CUSTOMER_ACTION.get(facts.get("customerAction")) if fault == "customer" and facts.get("customerAction") else None
            if action:
                conditions.insert(0, cond(action[0], action[1], c("fraudulentEbt", "para 4(15A)")))
            voluntary = fault == "customer" and facts.get("customerAction") == "voluntary"
            unknown = any(x["met"] is None for x in conditions)
            failed = [x for x in conditions if x["met"] is False]
            failed_window_only = all("calendar days" in x["text"] for x in failed)
            status = "conditional" if unknown else ("likely" if not failed else ("window_closed" if failed_window_only else "not_applicable"))
            unsupported = any((ist_date(t.get("occurredAt")) or "") >= comp["untilExclusive"] for t in txns)
            if unsupported:
                status = "unsupported"
            recovered = facts.get("recoveredPaise") or 0
            net = max(0, total - recovered)
            amount = (min((net * comp["ratePercent"]) // 100, comp["capPaise"])
                      if valid and not unsupported and not voluntary and status in ("likely", "conditional") else None)
            ctx.add_trace("R27-compensation", c("compensation", "paras 76N, 76T(1)"),
                          json_inputs({"grossPaise": total, "recoveredPaise": recovered, "daysBank": days_bank,
                                       "daysNcrp": days_ncrp, "holder": facts.get("holderType")})
                          | ({} if "compensationUsedBefore" not in facts
                             else {"usedBefore": facts["compensationUsedBefore"]})
                          | ({"action": facts["customerAction"]} if action else {}),
                          f"{status}; {'no amount' if amount is None else '₹' + format(amount / 100, '.2f')}")
            pathways.append(ctx.path(id="R2027.compensation", kind="compensation", regime="R2027",
                                     status=a(status),
                                     txnIds=[t["id"] for t in txns], amountPaise=amount, conditions=conditions,
                                     cite=c("compensation", "paras 76N and 76T(1)"),
                                     note="Transactions on or after 1 Jan 2028 are outside the verified mechanism; the scheme may be reviewed."
                                     if unsupported else VOLUNTARY_NOTE if voluntary else ("Calculated from the dates you entered. RBI does not state a rounding rule; we round down in paise. The bank decides."
                                                          if amount is not None else None)))

    if facts.get("fault") == "unknown":
        ctx.gap("missing.fault", "important", "Tell us who was at fault if you know; the bank makes the final decision.", "fault")
    branches(facts.get("fault") == "unknown")

    reported_ms = instant_ms(facts["reportedToBankAt"]) if facts.get("reportedToBankAt") else None
    after = [t for t in txns if reported_ms and instant_ms(t["occurredAt"]) > reported_ms]
    if after:
        pathways.append(ctx.path(id="R2027.post_report_reversal", kind="post_report_reversal", regime="R2027",
                                 status=adjust("likely"), txnIds=[t["id"] for t in after],
                                 amountPaise=sum_amounts(after) if valid else None,
                                 conditions=[cond("Transaction occurred after you reported", True, c("postReport", "para 76O"))],
                                 cite=c("postReport", "para 76O")))
    if any(x["kind"] not in ("zero_liability", "post_report_reversal") for x in pathways):
        pathways.append(ctx.path(id="R2027.bank_waiver", kind="bank_waiver", regime="R2027", status="guidance",
                                 txnIds=[t["id"] for t in txns],
                                 conditions=[cond("Ask the bank to consider a discretionary waiver", True)],
                                 cite=c("waiver", "para 76P"), note=PACKS["guidance"]["waiver"]["body"]))
    return pathways, deadlines


def assess(facts: dict, as_of: str) -> dict:
    ctx = Context(facts, as_of)
    txns = facts.get("transactions") if isinstance(facts.get("transactions"), list) else []
    total = sum_amounts(txns)
    instants = [instant_ms(t["occurredAt"]) for t in txns if _finite(t.get("occurredAt"))]
    earliest = min(instants) if instants else None
    seen: set[str] = set()
    for t in txns:
        if t.get("id") in seen:
            ctx.gap("conflict.duplicate_txn", "blocker", "Two entries share the same transaction id.", "transactions")
            ctx.bad.add("conflict.duplicate_txn")
        seen.add(t.get("id"))
        if not isinstance(t.get("amountPaise"), int) or t["amountPaise"] <= 0:
            ctx.gap("invalid.amount", "blocker", "Amounts must be positive whole paise.", "transactions")
            ctx.bad.add("invalid.amount")
        if t.get("bankAlertAt") and instant_ms(t["bankAlertAt"]) < instant_ms(t["occurredAt"]):
            ctx.gap("conflict.alert_before_txn", "blocker", "The bank alert is dated before the transaction.", "bankAlertAt")
            ctx.bad.add("conflict.alert_before_txn")
    if earliest is not None:
        for field, gid, message in (
            ("reportedToBankAt", "conflict.report_before_txn", "The bank report is dated before the transaction."),
            ("reportedToNcrpAt", "conflict.ncrp_before_txn", "The 1930 report is dated before the transaction."),
        ):
            if facts.get(field) and instant_ms(facts[field]) < earliest:
                ctx.gap(gid, "blocker", message, field)
                ctx.bad.add(gid)
    if facts.get("recoveredPaise") is not None and facts["recoveredPaise"] > total:
        ctx.gap("conflict.recovered_exceeds_loss", "blocker", "Recovered amount is greater than the total loss.", "recoveredPaise")
        ctx.bad.add("conflict.recovered_exceeds_loss")
    if not facts.get("reportedToBankAt"):
        ctx.gap("missing.reportedToBankAt", "important", "The bank-report timestamp sets your deadlines.", "reportedToBankAt")
    if not facts.get("reportedToNcrpAt"):
        ctx.gap("missing.reportedToNcrpAt", "important", "The 1930/NCRP report is needed for compensation and money restoration.", "reportedToNcrpAt")
    if facts.get("reportedToNcrpAt") and not facts.get("ncrpAckNumber"):
        ctx.gap("missing.ncrpAckNumber", "important", "Without the 14-digit acknowledgement you cannot use the I4C restoration module.", "ncrpAckNumber")

    regimes = list(dict.fromkeys(regime_for(t) for t in txns))
    ctx.add_trace("regime", "RBI RBC Third Amendment Directions 2026, para 3(2)",
                  {"asOf": as_of, "txnDates": [ist_date(t.get("occurredAt")) for t in txns]}, ",".join(regimes) or "no transactions")
    pathways: list[dict] = []
    deadlines: list[dict] = []
    if "R2017" in regimes:
        a, b = build_2017(ctx, [t for t in txns if regime_for(t) == "R2017"])
        pathways += a
        deadlines += b
    if "R2027" in regimes:
        a, b = build_2027(ctx, [t for t in txns if regime_for(t) == "R2027"])
        pathways += a
        deadlines += b
    guidance = PACKS["guidance"]
    guidance_conditions = {
        "freeze_restoration": "Report to 1930 / cybercrime.gov.in and ask the bank to freeze the receiving account",
        "ombudsman": "Escalate after the bank's response or deadline",
    }
    for ident, kind, key in (("freeze_restoration", "freeze_restoration", "freeze"), ("ombudsman", "ombudsman", "ombudsman")):
        pathways.append(ctx.path(id=ident, kind=kind, regime=None, status="guidance",
                                 txnIds=[t["id"] for t in txns],
                                 conditions=[cond(guidance_conditions[ident], True)],
                                 cite=guidance[key]["cite"], citeVerified=True, note=guidance[key]["body"]))
    return {"engineVersion": ENGINE_VERSION, "asOf": as_of, "hypothetical": False,
            "regimes": [{"txnId": t["id"], "regime": regime_for(t)} for t in txns],
            "pathways": pathways, "deadlines": deadlines, "gaps": ctx.gaps, "trace": ctx.trace}


def _finite(value: str | None) -> bool:
    if not value:
        return False
    try:
        instant_ms(value)
        return True
    except (ValueError, TypeError):
        return False


def simulate(base: dict, patch: dict, as_of: str) -> dict:
    before, after = assess(base, as_of), assess({**base, **patch}, as_of)
    old = {p["id"]: p for p in before["pathways"]}
    changes = []
    for p in after["pathways"]:
        if p["id"] not in old:
            continue
        if old[p["id"]]["status"] != p["status"]:
            changes.append({"id": p["id"], "field": "status", "from": old[p["id"]]["status"], "to": p["status"]})
        if old[p["id"]].get("amountPaise") != p.get("amountPaise"):
            changes.append({"id": p["id"], "field": "amountPaise",
                            "from": old[p["id"]].get("amountPaise"), "to": p.get("amountPaise")})
    return {**after, "hypothetical": True, "changes": changes}
