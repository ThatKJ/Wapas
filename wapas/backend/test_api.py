"""Router-level API checks (no network, no AWS). Run: python3 backend/test_api.py"""
from __future__ import annotations

import base64
import unittest

import app

FACTS = {
    "transactions": [{"id": "T1", "occurredAt": "2027-01-10T10:00:00+05:30", "amountPaise": 1850000}],
    "bankCategory": "commercial", "accountType": "savings", "holderType": "individual",
    "fault": "customer", "reportedToBankAt": "2027-01-12T10:00:00+05:30",
    "reportedToNcrpAt": "2027-01-12T10:00:00+05:30", "ncrpAckNumber": "12345678901234",
    "compensationUsedBefore": False,
}
AS_OF = "2027-01-20T09:00:00+05:30"


class ApiTest(unittest.TestCase):
    def test_public_routes(self) -> None:
        status, health = app.route("GET", "/health", {}, {})
        self.assertEqual(status, 200)
        self.assertTrue(health["ok"])
        status, packs = app.route("GET", "/rules/packs", {}, {})
        self.assertEqual(status, 200)
        self.assertIn("R2027", packs["regimes"])

    def test_case_lifecycle_and_auth(self) -> None:
        status, created = app.route("POST", "/cases", {"facts": FACTS, "lang": "hi"}, {})
        self.assertEqual(status, 201)
        case_id, token = created["case_id"], created["case_token"]
        auth = {"authorization": f"Bearer {token}"}
        with self.assertRaises(app.ApiError) as cm:
            app.route("GET", f"/cases/{case_id}", {}, {})
        self.assertEqual(cm.exception.status, 401)
        with self.assertRaises(app.ApiError) as cm:
            app.route("GET", f"/cases/{case_id}", {}, {"authorization": "Bearer wrong"})
        self.assertEqual(cm.exception.status, 401)
        status, case = app.route("GET", f"/cases/{case_id}", {}, auth)
        self.assertEqual(status, 200)
        self.assertEqual(case["facts"], FACTS)
        status, result = app.route("POST", f"/cases/{case_id}/assess", {"asOf": AS_OF}, auth)
        self.assertEqual(status, 200)
        comp = next(p for p in result["pathways"] if p["id"] == "R2027.compensation")
        self.assertEqual(comp["amountPaise"], 1572500)
        status, sim = app.route("POST", f"/cases/{case_id}/simulate",
                                {"asOf": AS_OF, "patch": {"reportedToBankAt": "2027-01-16T10:00:00+05:30"}}, auth)
        self.assertEqual(status, 200)
        self.assertTrue(sim["hypothetical"])
        status, reminder = app.route("POST", f"/cases/{case_id}/reminders", {"asOf": AS_OF}, auth)
        self.assertEqual(status, 200)
        self.assertIn("BEGIN:VCALENDAR", reminder["ics"])
        status, packet = app.route("POST", f"/cases/{case_id}/packet", {"asOf": AS_OF}, auth)
        self.assertEqual(status, 200)
        self.assertEqual(len(packet["evidence_index"][0]["sha256"]), 64)
        status, _ = app.route("DELETE", f"/cases/{case_id}", {}, auth)
        self.assertEqual(status, 204)

    def test_upload_extract_and_helper_scope(self) -> None:
        _, created = app.route("POST", "/cases", {"facts": FACTS, "lang": "hi"}, {})
        case_id, token = created["case_id"], created["case_token"]
        auth = {"authorization": f"Bearer {token}"}
        png = base64.b64encode(b"\x89PNG\r\n\x1a\nSAMPLE").decode()
        status, upload = app.route("POST", f"/cases/{case_id}/uploads",
                                   {"kind": "screenshot", "content_type": "image/png", "bytes": png}, auth)
        self.assertEqual(status, 200)
        self.assertTrue(upload["uploaded"])
        self.assertEqual(len(upload["sha256"]), 64)
        with self.assertRaises(app.ApiError) as cm:
            app.route("POST", f"/cases/{case_id}/uploads",
                      {"content_type": "text/html", "bytes": png}, auth)
        self.assertEqual(cm.exception.status, 415)
        status, result = app.route("POST", f"/cases/{case_id}/extract",
                                   {"evidence_id": upload["evidence_id"]}, auth)
        self.assertEqual(status, 200)
        self.assertEqual(result["fallback"], "manual")
        self.assertIsNone(result["fields"]["utr"])
        with self.assertRaises(app.ApiError) as cm:
            app.route("POST", f"/cases/{case_id}/extract",
                      {"evidence_id": upload["evidence_id"]}, auth)
        self.assertEqual(cm.exception.status, 404)  # original deleted after extract
        _, helper = app.route("POST", f"/cases/{case_id}/helpers", {"scope": "read"}, auth)
        helper_token = helper["helper_url"].split("=", 1)[1]
        status, case = app.route("GET", f"/cases/{case_id}", {}, {}, {"helper": [helper_token]})
        self.assertEqual(status, 200)
        with self.assertRaises(app.ApiError) as cm:
            app.route("POST", f"/cases/{case_id}/helpers", {"scope": "write"}, {}, {"helper": [helper_token]})
        self.assertEqual(cm.exception.status, 403)
        app.route("DELETE", f"/cases/{case_id}", {}, auth)

    def test_p1_bank_reply_voice_helper_revoke(self) -> None:
        _, created = app.route("POST", "/cases", {"facts": FACTS, "lang": "hi"}, {})
        case_id, token = created["case_id"], created["case_token"]
        auth = {"authorization": f"Bearer {token}"}
        status, reply = app.route("POST", f"/cases/{case_id}/bank-reply",
                                  {"text": "We reject the claim because the OTP was shared.", "asOf": AS_OF}, auth)
        self.assertEqual(status, 200)
        self.assertEqual(reply["class"], "REJECTED_NEGLIGENCE")
        status, silent = app.route("POST", f"/cases/{case_id}/bank-reply", {"text": "", "asOf": AS_OF}, auth)
        self.assertEqual(status, 200)
        self.assertEqual(silent["class"], "SILENT_PAST_DEADLINE")
        audio = base64.b64encode(b"SAMPLE-AUDIO").decode()
        _, upload = app.route("POST", f"/cases/{case_id}/uploads",
                              {"kind": "voice", "content_type": "audio/mp4", "bytes": audio}, auth)
        status, voice_result = app.route("POST", f"/cases/{case_id}/transcribe",
                                         {"evidence_id": upload["evidence_id"]}, auth)
        self.assertEqual(status, 503)
        self.assertEqual(voice_result["fallback"], "manual")
        status, transcript = app.route("GET", f"/cases/{case_id}/transcripts/job-1", {}, auth)
        self.assertEqual(status, 503)
        import voice
        fields = voice.fields_from_text("₹18,500 UTR UPIREF123456789 paid to fraud@upi on 2027-01-10T10:00")
        self.assertEqual(fields["fields"]["amount_paise"], 1850000)
        self.assertEqual(fields["fields"]["utr"], "UPIREF123456789")
        _, helper = app.route("POST", f"/cases/{case_id}/helpers", {"scope": "write"}, auth)
        helper_token = helper["helper_url"].split("=", 1)[1]
        with self.assertRaises(app.ApiError) as cm:
            app.route("DELETE", f"/cases/{case_id}/helpers", {}, {"authorization": f"Bearer {helper_token}"})
        self.assertEqual(cm.exception.status, 403)  # helper cannot revoke itself
        status, _ = app.route("DELETE", f"/cases/{case_id}/helpers", {}, auth)
        self.assertEqual(status, 200)
        with self.assertRaises(app.ApiError) as cm:
            app.route("GET", f"/cases/{case_id}", {}, {}, {"helper": [helper_token]})
        self.assertEqual(cm.exception.status, 401)
        app.route("DELETE", f"/cases/{case_id}", {}, auth)

    def test_lambda_adapter(self) -> None:
        response = app.lambda_handler({"httpMethod": "GET", "path": "/health", "headers": {}}, None)
        self.assertEqual(response["statusCode"], 200)
        self.assertIn('"ok": true', response["body"])
        response = app.lambda_handler({"httpMethod": "POST", "path": "/assess", "headers": {},
                                       "body": __import__("json").dumps({"facts": FACTS, "asOf": AS_OF})}, None)
        self.assertEqual(response["statusCode"], 200)


if __name__ == "__main__":
    unittest.main(verbosity=2)
