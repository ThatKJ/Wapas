#!/usr/bin/env python3
"""Build the local Wapas moodboard and CSV from research references."""
from __future__ import annotations

import csv
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
refs = json.loads((ROOT / "references.json").read_text(encoding="utf-8"))

with (ROOT / "references.csv").open("w", encoding="utf-8", newline="") as fh:
    writer = csv.DictWriter(
        fh,
        fieldnames=["id", "theme", "title", "pin_url", "designer", "source", "principle", "wapas_use"],
    )
    writer.writeheader()
    for ref in refs:
        writer.writerow({
            **ref,
            "designer": ref.get("designer") or "",
        })

theme_order = []
theme_counts: dict[str, int] = {}
for ref in refs:
    theme = ref["theme"]
    if theme not in theme_counts:
        theme_order.append(theme)
        theme_counts[theme] = 0
    theme_counts[theme] += 1

palette = {
    "Fintech trust": "#2F5D57",
    "Landing rhythm": "#2F5D57",
    "Warm editorial data": "#B34A2B",
    "Mobile overview": "#B34A2B",
    "Information density": "#2F5D57",
    "Healthcare clarity": "#2F6F76",
    "Sensitive onboarding": "#2F6F76",
    "Trust-driven platform": "#2F6F76",
    "Emotional tone": "#B34A2B",
    "Emergency action": "#C0472E",
    "Emergency kit": "#C0472E",
    "Urgency without panic": "#C0472E",
    "Emergency concept": "#C0472E",
    "Questionnaire": "#7A5A24",
    "Sensitive forms": "#7A5A24",
    "Evidence intake": "#5A4F86",
    "Progress": "#2F5D57",
    "Accessible forms": "#2F6F76",
    "Validation state": "#2F6F76",
    "Comparison": "#B34A2B",
    "Mobile comparison": "#B34A2B",
    "Civic accessibility": "#263E5A",
    "Swiss structure": "#263E5A",
    "Calm editorial": "#2F6F76",
    "Devanagari craft": "#7A5A24",
    "Motion restraint": "#2F5D57",
}

cards = []
for ref in refs:
    color = palette.get(ref["theme"], "#2F5D57")
    designer = html.escape(ref["designer"] or "Designer not credited in indexed snippet")
    source = html.escape(ref["source"])
    title = html.escape(ref["title"])
    principle = html.escape(ref["principle"])
    use = html.escape(ref["wapas_use"])
    url = html.escape(ref["pin_url"], quote=True)
    cards.append(f"""
      <article class="ref" style="--accent:{color}">
        <div class="ref-top">
          <span class="num">{ref['id']:02d}</span>
          <span class="theme">{html.escape(ref['theme'])}</span>
        </div>
        <h3>{title}</h3>
        <p class="meta"><strong>Designer/source</strong> {designer}<br>{source}</p>
        <p class="principle">{principle}</p>
        <p class="map"><span>→</span> {use}</p>
        <a class="pin-link" href="{url}" target="_blank" rel="noopener">Open indexed pin <span aria-hidden="true">↗</span></a>
      </article>""")

chips = []
for theme in theme_order:
    chips.append(f'<span class="chip">{html.escape(theme)} <b>{theme_counts[theme]}</b></span>')

doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wapas — Phase 2 Pinterest-grounded moodboard</title>
<style>
  :root {{
    --paper:#F7F4ED; --ink:#1D211F; --muted:#5D625E; --line:#D8D3C8;
    --teal:#2F5D57; --rust:#B34A2B; --white:#fff;
    --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", sans-serif;
  }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; background:var(--paper); color:var(--ink); font-family:var(--sans); line-height:1.5; }}
  .wrap {{ max-width:1240px; margin:0 auto; padding:32px 24px 64px; }}
  header {{ border-bottom:3px solid var(--ink); padding-bottom:24px; margin-bottom:24px; }}
  .kicker {{ font-size:.72rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--rust); margin:0 0 8px; }}
  h1 {{ font-size:clamp(2rem,4.5vw,3.6rem); line-height:1.02; letter-spacing:-.03em; margin:0 0 12px; font-family:Georgia,"Noto Serif Devanagari",serif; }}
  .lede {{ max-width:780px; font-size:1.02rem; color:var(--muted); margin:0; }}
  .notice {{ margin:24px 0; padding:16px 18px; border-left:5px solid var(--rust); background:#F1E8DE; }}
  .notice strong {{ color:#7E2F18; }}
  .chips {{ display:flex; flex-wrap:wrap; gap:8px; margin:20px 0 28px; }}
  .chip {{ border:1px solid var(--line); background:var(--white); border-radius:999px; padding:6px 11px; font-size:.76rem; color:var(--muted); }}
  .chip b {{ color:var(--ink); }}
  .grid {{ display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:14px; }}
  .ref {{ position:relative; background:var(--white); border:1px solid var(--line); border-top:5px solid var(--accent); padding:16px; min-height:260px; display:flex; flex-direction:column; }}
  .ref-top {{ display:flex; align-items:center; justify-content:space-between; gap:8px; }}
  .num {{ font-size:.72rem; font-weight:800; letter-spacing:.08em; color:var(--accent); font-variant-numeric:tabular-nums; }}
  .theme {{ font-size:.66rem; text-transform:uppercase; letter-spacing:.08em; color:var(--muted); }}
  h3 {{ font-size:1rem; line-height:1.35; margin:12px 0 8px; }}
  p {{ margin:0 0 10px; font-size:.84rem; }}
  .meta {{ color:var(--muted); font-size:.75rem !important; }}
  .principle {{ color:var(--muted); }}
  .map {{ margin-top:auto; padding:10px 0; border-top:1px solid var(--line); color:var(--ink); font-weight:600; }}
  .map span {{ color:var(--accent); font-weight:800; }}
  .pin-link {{ align-self:flex-start; color:var(--accent); font-size:.78rem; font-weight:800; text-decoration:none; border-bottom:1px solid currentColor; }}
  footer {{ margin-top:32px; padding-top:18px; border-top:1px solid var(--line); color:var(--muted); font-size:.8rem; }}
  @media (max-width:600px) {{ .wrap {{ padding:20px 14px 48px; }} .grid {{ grid-template-columns:1fr; }} }}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <p class="kicker">Wapas · Phase 2 · research evidence</p>
    <h1>Pinterest-grounded moodboard</h1>
    <p class="lede">{len(refs)} indexed references mapped to the exact Wapas surfaces they can inform. These are design principles only — no pin artwork, thumbnail, icon set, interface or photograph has been copied into the product.</p>
  </header>

  <div class="notice">
    <strong>Access limitation, stated plainly:</strong> signed-out Pinterest browsing was blocked in this environment. A real search request returned HTTP 200 but only a sign-in modal, body text “You are signed out”, and <b>0 <code>a[href*="/pin/"]</code> links</b>. The pins below are therefore collected from search-engine indexed Pinterest URLs, with original designer/portfolio links recorded where the indexed snippet named one. Thumbnails are intentionally not embedded because no permitted, verified image URL was exposed.
  </div>

  <div class="chips">{''.join(chips)}</div>
  <section class="grid">{''.join(cards)}</section>

  <footer>
    Source queries included: premium fintech website design; healthcare app UI trust; emergency app UI; questionnaire UX; OCR scanning UI; timeline UI; accessible forms; GOV.UK conditional reveal; Swiss typography; warm minimalism; Devanagari typography; microinteraction timing. Each URL is an indexed Pinterest pin URL, not a fabricated reference.
  </footer>
</div>
</body>
</html>
"""

(ROOT / "moodboard.html").write_text(doc, encoding="utf-8")
print(f"Wrote {ROOT / 'moodboard.html'} and {ROOT / 'references.csv'} ({len(refs)} refs)")
