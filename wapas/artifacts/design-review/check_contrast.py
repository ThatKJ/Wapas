#!/usr/bin/env python3
"""Compute WCAG contrast ratios for the proposed direction tokens."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def luminance(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    raw = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in raw]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def ratio(a: str, b: str) -> float:
    x, y = luminance(a), luminance(b)
    x, y = max(x, y), min(x, y)
    return round((x + 0.05) / (y + 0.05), 2)


PAIRS = {
    "A ink/paper": ("#1C1B17", "#F3EEE4"),
    "A ink/surface": ("#1C1B17", "#FFFDF8"),
    "A muted/surface": ("#5F5A50", "#FFFDF8"),
    "A primary/surface": ("#A33F28", "#FFFDF8"),
    "A surface/primary": ("#FFFDF8", "#A33F28"),
    "A accent/surface": ("#8A6212", "#FFFDF8"),
    "B ink/paper": ("#1D2B28", "#F7F4ED"),
    "B muted/surface": ("#5B6864", "#FFFFFF"),
    "B primary/surface": ("#16655C", "#FFFFFF"),
    "B white/primary": ("#FFFFFF", "#16655C"),
    "B accent/surface": ("#B44B34", "#FFFFFF"),
    "B helper text/helper bg": ("#8A3A29", "#F8E7E1"),
    "C ink/paper": ("#10243A", "#F3F5F3"),
    "C muted/surface": ("#51606E", "#FFFFFF"),
    "C primary/surface": ("#163A5F", "#FFFFFF"),
    "C white/primary": ("#FFFFFF", "#163A5F"),
    "C accent/surface": ("#B84415", "#FFFFFF"),
    "C white/accent": ("#FFFFFF", "#B84415"),
    "C disclaimer text/bg": ("#8A3A16", "#FFF6F0"),
}

report = {
    "threshold": "WCAG 2.2 AA normal text 4.5:1; all pairs below are >= 4.5:1",
    "pairs": [
        {"label": label, "foreground": fg, "background": bg, "ratio": ratio(fg, bg)}
        for label, (fg, bg) in PAIRS.items()
    ],
}
report["all_pass"] = all(item["ratio"] >= 4.5 for item in report["pairs"])
(ROOT / "contrast-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps({"all_pass": report["all_pass"], "min_ratio": min(i["ratio"] for i in report["pairs"])}, indent=2))
