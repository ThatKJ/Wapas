"""Adversarial red-team checks for the expanded Wapas workspace.

Runs against the already-running local preview (default http://127.0.0.1:8765/)
with real Chromium. Frontend source files are injected through Playwright routes
so edited files in web/ are exercised without staging into backend/public.

Usage:
  python3 tests/security_redteam.py baseline   # record current failures
  python3 tests/security_redteam.py fixed      # gate: fail on any regression

Evidence: artifacts/security_redteam.json
"""
from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import app as backend_app  # noqa: E402
import extract  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = os.environ.get("WAPAS_PREVIEW_URL", "http://127.0.0.1:8765/").rstrip("/") + "/"
ARTIFACT = ROOT / "artifacts" / "security_redteam.json"
MODE = sys.argv[1] if len(sys.argv) > 1 else "fixed"
RESULTS: list[dict] = []


def check(cid: str, passed: bool, detail: str = "") -> None:
    RESULTS.append({"id": cid, "pass": bool(passed), "detail": detail[:300]})
    print(("PASS " if passed else "FAIL ") + cid + (f" — {detail[:180]}" if detail else ""))


def record_error(cid: str, exc: BaseException) -> None:
    check(cid, False, f"{type(exc).__name__}: {exc}")


# ── local API harness ───────────────────────────────────────────────────────
def fresh_env() -> str:
    root = tempfile.mkdtemp(prefix="wapas-redteam-")
    os.environ["WAPAS_ROOT"] = root
    os.environ["WAPAS_TOKEN"] = "redteam-owner-token"
    os.environ.pop("CASES_TABLE", None)
    os.environ.pop("EVIDENCE_BUCKET", None)
    return root


def event(method: str, path: str, body=None, token: str | None = None,
          query: dict | None = None, raw: str | None = None) -> dict:
    headers = {"content-type": "application/json"}
    if token:
        headers["authorization"] = f"Bearer {token}"
    return {"httpMethod": method, "path": path, "headers": headers,
            "body": raw if raw is not None else (json.dumps(body) if body is not None else ""),
            "queryStringParameters": query or {}}


def call(method: str, path: str, body=None, token: str | None = None,
         query: dict | None = None, raw: str | None = None) -> tuple[int, dict]:
    out = backend_app.handle_event(event(method, path, body, token, query, raw))
    payload = out.get("body")
    return out["statusCode"], json.loads(payload) if isinstance(payload, str) else (payload or {})


def base_facts() -> dict:
    return {
        "transactions": [{"id": "UPI-REDTEAM-1", "occurredAt": "2026-11-25T19:10:00+05:30",
                          "bankAlertAt": "2026-11-25T19:12:00+05:30", "amountPaise": 1840000}],
        "bankCategory": "bank", "accountType": "unknown", "holderType": "unknown",
        "fault": "unknown", "reportedToBankAt": "2026-11-26T10:00:00+05:30",
        "reportedToNcrpAt": None, "ncrpAckNumber": None, "recoveredPaise": None,
        "compensationUsedBefore": None, "bankRespondedAt": None,
    }


def valid_ws(**extra) -> dict:
    ws = {"v": 1, "provenance": {}, "txnMeta": {}, "candidates": [], "history": [],
          "bankReplies": [], "done": {}, "drafts": {}, "files": [], "synthetic": True}
    ws.update(extra)
    return ws


def seed_case(**overrides) -> tuple[str, str]:
    facts = base_facts()
    facts.setdefault("ws", valid_ws())
    for key, value in overrides.items():
        if key == "ws":
            facts["ws"] = value
        else:
            facts[key] = value
    status, out = call("POST", "/cases", {"facts": facts})
    if status != 201:
        raise RuntimeError(f"seed failed: {status} {out}")
    return out["case_id"], out["case_token"]


def helper_invite(cid: str, owner: str, scope: str = "read") -> str:
    """Create a helper invitation without consuming it; browser flows exchange it themselves."""
    status, out = call("POST", f"/cases/{cid}/helpers", {"scope": scope}, owner)
    if status != 200:
        raise RuntimeError(f"helper create failed: {status} {out}")
    return out["helper_url"]


def helper_token(cid: str, owner: str, scope: str = "read") -> tuple[str, str]:
    status, out = call("POST", f"/cases/{cid}/helpers", {"scope": scope}, owner)
    if status != 200:
        raise RuntimeError(f"helper create failed: {status} {out}")
    invite = re.search(r"[#&]helper=([^&]+)", out["helper_url"]).group(1)
    status, exchange = call("POST", f"/cases/{cid}/helper-exchange", {"invite": invite})
    if status != 200:
        raise RuntimeError(f"helper exchange failed: {status} {exchange}")
    return exchange["token"], out["helper_url"]


def api_checks() -> None:
    cid, owner = seed_case()
    path = f"/cases/{cid}"

    no_token = call("GET", path)[0]
    query_token = call("GET", path, query={"token": owner})[0]
    with_token = call("GET", path, token=owner)[0]
    check("api.bearer_only_auth", (no_token, query_token, with_token) == (401, 401, 200),
          f"no={no_token} query={query_token} bearer={with_token}")

    read_token, read_url = helper_token(cid, owner, "read")
    hr = call("GET", path, token=read_token)[0]
    hw = call("PATCH", path, {"fault": "bank"}, read_token)[0]
    hc = call("POST", f"{path}/helpers", {"scope": "write"}, read_token)[0]
    check("api.helper_read_only_scope", (hr, hw, hc) == (200, 403, 403),
          f"read={hr} write={hw} create={hc}")
    check("api.invite_kept_in_fragment", "#helper=" in read_url and "?helper=" not in read_url,
          "invite appears in fragment only")
    bad_exchange = call("POST", f"{path}/helper-exchange", {"invite": "wrong"})[0]
    check("api.invite_exchange_rejects_wrong_code", bad_exchange == 401, f"status={bad_exchange}")

    # Helpers are view-only (PR #3): an invite that asks for "write" is downgraded, so the
    # helper can neither edit the case nor create further helpers.
    write_token, _ = helper_token(cid, owner, "write")
    ww = call("PATCH", path, {"fault": "bank"}, write_token)[0]
    wc = call("POST", f"{path}/helpers", {"scope": "write"}, write_token)[0]
    check("api.helper_write_request_downgraded_to_read", (ww, wc) == (403, 403),
          f"patch={ww} helper-create={wc}")

    revoke = call("DELETE", f"{path}/helpers", token=owner)[0]
    after_revoke = call("GET", path, token=write_token)[0]
    check("api.helper_revocation_effective", (revoke, after_revoke) == (200, 401),
          f"revoke={revoke} old-token={after_revoke}")

    # Cross-case evidence references cannot escape their own case.
    a_id, a_owner = seed_case(ws=valid_ws(files=[{"name": "a.png", "sha256": "a" * 64,
                                                  "at": "2026-11-25T19:10:00+05:30"}]))
    b_id, b_owner = seed_case()
    b_helper, _ = helper_token(b_id, b_owner, "read")
    cross_read = call("GET", f"/cases/{a_id}", token=b_helper)[0]
    call("PATCH", f"/cases/{b_id}", {"ws": valid_ws(files=[{"name": "b.png", "sha256": "a" * 64,
                                                            "at": "2026-11-25T19:10:00+05:30"}])},
         b_owner)
    a_after = call("GET", f"/cases/{a_id}", token=a_owner)[1]
    b_after = call("GET", f"/cases/{b_id}", token=b_owner)[1]
    check("api.cross_case_evidence_isolated",
          cross_read == 401 and "a" * 64 in json.dumps(a_after)
          and json.dumps(b_after).count("a" * 64) >= 1 and b_id != a_id,
          "helper cannot read case A; case A unchanged by case B write")

    # Upload limits.
    good = base64.b64encode(b"fake-png").decode()
    up_ok = call("POST", f"{path}/uploads", {"kind": "screenshot", "content_type": "image/png",
                                             "bytes": good}, owner)[0]
    up_bad_type = call("POST", f"{path}/uploads", {"kind": "screenshot", "content_type": "text/html",
                                                   "bytes": good}, owner)[0]
    up_huge = call("POST", f"{path}/uploads", {"kind": "screenshot", "content_type": "image/png",
                                               "bytes": base64.b64encode(b"x" * (2 * 1024 * 1024 + 8)).decode()},
                   owner)[0]
    check("api.upload_type_and_size_limits", (up_ok, up_bad_type, up_huge) == (200, 415, 413),
          f"ok={up_ok} bad-type={up_bad_type} huge={up_huge}")

    # The Lambda handler must enforce the same body cap as the local HTTP server.
    oversized = backend_app.handle_event(event("PATCH", path, None, owner,
                                               raw=json.dumps({"pad": "x" * (backend_app.MAX_BODY + 16)})))
    check("api.handle_event_body_cap", oversized["statusCode"] == 413,
          f"status={oversized['statusCode']}")

    # Concurrent whole-case PATCHes must both survive.
    c_id, c_owner = seed_case()
    c_path = f"/cases/{c_id}"
    orig_load = backend_app._load_case
    entered, release = threading.Event(), threading.Event()

    def slow_load(case_id: str) -> dict:
        case = orig_load(case_id)
        entered.set()
        release.wait(5)
        return case

    outcomes: list[int] = []

    def patch(part: dict) -> None:
        outcomes.append(call("PATCH", c_path, part, c_owner)[0])

    backend_app._load_case = slow_load
    try:
        t1 = threading.Thread(target=patch, args=({"ws": {"scratchpad": "A"}},))
        t1.start()
        entered.wait(3)
        t2 = threading.Thread(target=patch, args=({"flags": {"B": 1}},))
        t2.start()
        time.sleep(0.2)
        release.set()
        t1.join(5)
        t2.join(5)
    finally:
        backend_app._load_case = orig_load
        release.set()
    merged = call("GET", c_path, token=c_owner)[1].get("facts", {})
    kept = (merged.get("ws") or {}).get("scratchpad") == "A" and (merged.get("flags") or {}).get("B") == 1
    check("api.concurrent_patch_no_lost_update", kept and outcomes == [200, 200],
          f"statuses={outcomes} ws={(merged.get('ws') or {}).get('scratchpad')!r} flags={(merged.get('flags') or {}).get('B')!r}")

    # Model-output shape hardening stays intact.
    cleaned = extract.validate({"fields": {"utr": "UPI123", "amount_paise": 1200.5,
                                           "txn_at": "<img src=x onerror=alert(1)>" * 50,
                                           "payee_vpa": 1234},
                                "confidence": {"utr": "high", "amount_paise": True, "txn_at": 0.9},
                                "warnings": ["ok", 7, "z" * 500]})
    shape_ok = (cleaned["fields"]["amount_paise"] is None and cleaned["fields"]["payee_vpa"] is None
                and (cleaned["fields"]["txn_at"] is None or len(cleaned["fields"]["txn_at"]) <= 200)
                and cleaned["confidence"]["utr"] == 0.0
                and cleaned["confidence"]["amount_paise"] == 0.0
                and cleaned["confidence"]["txn_at"] == 0.9
                and all(isinstance(w, str) and len(w) <= 200 for w in cleaned["warnings"]))
    check("extract.strict_shape", shape_ok, "malformed model output normalized")


# ── browser harness ─────────────────────────────────────────────────────────
def compiled_engine() -> str:
    script = (
        "import {stripTypeScriptTypes} from 'node:module';"
        "import {readFileSync} from 'node:fs';"
        "const s = readFileSync(process.argv[1], 'utf8');"
        "process.stdout.write(stripTypeScriptTypes(s, {mode:'strip'})"
        ".replaceAll(/(from\\s+[\"']\\.\\/[\\w-]+)\\.ts([\"'])/g, '$1.js$2'));"
    )
    out = subprocess.run(["node", "--input-type=module", "-e", script,
                          str(ROOT / "engine" / "src" / "workspace.ts")],
                         capture_output=True, text=True, check=True)
    return out.stdout


def install_routes(page, engine_js: str) -> None:
    # The 8765 preview imported app.py before this harness seeded its cases.
    # Serve its JSON API from this process instead, so browser tests exercise
    # the same handler instance that owns the seeded cases.
    def api(route) -> None:
        req = route.request
        parsed = urlparse(req.url)
        out = backend_app.handle_event({
            "httpMethod": req.method, "path": parsed.path,
            "headers": {k.lower(): v for k, v in req.headers.items()},
            "body": req.post_data or "", "isBase64Encoded": False,
            "queryStringParameters": {k: v[0] for k, v in parse_qs(parsed.query).items()},
        })
        route.fulfill(status=out["statusCode"], content_type="application/json; charset=utf-8",
                      body=out["body"])

    page.route(re.compile(r"/cases(?:/|$)"), api)

    def serve(route) -> None:
        url = route.request.url
        if "/engine/workspace.js" in url:
            body, ctype = engine_js, "application/javascript; charset=utf-8"
        elif "/workspace.js" in url:
            body = (ROOT / "web" / "workspace.js").read_text()
            ctype = "application/javascript; charset=utf-8"
        elif "/app.js" in url:
            body = (ROOT / "web" / "app.js").read_text()
            ctype = "application/javascript; charset=utf-8"
        else:
            route.continue_()
            return
        route.fulfill(status=200, content_type=ctype, body=body)

    page.route(re.compile(r"/(?:engine/workspace|workspace|app)\.js(?:\?|$)"), serve)


def new_context(browser, ref: dict | None = None):
    ctx = browser.new_context(viewport={"width": 1280, "height": 860})
    if ref is not None:
        ctx.add_init_script("localStorage.setItem('wapas-case', " + json.dumps(json.dumps(ref)) + ");")
    return ctx


def open_owner(page, cid: str, token: str, fragment: str = "") -> list[str]:
    errors: list[str] = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + fragment, wait_until="domcontentloaded")
    if page.locator("#resumeBanner").is_visible():
        page.click("#resumeCase")
        try:
            page.wait_for_selector("#wsPanel .ws-hero", timeout=6000)
        except Exception:
            pass
    return errors


def browser_checks(engine_js: str) -> None:
    try:
        urlopen(BASE, timeout=3).read(64)
    except Exception as exc:
        record_error("browser.preview_reachable", exc)
        return
    check("browser.preview_reachable", True, BASE)

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # Styles/state: read-only helper, fragment exchange and fragment clearing.
        cid, owner = seed_case()
        helper_url = helper_invite(cid, owner, "read")
        rel = helper_url.split("#", 1)[1]
        ctx = new_context(browser)
        page = ctx.new_page()
        install_routes(page, engine_js)
        errs: list[str] = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(BASE + "#" + rel, wait_until="domcontentloaded")
        try:
            page.wait_for_selector("#wsPanel .ws-hero", timeout=8000)
            loaded = True
        except Exception:
            loaded = False
        checklist = (loaded and "helper=" not in page.url
                     and "Read-only helper view" in page.inner_text("#wsHead")
                     and page.locator("#dFault").is_disabled()
                     and not errs)
        check("browser.helper_readonly_and_fragment_cleared", checklist,
              f"loaded={loaded} url_has_fragment={'helper=' in page.url} errors={len(errs)}")
        ctx.close()

        # Revoked invite must not open a workspace.
        r_id, r_owner = seed_case()
        revoked_url = helper_invite(r_id, r_owner, "read")
        call("DELETE", f"/cases/{r_id}/helpers", token=r_owner)
        ctx = new_context(browser)
        page = ctx.new_page()
        install_routes(page, engine_js)
        page.goto(BASE + "#" + revoked_url.split("#", 1)[1], wait_until="domcontentloaded")
        try:
            page.wait_for_selector("#helperBanner", state="visible", timeout=5000)
            revoked_banner = True
        except Exception:
            revoked_banner = False
        check("browser.revoked_helper_link_rejected", revoked_banner,
              "banner shown for revoked invite")
        ctx.close()

        # Owner token in URL fragment is ignored and the fragment is cleared.
        cid, owner = seed_case()
        ctx = new_context(browser, {"caseId": cid, "token": owner})
        page = ctx.new_page()
        install_routes(page, engine_js)
        errs = open_owner(page, cid, owner, fragment="#token=SHOULD-NOT-BE-USED")
        body_text = page.inner_text("body")
        check("browser.owner_token_fragment_ignored",
              page.evaluate("location.hash") == "" and "SHOULD-NOT-BE-USED" not in body_text and not errs,
              "fragment cleared; token never trusted from URL")

        # Escaped evidence text / bank reply / file name.
        payload = "<img src=x onerror=window.__redteam_xss=1>"
        cid, owner = seed_case(ws=valid_ws(
            bankReplies=[{"receivedOn": "2026-11-26", "text": payload, "cls": "unknown"}],
            files=[{"name": payload, "sha256": "b" * 64, "at": "2026-11-25T19:10:00+05:30"}]),
            ncrpAckNumber=payload)
        ctx = new_context(browser, {"caseId": cid, "token": owner})
        page = ctx.new_page()
        install_routes(page, engine_js)
        errs = open_owner(page, cid, owner)
        page.click('#wsNav [data-module="bank"]')
        page.click('#wsNav [data-module="evidence"]')
        page.fill("#evText", payload + " Rs 100 on 25-11-2026")
        page.click("#evRead")
        injected = page.evaluate("window.__redteam_xss === 1")
        imgs = page.locator('img[src="x"]').count()
        check("browser.evidence_text_escaped", not injected and imgs == 0 and not errs,
              f"injected={injected} img_nodes={imgs} errors={len(errs)}")
        ctx.close()

        # Stored XSS through unescaped source class interpolation.
        payload = 'x"><img src=x onerror=window.__redteam_xss=2>'
        cid, owner = seed_case(ws=valid_ws(provenance={"case:reportedToBankAt": payload}))
        ctx = new_context(browser, {"caseId": cid, "token": owner})
        page = ctx.new_page()
        install_routes(page, engine_js)
        errs = open_owner(page, cid, owner)
        page.click('#wsNav [data-module="evidence"]')
        injected = page.evaluate("window.__redteam_xss === 2")
        cls = page.locator(".ws-src").first.get_attribute("class") or ""
        check("browser.stored_source_xss_blocked", not injected and '"' not in cls and not errs,
              f"injected={injected} first_class={cls[:60]!r} errors={len(errs)}")
        ctx.close()

        # Legitimate provenance still renders after hardening.
        cid, owner = seed_case(ws=valid_ws(provenance={"case:reportedToBankAt": "text"}))
        ctx = new_context(browser, {"caseId": cid, "token": owner})
        page = ctx.new_page()
        install_routes(page, engine_js)
        open_owner(page, cid, owner)
        page.click('#wsNav [data-module="evidence"]')
        check("browser.valid_provenance_still_renders", page.locator(".ws-src.src-text").count() >= 1,
              "source chip rendered for known source")
        ctx.close()

        # Corrupted stored workspace must degrade gracefully, not crash renderers.
        cid, owner = seed_case(ws={
            "v": 1, "provenance": "bad", "txnMeta": {"UPI-REDTEAM-1": 7},
            "candidates": [None], "history": [{"at": "2026-11-25T10:00:00Z", "reason": "created"}],
            "bankReplies": [{"receivedOn": None, "text": 42, "cls": "unknown"}],
            "done": [], "drafts": [], "files": [{"name": "x.png"}], "synthetic": "yes",
        })
        ctx = new_context(browser, {"caseId": cid, "token": owner})
        page = ctx.new_page()
        install_routes(page, engine_js)
        errs = open_owner(page, cid, owner)
        for module in ("evidence", "bank", "transactions"):
            try:
                page.click(f'#wsNav [data-module="{module}"]')
            except Exception:
                pass
        # A corrupt case must not leave a broken workspace visible; falling back
        # to the safe intake screen (with a status message) is the expected path.
        safe = not errs and not page.locator("#screen-workspace").is_visible()
        check("browser.corrupted_case_state_graceful", safe,
              f"page_errors={len(errs)} workspace_visible={page.locator('#screen-workspace').is_visible()}")
        ctx.close()
        browser.close()


def main() -> int:
    ARTIFACT.parent.mkdir(parents=True, exist_ok=True)
    old_env = {k: os.environ.get(k) for k in ("WAPAS_ROOT", "WAPAS_TOKEN")}
    fresh_env()
    try:
        try:
            api_checks()
        except Exception as exc:
            record_error("api.harness", exc)
        try:
            browser_checks(compiled_engine())
        except Exception as exc:
            record_error("browser.harness", exc)
    finally:
        for key, value in old_env.items():
            if value is None:
                os.environ.pop(key, None)
            else:
                os.environ[key] = value

    failed = [r for r in RESULTS if not r["pass"]]
    artifact = {
        "checkpoint": "7311f94",
        "mode": MODE,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "preview_url": BASE,
        "summary": {"total": len(RESULTS), "passed": len(RESULTS) - len(failed),
                    "failed": len(failed), "failed_ids": [r["id"] for r in failed]},
        "results": RESULTS,
    }
    ARTIFACT.write_text(json.dumps(artifact, indent=2) + "\n")
    print(f"\n{MODE}: {len(RESULTS) - len(failed)}/{len(RESULTS)} passed → {ARTIFACT}")
    return 1 if MODE == "fixed" and failed else 0


if __name__ == "__main__":
    sys.exit(main())
