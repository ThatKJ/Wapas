"""Visual-regression assertions for Wapas view states and responsive layout.

Runs real Chromium against a local static server. It asserts that the public
landing page and the recovery workspace are distinct states; that desktop has
no bottom navigation; that stepper dots/labels do not overlap; that sticky
navigation does not cover controls; that all five steps share one balanced row
on suitable widths; and that every internal screen stays aligned without
horizontal overflow. Browser zoom is emulated by scaling the layout viewport,
which is how Chromium zoom changes responsive CSS widths.

Report: artifacts/visual_regression.json
Screenshots: artifacts/ui-fix/after/
"""
from __future__ import annotations

import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from local_static_server import BrowserTestServer
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
ART = ROOT / "artifacts"
SHOTS = ART / "ui-fix" / "after"
BASE = "http://127.0.0.1:8765"

CASES = [
    {"name": "desktop-1440", "width": 1440, "height": 900, "zoom": 1.0},
    {"name": "desktop-1280", "width": 1280, "height": 800, "zoom": 1.0},
    {"name": "desktop-1024", "width": 1024, "height": 768, "zoom": 1.0},
    {"name": "tablet-900", "width": 900, "height": 700, "zoom": 1.0},
    {"name": "mobile-390", "width": 390, "height": 844, "zoom": 1.0},
    {"name": "mobile-360", "width": 360, "height": 740, "zoom": 1.0},
    {"name": "mobile-320", "width": 320, "height": 640, "zoom": 1.0},
    {"name": "desktop-zoom-125", "width": 1152, "height": 720, "zoom": 1.25},
    {"name": "desktop-zoom-150", "width": 960, "height": 600, "zoom": 1.5},
    {"name": "mobile-zoom-125", "width": 312, "height": 675, "zoom": 1.25},
]

FULL_CAPTURE = {"desktop-1440", "mobile-390"}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_: Any) -> None:
        pass


def serve() -> tuple[ThreadingHTTPServer, str]:
    server = BrowserTestServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(WEB)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_port}"


LAYOUT_JS = r"""() => {
  const cs = (e) => getComputedStyle(e);
  const rect = (e) => { const r = e.getBoundingClientRect();
    return {x: r.left, y: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom}; };
  const visible = (e) => !!e && e.getClientRects().length > 0
    && cs(e).visibility !== 'hidden' && cs(e).display !== 'none';
  const hit = (a, b) => {
    const w = Math.min(a.right, b.right) - Math.max(a.x, b.x);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
    return w > 1 && h > 1 ? {w: Math.round(w), h: Math.round(h)} : null;
  };
  const header = document.querySelector('.site-header');
  const headerInner = document.querySelector('.header-inner');
  const mainNav = document.querySelector('.main-nav');
  const nav = document.querySelector('.bottomnav');
  const footer = document.querySelector('.site-footer');
  const footerInner = document.querySelector('.footer-inner');
  const screen = document.querySelector('.screen:not([hidden])');
  const workflow = document.querySelector('.workflow-wrap');
  const hero = document.querySelector('#screen-act .hero');
  const technical = document.querySelector('#technical-details');
  const section = document.querySelector('#screen-act .section');
  const emergency = document.querySelector('#screen-act .emergency-strip');
  const h1 = document.querySelector('.screen:not([hidden]) h1');

  const controlEls = [...document.querySelectorAll(
    '.screen:not([hidden]) button, .screen:not([hidden]) a.button, .screen:not([hidden]) a.footer-link, '
    + '.screen:not([hidden]) input:not([type=hidden]), .screen:not([hidden]) select, '
    + '.screen:not([hidden]) textarea')].filter(visible);
  const controls = controlEls.map((e) => {
    const r = e.getBoundingClientRect();
    return {tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 50),
      text: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30),
      ...rect(e), cx: r.left + r.width / 2, cy: r.top + r.height / 2};
  });
  const obstructed = [];
  controlEls.forEach((e, i) => {
    const c = controls[i];
    if (c.cx < 0 || c.cy < 0 || c.cx > innerWidth || c.cy > innerHeight) return;
    const top = document.elementFromPoint(c.cx, c.cy);
    if (top && top.closest('.bottomnav')) return; // checked separately at page bottom
    if (top && top !== e && !e.contains(top) && !top.contains(e)) {
      obstructed.push({control: c.text || c.id || c.tag,
        top: `${top.tagName}.${String(top.className).slice(0, 40)}`});
    }
  });

  const overlaps = [];
  ['.hero-actions', '.row.buttons', '.buttons', '.ticks', '.footer-links'].forEach((sel) => {
    document.querySelectorAll(sel).forEach((group) => {
      if (!visible(group)) return;
      const items = [...group.children].filter((e) => visible(e)
        && e.matches('button, a, input, select, textarea'));
      for (let i = 0; i < items.length; i += 1) {
        for (let j = i + 1; j < items.length; j += 1) {
          const o = hit(rect(items[i]), rect(items[j]));
          if (o) overlaps.push({group: sel, a: items[i].innerText.trim().slice(0, 20),
            b: items[j].innerText.trim().slice(0, 20), ...o});
        }
      }
    });
  });

  const stepEls = [...document.querySelectorAll('.workflow-step')].filter(visible);
  const steps = stepEls.map((e) => {
    const dot = e.querySelector('.step-dot');
    const label = e.querySelector('.step-label');
    return {rect: rect(e), dot: dot ? rect(dot) : null,
      label: label ? rect(label) : null, labelText: label ? label.textContent.trim() : null,
      labelRadius: label ? cs(label).borderRadius : null,
      current: e.classList.contains('current')};
  });
  const stepOverlaps = [];
  steps.forEach((s, i) => {
    const inside = s.dot && s.label ? hit(s.dot, s.label) : null;
    if (inside) stepOverlaps.push({pair: `step-${i + 1}-dot-label`, ...inside});
    for (let j = i + 1; j < steps.length; j += 1) {
      const a = steps[i].label, b = steps[j].label;
      if (a && b) {
        const o = hit(a, b);
        if (o) stepOverlaps.push({pair: `step-${i + 1}-step-${j + 1}`, ...o});
      }
    }
  });

  const heroText = hero ? hero.firstElementChild : null;
  const heroVisual = hero?.querySelector('.hero-art');
  const headline = hero?.querySelector('h1');
  const headlineRange = document.createRange();
  if (headline) headlineRange.selectNodeContents(headline);
  return {
    viewport: {w: innerWidth, h: innerHeight, scale: visualViewport.scale},
    body: {screen: document.body.dataset.screen, view: document.body.dataset.view},
    overflow: document.documentElement.scrollWidth - innerWidth,
    header: header ? rect(header) : null,
    headerInner: headerInner ? rect(headerInner) : null,
    mainNav: {visible: visible(mainNav), display: mainNav ? cs(mainNav).display : null},
    bottomnav: {visible: visible(nav), display: nav ? cs(nav).display : null,
      rect: nav ? rect(nav) : null, count: document.querySelectorAll('.bottomnav').length},
    footer: {visible: visible(footer), rect: footer ? rect(footer) : null,
      inner: footerInner ? rect(footerInner) : null,
      links: document.querySelectorAll('.footer-links a, .footer-links button').length,
      text: footer ? footer.innerText.trim().slice(0, 160) : null},
    workflow: {visible: visible(workflow), rect: workflow ? rect(workflow) : null},
    screen: screen ? rect(screen) : null,
    pageHead: h1 ? rect(h1) : null,
    emergency: emergency ? rect(emergency) : null,
    hero: hero ? rect(hero) : null,
    heroText: heroText ? rect(heroText) : null,
    heroVisual: heroVisual ? rect(heroVisual) : null,
    headlineInk: headline ? rect(headlineRange) : null,
    heroFontPx: h1 && h1.closest('.hero') ? parseFloat(cs(h1).fontSize) : null,
    technical: technical ? rect(technical) : null,
    section: section ? rect(section) : null,
    confirmationInLanding: document.querySelectorAll('#screen-act .confirmation-row').length,
    wsNav: [...document.querySelectorAll('.ws-nav')].filter(visible).length,
    controls, obstructed, overlaps, steps, stepOverlaps,
  };
}"""

BOTTOM_JS = r"""() => {
  const nav = document.querySelector('.bottomnav');
  if (!nav || !nav.getClientRects().length) return {visible: false, overlaps: []};
  const nr = nav.getBoundingClientRect();
  const overlaps = [];
  [...document.querySelectorAll(
    '.screen:not([hidden]) button, .screen:not([hidden]) a.button, '
    + '.screen:not([hidden]) input:not([type=hidden]), .screen:not([hidden]) select, '
    + '.screen:not([hidden]) textarea')].forEach((e) => {
      // Closed disclosures are deliberately out of view; their children can still
      // report a layout rect, so only test controls the person could actually tap.
      if (!e.getClientRects().length || !e.checkVisibility({
        visibilityProperty: true, opacityProperty: true, contentVisibilityAuto: true,
      })) return;
      const r = e.getBoundingClientRect();
      const w = Math.min(r.right, nr.right) - Math.max(r.left, nr.left);
      const h = Math.min(r.bottom, nr.bottom) - Math.max(r.top, nr.top);
      if (w > 1 && h > 1) overlaps.push({text: (e.innerText || e.id || e.tagName).trim().slice(0, 30),
        w: Math.round(w), h: Math.round(h)});
    });
  return {visible: true, navTop: Math.round(nr.top), overlaps};
}"""


def close(a: float | None, b: float | None, tol: float = 2.0) -> bool:
    return a is not None and b is not None and abs(a - b) <= tol


def main() -> int:
    ART.mkdir(exist_ok=True)
    SHOTS.mkdir(parents=True, exist_ok=True)
    server, base = serve()
    report: dict[str, Any] = {"base": base, "cases": [], "issues": [], "checks": 0}
    issues: list[dict[str, str]] = report["issues"]

    def check(case: str, screen: str, ok: bool, message: str) -> None:
        report["checks"] += 1
        if not ok:
            issues.append({"area": f"{case}:{screen}", "issue": message})

    def wait_state(page: Any, name: str) -> None:
        """Wait for a fully parsed document and the app's explicit view state."""
        expected_view = "landing" if name == "act" else "workspace"
        screen_id = "workspace" if name.startswith("ws-") else name
        module = name[3:] if name.startswith("ws-") else ""
        page.wait_for_function(
            f"""() => {{
              const screen = document.getElementById('screen-{screen_id}');
              const panel = document.getElementById('wsPanel');
              return document.readyState === 'complete'
                && document.body.dataset.screen === '{screen_id}'
                && document.body.dataset.view === '{expected_view}'
                && screen && !screen.hidden
                && ('{module}' === '' || (panel && panel.dataset.module === '{module}'));
            }}"""
        )
        if module:
            page.wait_for_timeout(260)

    def navigate(page: Any, name: str) -> None:
        if name == "intake":
            page.locator("#toIntake").click()
            page.locator("#loadSynthetic").click()
            page.locator("#extractFields").click()
            page.wait_for_timeout(120)
        elif name == "questions":
            page.locator("#confirmFields").click()
            page.locator("#toQuestions").click()
            page.locator('input[name="fault"][value="third_party"]').check()
            for control, value in (("#inBank", "commercial"), ("#inAccount", "savings")):
                page.locator(control).select_option(value)
        elif name == "ws-overview":
            page.locator("#toWorkspace").click()
        elif name.startswith("ws-"):
            nav = "#wsNav"
            page.locator(f'{nav} [data-module="{name[3:]}"]').click()
            if name == "ws-bank":
                page.locator("#bankSample").click()
                page.locator("#analyseReply").click()
        elif name == "privacy":
            page.locator("#wsNav [data-privacy]").click()
        else:
            raise ValueError(name)
        wait_state(page, name)
        page.evaluate("window.scrollTo(0, 0)")

    def audit(case: dict[str, Any], page: Any, screen: str, data: dict[str, Any]) -> None:
        label = case["name"]
        width = data["viewport"]["w"]
        expected_view = "landing" if screen == "act" else "workspace"
        in_ws = screen.startswith("ws-")
        expected_screen = "workspace" if in_ws else screen

        check(label, screen, data["body"]["view"] == expected_view,
              f"view state is {data['body']['view']!r}, expected {expected_view!r}")
        check(label, screen, data["body"]["screen"] == expected_screen,
              f"screen is {data['body']['screen']!r}, expected {expected_screen!r}")
        check(label, screen, data["overflow"] <= 1, f"horizontal overflow {data['overflow']}px")
        check(label, screen, not data["obstructed"], f"obstructed controls: {data['obstructed']}")
        check(label, screen, not data["overlaps"], f"overlapping controls: {data['overlaps']}")
        check(label, screen, data["bottomnav"]["count"] <= 1, "duplicated bottom navigation")
        check(label, screen, data["header"] is not None and data["header"]["y"] >= -1,
              "sticky header is not at the top of the viewport")

        if width > 900:
            check(label, screen, data["mainNav"]["visible"], "desktop primary navigation is hidden")
            check(label, screen, not data["bottomnav"]["visible"], "bottom navigation is visible on desktop")
        else:
            check(label, screen, not data["mainNav"]["visible"], "compact primary navigation is still visible")
            check(label, screen, data["bottomnav"]["visible"] == in_ws,
                  "bottom navigation visibility does not match the view state")

        if screen == "act":
            check(label, screen, not data["workflow"]["visible"], "recovery stepper is visible on landing")
            check(label, screen, data["footer"]["visible"], "landing footer is missing")
            check(label, screen, data["footer"]["links"] >= 4, "landing footer links are incomplete")
            check(label, screen, data["confirmationInLanding"] == 0,
                  "case confirmation controls remain on the landing page")
            check(label, screen, data["emergency"] is not None
                  and data["emergency"]["y"] >= data["header"]["bottom"] - 1,
                  "sticky header covers the emergency strip")
            if data["heroFontPx"] is not None:
                check(label, screen, data["heroFontPx"] >= 24,
                      f"hero h1 font size {data['heroFontPx']}px is too small")
            if data["headlineInk"] and data["heroText"]:
                ink, copy = data["headlineInk"], data["heroText"]
                check(label, screen, ink["x"] >= copy["x"] - 2 and ink["right"] <= copy["right"] + 2,
                      "display headline extends outside the hero copy column")
            if data["heroText"] and data["heroVisual"]:
                no_overlap = (data["heroText"]["right"] <= data["heroVisual"]["x"] + 2
                              or data["heroVisual"]["right"] <= data["heroText"]["x"] + 2
                              or data["heroText"]["bottom"] <= data["heroVisual"]["y"] + 2
                              or data["heroVisual"]["bottom"] <= data["heroText"]["y"] + 2)
                check(label, screen, no_overlap, "hero copy overlaps the case visual")
            if data["technical"] and data["section"]:
                check(label, screen, close(data["technical"]["x"], data["section"]["x"])
                      and close(data["technical"]["w"], data["section"]["w"]),
                      "technical accordion is not aligned with the main landing container")
            if data["footer"]["inner"] and data["section"]:
                check(label, screen, close(data["footer"]["inner"]["x"], data["section"]["x"]),
                      "footer is not aligned with the main landing container")
        elif in_ws:
            check(label, screen, not data["workflow"]["visible"], "onboarding stepper duplicates the workspace navigation")
            check(label, screen, data["wsNav"] == 1, f"workspace navigation count is {data['wsNav']}")
            check(label, screen, not data["footer"]["visible"], "landing footer is visible in workspace")
            check(label, screen, data["screen"] is not None and data["headerInner"] is not None
                  and close(data["screen"]["x"], data["headerInner"]["x"], 4),
                  "workspace container is not aligned with the header")
            check(label, screen, data["pageHead"] is not None
                  and data["pageHead"]["y"] >= data["header"]["bottom"] - 1,
                  "sticky header covers the workspace heading")
        else:
            check(label, screen, data["workflow"]["visible"], "recovery stepper is missing in onboarding")
            check(label, screen, not data["footer"]["visible"], "landing footer is visible in workspace")
            check(label, screen, data["screen"] is not None and data["headerInner"] is not None
                  and close(data["screen"]["x"], data["headerInner"]["x"], 4),
                  "workspace container is not aligned with the header")
            check(label, screen, data["pageHead"] is not None
                  and data["pageHead"]["y"] >= data["header"]["bottom"] - 1,
                  "sticky header covers the screen heading")
            check(label, screen, len(data["steps"]) == 5, f"stepper shows {len(data['steps'])} steps")
            check(label, screen, not data["stepOverlaps"],
                  f"overlapping stepper dots/labels: {data['stepOverlaps']}")
            check(label, screen, sum(1 for s in data["steps"] if s["current"]) == 1,
                  "stepper does not mark exactly one current chapter")
            for i, step in enumerate(data["steps"]):
                check(label, screen, step["label"] is not None and step["label"]["w"] > 35
                      and step["labelRadius"] == "0px",
                      f"step {i + 1} label is styled as a circle or is too narrow")
            if width > 900:
                tops = [s["rect"]["y"] for s in data["steps"]]
                widths = [s["rect"]["w"] for s in data["steps"]]
                check(label, screen, max(tops) - min(tops) <= 2,
                      "the five workflow steps are not in one row")
                check(label, screen, max(widths) - min(widths) <= 4,
                      "the five workflow steps are not balanced")

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for case in CASES:
            ctx = browser.new_context(
                viewport={"width": case["width"], "height": case["height"]},
                device_scale_factor=case["zoom"],
            )
            page = ctx.new_page()
            page.goto(base, wait_until="networkidle")
            wait_state(page, "act")
            page.wait_for_timeout(80)
            entry: dict[str, Any] = {"name": case["name"], "zoom": case["zoom"],
                                     "viewport": {"w": case["width"], "h": case["height"]},
                                     "screens": {}, "screenshots": []}

            def probe(screen: str, key: str | None = None) -> dict[str, Any]:
                data = page.evaluate(LAYOUT_JS)
                audit(case, page, screen, data)
                entry["screens"][key or screen] = data
                return data

            probe("act", "act_initial")
            path = SHOTS / f"{case['name']}-landing.png"
            page.screenshot(path=str(path), full_page=True)
            entry["screenshots"].append(str(path.relative_to(ROOT)))

            for name in ("intake", "questions", "ws-overview", "ws-twin", "ws-evidence", "ws-transactions",
                         "ws-strategy", "ws-bank", "ws-appeals", "ws-deadlines", "ws-family", "ws-packet", "privacy"):
                navigate(page, name)
                current = probe(name)
                if case["name"] in FULL_CAPTURE or name in ("ws-overview", "ws-twin", "ws-packet"):
                    path = SHOTS / f"{case['name']}-{name}.png"
                    page.screenshot(path=str(path), full_page=True)
                    entry["screenshots"].append(str(path.relative_to(ROOT)))
                if current["bottomnav"]["visible"]:
                    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                    page.wait_for_timeout(50)
                    bottom = page.evaluate(BOTTOM_JS)
                    check(case["name"], name, not bottom["overlaps"],
                          f"bottom navigation covers controls at page bottom: {bottom['overlaps']}")
                    entry["screens"][name]["bottom_obstruction"] = bottom
                    page.evaluate("window.scrollTo(0, 0)")

            page.locator(".brand").click()
            wait_state(page, "act")
            page.wait_for_timeout(60)
            probe("act", "act_return")
            entry["returned_to_landing"] = page.evaluate("document.body.dataset.view") == "landing"
            report["cases"].append(entry)
            ctx.close()
        browser.close()

    if server is not None:
        server.shutdown()
    (ART / "visual_regression.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"visual regression: {report['checks']} assertions, {len(issues)} issues; "
          f"report at artifacts/visual_regression.json")
    for item in issues:
        print(f"- {item['area']}: {item['issue']}")
    return 0 if not issues else 1


if __name__ == "__main__":
    raise SystemExit(main())
