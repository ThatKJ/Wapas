"""Shared Wapas fixtures, invariants and TypeScript parity, run on the Python engine.

The generator, canonical digest and expected digests mirror
engine/test/dump_snapshots.ts exactly. Run: python3 backend/test_engine.py
"""
from __future__ import annotations

import copy
import json
import subprocess
import sys
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import engine  # noqa: E402

CASES = json.loads((ROOT / "engine" / "test" / "fixtures" / "cases.json").read_text())
HOLDOUT = json.loads((ROOT / "engine" / "test" / "fixtures" / "holdout.json").read_text())

PROHIBITED = ("will get", "guarantee", "पक्का", "निश्चित रूप से पैसे")
BASELINE_CASE_COUNT = 60
INVARIANT_COUNT = 10_000
INVARIANT_SEED = 0xC0FFEE
SIMULATE_EVERY = 500
FNV_OFFSET = 0x811C9DC5
FNV_PRIME = 0x01000193
EXPECTED_DIGESTS = {
    "assessment": "d13be19b", "simulate": "6990b331",
    "count": INVARIANT_COUNT, "simulateCount": INVARIANT_COUNT // SIMULATE_EVERY,
}
FAULTS = ("bank", "third_party", "customer", "unknown")
BANKS = ("commercial", "small_finance", "payments", "local_area",
         "regional_rural", "urban_coop", "rural_coop", "unknown")
ACCOUNTS = ("bsbd", "savings", "ppi", "current_msme", "current_individual_le25l",
            "credit_card_le5l", "current_other", "credit_card_gt5l", "unknown")
HOLDERS = ("individual", "sole_proprietor", "other", "unknown")


def build(file: dict, case: dict) -> tuple[dict, str]:
    profile = file["profiles"][case["profile"]]
    overrides = dict(case.get("set") or {})
    as_of = overrides.pop("asOf", None) or case.get("asOf") or profile["asOf"]
    return {**profile["facts"], **overrides}, as_of


def result_text(result: dict) -> str:
    texts = [p.get("note") or "" for p in result["pathways"]]
    texts += [c["text"] for p in result["pathways"] for c in p["conditions"]]
    texts += [d["label"] for d in result["deadlines"]]
    texts += [g["message"] for g in result["gaps"]]
    return " ".join(texts).lower()


def check_expect(test: unittest.TestCase, label: str, expect: dict, result: dict) -> None:
    pathways = result["pathways"]
    if "px" in expect:
        test.assertEqual([p["id"] for p in pathways], expect["px"], f"{label}: pathway ids")
    for ident, exp in (expect.get("p") or {}).items():
        pathway = next((p for p in pathways if p["id"] == ident), None)
        test.assertIsNotNone(pathway, f"{label}: missing pathway {ident}")
        check_path(test, f"{label}: {ident}", pathway, exp)
    if "pa" in expect:
        test.assertEqual(len(pathways), len(expect["pa"]), f"{label}: pathway count")
        for i, exp in enumerate(expect["pa"]):
            check_path(test, f"{label}: pathway#{i}", pathways[i], exp)

    if "dx" in expect:
        test.assertEqual([d["id"] for d in result["deadlines"]], expect["dx"], f"{label}: deadline ids")
    for ident, exp in (expect.get("d") or {}).items():
        deadline = next((d for d in result["deadlines"] if d["id"] == ident), None)
        test.assertIsNotNone(deadline, f"{label}: missing deadline {ident}")
        if "due" in exp:
            test.assertEqual(deadline["dueDate"], exp["due"], f"{label}: {ident} due date")
        if "state" in exp:
            test.assertEqual(deadline["state"], exp["state"], f"{label}: {ident} state")
        if "label" in exp:
            test.assertEqual(deadline["label"], exp["label"], f"{label}: {ident} label")
        if "cite" in exp:
            test.assertEqual(deadline["cite"], exp["cite"], f"{label}: {ident} cite")
        if "approx" in exp:
            test.assertEqual(bool(deadline.get("approximate")), exp["approx"], f"{label}: {ident} approximate")

    gap_ids = [g["id"] for g in result["gaps"]]
    for ident in expect.get("g", []):
        test.assertIn(ident, gap_ids, f"{label}: missing gap {ident}")
    if "gx" in expect:
        test.assertEqual(sorted(gap_ids), sorted(expect["gx"]), f"{label}: gap ids")
    if "cv" in expect:
        for p in pathways:
            if p["regime"]:
                test.assertEqual(p["citeVerified"], expect["cv"], f"{label}: {p['id']} citeVerified")
    if expect.get("allGuidance"):
        for ident in ("freeze_restoration", "ombudsman"):
            test.assertTrue(any(p["id"] == ident and p["status"] == "guidance" for p in pathways),
                            f"{label}: missing {ident}")
    text = result_text(result)
    for word in expect.get("no", []):
        test.assertNotIn(word.lower(), text, f"{label}: prohibited wording {word}")


def check_path(test: unittest.TestCase, label: str, pathway: dict, exp: dict) -> None:
    for key, field in (("k", "kind"), ("r", "regime"), ("s", "status"),
                       ("a", "amountPaise"), ("cap", "liabilityCapPaise"),
                       ("cite", "cite"), ("cv", "citeVerified"), ("note", "note")):
        if key in exp:
            actual = pathway.get(field)
            if key in ("a", "cap", "note"):
                actual = actual if actual is not None else None
                expected = exp[key] if exp[key] is not None else None
            else:
                expected = exp[key]
            test.assertEqual(actual, expected, f"{label}: {field}")
    if "tx" in exp:
        test.assertEqual(pathway["txnIds"], exp["tx"], f"{label}: txnIds")
    if "cond" in exp:
        actual = [[c["text"], c["met"], c.get("cite")] for c in pathway["conditions"]]
        expected = [[c["t"], c["m"], c.get("c")] for c in exp["cond"]]
        test.assertEqual(actual, expected, f"{label}: conditions")


class FixtureMixin:
    def check_file(self, file: dict, prefix: str) -> None:
        for case in file["cases"]:
            with self.subTest(case=f"{prefix}/{case['id']}"):
                facts, as_of = build(file, case)
                check_expect(self, f"{prefix}/{case['id']}", case["expect"], engine.assess(facts, as_of))
                text = result_text(engine.assess(facts, as_of))
                for word in PROHIBITED:
                    self.assertNotIn(word.lower(), text, f"{prefix}/{case['id']}: prohibited wording")


class SharedFixtures(FixtureMixin, unittest.TestCase):
    def test_all_shared_fixtures(self) -> None:
        self.check_file(CASES, "case")


class HoldoutFixtures(FixtureMixin, unittest.TestCase):
    def test_all_holdout_fixtures(self) -> None:
        self.check_file(HOLDOUT, "holdout")


class Guardrails(unittest.TestCase):
    def test_counterfactual(self) -> None:
        base = {**CASES["profiles"]["r27"]["facts"], "fault": "customer"}
        sim = engine.simulate(base, {"reportedToBankAt": "2027-01-16T10:00:00+05:30"},
                              "2027-01-20T09:00:00+05:30")
        self.assertTrue(sim["hypothetical"])
        self.assertTrue(any(x["id"] == "R2027.compensation" and x["field"] == "amountPaise"
                            and x["to"] is None for x in sim["changes"]))
        self.assertEqual(base["reportedToBankAt"], "2027-01-11T10:00:00+05:30")

    def test_new_cases_record_why(self) -> None:
        self.assertGreater(len(CASES["cases"]), BASELINE_CASE_COUNT)
        for case in CASES["cases"][BASELINE_CASE_COUNT:]:
            self.assertTrue(case.get("why"), f"{case['id']}: missing why")
        for case in HOLDOUT["cases"]:
            self.assertTrue(case.get("why"), f"holdout/{case['id']}: missing why")


# Python's None stands in for TypeScript's undefined on these optional output
# fields; JSON snapshots omit them. All other nulls (notably trace usedBefore)
# are compared exactly.
OMITTED_WHEN_NONE = {"amountPaise", "liabilityCapPaise", "note", "from", "to"}


def json_like(value):
    if isinstance(value, dict):
        return {k: json_like(v) for k, v in value.items()
                if not (k in OMITTED_WHEN_NONE and v is None)}
    if isinstance(value, list):
        return [json_like(v) for v in value]
    return value


class Parity(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        tmp = tempfile.NamedTemporaryFile(suffix=".json", delete=False)
        tmp.close()
        cls.tmp_path = Path(tmp.name)
        proc = subprocess.run(
            ["node", "--experimental-strip-types", str(ROOT / "engine" / "test" / "dump_snapshots.ts"),
             str(cls.tmp_path)], check=False, capture_output=True, text=True)
        if proc.returncode != 0:
            raise RuntimeError(f"dump_snapshots.ts failed: {proc.stderr}")
        cls.snapshots = json.loads(cls.tmp_path.read_text())

    @classmethod
    def tearDownClass(cls) -> None:
        cls.tmp_path.unlink(missing_ok=True)

    def test_python_equals_typescript_on_every_fixture(self) -> None:
        for key, file in (("cases", CASES), ("holdout", HOLDOUT)):
            for case in file["cases"]:
                with self.subTest(case=f"{key}/{case['id']}"):
                    facts, as_of = build(file, case)
                    self.assertEqual(json_like(engine.assess(facts, as_of)), self.snapshots[key][case["id"]])

    def test_counterfactual_parity(self) -> None:
        base = {**CASES["profiles"]["r27"]["facts"], "fault": "customer"}
        sim = engine.simulate(base, {"reportedToBankAt": "2027-01-16T10:00:00+05:30"},
                              "2027-01-20T09:00:00+05:30")
        self.assertEqual(json_like(sim), self.snapshots["_counterfactual"])

    def test_invariant_digest_parity(self) -> None:
        self.assertEqual(invariant_digests(), EXPECTED_DIGESTS)
        self.assertEqual(self.snapshots["_invariant"], EXPECTED_DIGESTS)
        self.assertEqual(EXPECTED_DIGESTS, {
            "assessment": "d13be19b", "simulate": "6990b331",
            "count": INVARIANT_COUNT, "simulateCount": INVARIANT_COUNT // SIMULATE_EVERY,
        })


# ------------------------------------------------ shared deterministic generator
class Rng:
    def __init__(self) -> None:
        self.s = INVARIANT_SEED & 0xFFFFFFFF

    def next(self) -> int:
        self.s ^= (self.s << 13) & 0xFFFFFFFF
        self.s &= 0xFFFFFFFF
        self.s ^= self.s >> 17
        self.s &= 0xFFFFFFFF
        self.s ^= (self.s << 5) & 0xFFFFFFFF
        self.s &= 0xFFFFFFFF
        return self.s

    def pick(self, n: int) -> int:
        return self.next() % n


def date_plus(base: str, n: int) -> str:
    return (date.fromisoformat(base) + timedelta(days=n)).isoformat()


def at(day: str, hour: int) -> str:
    return f"{day}T{hour:02d}:00:00+05:30"


def make_case(index: int, rng: Rng) -> dict:
    mode = rng.pick(10)
    fault = FAULTS[rng.pick(len(FAULTS))]
    bank_category = BANKS[rng.pick(len(BANKS))]
    account_type = ACCOUNTS[rng.pick(len(ACCOUNTS))]
    holder_type = HOLDERS[rng.pick(len(HOLDERS))]
    used_choice = rng.pick(4)
    tx_count = 1 + rng.pick(3)
    transactions = []
    for j in range(tx_count):
        if mode < 4:
            base, offset = "2027-01-10", rng.pick(15)
        elif mode < 8:
            base, offset = "2026-11-27", rng.pick(15)
        else:
            base = "2026-12-30" if j == 0 else "2027-01-01"
            offset = rng.pick(2) if j == 0 else rng.pick(5)
        occurred = date_plus(base, offset)
        amount = 1 + rng.pick(6_000_000)
        alert_choice = rng.pick(3)
        bank_alert = None
        if alert_choice == 1:
            bank_alert = at(date_plus(occurred, rng.pick(4)), 11)
        elif alert_choice == 2:
            bank_alert = at(date_plus(occurred, 4 + rng.pick(4)), 11)
        txn = {"id": f"T{j}", "occurredAt": at(occurred, 10), "amountPaise": amount,
               "crossBorder": rng.pick(4) == 0}
        if bank_alert is not None:
            txn["bankAlertAt"] = bank_alert
        transactions.append(txn)
    earliest = sorted(t["occurredAt"][:10] for t in transactions)[0]
    gross = sum(t["amountPaise"] for t in transactions)
    recovered = rng.pick(gross + 1)

    def report_date(choice: int) -> str | None:
        if choice == 0:
            return None
        if choice == 1:
            return date_plus(earliest, -2)
        if choice == 2:
            return date_plus(earliest, rng.pick(7))
        return date_plus(earliest, 7 + rng.pick(5))

    reported_bank = report_date(rng.pick(4))
    reported_ncrp = report_date(rng.pick(4))
    ncrp_ack = "98765432109876" if rng.pick(4) < 2 else None
    as_of = at(date_plus(earliest, rng.pick(18)), 9)
    response_choice = rng.pick(4)
    bank_response = (at(date_plus(reported_bank, 10 + rng.pick(51)), 12)
                     if reported_bank and response_choice > 0 else None)
    facts = {
        "transactions": transactions, "bankCategory": bank_category, "accountType": account_type,
        "holderType": holder_type, "fault": fault, "recoveredPaise": recovered,
        "ncrpAckNumber": ncrp_ack,
    }
    # undefined must be absent, not null: the engine distinguishes them in trace inputs.
    if reported_bank is not None:
        facts["reportedToBankAt"] = reported_bank
    if reported_ncrp is not None:
        facts["reportedToNcrpAt"] = reported_ncrp
    if used_choice != 3:
        facts["compensationUsedBefore"] = (False if used_choice == 0 else
                                           True if used_choice == 1 else None)
    if bank_response is not None:
        facts["bankRespondedAt"] = bank_response
    return {
        "index": index, "facts": facts, "asOf": as_of,
        "patch": {"reportedToBankAt": at(date_plus(reported_bank or earliest, 7), 10)},
    }


def for_each_case(fn) -> None:
    rng = Rng()
    for i in range(INVARIANT_COUNT):
        fn(make_case(i, rng))


# ----------------------------------------------------- canonical rolled digests
def norm(value):
    if isinstance(value, str):
        return value.replace("₹", "INR")
    if isinstance(value, list):
        return [norm(v) for v in value]
    if isinstance(value, dict):
        return {k: norm(v) for k, v in value.items()}
    return value


def canonical(result: dict) -> str:
    changes = result.get("changes")
    shape = {
        "ev": result["engineVersion"], "asOf": result["asOf"], "hyp": result["hypothetical"],
        "regimes": result["regimes"],
        "p": [[p["id"], p["kind"], p.get("regime"), p["status"], p.get("amountPaise"),
               p.get("liabilityCapPaise"), p["citeVerified"], p["cite"], p.get("note"), p["txnIds"],
               [[c["text"], c["met"], c.get("cite")] for c in p["conditions"]]]
              for p in result["pathways"]],
        "d": [[x["id"], x["regime"], x["dueDate"], x["label"], x["cite"], x["state"],
               x.get("approximate", False)] for x in result["deadlines"]],
        "g": [[g["id"], g["severity"], g.get("field"), g["message"]] for g in result["gaps"]],
        "t": [[t["ruleId"], t["cite"], t["inputs"], t["result"]] for t in result["trace"]],
        "ch": None if changes is None else [[c["id"], c["field"], c.get("from"), c.get("to")]
                                            for c in changes],
    }
    return json.dumps(norm(shape), ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def fnv_update(h: int, text: str) -> int:
    out = h & 0xFFFFFFFF
    for b in text.encode("utf-8"):
        out ^= b
        out = (out * FNV_PRIME) & 0xFFFFFFFF
    return out


def fnv1a(text: str) -> int:
    return fnv_update(FNV_OFFSET, text)


def hex32(h: int) -> str:
    return f"{h & 0xFFFFFFFF:08x}"


def roll_case(roll: int, index: int, value: dict) -> int:
    return fnv_update(roll, f"{index}:{hex32(fnv1a(canonical(value)))};")


def invariant_digests() -> dict:
    assessment_roll = FNV_OFFSET
    simulate_roll = FNV_OFFSET
    simulate_count = 0

    def visit(case: dict) -> None:
        nonlocal assessment_roll, simulate_roll, simulate_count
        index = case["index"]
        assessment_roll = roll_case(assessment_roll, index,
                                    engine.assess(case["facts"], case["asOf"]))
        if index % SIMULATE_EVERY == 0:
            simulate_roll = roll_case(simulate_roll, index,
                                      engine.simulate(case["facts"], case["patch"], case["asOf"]))
            simulate_count += 1

    for_each_case(visit)
    return {"assessment": hex32(assessment_roll), "simulate": hex32(simulate_roll),
            "count": INVARIANT_COUNT, "simulateCount": simulate_count}


class Invariants(unittest.TestCase):
    def test_10k_deterministic_invariants(self) -> None:
        assessment_roll = FNV_OFFSET
        simulate_roll = FNV_OFFSET
        simulate_count = 0

        def check(case: dict) -> None:
            nonlocal assessment_roll, simulate_roll, simulate_count
            index, facts, as_of, patch = case["index"], case["facts"], case["asOf"], case["patch"]
            label = f"invariant {index}"
            result = engine.assess(facts, as_of)
            gross = sum(t["amountPaise"] for t in facts["transactions"])
            self.assertLessEqual(facts["recoveredPaise"], gross, f"{label}: recovered exceeds gross")

            for p in result["pathways"]:
                for field in ("amountPaise", "liabilityCapPaise"):
                    if field in p and p[field] is not None:
                        amount = p[field]
                        self.assertIsInstance(amount, int, f"{label}: {p['id']} {field} not integer")
                        self.assertGreaterEqual(amount, 0, f"{label}: {p['id']} {field} negative")
                if p["kind"] == "compensation" and p.get("amountPaise") is not None:
                    self.assertLessEqual(p["amountPaise"], 2_500_000, f"{label}: compensation cap exceeded")
                    net = max(0, gross - facts["recoveredPaise"])
                    self.assertLessEqual(p["amountPaise"], (net * 85) // 100,
                                         f"{label}: compensation above 85% of net")
                if p["kind"] == "limited_liability" and p.get("liabilityCapPaise") is not None:
                    self.assertLessEqual(p["liabilityCapPaise"], 2_500_000, f"{label}: Table 1 cap exceeded")
                self.assertTrue(p["cite"], f"{label}: {p['id']} missing citation")
                if p["regime"]:
                    self.assertEqual(p["citeVerified"], facts["bankCategory"] == "commercial",
                                     f"{label}: {p['id']} citation verification")
                else:
                    self.assertTrue(p["citeVerified"], f"{label}: {p['id']} guidance citation verification")
                if p["regime"] == "R2027" and facts["bankCategory"] not in ("commercial", "unknown"):
                    self.assertIn("paragraph numbering per your bank type's directions", p["cite"],
                                  f"{label}: {p['id']} missing non-commercial rule-key citation")

            for d in result["deadlines"]:
                self.assertTrue(d["cite"] and d["label"], f"{label}: {d['id']} missing citation/label")
                self.assertIn(d["state"], ("upcoming", "met", "missed", "pending_event"),
                              f"{label}: {d['id']} bad state")
                if d["regime"] == "R2017" and d["id"] in ("R2017.report_bank", "R2017.limited_window"):
                    self.assertTrue(d.get("approximate"), f"{label}: {d['id']} must be approximate")
                if d["id"] == "R2017.shadow_reversal":
                    self.assertEqual(d.get("approximate"), True if d["dueDate"] else None,
                                     f"{label}: shadow reversal approximate flag must follow a real report")
                if d["regime"] == "R2027":
                    self.assertNotIn("approximate", d, f"{label}: {d['id']} must not be approximate")

            for txn in facts["transactions"]:
                expected = "R2017" if txn["occurredAt"][:10] < "2027-01-01" else "R2027"
                actual = next((x["regime"] for x in result["regimes"] if x["txnId"] == txn["id"]), None)
                self.assertEqual(actual, expected, f"{label}: {txn['id']} regime")
            for ident in ("freeze_restoration", "ombudsman"):
                self.assertTrue(any(p["id"] == ident and p["status"] == "guidance"
                                    for p in result["pathways"]), f"{label}: missing guidance {ident}")
            text = " ".join([p.get("note") or "" for p in result["pathways"]] +
                            [c["text"] for p in result["pathways"] for c in p["conditions"]]).lower()
            for word in PROHIBITED:
                self.assertNotIn(word.lower(), text, f"{label}: prohibited wording {word}")

            self.assertEqual(canonical(result), canonical(engine.assess(facts, as_of)),
                             f"{label}: not repeatable")
            assessment_roll = roll_case(assessment_roll, index, result)

            if index % SIMULATE_EVERY == 0:
                before = json.dumps(facts, sort_keys=True)
                first = engine.simulate(facts, patch, as_of)
                second = engine.simulate(facts, patch, as_of)
                self.assertEqual(json.dumps(facts, sort_keys=True), before,
                                 f"{label}: simulate mutated base facts")
                self.assertTrue(first["hypothetical"], f"{label}: hypothetical flag")
                self.assertEqual(canonical(first), canonical(second), f"{label}: simulate not idempotent")
                empty = engine.simulate(facts, {}, as_of)
                self.assertEqual(empty["changes"], [], f"{label}: empty patch changed outcomes")
                patched = copy.deepcopy(first)
                patched.pop("changes", None)
                patched["hypothetical"] = False
                self.assertEqual(canonical(patched), canonical(engine.assess({**facts, **patch}, as_of)),
                                 f"{label}: simulate differs from patched assessment")
                simulate_roll = roll_case(simulate_roll, index, first)
                simulate_count += 1

        for_each_case(check)
        self.assertEqual({"assessment": hex32(assessment_roll),
                          "simulate": hex32(simulate_roll),
                          "count": INVARIANT_COUNT,
                          "simulateCount": simulate_count}, EXPECTED_DIGESTS)


class FraudulentEbtClassificationTest(unittest.TestCase):
    """Para 4(15A): mirrors the TypeScript suite of the same name in engine/test/engine.test.ts."""
    CITE = "RBI RBC (CB) 3rd Amendment Directions 2026, para 4(15A)"

    def run_case(self, **overrides):
        profile = CASES["profiles"]["r27"]
        facts = {**copy.deepcopy(profile["facts"]), **overrides}
        result = engine.assess(facts, profile["asOf"])
        return result, next((p for p in result["pathways"] if p["id"] == "R2027.compensation"), None)

    def test_coerced_is_fraudulent_ebt(self):
        _, c = self.run_case(fault="customer", customerAction="coerced")
        self.assertEqual(c["status"], "likely")
        self.assertEqual(c["amountPaise"], 1700000)
        self.assertEqual(c["conditions"][0], {"text": "You approved the payment under coercion or duress (a fraudulent EBT)",
                                              "met": True, "cite": self.CITE})
        self.assertEqual(len(c["conditions"]), 6)

    def test_shared_credentials_is_fraudulent_ebt(self):
        _, c = self.run_case(fault="customer", customerAction="shared_credentials")
        self.assertEqual((c["status"], c["amountPaise"], c["conditions"][0]["met"]), ("likely", 1700000, True))

    def test_voluntary_shows_no_amount(self):
        result, c = self.run_case(fault="customer", customerAction="voluntary")
        self.assertEqual(c["status"], "conditional")
        self.assertIsNone(c.get("amountPaise"))
        self.assertIsNone(c["conditions"][0]["met"])
        self.assertIn("para 76K", c["note"])
        self.assertTrue(any(t["ruleId"] == "R27-compensation" and t["inputs"].get("action") == "voluntary" for t in result["trace"]))

    def test_ignored_unless_customer_fault(self):
        _, tp = self.run_case(fault="third_party", customerAction="coerced")
        self.assertIsNone(tp)
        _, base = self.run_case(fault="customer")
        _, junk = self.run_case(fault="customer", customerAction="xyz")
        self.assertEqual(junk, base)
        self.assertEqual(len(base["conditions"]), 5)


if __name__ == "__main__":
    unittest.main(verbosity=2)

