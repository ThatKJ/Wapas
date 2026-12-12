"""Simplicity acceptance checks (design targets, not measured human results).

Real Chromium against the local handler. Each check maps to a target in the brief:
emergency visibility, one-click demo, one dominant next step, plain language in the primary
journey, only relevant questions, no dead ends, mobile usability at 320px, no lost input.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
subprocess.run([sys.executable, str(ROOT / "scripts" / "stage_public.py")], check=True, capture_output=True)
from dev_server import serve  # noqa: E402

# Terms a stressed, non-expert user should never meet in the primary journey without explanation.
BANNED = [r"\bpaise\b", r"\bpathway", r"\bregime\b", r"\bR20(17|27)\b", r"\b76[A-Z]\b", r"\bpara(graph)? \d", r"\bNCRP\b",
          r"\bliabilit", r"\bconditional\b", r"window_closed", r"not_applicable", r"\bprovenance\b", r"\bcandidate",
          r"\bengine\b", r"\bcounterfactual", r"\bcircular\b", r"\bDirections\b", r"\bDigital Twin\b", r"\bAppeal Studio\b",
          r"\bEvidence Intelligence\b", r"\bAuditor\b", r"\bOCR\b", r"\bTesseract", r"\bVPA\b", r"\bSHA-?256\b", r"\bAPI\b",
          r"\bparser\b", r"\bdeterministic\b", r"\bfixture", r"\bEBT\b"]
VISIBLE_TEXT = """(sel) => {
  const root = document.querySelector(sel);
  if (!root) return "";
  const clone = root.cloneNode(true);
  // Closed disclosures, documents and source citations are deliberate "learn more" layers.
  clone.querySelectorAll('details:not([open]) > :not(summary), textarea, pre, .ws-cite, [hidden], .sr-only, option').forEach((e) => e.remove());
  return clone.innerText;
}"""

results: list[dict] = []


def check(target: str, ok: bool, detail: str = "") -> None:
    results.append({"target": target, "ok": bool(ok), "detail": detail})
    if not ok:
        print("FAIL:", target, detail)


def jargon(text: str) -> list[str]:
    hits = []
    for pat in BANNED:
        for m in re.finditer(pat, text, flags=re.I if pat.islower() else 0):
            hits.append(m.group(0))
    return sorted(set(hits))


def main() -> int:
    server = serve(0)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # 1. Emergency actions immediately visible (no animation delay) at small and large widths:
        #    "Call 1930" is one tap on first paint; the report button opens the online report in one more.
        for w, h in ((320, 640), (390, 844), (1440, 900)):
            page = browser.new_page(viewport={"width": w, "height": h})
            page.goto(base, wait_until="domcontentloaded")
            js = """() => { const s = document.querySelector('.emergency-strip'); const r = s.getBoundingClientRect();
              const ok = (el) => { if (!el) return false; const b = el.getBoundingClientRect(); return b.height >= 40 && b.bottom <= innerHeight && b.top >= 0; };
              return { top: r.top, bottom: r.bottom, opacity: getComputedStyle(s).opacity, vh: innerHeight,
                       call: ok(s.querySelector('a[href^="tel:1930"]')), more: ok(s.querySelector('#emMore')),
                       report: ok(s.querySelector('a[href*="cybercrime.gov.in"]')) }; }"""
            info = page.evaluate(js)
            check(f"emergency actions visible on first paint at {w}px", info["bottom"] <= info["vh"] and info["opacity"] == "1" and info["call"] and info["more"], json.dumps(info))
            page.click("#emMore")
            info = page.evaluate(js)
            check(f"online report one tap away at {w}px", info["report"], json.dumps(info))
            page.close()

        # 2. Synthetic demo in one click → a dominant next step at the top of the case.
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(base, wait_until="networkidle")
        page.locator('[data-go="demo"]').first.click()
        page.wait_for_selector("#wsPanel .ws-next")
        check("synthetic demo opens in one click", page.locator("#screen-workspace").is_visible())
        # 3. Primary next action: first thing in the case, one primary button inside it, title in plain words.
        first = page.evaluate("""() => { const panel = document.querySelector('#wsPanel'); const n = panel.querySelector('.ws-next');
          const primaries = [...panel.querySelectorAll('.btn-primary')].filter(b => b.offsetParent);
          return { isFirst: panel.firstElementChild === n || panel.firstElementChild.contains(n),
                   heroPrimaries: n.querySelectorAll('.btn-primary').length, panelPrimaries: primaries.length,
                   title: n.querySelector('h3')?.innerText || '' }; }""")
        page.locator("#wsPanel .ws-next").scroll_into_view_if_needed()
        check("next step is the first element of the case", first["isFirst"], json.dumps(first))
        check("exactly one dominant primary action on the case home", first["heroPrimaries"] == 1 and first["panelPrimaries"] == 1, json.dumps(first))
        check("next step titled in plain words", 0 < len(first["title"]) <= 60 and not jargon(first["title"]), first["title"])

        # 4. No unexplained technical terms in the primary journey (EN).
        texts = {"landing": None, "intake": None, "questions": None, "home": None, "next-steps": None, "evidence": None, "complaint": None, "documents": None}
        texts["home"] = page.evaluate(VISIBLE_TEXT, "#screen-workspace")
        for mod, key in (("strategy", "next-steps"), ("evidence", "evidence"), ("appeals", "complaint"), ("packet", "documents")):
            page.locator(f'#wsBottomNav [data-module="{mod}"]').click()
            page.wait_for_timeout(200)
            texts[key] = page.evaluate(VISIBLE_TEXT, "#wsPanel")
        page.close()
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(base, wait_until="networkidle")
        texts["landing"] = page.evaluate("""() => { const c = document.querySelector('#screen-act').cloneNode(true);
          c.querySelectorAll('#technical-details, [hidden]').forEach(e => e.remove()); return c.innerText; }""")
        page.click("#toIntake")
        texts["intake"] = page.evaluate(VISIBLE_TEXT, "#screen-intake")
        page.click('[data-intake-mode="manual"]')
        texts["intake"] += page.evaluate(VISIBLE_TEXT, "#screen-intake")
        page.click("#useSample")
        page.click("#toQuestions")
        texts["questions"] = page.evaluate(VISIBLE_TEXT, "#screen-questions")
        for screen, text in texts.items():
            hits = [h for h in jargon(text or "") if not (h == "UTR" and "reference" in (text or "").lower())]
            check(f"no unexplained technical terms: {screen}", not hits, ", ".join(hits))

        # 5. Only relevant questions: a 2017-rules OTP case asks 2 required questions and no holder/2027 block.
        visible_required = page.locator("#screen-questions .req:visible").count()
        check("2017 OTP case: no 2027-only questions", not page.locator("#qAbout").is_visible() and not page.locator("#qAccount").is_visible())
        check("at most two required question groups", visible_required <= 2, str(visible_required))
        page.check('input[name="fault"][value="third_party"]')
        check("account type appears only when it matters (third-party breach)", page.locator("#qAccount").is_visible())
        page.check('input[name="fault"][value="customer"]')
        check("report time appears only after answering Yes", not page.locator("#inNcrpAt").is_visible())
        page.check('input[name="didNcrp"][value="yes"]')
        check("report time revealed after Yes", page.locator("#inNcrpAt").is_visible())

        # 6. No loss of entered information: back to intake and forward again; then refresh keeps the case.
        amount = None
        page.click("#backToIntake")
        amount = page.input_value("#inAmount")
        check("going back keeps entered amount", amount == "18400", str(amount))
        page.click("#toQuestions")
        check("going forward keeps answers", page.locator('input[name="didNcrp"][value="yes"]').is_checked())
        page.check('input[name="didNcrp"][value="no"]')
        page.click("#toWorkspace")
        page.wait_for_selector("#wsPanel .ws-next")
        page.locator('#wsNav [data-module="transactions"]').click()
        page.locator('#wsNav [data-module="overview"]').click()
        page.reload(wait_until="networkidle")
        check("after refresh the landing offers to continue", page.locator("#resumeCase").is_visible())
        page.click("#resumeCase")
        page.wait_for_selector("#wsPanel .ws-next")
        check("unfinished case restored after refresh", "₹18,400" in page.inner_text("#wsPanel .ws-ledger"))

        # 7. No dead ends: every screen offers a way forward or back.
        dead = []
        for mod in ("overview", "twin", "evidence", "transactions", "strategy", "bank", "appeals", "deadlines", "family", "packet"):
            page.locator(f'#wsNav [data-module="{mod}"]').click()
            page.wait_for_timeout(120)
            n = page.locator("#wsPanel button:visible, #wsPanel a:visible").count() + page.locator("#wsBottomNav button:visible").count()
            if n == 0:
                dead.append(mod)
        page.locator("#wsNav [data-privacy]").click()
        if not page.locator("#backToCase").is_visible():
            dead.append("privacy")
        check("no dead-end screens", not dead, ", ".join(dead))

        # 8. Mobile at 320px: whole journey without horizontal overflow; touch targets ≥ 44px on the home.
        page.set_viewport_size({"width": 320, "height": 640})
        page.click("#backToCase")
        over = []
        for mod in ("overview", "twin", "evidence", "transactions", "strategy", "bank", "appeals", "deadlines", "family", "packet"):
            page.locator(f'#wsNav [data-module="{mod}"]').click()
            page.wait_for_timeout(120)
            o = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            if o > 1:
                over.append(f"{mod}:{o}px")
        check("no horizontal overflow at 320px in any module", not over, ", ".join(over))
        page.locator('#wsNav [data-module="overview"]').click()
        small = page.evaluate("""() => [...document.querySelectorAll('#wsPanel button, #wsPanel a, #wsPanel input, #wsPanel select, #wsBottomNav button')]
          .filter(e => e.offsetParent).map(e => e.getBoundingClientRect()).filter(r => r.height < 44 || r.width < 44).length""")
        check("touch targets at least 44px on the case home (320px)", small == 0, str(small))

        # 9. Hindi: the primary journey is fully usable in Hindi.
        page.set_viewport_size({"width": 390, "height": 844})
        page.locator("#langToggle").select_option("hi")
        hindi = page.evaluate(VISIBLE_TEXT, "#screen-workspace")
        latin = [w for w in re.findall(r"[A-Za-z]{4,}", hindi) if w not in ("Wapas", "Bank", "UPI")]
        check("case home readable in Hindi (no stray English words)", len(latin) <= 3, ", ".join(sorted(set(latin))[:10]))
        page.locator("#langToggle").select_option("en")

        # 11. Motion never shifts layout: cumulative layout shift while switching modules and expanding panels.
        page.evaluate("""() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
          .observe({ type: 'layout-shift', buffered: false }); }""")
        for mod in ("twin", "evidence", "strategy", "packet", "overview"):
            page.locator(f'#wsNav [data-module="{mod}"]').click()
            page.wait_for_timeout(450)
        page.locator(".ws-disclose summary").first.click()
        page.wait_for_timeout(300)
        cls = page.evaluate("window.__cls")
        check("animations cause no unexpected layout shift (CLS < 0.1)", cls < 0.1, f"{cls:.4f}")

        # 10. Reduced motion: no animations run.
        ctx = browser.new_context(reduced_motion="reduce", viewport={"width": 390, "height": 844})
        rp = ctx.new_page()
        rp.goto(base, wait_until="networkidle")
        rp.locator('[data-go="demo"]').first.click()
        rp.wait_for_selector("#wsPanel .ws-next")
        dur = rp.evaluate("getComputedStyle(document.querySelector('#screen-workspace')).animationDuration")
        check("reduced motion disables transitions", dur in ("1e-05s", "0.00001s", "0s"), dur)
        ctx.close()
        browser.close()
    server.shutdown()
    passed = sum(r["ok"] for r in results)
    (ROOT / "artifacts" / "simplicity_acceptance.json").write_text(json.dumps({"passed": passed, "total": len(results), "results": results}, indent=2, ensure_ascii=False))
    print(f"simplicity acceptance: {passed}/{len(results)} targets met")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
