"""Python bank-reply suite plus Python == TypeScript differential on the same fixtures."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import bank_reply  # noqa: E402

DATA = json.loads((ROOT / "engine" / "test" / "fixtures" / "bank_reply_cases.json").read_text())


class BankReplyTest(unittest.TestCase):
    def test_classes_and_guardrails(self) -> None:
        for case in DATA["cases"]:
            with self.subTest(case=case["id"]):
                result = bank_reply.classify(case["text"], DATA["profile"], case["asOf"])
                self.assertEqual(result["class"], case["expectClass"])
                self.assertTrue(result["bank_decides"])
                self.assertGreaterEqual(len(result["next_steps"]), 2)
                self.assertTrue(result["cite"])
                self.assertNotRegex(" ".join(result["next_steps"]), r"guarantee|will get|पक्का", case["why"])


class BankReplyParity(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.tmp = tempfile.NamedTemporaryFile(suffix=".json", delete=False)
        cls.tmp.close()
        subprocess.run(["node", "--experimental-strip-types", str(ROOT / "engine" / "test" / "dump_bank_reply.ts"),
                        cls.tmp.name], check=True, capture_output=True)
        cls.ts = json.loads(Path(cls.tmp.name).read_text())

    @classmethod
    def tearDownClass(cls) -> None:
        Path(cls.tmp.name).unlink(missing_ok=True)

    def test_python_equals_typescript(self) -> None:
        for case in DATA["cases"]:
            with self.subTest(case=case["id"]):
                py = bank_reply.classify(case["text"], DATA["profile"], case["asOf"])
                self.assertEqual(py, self.ts[case["id"]], case["why"])
                audit = bank_reply.audit(case["text"], DATA["profile"], case["asOf"], case.get("receivedOn"))
                self.assertEqual(audit, self.ts[f"audit:{case['id']}"], case["why"])


class BankReplyAudit(unittest.TestCase):
    def check(self, text: str, as_of: str = "2027-01-20T10:00:00+05:30", received: str | None = None) -> dict:
        return {c["id"]: c for c in bank_reply.audit(text, DATA["profile"], as_of, received)["checks"]}

    def test_negligence_reply_without_compensation_is_flagged(self) -> None:
        checks = self.check("We reject the claim because the OTP was shared.")
        self.assertEqual(checks["compensation"]["status"], "missing")
        self.assertEqual(checks["compensation"]["amountPaise"], 1572500)  # 85% of Rs 18,500
        self.assertIn("76Q", checks["compensation"]["cite"])
        self.assertEqual(checks["evidence"]["status"], "missing")
        self.assertEqual(checks["reasons"]["status"], "ok")
        self.assertEqual(checks["on_time"]["status"], "ok")

    def test_complete_reply_passes(self) -> None:
        checks = self.check("We reject the claim because the OTP was shared; device and login logs attached. "
                            "You may apply for compensation under para 76T using the Annex II form.")
        self.assertTrue(all(c["status"] == "ok" for c in checks.values()))

    def test_late_reply_and_scope(self) -> None:
        self.assertEqual(self.check("Claim rejected.", "2027-03-01T10:00:00+05:30", "2027-02-28")["on_time"]["status"], "late")
        self.assertEqual(self.check("Claim rejected.")["reasons"]["status"], "missing")
        self.assertNotIn("compensation", self.check("Amount credited to your account."))
        self.assertEqual(bank_reply.audit("", DATA["profile"], "2027-01-20T10:00:00+05:30")["checks"], [])

    def test_2017_case_gets_burden_of_proof_only(self) -> None:
        old = dict(DATA["profile"], transactions=[dict(DATA["profile"]["transactions"][0], occurredAt="2026-11-10T10:00:00+05:30")],
                   reportedToBankAt="2026-11-11T10:00:00+05:30", reportedToNcrpAt="2026-11-11T10:00:00+05:30")
        checks = {c["id"]: c for c in bank_reply.audit("We reject the claim because the OTP was shared.", old, "2026-11-20T10:00:00+05:30")["checks"]}
        self.assertEqual(set(checks), {"on_time", "evidence"})
        self.assertIn("para 12", checks["evidence"]["cite"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
