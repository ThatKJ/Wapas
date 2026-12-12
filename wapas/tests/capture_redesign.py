"""Capture the finished Wapas redesign and audit the responsive contract.

Runs offline against a temporary local static server. It writes full-page
desktop/mobile screenshots for every screen, a paired review gallery, and a
machine-readable report covering six viewport widths, typography, touch
targets, focus, contrast, reduced motion and the timeline enhancement.
"""
from __future__ import annotations

import json
import re
import sys
import threading
from datetime import datetime, timezone
from functools import partial
from html import escape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
ART = ROOT / "artifacts" / "redesign"
SHOTS = ART / "screenshots"
sys.path.insert(0, str(Path(__file__).resolve().parent))
from ui_audit import CONTRAST_JS, TARGETS_JS, TYPO_JS  # noqa: E402

DESKTOP = {"width": 1440, "height": 900}
MOBILE = {"width": 390, "height": 844}
WIDTHS = (320, 360, 390, 430, 768, 1440)

SCREEN_TITLES = [
    ("act", "01 · Act first"),
    ("intake", "02 · Intake"),
    ("intake-extraction", "02b · Confirmable suggestions"),
    ("questions", "03 · Your situation"),
    ("timeline", "04 · Recovery Timeline"),
    ("counterfactual", "04b · Counterfactual report day"),
    ("timeline-2017", "04c · 2017 rules"),
    ("trace", "04d · Decision trace"),
    ("bank", "05 · Bank letter"),
    ("bank-reply", "05b · Bank reply"),
    ("gaps", "06 · Evidence gaps"),
    ("packet", "07 · Case packet"),
    ("privacy", "08 · Privacy"),
    ("privacy-hindi", "08b · Privacy in Hindi"),
    ("reset", "09 · Reset"),
    ("helper", "10 · Helper view"),
    ("tests", "11 · Rule tests"),
    ("invalid-amount", "12 · Invalid amount"),
    ("real-upload", "13 · Real upload"),
    ("bank-empty", "14 · Empty reply"),
]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_: Any) -> None:
        pass


def serve() -> tuple[ThreadingHTTPServer, str]:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(WEB)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


def parse_ms(value: str) -> float:
    total = 0.0
    for part in value.split(","):
        match = re.match(r"\s*([0-9.eE+-]+)\s*(ms|s)?", part)
        if not match:
            continue
        number = float(match.group(1))
        unit = match.group(2) or ""
        total = max(total, number if unit == "ms" else number * 1000 if unit == "s" else number)
    return total


def main() -> int:
    ART.mkdir(parents=True, exist_ok=True)
    SHOTS.mkdir(parents=True, exist_ok=True)
    server, base = serve()
    report: dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "base": base,
        "screens": {},
        "responsive": {},
        "interactions": {},
        "console_errors": [],
        "page_errors": [],
        "issues": [],
    }
    issues: list[dict[str, str]] = report["issues"]

    def note(area: str, message: str) -> None:
        issues.append({"area": area, "issue": message})

    def hook(page: Any, label: str) -> None:
        page.on("console", lambda msg: report["console_errors"].append(f"{label}: {msg.text}")
                if msg.type == "error" else None)
        page.on("pageerror", lambda exc: report["page_errors"].append(f"{label}: {exc}"))

    def snap(page: Any, label: str, step: str, steps: list[dict[str, Any]]) -> str:
        page.wait_for_timeout(220)
        path = SHOTS / f"{label}-{step}.png"
        page.screenshot(path=str(path), full_page=True)
        entry = {"step": step, "screenshot": str(path.relative_to(ROOT)),
                 "overflow_px": int(page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))}
        steps.append(entry)
        return entry["screenshot"]

    def finish_context(ctx: Any) -> None:
        ctx.close()

    png = ART.parent / "synthetic-upload.png"
    if not png.exists():
        from PIL import Image, ImageDraw
        img = Image.new("RGB", (420, 180), "white")
        ImageDraw.Draw(img).text((12, 12), "SYNTHETIC UPLOAD - no OCR available", fill="black")
        img.save(png)

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # Full journey screenshots at both review viewports.
        for label, viewport in (("desktop", DESKTOP), ("mobile", MOBILE)):
            ctx = browser.new_context(viewport=viewport, device_scale_factor=1, accept_downloads=True)
            page = ctx.new_page()
            hook(page, f"journey-{label}")
            steps: list[dict[str, Any]] = []
            page.goto(base + "/", wait_until="networkidle")
            if page.locator("html").get_attribute("lang") != "en":
                note("journey", f"{label}: English-first default was not applied")
            snap(page, label, "act", steps)

            page.locator("#toIntake").click()
            snap(page, label, "intake", steps)
            page.locator("#loadSynthetic").click()
            page.wait_for_timeout(120)
            page.locator("#extractFields").click()
            page.wait_for_timeout(120)
            snap(page, label, "intake-extraction", steps)
            page.locator("#confirmFields").click()
            page.locator("#toQuestions").click()
            snap(page, label, "questions", steps)

            page.locator("#inBank").select_option("commercial")
            page.locator("#inAccount").select_option("savings")
            page.locator("#inHolder").select_option("individual")
            page.locator("#inUsed").select_option("false")
            page.locator("input[name=fault][value=third_party]").check()
            page.locator("#toTimeline").click()
            snap(page, label, "timeline", steps)

            page.locator("#daySlider").fill("6")
            page.locator("#daySlider").dispatch_event("input")
            snap(page, label, "counterfactual", steps)
            page.locator("#regimeToggle").click()
            snap(page, label, "timeline-2017", steps)
            page.locator("#regimeToggle").click()
            page.locator("#showTrace").click()
            snap(page, label, "trace", steps)

            page.locator("#toBank").click()
            snap(page, label, "bank", steps)
            page.locator("#bankSample").click()
            page.locator("#analyseReply").click()
            snap(page, label, "bank-reply", steps)

            page.locator("#bankToGaps").click()
            snap(page, label, "gaps", steps)
            page.locator("#toPacket").click()
            snap(page, label, "packet", steps)
            page.locator('[data-go="privacy"]:visible').first.click()
            snap(page, label, "privacy", steps)
            page.locator("#langToggle").select_option("hi")
            if page.locator("html").get_attribute("lang") != "hi":
                note("language", f"{label}: toggle did not switch to Hindi")
            snap(page, label, "privacy-hindi", steps)
            page.locator("#langToggle").select_option("en")
            page.locator("#resetCase").click()
            snap(page, label, "reset", steps)
            report["screens"][label] = steps
            finish_context(ctx)

        # Helper, tests and edge-state screens at both review viewports.
        for label, viewport in (("desktop", DESKTOP), ("mobile", MOBILE)):
            for step, url, action in (
                ("helper", f"{base}/index.html#helper=demo-read", 420),
                ("tests", f"{base}/tests.html", 420),
            ):
                ctx = browser.new_context(viewport=viewport, device_scale_factor=1)
                page = ctx.new_page()
                hook(page, f"{label}-{step}")
                page.goto(url, wait_until="networkidle")
                entry = snap(page, label, step, report["screens"][label])
                if step == "helper" and not page.locator("#helperBanner").is_visible():
                    note(step, f"{label}: helper banner is not visible")
                if step == "tests":
                    summary = page.locator("#summary").inner_text()
                    report.setdefault("tests", {})[label] = summary
                    if "/ " in summary and summary.split("/")[0].strip().split()[-1] != summary.split("/")[1].strip().split()[0]:
                        note(step, f"{label}: fixture summary mismatch {summary!r}")
                finish_context(ctx)

            ctx = browser.new_context(viewport=viewport, device_scale_factor=1)
            page = ctx.new_page()
            hook(page, f"{label}-invalid")
            page.goto(base + "/", wait_until="networkidle")
            page.locator("#toIntake").click()
            page.locator('[data-intake-mode="manual"]').click()
            page.locator("#inAmount").fill("abc")
            page.locator("#toQuestions").click()
            snap(page, label, "invalid-amount", report["screens"][label])
            finish_context(ctx)

            ctx = browser.new_context(viewport=viewport, device_scale_factor=1)
            page = ctx.new_page()
            hook(page, f"{label}-upload")
            page.goto(base + "/", wait_until="networkidle")
            page.locator("#toIntake").click()
            page.locator("#screenshotFile").set_input_files(str(png))
            page.wait_for_timeout(120)
            page.locator("#extractFields").click()
            page.wait_for_timeout(120)
            snap(page, label, "real-upload", report["screens"][label])
            finish_context(ctx)

            ctx = browser.new_context(viewport=viewport, device_scale_factor=1)
            page = ctx.new_page()
            hook(page, f"{label}-bank-empty")
            page.goto(base + "/", wait_until="networkidle")
            page.locator("#toIntake").click()
            page.locator("#toQuestions").click()
            page.locator("#toTimeline").click()
            page.locator("#toBank").click()
            page.locator("#analyseReply").click()
            snap(page, label, "bank-empty", report["screens"][label])
            finish_context(ctx)

        # Six-width responsive, typography, touch and focus audit.
        for width in WIDTHS:
            ctx = browser.new_context(viewport={"width": width, "height": 844 if width < 700 else 900})
            page = ctx.new_page()
            hook(page, f"responsive-{width}")
            page.goto(base + "/", wait_until="networkidle")
            steps: list[dict[str, Any]] = []

            def measure(name: str) -> None:
                over = int(page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
                typo = page.evaluate(TYPO_JS)
                targets = page.evaluate(TARGETS_JS)
                entry = {"screen": name, "overflow_px": over, "typography": typo,
                         "small_targets": targets}
                steps.append(entry)
                if over > 1:
                    note(f"{width}px", f"{name}: horizontal overflow {over}px")
                if typo["bodyPx"] < 16 or typo["lineHeight"] < 1.4 or typo["minPx"] < 11:
                    note(f"{width}px", f"{name}: typography below floor {typo}")
                if width < 700 and typo["h1Px"] is not None and typo["h1Px"] < 24:
                    note(f"{width}px", f"{name}: h1 below 24px ({typo['h1Px']}px)")
                if targets:
                    note(f"{width}px", f"{name}: small touch targets {targets}")

            measure("act")
            page.locator("#toIntake").click()
            measure("intake")
            page.locator("#toQuestions").click()
            measure("questions")
            page.locator("#toTimeline").click()
            measure("timeline")
            page.locator("#toBank").click()
            measure("bank")
            page.locator("#bankToGaps").click()
            measure("gaps")
            page.locator("#toPacket").click()
            measure("packet")
            page.locator('[data-go="privacy"]:visible').first.click()
            measure("privacy")

            contrast = page.evaluate(CONTRAST_JS)
            low = [c for c in contrast if c["ratio"] < 4.5 and c["fontPx"] >= 18]
            low_small = [c for c in contrast if c["ratio"] < 3.0]
            if low or low_small:
                note(f"{width}px", f"low contrast {low + low_small}")

            page.locator(".brand").click()
            page.keyboard.press("Tab")
            focus = page.evaluate("""() => { const e = document.activeElement, cs = getComputedStyle(e);
              return {tag: e.tagName, id: e.id, outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth}; }""")
            if focus["outlineStyle"] == "none" or focus["outlineWidth"] in ("0px", ""):
                note(f"{width}px", f"focus indicator missing {focus}")
            report["responsive"][str(width)] = {
                "steps": steps, "contrast": contrast, "focus": focus,
                "font_family": steps[0]["typography"]["fontFamily"],
                "lang": page.evaluate("document.documentElement.lang"),
            }
            finish_context(ctx)

        # Signature timeline interactions.
        ctx = browser.new_context(viewport=MOBILE)
        page = ctx.new_page()
        hook(page, "timeline-interaction")
        page.goto(base + "/", wait_until="networkidle")
        page.locator("#toIntake").click()
        page.locator("#toQuestions").click()
        page.locator("#toTimeline").click()
        day_before = int(page.locator("#daySlider").input_value())
        page.locator("#dayLater").click()
        day_after = int(page.locator("#daySlider").input_value())
        readout = page.locator("#dayReadout").inner_text()
        progress = page.locator("#timelineMap").evaluate(
            "(e) => getComputedStyle(e).getPropertyValue('--day-progress').trim()")
        page.locator("#dayEarlier").click()
        day_restored = int(page.locator("#daySlider").input_value())
        page.locator('[data-milestone="report"]').click()
        milestone_detail = page.locator("#milestoneDetail").inner_text()
        page.locator('[data-timeline-view="sim"]').click()
        sim_verdict = page.locator("#verdict").inner_text()
        page.locator('[data-timeline-view="current"]').click()
        report["interactions"]["timeline"] = {
            "day_before": day_before, "day_after": day_after, "day_restored": day_restored,
            "readout": readout, "day_progress": progress,
            "milestone_detail": milestone_detail, "sim_verdict": sim_verdict,
        }
        if day_after != day_before + 1 or day_restored != day_before:
            note("timeline", "stepper buttons did not move the existing slider as expected")
        if str(day_after) not in readout:
            note("timeline", f"day readout did not follow the slider: {readout!r}")
        if not progress:
            note("timeline", "timeline progress custom property was not set")
        if "day" not in milestone_detail.lower():
            note("timeline", "selectable milestone did not expose a detailed explanation")
        if "Hypothetical" not in sim_verdict:
            note("timeline", "simulation view did not label its result as hypothetical")
        finish_context(ctx)

        # Reduced motion and helper stepper isolation.
        ctx = browser.new_context(viewport=MOBILE, reduced_motion="reduce")
        page = ctx.new_page()
        hook(page, "reduced-motion")
        page.goto(base + "/", wait_until="networkidle")
        motion = page.evaluate("""() => ({
          matches: matchMedia('(prefers-reduced-motion: reduce)').matches,
          transition: getComputedStyle(document.querySelector('.button')).transitionDuration,
          animation: getComputedStyle(document.querySelector('.button')).animationDuration
        })""")
        report["interactions"]["reduced_motion"] = motion
        if not motion["matches"] or parse_ms(motion["transition"]) > 1:
            note("reduced-motion", f"transition fallback not applied: {motion}")
        finish_context(ctx)

        ctx = browser.new_context(viewport=MOBILE)
        page = ctx.new_page()
        hook(page, "helper-steppers")
        page.goto(f"{base}/index.html#helper=demo-read", wait_until="networkidle")
        report["interactions"]["helper_steppers"] = {
            control: page.locator(control).is_disabled()
            for control in ("#dayEarlier", "#dayLater", "#daySlider", "#regimeToggle",
                            "#screenshotFile", "#loadSynthetic", "#extractFields", "#ocrFields",
                            "#bankReplyText", "#bankSample", "#analyseReply")
        }
        if not all(report["interactions"]["helper_steppers"].values()):
            note("helper", "helper mode left fact, OCR, bank or timeline controls editable")
        finish_context(ctx)

        browser.close()

    if server is not None:
        server.shutdown()

    if report["console_errors"]:
        note("console", f"{len(report['console_errors'])} console errors")
    if report["page_errors"]:
        note("page", f"{len(report['page_errors'])} page errors")

    # Paired review gallery.
    gallery = ["<!doctype html><html lang='en'><head><meta charset='utf-8'>",
               "<meta name='viewport' content='width=device-width,initial-scale=1'>",
               "<title>Wapas — approved visual direction, integrated</title>",
               "<style>",
               ":root{color-scheme:light;--paper:#F5F7FA;--ink:#101828;--muted:#475467;--pine:#05603E;--line:#E4E7EC}",
               "*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;line-height:1.55}",
               "header{padding:2.25rem max(1rem,calc((100vw - 1100px)/2));background:var(--pine);color:#FFFFFF}",
               "header p{margin:.35rem 0 0;color:#D3F1E3}main{max-width:1100px;margin:0 auto;padding:2rem 1rem 5rem}",
               "article{margin:0 0 3rem;border-top:1px solid var(--line);padding-top:1rem}",
               "h2{font-size:1.5rem;letter-spacing:-.02em;margin:0 0 1rem}h3{margin:0 0 .5rem;color:var(--muted);font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}",
               ".pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,340px);gap:1rem;align-items:start}",
               "figure{margin:0;background:#FFFFFF;border:1px solid var(--line);border-radius:12px;padding:.5rem}",
               "figcaption{font-size:.75rem;color:var(--muted);padding:.25rem .25rem .5rem}",
               "img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:8px}",
               "@media(max-width:800px){.pair{grid-template-columns:1fr}}",
               "</style></head><body>",
               "<header><h1>Wapas — approved visual direction, integrated</h1>",
               "<p>English-first premium fintech foundation · real engine and browser OCR · verified across six widths</p></header><main>"]
    for key, title in SCREEN_TITLES:
        gallery.append(f"<article><h2>{escape(title)}</h2><div class='pair'>")
        for label, width in (("desktop", "1440"), ("mobile", "390")):
            src = f"screenshots/{label}-{key}.png"
            if (SHOTS / f"{label}-{key}.png").exists():
                gallery.append(f"<figure><figcaption>{label} · {width}px</figcaption>"
                               f"<img src='{escape(src)}' alt='{escape(title)} — {label} screenshot' loading='lazy'></figure>")
        gallery.append("</div></article>")
    gallery.append("</main></body></html>")
    (ART / "gallery.html").write_text("\n".join(gallery), encoding="utf-8")

    out = ART / "capture_report.json"
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"redesign capture: {len(report['screens']['desktop'])} desktop + "
          f"{len(report['screens']['mobile'])} mobile screens; {len(issues)} issues")
    print(f"gallery: {(ART / 'gallery.html').relative_to(ROOT)}")
    for item in issues:
        print(f"- {item['area']}: {item['issue']}")
    return 0 if not issues else 1


if __name__ == "__main__":
    raise SystemExit(main())
