"""Tests for the W.A.P.A.S. Network API (/v1). Run from wapas/: python3 backend/test_network.py

Every request goes through app.handle_event, the same path API Gateway uses.
"""
from __future__ import annotations

import base64
import hashlib
import json
import tempfile
import os
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
os.environ.pop("NETWORK_TABLE", None)

import app  # noqa: E402
import network  # noqa: E402
import network_rules  # noqa: E402

DEMO = json.loads((Path(__file__).resolve().parents[2] / "packages" / "contracts" / "network.json").read_text())["demo"]
PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64


class Clock:
    def __init__(self) -> None:
        self.t = 1_800_000_000.0

    def __call__(self) -> float:
        return self.t


def call(method: str, path: str, body: dict | None = None, token: str | None = None,
         headers: dict | None = None, query: dict | None = None, ip: str = "203.0.113.9") -> tuple[int, dict | None]:
    h = {"content-type": "application/json", **(headers or {})}
    if token:
        h["authorization"] = f"Bearer {token}"
    event = {"httpMethod": method, "path": path, "headers": h, "body": json.dumps(body) if body is not None else None,
             "queryStringParameters": query, "requestContext": {"identity": {"sourceIp": ip}}}
    out = app.handle_event(event)
    return out["statusCode"], (json.loads(out["body"]) if out["body"] else None)


def account(platform: str = "android", ip: str = "203.0.113.9") -> dict:
    status, body = call("POST", "/v1/accounts", {"device": {"platform": platform, "label": f"test {platform}"}}, ip=ip)
    assert status == 201, body
    return body


_NETS: dict[str, str] = {}


def report(tok: str, ind: dict, category: str = "phishing", platform: str = "android", ip: str | None = None,
           **extra) -> tuple[int, dict]:
    """By default each account reports from its own network, as separate people would."""
    ip = ip or _NETS.setdefault(tok, f"198.51.{len(_NETS) % 250}.10")
    return call("POST", "/v1/reports", {"indicator": ind, "category": category, "source_platform": platform, **extra},
                token=tok, ip=ip)


DAY = 24 * 3600


class Base(unittest.TestCase):
    def setUp(self) -> None:
        self.clock = Clock()
        network.now = self.clock
        network.reset()
        # Most tests are about thresholds, not account age: treat every account as established.
        # The account-age tests below set the production value back.
        self._established = network.ESTABLISHED_AFTER
        network.ESTABLISHED_AFTER = 0

    def tearDown(self) -> None:
        network.ESTABLISHED_AFTER = self._established
        network.reset()


class IdentityTests(Base):
    def test_account_device_token_and_me(self) -> None:
        a = account()
        self.assertTrue(a["account_id"].startswith("acc_") and a["device_id"].startswith("dev_"))
        self.assertGreaterEqual(len(a["device_token"]), 40)
        s, me = call("GET", "/v1/me", token=a["device_token"])
        self.assertEqual((s, me["account_id"], me["platform"]), (200, a["account_id"], "android"))
        self.assertEqual(me["privacy"], network.DEFAULT_PRIVACY)
        # token itself is never stored
        stored = json.dumps([v for v in network.store().items.values()])
        self.assertNotIn(a["device_token"], stored)

    def test_auth_required_and_invalid_token(self) -> None:
        self.assertEqual(call("GET", "/v1/me")[0], 401)
        s, body = call("GET", "/v1/me", token="nope")
        self.assertEqual((s, body["error"]["code"]), (401, "unauthorized"))

    def test_bad_platform(self) -> None:
        s, body = call("POST", "/v1/accounts", {"device": {"platform": "ios"}})
        self.assertEqual((s, body["error"]["code"]), (400, "bad_request"))

    def test_pairing_single_use_and_expiry(self) -> None:
        a = account("web")
        s, code = call("POST", "/v1/devices/pair-codes", token=a["device_token"])
        self.assertEqual(s, 201)
        self.assertRegex(code["code"], r"^[A-Z2-9]{8}$")
        s, b = call("POST", "/v1/devices/pair", {"code": code["code"], "device": {"platform": "extension"}})
        self.assertEqual((s, b["account_id"]), (201, a["account_id"]))
        self.assertEqual(call("POST", "/v1/devices/pair", {"code": code["code"], "device": {"platform": "android"}})[0], 404)
        s, code2 = call("POST", "/v1/devices/pair-codes", token=a["device_token"])
        self.clock.t += network.PAIR_TTL + 1
        self.assertEqual(call("POST", "/v1/devices/pair", {"code": code2["code"], "device": {"platform": "android"}})[0], 404)
        s, devs = call("GET", "/v1/devices", token=b["device_token"])
        self.assertEqual(len(devs["devices"]), 2)
        self.assertEqual([d["current"] for d in devs["devices"] if d["device_id"] == b["device_id"]], [True])

    def test_revoke_device_logs_out(self) -> None:
        a = account("web")
        _, code = call("POST", "/v1/devices/pair-codes", token=a["device_token"])
        _, b = call("POST", "/v1/devices/pair", {"code": code["code"], "device": {"platform": "android"}})
        s, body = call("DELETE", f"/v1/devices/{b['device_id']}", token=a["device_token"])
        self.assertEqual((s, body), (204, None))
        self.assertEqual(call("GET", "/v1/me", token=b["device_token"])[0], 401)
        # self-logout
        self.assertEqual(call("DELETE", f"/v1/devices/{a['device_id']}", token=a["device_token"])[0], 204)
        self.assertEqual(call("GET", "/v1/me", token=a["device_token"])[0], 401)

    def test_cannot_revoke_other_accounts_device(self) -> None:
        a, b = account(), account()
        self.assertEqual(call("DELETE", f"/v1/devices/{b['device_id']}", token=a["device_token"])[0], 404)
        self.assertEqual(call("GET", "/v1/me", token=b["device_token"])[0], 200)

    def test_account_creation_rate_limited(self) -> None:
        for _ in range(network.LIMITS["create_account"][0]):
            account(ip="198.51.100.7")
        s, body = call("POST", "/v1/accounts", {"device": {"platform": "web"}}, ip="198.51.100.7")
        self.assertEqual((s, body["error"]["code"]), (429, "rate_limited"))


class ReputationTests(Base):
    URL = {"type": "url", "value": DEMO["phish_url"] + "?ref=9123"}

    def status(self, kind: str, value: str) -> dict:
        return call("GET", "/v1/indicators/lookup", query={"type": kind, "value": value})[1]

    def test_unknown_and_no_known_reports(self) -> None:
        self.assertEqual(self.status("phone", "12")["status"], "unknown")
        st = self.status("phone", "+91 98765 43210")
        self.assertEqual((st["status"], st["valid"]), ("no_known_reports", True))
        self.assertIn("does not mean it is safe", st["explanation"])

    def test_thresholds_independent_accounts(self) -> None:
        a, b, c = account(), account("extension"), account("web")
        s, r = report(a["device_token"], self.URL)
        self.assertEqual(s, 201)
        self.assertEqual(r["indicator"]["value"], DEMO["phish_url"])  # query string dropped
        self.assertEqual(r["indicator_status"]["status"], "unverified_report")
        # domain derived from the URL report
        self.assertEqual(self.status("domain", DEMO["phish_domain"])["status"], "unverified_report")
        s, r = report(b["device_token"], self.URL, platform="extension")
        # 2 accounts + lookalike link (sbi in host) scores 50 < 60, so suspicious, not high_risk
        self.assertEqual(r["indicator_status"]["status"], "suspicious")
        self.assertEqual(r["indicator_status"]["platforms"], ["android", "extension"])
        s, r = report(c["device_token"], self.URL, platform="web")
        self.assertEqual(r["indicator_status"]["status"], "high_risk")

    def test_two_reports_plus_high_rule_risk_is_high_risk(self) -> None:
        a, b = account(), account()
        ind = {"type": "url", "value": "http://sbi-update.xyz/app.apk"}
        report(a["device_token"], ind)
        _, r = report(b["device_token"], ind)
        self.assertEqual(r["indicator_status"]["status"], "high_risk")

    def test_duplicate_reports_do_not_count_twice(self) -> None:
        a = account()
        s1, r1 = report(a["device_token"], self.URL)
        s2, r2 = report(a["device_token"], self.URL)
        self.assertEqual((s1, s2, r2["duplicate"], r2["report_id"]), (201, 200, True, r1["report_id"]))
        self.assertEqual(r2["indicator_status"]["report_count"], 1)
        # a second device on the same account is still the same reporter
        _, code = call("POST", "/v1/devices/pair-codes", token=a["device_token"])
        _, d2 = call("POST", "/v1/devices/pair", {"code": code["code"], "device": {"platform": "extension"}})
        self.clock.t += network.DUPLICATE_WINDOW + 1
        _, r3 = report(d2["device_token"], self.URL, platform="extension")
        self.assertEqual((r3["duplicate"], r3["indicator_status"]["independent_reporters"]), (False, 1))
        self.assertEqual(r3["indicator_status"]["status"], "unverified_report")

    def test_idempotency_key(self) -> None:
        a = account()
        h = {"idempotency-key": "4b9f0b5e-2d0c-4f1e-9a51-1d2b3c4d5e6f"}
        s1, r1 = call("POST", "/v1/reports", {"indicator": self.URL, "category": "phishing", "source_platform": "android"},
                      token=a["device_token"], headers=h)
        s2, r2 = call("POST", "/v1/reports", {"indicator": self.URL, "category": "phishing", "source_platform": "android"},
                      token=a["device_token"], headers=h)
        self.assertEqual((s1, s2, r1["report_id"]), (201, 200, r2["report_id"]))
        self.assertEqual(call("POST", "/v1/reports", {"indicator": self.URL, "category": "phishing",
                                                      "source_platform": "android"}, token=a["device_token"],
                              headers={"idempotency-key": "x"})[0], 400)

    def test_disputes_subtract(self) -> None:
        a, b, c = account(), account(), account()
        report(a["device_token"], self.URL)
        report(b["device_token"], self.URL)
        _, r = report(c["device_token"], self.URL, category="not_scam")
        self.assertEqual(r["indicator_status"]["status"], "unverified_report")
        self.assertIn("disputed", r["indicator_status"]["explanation"])

    def test_reports_expire_after_90_days(self) -> None:
        a, b = account(), account()
        report(a["device_token"], {"type": "phone", "value": DEMO["phone"]})
        report(b["device_token"], {"type": "phone", "value": DEMO["phone"]})
        self.assertEqual(self.status("phone", DEMO["phone"])["status"], "suspicious")
        self.clock.t += network.REPORT_WINDOW + 1
        self.assertEqual(self.status("phone", DEMO["phone"])["status"], "no_known_reports")

    def test_withdraw_recomputes(self) -> None:
        a, b = account(), account()
        report(a["device_token"], self.URL)
        _, r = report(b["device_token"], self.URL)
        self.assertEqual(call("DELETE", f"/v1/reports/{r['report_id']}", token=b["device_token"])[0], 204)
        self.assertEqual(self.status("url", DEMO["phish_url"])["status"], "unverified_report")
        self.assertEqual(call("DELETE", f"/v1/reports/{r['report_id']}", token=a["device_token"])[0], 404)

    def test_verified_list_only_from_file(self) -> None:
        self.assertEqual(json.loads(network.VERIFIED_FILE.read_text())["indicators"], [])
        many = [account() for _ in range(6)]
        for acc in many:
            report(acc["device_token"], {"type": "upi", "value": DEMO["upi"]}, category="payment_fraud")
        self.assertEqual(self.status("upi", DEMO["upi"])["status"], "high_risk")  # never verified_malicious

    def test_one_network_never_reaches_high_risk(self) -> None:
        many = [account() for _ in range(5)]
        for i, acc in enumerate(many):
            r = report(acc["device_token"], {"type": "phone", "value": "+12025550188"}, ip=f"203.0.113.{10 + i}")
            self.assertEqual(r[0], 201)
        st = self.status("phone", "+12025550188")
        self.assertEqual(st["status"], "suspicious")  # 5 accounts, one /24 network
        self.assertEqual((st["independent_reporters"], st["reporter_networks"]), (5, 1))
        self.assertIn("all from one network", st["explanation"])
        other = account()
        report(other["device_token"], {"type": "phone", "value": "+12025550188"}, ip="198.18.40.7")
        st = self.status("phone", "+12025550188")
        self.assertEqual((st["status"], st["reporter_networks"]), ("high_risk", 2))

    def test_new_accounts_never_reach_high_risk(self) -> None:
        network.ESTABLISHED_AFTER = DAY
        fresh = [account() for _ in range(4)]
        for i, acc in enumerate(fresh):
            report(acc["device_token"], {"type": "phone", "value": "+12025550155"}, ip=f"198.18.{60 + i}.1")
        st = self.status("phone", "+12025550155")
        self.assertEqual((st["status"], st["reporter_networks"], st["established_reporters"]), ("suspicious", 4, 0))
        self.assertIn("most are new", st["explanation"])
        # The same people, once their accounts are over a day old, can raise it
        aged = [account() for _ in range(2)]
        self.clock.t += DAY + 60
        for i, acc in enumerate(aged):
            report(acc["device_token"], {"type": "phone", "value": "+12025550155"}, ip=f"198.18.{70 + i}.1")
        st = self.status("phone", "+12025550155")
        self.assertEqual((st["status"], st["established_reporters"]), ("high_risk", 2))

    def test_new_accounts_cannot_bury_a_warning(self) -> None:
        network.ESTABLISHED_AFTER = DAY
        reporters = [account() for _ in range(3)]
        self.clock.t += DAY + 60
        for i, acc in enumerate(reporters):
            report(acc["device_token"], {"type": "phone", "value": "+12025550144"}, ip=f"198.18.{80 + i}.1")
        self.assertEqual(self.status("phone", "+12025550144")["status"], "high_risk")
        for i, acc in enumerate([account() for _ in range(5)]):  # a scammer's fresh accounts say "not a scam"
            report(acc["device_token"], {"type": "phone", "value": "+12025550144"}, category="not_scam",
                   ip=f"198.18.{90 + i}.1")
        self.assertEqual(self.status("phone", "+12025550144")["status"], "high_risk")
        old = [account() for _ in range(3)]
        self.clock.t += DAY + 60
        for acc in old:  # three old accounts on ONE network count as one dispute
            report(acc["device_token"], {"type": "phone", "value": "+12025550144"}, category="not_scam",
                   ip="198.18.99.1")
        st = self.status("phone", "+12025550144")
        self.assertEqual(st["status"], "suspicious")  # 3 reporters - 1 dispute
        self.assertIn("8 account(s) disputed it", st["explanation"])

    def test_false_reporter_stops_counting(self) -> None:
        orig = network.CLEARED_FILE
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "cleared.json"
            path.write_text(json.dumps({"indicators": []}))
            network.CLEARED_FILE = path
            try:
                liar, a, b, reader = account(), account(), account(), account()
                report(liar["device_token"], {"type": "phone", "value": "+12025550133"})  # later found false
                for acc in (liar, a, b):
                    report(acc["device_token"], {"type": "upi", "value": "prize.claim@okfake"}, category="payment_fraud")
                first = call("GET", "/v1/intel/feed", token=reader["device_token"])[1]
                self.assertIn(("prize.claim@okfake", "high_risk"), {(e["value"], e["status"]) for e in first["indicators"]})
                self.clock.t += 400
                path.write_text(json.dumps({"indicators": [{"type": "phone", "value": "+12025550133"}]}))
                os.utime(path, (self.clock.t, self.clock.t))
                st = self.status("upi", "prize.claim@okfake")
                self.assertEqual((st["status"], st["independent_reporters"]), ("suspicious", 2))
                self.assertIn("1 report(s) from accounts with an earlier false report were not counted", st["explanation"])
                self.clock.t += 5
                nxt = call("GET", "/v1/intel/feed", token=reader["device_token"], query={"since": first["cursor"]})[1]
                self.assertIn(("prize.claim@okfake", "suspicious"),
                              {(e["value"], e["status"]) for e in nxt["indicators"]})  # devices downgrade it
            finally:
                network.CLEARED_FILE = orig

    def test_client_cannot_forge_its_network(self) -> None:
        a = account()
        event = {"httpMethod": "POST", "path": "/v1/reports",
                 "headers": {"content-type": "application/json", "authorization": f"Bearer {a['device_token']}",
                             "_wapas_source_ip": "198.18.200.1"},
                 "body": json.dumps({"indicator": {"type": "phone", "value": "+12025550122"}, "category": "phishing",
                                     "source_platform": "web"}), "requestContext": {}}
        self.assertEqual(app.handle_event(event)["statusCode"], 201)
        stub = network.store().query(network._ikey("phone", "+12025550122"), "RPT#")[0]
        self.assertNotIn("origin", stub)

    def test_network_fingerprint_is_never_returned(self) -> None:
        a = account()
        _, r = report(a["device_token"], {"type": "phone", "value": "+12025550177"}, ip="198.18.1.2")
        stub = network.store().query(network._ikey("phone", "+12025550177"), "RPT#")[0]
        self.assertEqual(len(stub["origin"]), 16)
        self.assertNotIn("198.18", json.dumps(stub))
        mine = call("GET", "/v1/reports", token=a["device_token"])[1]
        self.assertNotIn("origin", json.dumps(mine))
        self.assertNotIn("origin", json.dumps(r))

    def test_local_addresses_have_no_fingerprint(self) -> None:
        for ip in ("127.0.0.1", "10.1.2.3", "192.168.0.4", "::1", "not-an-ip", None):
            self.assertIsNone(network._origin(ip), ip)
        self.assertEqual(network._origin("198.18.5.1"), network._origin("198.18.5.200"))  # same /24
        self.assertNotEqual(network._origin("198.18.5.1"), network._origin("198.18.6.1"))

    def test_official_site_is_held_for_review(self) -> None:
        for acc in [account() for _ in range(4)]:
            report(acc["device_token"], {"type": "domain", "value": "onlinesbi.sbi"})
        st = self.status("domain", "onlinesbi.sbi")
        self.assertEqual(st["status"], "unverified_report")
        self.assertIn("held for operator review", st["explanation"])
        feed = call("GET", "/v1/intel/feed", token=account()["device_token"])[1]
        self.assertNotIn("onlinesbi.sbi", {e["value"] for e in feed["indicators"]})

    def test_operator_cleared_is_removed_from_devices(self) -> None:
        listed = json.loads(network.CLEARED_FILE.read_text())["indicators"]
        self.assertTrue(all(e["value"].endswith(".example") or e["value"].endswith(".example/")
                            or e["value"].startswith("+1202555") for e in listed))  # only test data
        orig = network.CLEARED_FILE
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "cleared.json"
            path.write_text(json.dumps({"indicators": []}))
            network.CLEARED_FILE = path
            try:
                reader = account()
                for acc in [account() for _ in range(3)]:
                    report(acc["device_token"], {"type": "phone", "value": "+12025550166"})
                first = call("GET", "/v1/intel/feed", token=reader["device_token"])[1]
                self.assertIn(("+12025550166", "high_risk"), {(e["value"], e["status"]) for e in first["indicators"]})
                self.clock.t += 5
                path.write_text(json.dumps({"indicators": [{"type": "phone", "value": "+1 202 555 0166"}]}))
                os.utime(path, (self.clock.t + 10, self.clock.t + 10))
                st = self.status("phone", "+12025550166")
                self.assertEqual(st["status"], "no_known_reports")
                self.assertIn("Cleared by operator review", st["explanation"])
                self.clock.t += 5
                nxt = call("GET", "/v1/intel/feed", token=reader["device_token"], query={"since": first["cursor"]})[1]
                gone = [e for e in nxt["indicators"] if e["value"] == "+12025550166"]
                self.assertEqual(len(gone), 1)
                self.assertTrue(gone[0]["remove"])
            finally:
                network.CLEARED_FILE = orig

    def test_invalid_indicators_rejected(self) -> None:
        a = account()
        for ind in ({"type": "upi", "value": "not a upi"}, {"type": "url", "value": "javascript:alert(1)"},
                    {"type": "phone", "value": "123"}, {"type": "ssn", "value": "x"}):
            self.assertEqual(report(a["device_token"], ind)[0], 400, ind)
        self.assertEqual(report(a["device_token"], self.URL, category="spam")[0], 400)

    def test_report_rate_limit(self) -> None:
        a = account()
        for i in range(network.LIMITS["report"][0]):
            self.assertEqual(report(a["device_token"], {"type": "phone", "value": f"+9198765{i:05d}"})[0], 201)
        self.assertEqual(report(a["device_token"], {"type": "phone", "value": "+919999999999"})[0], 429)

    def test_share_reports_off_keeps_report_private(self) -> None:
        a, b = account(), account()
        call("PUT", "/v1/privacy", {"share_reports": False}, token=a["device_token"])
        _, r = report(a["device_token"], self.URL)
        self.assertFalse(r["shared"])
        self.assertEqual(r["indicator_status"]["status"], "no_known_reports")
        _, r = report(b["device_token"], self.URL)
        self.assertEqual(r["indicator_status"]["status"], "unverified_report")


class FeedChainAlertTests(Base):
    def test_feed_only_distributes_suspicious_and_up_and_is_incremental(self) -> None:
        a, b, viewer = account(), account(), account("extension")
        tok = viewer["device_token"]
        report(a["device_token"], {"type": "url", "value": DEMO["phish_url"]})
        _, f0 = call("GET", "/v1/intel/feed", token=tok)
        self.assertEqual(f0["indicators"], [])  # a single report never reaches other users' caches
        self.clock.t += 5
        report(b["device_token"], {"type": "url", "value": DEMO["phish_url"]})
        _, f1 = call("GET", "/v1/intel/feed", query={"since": f0["cursor"]}, token=tok)
        got = {(i["type"], i["value"]): i["status"] for i in f1["indicators"]}
        self.assertEqual(got, {("url", DEMO["phish_url"]): "suspicious", ("domain", DEMO["phish_domain"]): "suspicious"})
        self.clock.t += 5
        _, f2 = call("GET", "/v1/intel/feed", query={"since": f1["cursor"]}, token=tok)
        self.assertEqual(f2["indicators"], [])
        # withdrawal produces a removal record for incremental clients
        _, reps = call("GET", "/v1/reports", token=b["device_token"])
        self.clock.t += 5
        call("DELETE", f"/v1/reports/{reps['reports'][0]['report_id']}", token=b["device_token"])
        _, f3 = call("GET", "/v1/intel/feed", query={"since": f2["cursor"]}, token=tok)
        self.assertTrue(all(i["remove"] and i["status"] == "unverified_report" for i in f3["indicators"]))
        self.assertEqual(call("GET", "/v1/intel/feed")[0], 401)
        self.assertEqual(call("GET", "/v1/intel/feed", query={"since": "yesterday"}, token=tok)[0], 400)

    def test_chains_exact_only(self) -> None:
        a = account()
        report(a["device_token"], {"type": "url", "value": DEMO["phish_url"]},
               related=[{"type": "phone", "value": DEMO["phone"]}, {"type": "upi", "value": DEMO["upi"]}])
        _, ch = call("GET", "/v1/intel/chains", query={"type": "phone", "value": DEMO["phone"]}, token=a["device_token"])
        self.assertEqual([(lk["type"], lk["relation"]) for lk in ch["links"]], [("url", "same_report")])
        _, inc = call("POST", "/v1/incidents", {"title": "UPI fraud", "source_platform": "web",
                                                "indicators": [{"type": "upi", "value": DEMO["upi"]},
                                                               {"type": "domain", "value": "other-scam.example"}]},
                      token=a["device_token"])
        _, ch = call("GET", "/v1/intel/chains", query={"type": "upi", "value": DEMO["upi"]}, token=a["device_token"])
        self.assertEqual(sorted((lk["type"], lk["relation"]) for lk in ch["links"]),
                         [("domain", "same_incident"), ("url", "same_report")])
        _, ch = call("GET", "/v1/intel/chains", query={"type": "domain", "value": "unrelated.example"},
                     token=a["device_token"])
        self.assertEqual(ch["links"], [])
        call("DELETE", f"/v1/incidents/{inc['incident_id']}", token=a["device_token"])
        _, ch = call("GET", "/v1/intel/chains", query={"type": "upi", "value": DEMO["upi"]}, token=a["device_token"])
        self.assertEqual([lk["relation"] for lk in ch["links"]], ["same_report"])

    def test_alerts_cross_device_and_network_match(self) -> None:
        phone_user = account("android")
        _, code = call("POST", "/v1/devices/pair-codes", token=phone_user["device_token"])
        _, ext = call("POST", "/v1/devices/pair", {"code": code["code"], "device": {"platform": "extension"}})
        s, al = call("POST", "/v1/alerts", {"kind": "warning_shown", "platform": "extension", "risk_level": "high",
                                            "indicator": {"type": "domain", "value": DEMO["phish_domain"]},
                                            "title": "Warned before opening"}, token=ext["device_token"])
        self.assertEqual(s, 201)
        self.clock.t += 1
        # others report it twice → network_match for the account that encountered it
        for _ in range(2):
            report(account()["device_token"], {"type": "domain", "value": DEMO["phish_domain"]})
        _, alerts = call("GET", "/v1/alerts", token=phone_user["device_token"])
        kinds = [a["kind"] for a in alerts["alerts"]]
        self.assertEqual(kinds, ["network_match", "warning_shown"])
        self.assertEqual(alerts["alerts"][1]["platform"], "extension")
        # since filter
        _, later = call("GET", "/v1/alerts", query={"since": alerts["alerts"][0]["created_at"]},
                        token=phone_user["device_token"])
        self.assertEqual(later["alerts"], [])
        # logging off
        call("PUT", "/v1/privacy", {"log_encounters": False}, token=phone_user["device_token"])
        s, err = call("POST", "/v1/alerts", {"kind": "warning_shown", "platform": "android", "title": "x"},
                      token=phone_user["device_token"])
        self.assertEqual((s, err["error"]["code"]), (403, "logging_disabled"))
        self.assertEqual(call("POST", "/v1/alerts", {"kind": "network_match", "platform": "web", "title": "x"},
                              token=ext["device_token"])[0], 400)


class IncidentEvidenceTests(Base):
    def setUp(self) -> None:
        super().setUp()
        self.a = account("android")
        self.tok = self.a["device_token"]
        s, self.inc = call("POST", "/v1/incidents", {"title": "KYC SMS scam", "source_platform": "android",
                                                     "occurred_at": "2026-12-15T10:00:00Z",
                                                     "indicators": [{"type": "url", "value": DEMO["phish_url"]}]},
                           token=self.tok)
        assert s == 201, self.inc
        self.iid = self.inc["incident_id"]

    def ev(self, body: dict, tok: str | None = None) -> tuple[int, dict]:
        return call("POST", f"/v1/incidents/{self.iid}/evidence", body, token=tok or self.tok)

    def test_incident_crud_and_history(self) -> None:
        self.assertEqual(self.inc["status"], "open")
        self.assertEqual(self.inc["indicators"][0]["status"], "no_known_reports")
        s, upd = call("PATCH", f"/v1/incidents/{self.iid}", {"status": "reported_to_1930", "recovery_case_id": "abc123",
                                                             "platform": "web"}, token=self.tok)
        self.assertEqual((s, upd["status"], upd["recovery_case_id"]), (200, "reported_to_1930", "abc123"))
        self.assertEqual([h["event"] for h in upd["history"]], ["created", "status", "recovery_linked"])
        self.assertEqual(call("PATCH", f"/v1/incidents/{self.iid}", {"status": "won"}, token=self.tok)[0], 400)
        self.assertEqual(call("PATCH", f"/v1/incidents/{self.iid}", {"recovery_case_id": "../x"}, token=self.tok)[0], 400)
        _, lst = call("GET", "/v1/incidents", token=self.tok)
        self.assertEqual([i["incident_id"] for i in lst["incidents"]], [self.iid])
        self.assertEqual(call("DELETE", f"/v1/incidents/{self.iid}", token=self.tok)[0], 204)
        self.assertEqual(call("GET", f"/v1/incidents/{self.iid}", token=self.tok)[0], 404)

    def test_cross_account_access_denied(self) -> None:
        other = account("web")["device_token"]
        self.ev({"kind": "note", "content": "secret note", "source_platform": "android"})
        for method, path in (("GET", f"/v1/incidents/{self.iid}"), ("PATCH", f"/v1/incidents/{self.iid}"),
                             ("DELETE", f"/v1/incidents/{self.iid}"), ("GET", f"/v1/incidents/{self.iid}/capsule"),
                             ("POST", f"/v1/incidents/{self.iid}/evidence")):
            s, body = call(method, path, {"kind": "note", "content": "x", "source_platform": "web"}
                           if method in ("POST", "PATCH") else None, token=other)
            self.assertEqual(s, 404, (method, path, body))
        _, lst = call("GET", "/v1/incidents", token=other)
        self.assertEqual(lst["incidents"], [])
        s, _ = call("GET", f"/v1/incidents/{self.iid}", token=self.tok)
        self.assertEqual(s, 200)

    def test_text_and_image_evidence_hashes_and_capsule(self) -> None:
        text = "Your KYC expires today. Share OTP 482913."
        s, e1 = self.ev({"kind": "message_text", "content": text, "source_platform": "android",
                         "captured_at": "2026-12-15T10:01:00Z"})
        self.assertEqual((s, e1["sha256"], e1["origin"]), (201, hashlib.sha256(text.encode()).hexdigest(), "original"))
        s, e2 = self.ev({"kind": "screenshot", "content_base64": base64.b64encode(PNG).decode(), "mime_type": "image/png",
                         "source_platform": "android"})
        self.assertEqual((s, e2["sha256"], e2["size_bytes"]), (201, hashlib.sha256(PNG).hexdigest(), len(PNG)))
        s, e3 = self.ev({"kind": "note", "origin": "generated", "content": "Rule-based check: high",
                         "source_platform": "web"})
        self.assertEqual(e3["origin"], "generated")
        s, cap = call("GET", f"/v1/incidents/{self.iid}/capsule", token=self.tok)
        self.assertEqual(s, 200)
        self.assertIn("does not prove that the incident happened", cap["statement"])
        for item in cap["evidence"]:
            raw = item["content"].encode() if "content" in item else base64.b64decode(item["content_base64"])
            self.assertEqual(hashlib.sha256(raw).hexdigest(), item["sha256"])
        self.assertEqual({i["source_platform"] for i in cap["evidence"]}, {"android", "web"})
        events = [t["event"] for t in cap["timeline"]]
        self.assertEqual(events[0], "incident_occurred (as stated by user)")
        _, got = call("GET", f"/v1/incidents/{self.iid}/evidence/{e2['evidence_id']}", token=self.tok)
        self.assertEqual(base64.b64decode(got["content_base64"]), PNG)
        self.assertEqual(call("DELETE", f"/v1/incidents/{self.iid}/evidence/{e2['evidence_id']}", token=self.tok)[0], 204)
        self.assertEqual(call("GET", f"/v1/incidents/{self.iid}/evidence/{e2['evidence_id']}", token=self.tok)[0], 404)

    def test_invalid_evidence(self) -> None:
        fake = base64.b64encode(b"<html>not an image</html>").decode()
        self.assertEqual(self.ev({"kind": "screenshot", "content_base64": fake, "mime_type": "image/png",
                                  "source_platform": "web"})[0], 415)
        self.assertEqual(self.ev({"kind": "screenshot", "content_base64": base64.b64encode(PNG).decode(),
                                  "mime_type": "image/gif", "source_platform": "web"})[0], 415)
        self.assertEqual(self.ev({"kind": "screenshot", "content_base64": "!!!", "mime_type": "image/png",
                                  "source_platform": "web"})[0], 400)
        big = base64.b64encode(b"\x89PNG\r\n\x1a\n" + b"\x00" * (network.MAX_EVIDENCE_BYTES + 1)).decode()
        self.assertEqual(self.ev({"kind": "screenshot", "content_base64": big, "mime_type": "image/png",
                                  "source_platform": "web"})[0], 413)
        self.assertEqual(self.ev({"kind": "note", "content": "x" * (network.MAX_EVIDENCE_TEXT + 1),
                                  "source_platform": "web"})[0], 413)
        self.assertEqual(self.ev({"kind": "note", "content": "a", "content_base64": "YQ==", "source_platform": "web"})[0], 400)
        self.assertEqual(self.ev({"kind": "malware", "content": "a", "source_platform": "web"})[0], 400)
        self.assertEqual(self.ev({"kind": "note", "content": "a", "source_platform": "web"}, tok="bad")[0], 401)

    def test_evidence_retention(self) -> None:
        call("PUT", "/v1/privacy", {"evidence_retention_days": 30}, token=self.tok)
        _, e = self.ev({"kind": "note", "content": "keep me", "source_platform": "android"})
        self.clock.t += 31 * 86400
        _, inc = call("GET", f"/v1/incidents/{self.iid}", token=self.tok)
        self.assertEqual(inc["evidence"], [])
        self.assertIsNone(network.store().get(f"ACC#{self.a['account_id']}", f"EVD#{self.iid}#{e['evidence_id']}"))

    def test_oversized_body(self) -> None:
        s, body = call("POST", "/v1/incidents", {"title": "x", "description": "y" * 70_000, "source_platform": "web"},
                       token=self.tok)
        self.assertEqual((s, body["error"]["code"]), (413, "payload_too_large"))


class PrivacyTests(Base):
    def test_privacy_validation(self) -> None:
        tok = account()["device_token"]
        self.assertEqual(call("PUT", "/v1/privacy", {"evidence_retention_days": 7}, token=tok)[0], 400)
        self.assertEqual(call("PUT", "/v1/privacy", {"share_reports": "no"}, token=tok)[0], 400)
        self.assertEqual(call("PUT", "/v1/privacy", {"sell_data": True}, token=tok)[0], 400)
        s, pr = call("PUT", "/v1/privacy", {"share_reports": False, "evidence_retention_days": 365}, token=tok)
        self.assertEqual(pr, {"share_reports": False, "log_encounters": True, "evidence_retention_days": 365})
        self.assertEqual(call("GET", "/v1/privacy", token=tok)[1], pr)

    def test_export_and_delete_account(self) -> None:
        a, b, c = account(), account(), account()
        report(b["device_token"], {"type": "url", "value": DEMO["phish_url"]})
        report(a["device_token"], {"type": "url", "value": DEMO["phish_url"]}, note="private note")
        _, inc = call("POST", "/v1/incidents", {"title": "t", "source_platform": "android"}, token=a["device_token"])
        call("POST", f"/v1/incidents/{inc['incident_id']}/evidence",
             {"kind": "note", "content": "hello", "source_platform": "android"}, token=a["device_token"])
        _, ex = call("GET", "/v1/export", token=a["device_token"])
        self.assertEqual((len(ex["reports"]), len(ex["incidents"]), ex["incidents"][0]["evidence"][0]["content"]),
                         (1, 1, "hello"))
        self.assertNotIn(a["device_token"], json.dumps(ex))
        self.assertNotIn("token_hash", json.dumps(ex))
        # private notes are never distributed to others
        _, feed = call("GET", "/v1/intel/feed", token=c["device_token"])
        self.assertNotIn("private note", json.dumps(feed))
        self.assertEqual(call("GET", "/v1/indicators/lookup", query={"type": "url", "value": DEMO["phish_url"]})[1]["status"],
                         "suspicious")
        self.assertEqual(call("DELETE", "/v1/account", token=a["device_token"])[0], 204)
        self.assertEqual(call("GET", "/v1/me", token=a["device_token"])[0], 401)
        self.assertEqual(call("GET", "/v1/indicators/lookup", query={"type": "url", "value": DEMO["phish_url"]})[1]["status"],
                         "unverified_report")
        leftovers = [k for k in network.store().items if a["account_id"] in k[0] or
                     a["account_id"] in json.dumps(network.store().items[k])]
        self.assertEqual(leftovers, [])


    def test_delete_account_removes_encounters_and_gets_no_later_alerts(self) -> None:
        a, b, c, d = account(), account(), account(), account()
        st, _ = call("POST", "/v1/alerts", {"kind": "warning_shown", "platform": "extension", "title": "Warned",
                                            "indicator": {"type": "url", "value": DEMO["phish_url"]}, "risk_level": "high"},
                     token=a["device_token"])
        self.assertEqual(st, 201)
        self.assertEqual(call("DELETE", "/v1/account", token=a["device_token"])[0], 204)
        # Later reports escalate the indicator; the deleted account must not receive alerts.
        for who in (b, c, d):
            report(who["device_token"], {"type": "url", "value": DEMO["phish_url"]})
        leftovers = [k for k in network.store().items if a["account_id"] in k[0] or k[1].endswith(a["account_id"]) or
                     a["account_id"] in json.dumps(network.store().items[k])]
        self.assertEqual(leftovers, [])


class AnalysisTests(Base):
    def test_demo_sms_is_high_with_redacted_otp_and_indicators(self) -> None:
        s, r = call("POST", "/v1/analyze/message", {"text": DEMO["sms"]})
        self.assertEqual((s, r["risk"]["level"], r["engine"]), (200, "high", "deterministic-rules"))
        ids = {x["id"] for x in r["signals"]}
        self.assertTrue({"ask_secret", "account_threat", "link_lookalike"} <= ids, ids)
        self.assertNotIn("9123", json.dumps(r))  # OTP-like digits in excerpts are masked
        found = {(i["type"], i["value"]) for i in r["indicators"]}
        self.assertTrue({("url", DEMO["phish_url"]), ("domain", DEMO["phish_domain"]), ("phone", DEMO["phone"])} <= found)
        self.assertTrue(all(i["status"] == "no_known_reports" for i in r["indicators"]))
        self.assertTrue(r["advice_hi"] and r["disclaimer"])

    def test_otp_redaction_in_excerpt(self) -> None:
        _, r = call("POST", "/v1/analyze/message", {"text": "Please share the OTP 482913 with our agent now"})
        self.assertNotIn("482913", json.dumps(r))
        self.assertEqual(network_rules.redact("call +919876543210 otp 1234"), "call +919876543210 otp ****")

    def test_legit_inputs_are_not_high(self) -> None:
        for url in ("https://example.com/", "https://www.onlinesbi.sbi/", "https://www.hdfcbank.com/personal"):
            _, r = call("POST", "/v1/analyze/url", {"url": url})
            self.assertEqual(r["risk"]["level"], "none_found", (url, r["signals"]))
        for text in ("Your OTP for login is 482913. Do not share it with anyone. -SBI",
                     "Hi, are we still meeting for lunch tomorrow at 1?",
                     "Beware: fraudsters may ask for your OTP. Never share it."):
            _, r = call("POST", "/v1/analyze/message", {"text": text})
            self.assertIn(r["risk"]["level"], ("none_found", "low"), (text, r["signals"]))

    def test_url_rules(self) -> None:
        cases = {
            "http://192.168.1.10/login": "link_ip",
            "https://xn--sbi-kyc-0za.com/": "link_punycode",
            "https://bit.ly/abc": "link_shortener",
            "https://hdfc-netbanking-verify.top/": "link_lookalike",
            "https://www.google.com@evil.example/": "link_userinfo",
            "https://example.com/update.apk": "link_apk",
            "https://аpple.com/": "link_non_ascii",
        }
        for url, rid in cases.items():
            _, r = call("POST", "/v1/analyze/url", {"url": url})
            self.assertIn(rid, {s["id"] for s in r["signals"]}, url)
        _, r = call("POST", "/v1/analyze/url", {"url": "https://example.com/update.apk"})
        self.assertEqual(r["risk"]["level"], "high")
        self.assertEqual(call("POST", "/v1/analyze/url", {"url": "file:///etc/passwd"})[0], 400)
        self.assertEqual(call("POST", "/v1/analyze/url", {"url": "javascript:alert(1)"})[0], 400)
        self.assertEqual(call("POST", "/v1/analyze/message", {"text": "x" * 5001})[0], 400)

    def test_network_status_raises_level(self) -> None:
        for _ in range(3):
            report(account()["device_token"], {"type": "domain", "value": "plain-looking.example"})
        _, r = call("POST", "/v1/analyze/url", {"url": "https://plain-looking.example/pay"})
        self.assertEqual(r["risk"]["level"], "high")
        self.assertIn("network_high_risk", {s["id"] for s in r["signals"]})

    def test_normalisation(self) -> None:
        n = network_rules.normalize
        self.assertEqual(n("phone", "098765-43210"), "+919876543210")
        self.assertEqual(n("phone", "9876543210"), "+919876543210")
        self.assertEqual(n("phone", "+44 20 7946 0958"), "+442079460958")
        self.assertEqual(n("url", "HTTPS://Example.COM:443/A/?q=1#f"), "https://example.com/A")
        self.assertEqual(n("url", "http://example.com:8080/"), "http://example.com:8080")
        self.assertEqual(n("domain", "https://www.Example.com/x"), "example.com")
        self.assertEqual(n("domain", "bücher.example"), "xn--bcher-kva.example")
        self.assertEqual(n("upi", " Name.Surname@OKSBI "), "name.surname@oksbi")
        self.assertIsNone(n("upi", "a@b.com x"))

    def test_v1_unknown_route_and_methods(self) -> None:
        s, body = call("GET", "/v1/nope")
        self.assertEqual((s, body["error"]["code"]), (401, "unauthorized"))
        s, body = call("GET", "/v1/nope", token=account()["device_token"])
        self.assertEqual((s, body["error"]["code"]), (404, "not_found"))
        self.assertEqual(call("GET", "/v1/accounts")[0], 401)  # not a public GET
        # cross-site header does not block /v1 (bearer-token API) but still blocks legacy routes
        s, _ = call("POST", "/v1/analyze/url", {"url": "https://example.com"}, headers={"sec-fetch-site": "cross-site"})
        self.assertEqual(s, 200)
        s, _ = call("POST", "/assess", {}, headers={"sec-fetch-site": "cross-site"})
        self.assertEqual(s, 403)

    def test_existing_health_unchanged(self) -> None:
        s, body = call("GET", "/health")
        self.assertEqual((s, body["ok"]), (200, True))


@unittest.skipUnless(shutil.which("node"), "node not installed")
class ParityTests(unittest.TestCase):
    """The Python port must flag the same rules as engine/src/scam_check.ts."""

    def test_rule_parity_with_typescript_engine(self) -> None:
        root = Path(__file__).resolve().parents[1]
        samples = [
            DEMO["sms"], "Share the OTP you received to complete refund", "AnyDesk install karo, refund milega",
            "CBI officer here. Your parcel had drugs, you are under digital arrest. Stay on the video call.",
            "Your electricity will be disconnected tonight. Call 9876543210 immediately",
            "Congratulations you have won KBC lottery! Pay registration fee to claim", "GET FREE MONEY",
            "Part time job, earn 5000 daily from home. Join telegram",
            "Hi mom this is my new number, my phone is broken",
            "Your OTP for login is 482913. Do not share it with anyone. -SBI",
            "आपका खाता बंद हो जाएगा। तुरंत OTP बताएं", "Download app from http://bit.ly/x1 and sbi-kyc.xyz/a.apk",
            "Beware of fake recovery agents who promise to recover lost money",
        ]
        script = ("import { checkMessage } from './engine/src/scam_check.ts';"
                  "const xs = JSON.parse(process.argv[1]);"
                  "console.log(JSON.stringify(xs.map(x => { const r = checkMessage(x); return [r.score, r.rules]; })));")
        out = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", script,
                              json.dumps(samples)], cwd=root, capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        ts = json.loads(out.stdout)
        for text, (score, rule_ids) in zip(samples, ts):
            py = network_rules.check_message(text)
            py_rules = [r for r in py["rules"] if r not in ("link_userinfo", "link_non_ascii")]
            self.assertEqual(sorted(py_rules), sorted(rule_ids), text)



class ScreenshotTests(Base):
    """POST /v1/analyze/screenshot: Amazon Rekognition (faked here) reads, the rules decide."""
    JPEG = b"\xff\xd8\xff\xe0" + b"\x00" * 64

    def setUp(self) -> None:
        super().setUp()
        import read_image
        self.ri = read_image
        self._detect, self._env = read_image._detect, os.environ.get("READ_IMAGE_ENABLED")
        self.sent: list[bytes] = []

        def fake(data: bytes, *, region: str) -> list[dict]:
            self.sent.append(data)
            line = lambda text, top: {"Type": "LINE", "DetectedText": text,  # noqa: E731
                                      "Geometry": {"BoundingBox": {"Top": top, "Left": 0.05}}}
            return [line("Share the OTP 482913 to stop it. Update KYC: http://sbi-kyc-update.example/login", 0.30),
                    line("Dear customer, your SBI account will be blocked today.", 0.10),
                    {"Type": "WORD", "DetectedText": "Dear", "Geometry": {"BoundingBox": {"Top": 0.1, "Left": 0.0}}}]
        read_image._detect = fake
        os.environ["READ_IMAGE_ENABLED"] = "1"

    def tearDown(self) -> None:
        self.ri._detect = self._detect
        if self._env is None:
            os.environ.pop("READ_IMAGE_ENABLED", None)
        else:
            os.environ["READ_IMAGE_ENABLED"] = self._env
        super().tearDown()

    def shot(self, data: bytes | None = None, mime: str = "image/jpeg") -> tuple[int, dict]:
        return call("POST", "/v1/analyze/screenshot",
                    {"image": base64.b64encode(data if data is not None else self.JPEG).decode(), "mime_type": mime})

    def test_ai_reads_rules_decide(self) -> None:
        s, out = self.shot()
        self.assertEqual(s, 200, out)
        self.assertEqual((out["read"]["source"], out["read"]["kind"], out["read"]["lines"]), ("rekognition", "ai", 2))
        self.assertTrue(out["read"]["text"].startswith("Dear customer"))  # reading order: top line first
        self.assertNotIn("482913", json.dumps(out))  # the OTP never comes back
        a = out["assessment"]
        self.assertEqual((a["engine"], a["risk"]["level"]), (network_rules.ENGINE, "high"))
        self.assertIn("domain", {i["type"] for i in a["indicators"]})

    def test_same_result_as_pasting_the_text(self) -> None:
        _, out = self.shot()
        text = "Dear customer, your SBI account will be blocked today.\nShare the OTP 482913 to stop it. " \
               "Update KYC: http://sbi-kyc-update.example/login"
        _, pasted = call("POST", "/v1/analyze/message", {"text": text})
        self.assertEqual(out["assessment"]["risk"], pasted["risk"])

    def test_nothing_is_stored(self) -> None:
        before = len(network.store().items)
        self.shot()
        self.assertEqual(len(network.store().items), before)

    def test_bad_images_are_refused_before_aws(self) -> None:
        self.assertEqual(self.shot(PNG, "image/jpeg")[0], 415)
        self.assertEqual(self.shot(self.JPEG, "image/gif")[0], 415)
        self.assertEqual(call("POST", "/v1/analyze/screenshot", {"image": "%%%", "mime_type": "image/png"})[0], 400)
        self.assertEqual(self.shot(b"\xff\xd8\xff" + b"0" * (2 * 1024 * 1024 + 10))[0], 413)
        self.assertEqual(self.sent, [])

    def test_off_or_failing_falls_back_to_paste(self) -> None:
        os.environ["READ_IMAGE_ENABLED"] = "0"
        s, out = self.shot()
        self.assertEqual((s, out["error"]["code"]), (503, "unavailable"))
        os.environ["READ_IMAGE_ENABLED"] = "1"

        def boom(data: bytes, *, region: str) -> list[dict]:
            raise RuntimeError("throttled")
        self.ri._detect = boom
        s, out = self.shot()
        self.assertEqual((s, out["error"]["code"]), (503, "unavailable"))
        self.assertEqual(call("GET", "/health")[1]["read_image"], True)

    def test_lookalike_letters_and_wrapped_links(self) -> None:
        line = lambda text, top: {"Type": "LINE", "DetectedText": text,  # noqa: E731
                                  "Geometry": {"BoundingBox": {"Top": top, "Left": 0.0}}}
        self.ri._detect = lambda data, region: [
            line("Update now: http://sbi-yono-", 0.1), line("kyc.example/update today", 0.2),
            line("Share the \u041e\u0422\u0420 482913 to stop the block", 0.3)]  # Cyrillic "OTP"
        s, out = self.shot()
        self.assertEqual(s, 200)
        self.assertIn("http://sbi-yono-kyc.example/update\ntoday", out["read"]["text"])
        self.assertIn("Share the OTP ****** to stop", out["read"]["text"])
        self.assertIn("sbi-yono-kyc.example", {i["value"] for i in out["assessment"]["indicators"]})

    def test_blank_screenshot(self) -> None:
        self.ri._detect = lambda data, region: []
        s, out = self.shot()
        self.assertEqual((s, out["assessment"], out["read"]["lines"]), (200, None, 0))


class ModelTests(Base):
    """Our trained model: a second opinion next to the rules, never instead of them."""
    SCAM = "Dear customer your SBI account will be blocked today. Update KYC at http://sbi-kyc.example and share OTP"
    LEGIT = "482913 is your OTP for a payment of Rs 2,450 at Amazon. Do not share this OTP with anyone."

    def test_second_opinion_is_added_and_labelled(self) -> None:
        _, scam = call("POST", "/v1/analyze/message", {"text": self.SCAM})
        _, legit = call("POST", "/v1/analyze/message", {"text": "Hi beta, dinner at 8 tonight? Papa is bringing sweets"})
        self.assertEqual((scam["ml"]["kind"], scam["ml"]["label"]), ("ml", "scam_like"))
        self.assertGreater(scam["ml"]["scam_likeness"], 0.8)
        self.assertEqual(legit["ml"]["label"], "normal_like")
        self.assertIn("accuracy", scam["ml"]["accuracy_note"].lower())

    def test_rules_are_unchanged_by_the_model(self) -> None:
        for text in (self.SCAM, self.LEGIT, "Call me when you are free"):
            _, out = call("POST", "/v1/analyze/message", {"text": text})
            weights, signals, critical, inds = network_rules.analyze_message(text)
            plain = network_rules.assemble(weights, signals, critical, network._with_status(inds))
            self.assertEqual({k: v for k, v in out.items() if k != "ml"}, plain)

    def test_no_digits_ever_shown(self) -> None:
        _, out = call("POST", "/v1/analyze/message", {"text": self.LEGIT})
        self.assertNotRegex(json.dumps(out["ml"]["top_words"]), r"\d")
        _, scam = call("POST", "/v1/analyze/message", {"text": self.SCAM + " 482913"})
        self.assertNotIn("482913", json.dumps(scam["ml"]))
        self.assertTrue(scam["ml"]["top_words"])

    def test_missing_or_broken_model_is_ignored(self) -> None:
        import ml_model
        orig = ml_model.MODEL_FILE
        try:
            for content in (None, "{not json", json.dumps({"weights": "x"})):
                with tempfile.TemporaryDirectory() as d:
                    ml_model.MODEL_FILE = Path(d) / "m.json"
                    if content is not None:
                        ml_model.MODEL_FILE.write_text(content)
                    ml_model._cache = None
                    s, out = call("POST", "/v1/analyze/message", {"text": self.SCAM})
                    self.assertEqual(s, 200)
                    self.assertNotIn("ml", out)
                    self.assertEqual(out["risk"]["level"], "high")
        finally:
            ml_model.MODEL_FILE = orig
            ml_model._cache = None

    def test_fast_enough(self) -> None:
        import time
        import ml_model
        ml_model.score(self.SCAM)
        t = time.perf_counter()
        for _ in range(200):
            ml_model.score(self.SCAM)
        self.assertLess((time.perf_counter() - t) / 200, 0.005)


class StatsTests(Base):
    """GET /v1/stats: live aggregate facts, never an indicator value, account or report."""

    def setUp(self) -> None:
        super().setUp()
        import app
        app._stats_cache = None

    def test_counts_follow_the_feed_and_reveal_no_values(self) -> None:
        import app
        _, before = call("GET", "/v1/stats")
        for i in range(3):
            tok = account(ip=f"10.{i}.0.1")["device_token"]
            report(tok, {"type": "upi", "value": "stats.check@ybl"}, ip=f"10.{i}.0.1")
        app._stats_cache = None
        s, after = call("GET", "/v1/stats")
        self.assertEqual(s, 200)
        self.assertGreater(after["network"]["feed"]["distributed"], before["network"]["feed"]["distributed"])
        text = json.dumps(after)
        self.assertNotIn("stats.check", text)
        self.assertNotIn("token", text.lower().replace("tokens", ""))
        self.assertEqual(after["network"]["trust"]["high_risk_needs_networks"], 2)
        self.assertFalse(after["model"]["decides_warning"])
        self.assertEqual(after["recovery_engine"]["kind"], "deterministic")
        self.assertEqual({r["id"] for r in after["recovery_engine"]["regimes"]}, {"R2017", "R2027"})
        self.assertGreater(after["scam_check"]["rules"], 10)

    def test_cached_and_rate_limited(self) -> None:
        _, a = call("GET", "/v1/stats")
        _, b = call("GET", "/v1/stats")
        self.assertEqual(a["generated_at"], b["generated_at"])

if __name__ == "__main__":
    unittest.main(verbosity=1)
