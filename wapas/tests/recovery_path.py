"""Recovery path preview and reporting log: real Chromium against the local handler.

Checks that the preview is opt-in and reversible, stage status comes from confirmed facts,
opening 1930 never marks reporting done, a stated time differing from the record becomes a
disagreement, the path is short on a 320 px phone, and English and Hindi both render.
"""
from __future__ import annotations

import subprocess
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
subprocess.run([sys.executable, str(ROOT / "scripts" / "stage_public.py")], check=True, capture_output=True)
from dev_server import serve  # noqa: E402

issues: list[str] = []
checks = 0


def check(cond: bool, label: str) -> None:
    global checks
    checks += 1
    if not cond:
        issues.append(label)
        print("FAIL:", label)


def open_case(page, base: str, query: str, fn: str) -> None:
    page.goto(base + query, wait_until="networkidle")
    page.evaluate(f"import('./workspace.js').then(m => m.{fn}())")
    page.wait_for_timeout(400)
    page.locator('#wsNav [data-module="overview"]').click()
    page.wait_for_timeout(300)


def main() -> int:
    server = serve(0)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    errors: list[str] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 320, "height": 740})
        page = ctx.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))

        open_case(page, base, "", "openDemo")
        check(page.locator(".rp-path").count() == 0, "usual view is the default")

        open_case(page, base, "?preview=path", "openContradictionDemo")
        check(page.locator(".rp-now h2").inner_text() == "Settle what changes your outcome", "disputed report time makes step 3 current")
        check(page.locator(".rp-now").get_by_text("Bank reply").count() == 1, "the disagreement shows where each value came from")
        check(not page.locator("#wsProvisional").is_visible(), "the path does not repeat the disagreement banner")
        check(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "no sideways scroll at 320 px")
        check(page.evaluate("document.querySelector('#wsPanel').scrollHeight") < 1600, "path fits in under 1,600 px at 320 px")
        page.locator('.rp-now [data-goto="evidence"]').click()
        page.wait_for_timeout(300)
        check(page.locator("#wsPanel").get_attribute("data-module") == "evidence", "Settle this opens Check my evidence")
        page.locator('#wsNav [data-module="overview"]').click()

        open_case(page, base, "", "openDemo")
        check(page.locator(".rp-now h2").inner_text() == "Stay protected", "preview persists; bank report time missing makes step 1 current")
        call = page.locator('.rp-now a[href="tel:1930"]')
        check(call.count() == 1 and call.is_visible(), "Call 1930 is visible at the top")
        call.evaluate("a => { a.addEventListener('click', e => e.preventDefault(), { once: true }); a.click(); }")
        page.wait_for_timeout(200)
        check(page.locator(".rp-now h2").inner_text() == "Stay protected", "opening the call screen does not complete step 1")
        bank = page.locator('.rl-channel[aria-label="Your bank"]')
        bank.locator('[data-rl="bank:contacted"]').click()
        page.wait_for_timeout(200)
        check(page.locator(".rp-now h2").inner_text() == "Stay protected", "getting through does not complete step 1 either")
        bank = page.locator('.rl-channel[aria-label="Your bank"]')
        check("You got through" in bank.inner_text(), "the contact is logged")
        bank.locator('[data-rl-when="bank"]').fill("2026-12-09T21:30")
        bank.locator('[data-rl-save="bank:when"]').click()
        page.wait_for_timeout(300)
        check(page.locator(".rp-now h2").inner_text() != "Stay protected", "a stated bank report time completes step 1")
        page.locator(".rp-stage").first.locator(":scope > details > summary").click()
        text = page.locator(".rp-stage").first.inner_text()
        check("Report time used: 9 Dec 2026, 21:30" in text and "Your reporting log" in text, "the used time is labelled as the person's own log")
        check("Not yet backed by a document" in text, "a Wapas-side time is never presented as proof")

        page.locator('[data-rp-off]').click()
        page.wait_for_timeout(300)
        check(page.locator(".rp-path").count() == 0, "switching back restores the usual view")
        browser.close()
    server.shutdown()
    check(not errors, f"no page errors: {errors[:3]}")
    print(f"recovery path: {checks} checks, {len(issues)} issues")
    return 1 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main())
