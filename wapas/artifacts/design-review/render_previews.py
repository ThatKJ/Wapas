#!/usr/bin/env python3
"""Render approval screenshots and overflow evidence for design previews."""
from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
PAGES = ["moodboard", "direction-a", "direction-b", "direction-c"]
WIDTHS = [320, 360, 390, 430, 768, 1440]
report: dict[str, object] = {"pages": {}, "overflow_checks": []}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for name in PAGES:
        page = browser.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        page.goto((ROOT / f"{name}.html").as_uri(), wait_until="networkidle")
        page.screenshot(path=str(ROOT / f"{name}-desktop.png"), full_page=True)
        report["pages"][name] = {
            "title": page.title(),
            "desktop_full_page_height": page.evaluate("document.documentElement.scrollHeight"),
        }
        page.close()

        page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        page.goto((ROOT / f"{name}.html").as_uri(), wait_until="networkidle")
        page.screenshot(path=str(ROOT / f"{name}-mobile.png"), full_page=True)
        report["pages"][name]["mobile_full_page_height"] = page.evaluate("document.documentElement.scrollHeight")
        page.close()

        for width in WIDTHS:
            page = browser.new_page(viewport={"width": width, "height": 900}, device_scale_factor=1)
            page.goto((ROOT / f"{name}.html").as_uri(), wait_until="domcontentloaded")
            metrics = page.evaluate(
                """() => ({
                  innerWidth: window.innerWidth,
                  scrollWidth: document.documentElement.scrollWidth,
                  bodyScrollWidth: document.body.scrollWidth
                })"""
            )
            report["overflow_checks"].append({
                "page": name,
                "width": width,
                **metrics,
                "overflow": metrics["scrollWidth"] > width,
            })
            page.close()
    browser.close()

(ROOT / "preview-render-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
bad = [c for c in report["overflow_checks"] if c["overflow"]]
print(json.dumps({"screenshots": len(PAGES) * 2, "overflow_failures": bad}, indent=2))
