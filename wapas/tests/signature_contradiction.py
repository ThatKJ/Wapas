"""Signature-demo check: hold facts constant, change only the contradicted value,
list which assessment outputs change. Run: python3 tests/signature_contradiction.py"""
import copy, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
import engine
AS_OF = "2026-11-29T12:00:00+05:30"
base = {"transactions": [{"id": "UPI634100218893", "occurredAt": "2026-11-26T19:10:00+05:30", "amountPaise": 1840000,
        "bankAlertAt": "2026-11-26T19:10:00+05:30"}],
        "bankCategory": "commercial", "accountType": "savings", "holderType": "individual", "fault": "customer",
        "reportedToNcrpAt": "2026-11-26T21:05:00+05:30", "ncrpAckNumber": "31511260012345", "compensationUsedBefore": False,
        "reportedToBankAt": "2026-11-27T10:00:00+05:30"}
def flat(o, p=""):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, f"{p}.{k}" if p else k)
    elif isinstance(o, list):
        key = lambda i, v: v.get("id", i) if isinstance(v, dict) else i
        for i, v in enumerate(o): yield from flat(v, f"{p}[{key(i, v)}]")
    else: yield p, o
def diff(label, a, b):
    fa, fb = dict(flat(engine.assess(a, AS_OF))), dict(flat(engine.assess(b, AS_OF)))
    ch = sorted(k for k in fa.keys() | fb.keys() if fa.get(k) != fb.get(k) and not k.startswith("trace"))
    print(f"\n## {label}: {len(ch)} changed outputs")
    for k in ch: print(f"  {k}: {fa.get(k)!r} -> {fb.get(k)!r}")
    return {k: (fa.get(k), fb.get(k)) for k in ch}
def amt(f, v): f = copy.deepcopy(f); f["transactions"][0]["amountPaise"] = v; return f
def rep(f, v): f = copy.deepcopy(f); f["reportedToBankAt"] = v; return f
def fault(f, v): f = copy.deepcopy(f); f["fault"] = v; return f
amount = diff("customer fault: amount 18,400 -> 20,000", base, amt(base, 2000000))
assert amount == {}, "demo amount contradiction must not change the current-law assessment"
report = diff("customer fault: bank report day-2 10:00 -> day-3 21:20", base, rep(base, "2026-11-26T21:20:00+05:30"))
assert set(report) == {"deadlines[R2017.resolution].dueDate", "deadlines[R2017.shadow_reversal].dueDate"}
tp = fault(base, "third_party")
diff("third-party fault: amount 18,400 -> 20,000", tp, amt(tp, 2000000))
late = rep(tp, "2026-12-03T10:00:00+05:30")
flip = diff("third-party fault: bank report WD1 vs WD5", rep(tp, "2026-11-27T10:00:00+05:30"), late)
assert flip["pathways[R2017.zero_liability.third_party].status"] == ("likely", "window_closed")
diff("third-party fault, report on WD5: amount 8,000 vs 18,400 (cap 10,000)", amt(late, 800000), late)
print("\nsignature contradiction checks: OK")
