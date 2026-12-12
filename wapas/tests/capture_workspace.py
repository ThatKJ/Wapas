"""Full-page desktop (1440) and mobile (390) captures of every screen, plus a review gallery.

The case is built through the real UI so every module shows engine output for real facts.
Writes artifacts/workspace/gallery/*.png and artifacts/workspace/gallery/index.html.
"""
from __future__ import annotations

import html
import subprocess
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
subprocess.run([sys.executable, str(ROOT / "scripts" / "stage_public.py")], check=True, capture_output=True)
from dev_server import serve  # noqa: E402

OUT = ROOT / "artifacts" / "workspace" / "gallery"
OUT.mkdir(parents=True, exist_ok=True)
MODULES = ["overview", "twin", "evidence", "transactions", "strategy", "bank", "appeals", "deadlines", "family", "packet"]


def build_case(page, mobile: bool) -> None:
    page.click("#toIntake")
    page.click("#loadSynthetic")
    page.wait_for_selector("#uploadPreview:not([hidden])")
    page.click("#extractFields")
    page.wait_for_selector("#confirmFields")


def capture(browser, base: str, label: str, size: dict) -> list[tuple[str, str]]:
    shots: list[tuple[str, str]] = []
    ctx = browser.new_context(viewport=size, device_scale_factor=1)
    page = ctx.new_page()

    def shot(name: str, title: str) -> None:
        page.wait_for_timeout(380)
        page.evaluate("window.scrollTo(0, 0)")
        path = OUT / f"{label}-{name}.png"
        page.screenshot(path=str(path), full_page=True)
        shots.append((title, path.name))

    def module(name: str) -> None:
        nav = "#wsBottomNav" if label == "mobile" and name in ("overview", "twin", "strategy", "evidence", "packet") else "#wsNav"
        page.click(f'{nav} [data-module="{name}"]')

    page.goto(base, wait_until="networkidle")
    shot("01-landing", "Landing")
    build_case(page, label == "mobile")
    shot("02-intake", "Evidence intake — screenshot preview and suggested fields")
    page.click("#confirmFields")
    page.click('[data-intake-mode="manual"]')
    page.fill("#inAmount", "20000")
    when = page.input_value("#inDate")
    page.click("#toQuestions")
    page.check('input[name="fault"][value="customer"]')
    page.fill("#inNcrpAt", when[:11] + "21:05")
    page.fill("#inAck", "31511260012345")
    shot("03-questions", "Guided questions")
    page.click("#toWorkspace")
    page.wait_for_selector("#wsPanel .ws-hero")
    module("transactions")
    page.fill("#nRef", "UPI634100219001")
    page.fill("#nWhen", when[:11] + "19:14")
    page.fill("#nAmount", "4600")
    page.fill("#nPayee", "kyc.update@ybl")
    page.click("#nAdd")
    module("overview")
    page.fill('[data-record="report_bank"]', when[:11] + "22:00")
    page.click('[data-record-save="report_bank"]')
    module("bank")
    page.click("#bankSample")
    page.click("#analyseReply")
    module("overview")
    shot("04-overview", "Workspace — overview, Recovery Atlas, next actions, change history")
    module("twin")
    page.check('[data-twin-field="future2027"]')
    shot("05-twin", "Recovery Digital Twin — labelled 2027 simulation vs confirmed case")
    for name, title in (("evidence", "Evidence Intelligence — decision-aware contradiction"),
                        ("transactions", "Transaction Investigation"),
                        ("strategy", "Recovery Strategy — dependency-aware lanes"),
                        ("bank", "Bank Response Auditor"),
                        ("appeals", "Appeal Studio"),
                        ("deadlines", "Deadlines"),
                        ("family", "Family Assist"),
                        ("packet", "Case packet")):
        module(name)
        shot(f"{6 + MODULES.index(name):02d}-{name}", title)
    module("family")
    page.click("#fmSave")
    page.wait_for_selector("#fmCreate")
    page.click("#fmCreate")
    page.wait_for_selector("#fmUrl")
    link = page.input_value("#fmUrl")
    shot("16-family-link", "Family Assist — read-only link created")
    page.click("#wsNav [data-privacy]")
    shot("17-privacy", "Privacy and settings")
    page.click("#backToCase")
    page.locator("#langToggle").select_option("hi")
    module("overview")
    shot("18-hindi", "Hindi — overview")
    page.locator("#langToggle").select_option("en")
    helper = browser.new_context(viewport=size).new_page()
    helper.goto(link, wait_until="networkidle")
    helper.wait_for_selector("#wsPanel .ws-hero")
    helper.wait_for_timeout(380)
    path = OUT / f"{label}-19-helper.png"
    helper.screenshot(path=str(path), full_page=True)
    shots.append(("Helper — read-only view", path.name))
    helper.context.close()
    ctx.close()
    return shots


def main() -> int:
    server = serve(0)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        desktop = capture(browser, base, "desktop", {"width": 1440, "height": 900})
        mobile = capture(browser, base, "mobile", {"width": 390, "height": 844})
        browser.close()
    server.shutdown()
    rows = "".join(
        f'<section><h2>{html.escape(t)}</h2><div class="pair"><figure><img src="{d}" alt="{html.escape(t)} desktop"><figcaption>Desktop 1440</figcaption></figure>'
        f'<figure><img src="{m}" alt="{html.escape(t)} mobile"><figcaption>Mobile 390</figcaption></figure></div></section>'
        for (t, d), (_, m) in zip(desktop, mobile))
    (OUT / "index.html").write_text(f"""<!doctype html><meta charset="utf-8"><title>Wapas workspace — screens</title>
<style>body{{font:15px system-ui;margin:32px;color:#101828}}section{{margin:0 0 48px}}h2{{font-size:18px}}
.pair{{display:grid;grid-template-columns:3fr 1fr;gap:24px;align-items:start}}img{{width:100%;border:1px solid #E4E7EC;border-radius:8px}}
figcaption{{color:#667085;font-size:12px}}</style><h1>Wapas recovery workspace — every screen</h1>
<p>Captured from the local preview through the real UI. Synthetic demo data only.</p>{rows}""", encoding="utf-8")
    print(f"captured {len(desktop)} desktop + {len(mobile)} mobile screens → {OUT.relative_to(ROOT)}/index.html")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
