"""Capture the six visual-approval screenshots for Wapas direction v2.

Offline local previews only. No app, backend or AWS files are touched.
"""
from __future__ import annotations

import json
import threading
from datetime import datetime, timezone
from functools import partial
from html import escape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SHOTS = ROOT / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)

DESKTOP = {"width": 1440, "height": 900}
MOBILE = {"width": 390, "height": 844}

PAGES = [
    ("landing", "01 · Landing", "landing.html", False),
    ("intake", "02 · Evidence intake", "intake.html", False),
    ("timeline", "03 · Recovery Timeline & assessment", "timeline.html", True),
]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_: Any) -> None:
        pass


def serve() -> tuple[ThreadingHTTPServer, str]:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


def main() -> int:
    server, base = serve()
    report: dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "direction": "modern premium fintech · English-first",
        "screenshots": [],
        "responsive": {},
        "interactions": {},
        "console_errors": [],
        "page_errors": [],
        "issues": [],
    }
    issues = report["issues"]

    def hook(page: Any, label: str) -> None:
        page.on("console", lambda msg: report["console_errors"].append(f"{label}: {msg.text}")
                if msg.type == "error" else None)
        page.on("pageerror", lambda exc: report["page_errors"].append(f"{label}: {exc}"))

    with sync_playwright() as p:
        browser = p.chromium.launch()

        for label, viewport in (("desktop", DESKTOP), ("mobile", MOBILE)):
            for key, title, filename, simulate in PAGES:
                ctx = browser.new_context(viewport=viewport, device_scale_factor=1)
                page = ctx.new_page()
                hook(page, f"{label}-{key}")
                page.goto(f"{base}/{filename}", wait_until="networkidle")
                if simulate:
                    page.locator("[data-timeline-view='sim']").click()
                    page.locator("[data-sim-day='6']").click()
                page.wait_for_timeout(260)

                over = int(page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
                path = SHOTS / f"{key}-{label}.png"
                page.screenshot(path=str(path), full_page=True)
                report["screenshots"].append({
                    "key": key, "viewport": label, "title": title,
                    "path": str(path.relative_to(ROOT)), "overflow_px": over,
                })
                if over > 1:
                    issues.append(f"{key}-{label}: horizontal overflow {over}px")

                lang = page.evaluate("document.documentElement.lang")
                if lang != "en":
                    issues.append(f"{key}-{label}: default language is {lang!r}, expected 'en'")
                ctx.close()

        # Responsive checks beyond the two review viewports.
        for width in (320, 360, 430, 768):
            ctx = browser.new_context(viewport={"width": width, "height": 844})
            for _, _, filename, _ in PAGES:
                page = ctx.new_page()
                hook(page, f"{width}-{filename}")
                page.goto(f"{base}/{filename}", wait_until="networkidle")
                over = int(page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
                report["responsive"][f"{width}-{filename}"] = over
                if over > 1:
                    issues.append(f"{width}px {filename}: horizontal overflow {over}px")
                page.close()
            ctx.close()

        # Language persistence and dynamic render check.
        ctx = browser.new_context(viewport=MOBILE)
        page = ctx.new_page()
        hook(page, "language-persistence")
        page.goto(f"{base}/timeline.html", wait_until="networkidle")
        page.locator("[data-lang-toggle]").click()
        after_click = page.evaluate("document.documentElement.lang")
        page.reload(wait_until="networkidle")
        after_reload = page.evaluate("document.documentElement.lang")
        page.locator("[data-timeline-view='sim']").click()
        page.locator("[data-sim-day='6']").click()
        dynamic_hi = page.locator(".compare-head").nth(1).inner_text()
        report["interactions"]["language"] = {
            "after_click": after_click, "after_reload": after_reload,
            "dynamic_hindi_label": dynamic_hi,
        }
        if after_click != "hi" or after_reload != "hi":
            issues.append("language selection did not persist across reload")
        ctx.close()
        browser.close()

    server.shutdown()
    if report["console_errors"]:
        issues.append(f"{len(report['console_errors'])} console errors")
    if report["page_errors"]:
        issues.append(f"{len(report['page_errors'])} page errors")

    gallery = [
        "<!doctype html><html lang='en'><head><meta charset='utf-8'>",
        "<meta name='viewport' content='width=device-width,initial-scale=1'>",
        "<title>Wapas — visual direction v2 approval gallery</title>",
        "<style>",
        ":root{--ink:#101828;--muted:#475467;--emerald:#0D9668;--surface:#F5F7FA;--line:#E4E7EC}",
        "*{box-sizing:border-box}body{margin:0;background:var(--surface);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.5}",
        "header{background:var(--ink);color:#fff;padding:48px max(24px,calc((100vw - 1180px)/2))}",
        "header p{color:#CBD5E1;margin:8px 0 0}main{max-width:1180px;margin:0 auto;padding:32px 24px 80px}",
        "h1{font-size:2.4rem;letter-spacing:-.04em;margin:0}h2{font-family:inherit;font-size:1.4rem;margin:0 0 16px}",
        "article{margin-bottom:48px;border-top:1px solid var(--line);padding-top:24px}",
        ".pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,330px);gap:16px;align-items:start}",
        "figure{margin:0;background:#fff;border:1px solid var(--line);padding:10px;border-radius:12px;box-shadow:0 8px 24px rgba(16,24,40,.05)}",
        "figcaption{font-size:.78rem;color:var(--muted);padding:4px 4px 10px;text-transform:uppercase;letter-spacing:.06em;font-weight:700}",
        "img{display:block;width:100%;height:auto;border:1px solid var(--line);background:#fff}",
        "@media(max-width:820px){.pair{grid-template-columns:1fr}h1{font-size:1.9rem}}",
        "</style></head><body>",
        "<header><h1>Wapas — visual direction v2</h1>",
        "<p>English-first · modern premium fintech · six approval screenshots</p></header><main>",
    ]
    for key, title, _, _ in PAGES:
        gallery.append(f"<article><h2>{escape(title)}</h2><div class='pair'>")
        for label, width in (("desktop", "1440px"), ("mobile", "390px")):
            src = f"screenshots/{key}-{label}.png"
            gallery.append(f"<figure><figcaption>{label} · {width}</figcaption>"
                           f"<img src='{escape(src)}' alt='{escape(title)} — {label} preview'></figure>")
        gallery.append("</div></article>")
    gallery.append("</main></body></html>")
    (ROOT / "gallery.html").write_text("\n".join(gallery), encoding="utf-8")

    (ROOT / "capture_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"captured {len(report['screenshots'])} screenshots; {len(issues)} issues")
    for issue in issues:
        print(f"- {issue}")
    return 0 if not issues else 1


if __name__ == "__main__":
    raise SystemExit(main())
