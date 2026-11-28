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


if __name__ == "__main__":
    unittest.main(verbosity=2)
