"""Same fixtures as engine/test/engine.test.ts, run against the Python engine,
plus a Python == TypeScript parity assertion on every fixture.

Run: python3 backend/test_engine.py
"""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import engine  # noqa: E402

CASES = json.loads((ROOT / "engine" / "test" / "fixtures" / "cases.json").read_text())


def build(case: dict) -> tuple[dict, str]:
    profile = CASES["profiles"][case["profile"]]
    overrides = dict(case.get("set") or {})
    as_of = overrides.pop("asOf", None) or case.get("asOf") or profile["asOf"]
    return {**profile["facts"], **overrides}, as_of


class FixtureSuite(unittest.TestCase):
    def test_all_fixtures(self) -> None:
        for c in CASES["cases"]:
            with self.subTest(case=c["id"]):
                facts, as_of = build(c)
                result = engine.assess(facts, as_of)
                expect = c["expect"]
                for ident, exp in expect.get("p", {}).items():
                    pathway = next((p for p in result["pathways"] if p["id"] == ident), None)
                    self.assertIsNotNone(pathway, f"{c['id']}: missing {ident}")
                    if "s" in exp:
                        self.assertEqual(pathway["status"], exp["s"], f"{c['id']}: {ident} status")
                    if "a" in exp:
                        self.assertEqual(pathway.get("amountPaise"), exp["a"], f"{c['id']}: {ident} amount")
                for ident, exp in expect.get("d", {}).items():
                    due = next((x for x in result["deadlines"] if x["id"] == ident), None)
                    self.assertIsNotNone(due, f"{c['id']}: missing deadline {ident}")
                    if "due" in exp:
                        self.assertEqual(due["dueDate"], exp["due"], f"{c['id']}: {ident} due date")
                    if "state" in exp:
                        self.assertEqual(due["state"], exp["state"], f"{c['id']}: {ident} state")
                gap_ids = {g["id"] for g in result["gaps"]}
                for ident in expect.get("g", []):
                    self.assertIn(ident, gap_ids, f"{c['id']}: missing gap {ident}")
                if "cv" in expect:
                    for p in result["pathways"]:
                        if p["regime"]:
                            self.assertEqual(p["citeVerified"], expect["cv"])
                if expect.get("allGuidance"):
                    self.assertTrue({"freeze_restoration", "ombudsman"} <=
                                    {p["id"] for p in result["pathways"] if p["status"] == "guidance"})

    def test_counterfactual(self) -> None:
        base = {**CASES["profiles"]["r27"]["facts"], "fault": "customer"}
        sim = engine.simulate(base, {"reportedToBankAt": "2027-01-16T10:00:00+05:30"},
                              "2027-01-20T09:00:00+05:30")
        self.assertTrue(sim["hypothetical"])
        self.assertTrue(any(x["id"] == "R2027.compensation" and x["field"] == "amountPaise"
                            and x["to"] is None for x in sim["changes"]))
        self.assertEqual(base["reportedToBankAt"], "2027-01-11T10:00:00+05:30")


class Parity(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.tmp = tempfile.NamedTemporaryFile(suffix=".json", delete=False)
        cls.tmp.close()
        subprocess.run(["node", "--experimental-strip-types", str(ROOT / "engine" / "test" / "dump_snapshots.ts"),
                        cls.tmp.name], check=True, capture_output=True)
        cls.snapshots = json.loads(Path(cls.tmp.name).read_text())

    @classmethod
    def tearDownClass(cls) -> None:
        Path(cls.tmp.name).unlink(missing_ok=True)

    @staticmethod
    def simplify(result: dict) -> dict:
        return {
            "regimes": result["regimes"],
            "pathways": {p["id"]: {"status": p["status"], "amount": p.get("amountPaise"),
                                   "verified": p["citeVerified"]} for p in result["pathways"]},
            "deadlines": {x["id"]: {"due": x["dueDate"], "state": x["state"]}
                          for x in result["deadlines"]},
            "gaps": sorted(g["id"] for g in result["gaps"]),
        }

    def test_python_equals_typescript(self) -> None:
        for c in CASES["cases"]:
            with self.subTest(case=c["id"]):
                facts, as_of = build(c)
                self.assertEqual(self.simplify(engine.assess(facts, as_of)),
                                 self.simplify(self.snapshots[c["id"]]))

    def test_counterfactual_parity(self) -> None:
        base = {**CASES["profiles"]["r27"]["facts"], "fault": "customer"}
        sim = engine.simulate(base, {"reportedToBankAt": "2027-01-16T10:00:00+05:30"},
                              "2027-01-20T09:00:00+05:30")
        ts = self.snapshots["_counterfactual"]
        self.assertEqual(sorted((x["id"], x["field"], x["to"]) for x in sim["changes"]),
                         sorted((x["id"], x["field"], x.get("to")) for x in ts["changes"]))


if __name__ == "__main__":
    unittest.main(verbosity=2)
