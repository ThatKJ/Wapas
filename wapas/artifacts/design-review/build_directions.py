#!/usr/bin/env python3
"""Generate static visual-direction preview pages for Wapas approval."""
from __future__ import annotations

from pathlib import Path
from string import Template

ROOT = Path(__file__).resolve().parent

BASE_CSS = """
:root {
  --paper: $paper; --surface: $surface; --ink: $ink; --muted: $muted;
  --line: $line; --primary: $primary; --accent: $accent; --soft: $soft;
  --radius: $radius; --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", sans-serif;
  --display: $display;
}
* { box-sizing: border-box; }
html { font-size: 16px; }
body { margin:0; background:#E9E7E1; color:var(--ink); font-family:var(--sans); line-height:1.5; }
.sheet { max-width:1380px; margin:0 auto; padding:28px 22px 52px; }
.review-head { display:grid; grid-template-columns:64px 1fr auto; gap:18px; align-items:start; border-bottom:3px solid var(--ink); padding-bottom:20px; }
.review-mark { width:58px; height:58px; display:grid; place-items:center; background:var(--ink); color:var(--surface); font-family:var(--display); font-size:1.6rem; border-radius:var(--radius); }
.review-kicker { margin:2px 0 4px; font-size:.7rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase; color:var(--primary); }
.review-head h1 { margin:0; font-family:var(--display); font-size:clamp(1.8rem,3.4vw,2.9rem); letter-spacing:-.025em; line-height:1.05; }
.review-head p { margin:6px 0 0; color:var(--muted); max-width:760px; }
.badge { font-family:var(--display); font-size:2.8rem; line-height:1; color:var(--surface); background:var(--primary); width:64px; height:64px; display:grid; place-items:center; border-radius:var(--radius); }
.tokens { display:grid; grid-template-columns:1.3fr 1fr 1fr; gap:14px; margin:20px 0; }
.token-box { background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); padding:14px 16px; min-height:112px; }
.token-label { display:block; font-size:.66rem; font-weight:800; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); margin-bottom:10px; }
.swatches { display:flex; gap:8px; flex-wrap:wrap; }
.sw { width:54px; height:44px; border:1px solid rgba(0,0,0,.14); border-radius:calc(var(--radius) * .7); position:relative; }
.sw span { position:absolute; bottom:-18px; left:0; font-size:.58rem; color:var(--muted); font-variant-numeric:tabular-nums; }
.token-box p { margin:0; font-size:.86rem; }
.type-demo { font-family:var(--display); font-size:1.18rem; }
.type-demo small { display:block; font-family:var(--sans); font-size:.78rem; color:var(--muted); margin-top:6px; }
.screens { display:grid; grid-template-columns:minmax(0,1.65fr) minmax(280px,.85fr) minmax(280px,.85fr); gap:16px; align-items:start; }
.frame { background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); overflow:hidden; }
.frame-label { padding:9px 12px; font-size:.66rem; letter-spacing:.11em; text-transform:uppercase; font-weight:800; color:var(--muted); border-bottom:1px solid var(--line); background:rgba(0,0,0,.025); }
.viewport { padding:18px; min-height:660px; }
.phone .viewport { padding:14px; min-height:660px; }
.guardrails { margin-top:18px; display:grid; grid-template-columns:repeat(4,1fr); gap:10px; }
.guardrail { background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); padding:12px 14px; font-size:.78rem; color:var(--muted); }
.guardrail b { display:block; color:var(--ink); font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; margin-bottom:4px; }
button, input { font:inherit; }
$extra_css
@media (max-width:1120px) {
  .tokens { grid-template-columns:1fr 1fr; }
  .screens { grid-template-columns:1fr 1fr; }
  .frame.wide { grid-column:1 / -1; }
  .guardrails { grid-template-columns:1fr 1fr; }
}
@media (max-width:720px) {
  .sheet { padding:18px 12px 40px; }
  .review-head { grid-template-columns:48px 1fr; }
  .review-mark { width:46px; height:46px; font-size:1.3rem; }
  .badge { display:none; }
  .tokens, .screens, .guardrails { grid-template-columns:1fr; }
  .frame.wide { grid-column:auto; }
  .viewport, .phone .viewport { min-height:0; }
}
"""

PAGE = Template("""<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$title — Wapas visual direction preview</title>
<style>$css</style>
</head>
<body>
<div class="sheet">
  <header class="review-head">
    <div class="review-mark" aria-hidden="true">व</div>
    <div>
      <p class="review-kicker">$kicker</p>
      <h1>$title</h1>
      <p>$summary</p>
    </div>
    <div class="badge" aria-hidden="true">$letter</div>
  </header>

  <section class="tokens" aria-label="Visual direction tokens">
    $tokens
  </section>

  <section class="screens" aria-label="Screen previews">
    $screens
  </section>

  <section class="guardrails" aria-label="Product commitments">
    <div class="guardrail"><b>Truthful</b>No fake testimonials, statistics, partnerships or recovery guarantees.</div>
    <div class="guardrail"><b>Original</b>Principles only; no copied pin artwork, imagery or complete interface.</div>
    <div class="guardrail"><b>Mobile-first</b>320–430px checked before desktop embellishment.</div>
    <div class="guardrail"><b>Preserved</b>Backend, regulatory engine and live prototype remain untouched.</div>
  </section>
</div>
</body>
</html>
""")


def token_box(label: str, inner: str) -> str:
    return f'<div class="token-box"><span class="token-label">{label}</span>{inner}</div>'


def swatches(items: list[tuple[str, str]]) -> str:
    return '<div class="swatches">' + "".join(
        f'<div class="sw" style="background:{color}" title="{name}"><span>{name}</span></div>'
        for name, color in items
    ) + "</div>"


DIRECTIONS = {
    "a": {
        "title": "Editorial Fintech",
        "letter": "A",
        "summary": "Newspaper-like hierarchy, warm paper, a single rust action color and rule-based structure. Authority comes from typography and order, not badges or decoration.",
        "vars": {
            "paper": "#F3EEE4", "surface": "#FFFDF8", "ink": "#1C1B17", "muted": "#5F5A50",
            "line": "#D3CAB9", "primary": "#A33F28", "accent": "#8A6212", "soft": "#EAE1D0",
            "radius": "2px", "display": 'Georgia, "Noto Serif Devanagari", serif',
        },
        "extra_css": """
.a-masthead { display:flex; justify-content:space-between; align-items:flex-end; gap:12px; }
.a-brand span { font-family:var(--display); font-size:2rem; font-weight:700; letter-spacing:-.03em; }
.a-brand small { display:block; font-size:.6rem; letter-spacing:.16em; color:var(--muted); }
.a-meta { display:flex; gap:14px; font-size:.62rem; letter-spacing:.1em; font-weight:800; color:var(--muted); }
.a-rule { height:5px; background:var(--ink); margin:12px 0 20px; border-bottom:1px solid var(--ink); }
.a-kicker { margin:0 0 8px; font-size:.7rem; font-weight:800; letter-spacing:.12em; text-transform:uppercase; color:var(--primary); }
.a-screen h2 { font-family:var(--display); font-size:clamp(2rem,3.6vw,3.3rem); line-height:1.02; letter-spacing:-.035em; margin:0 0 12px; }
.a-lede { max-width:620px; color:var(--muted); font-size:.9rem; margin:0 0 20px; }
.a-actions { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin:0 0 18px; }
.a-btn { min-height:76px; padding:12px 14px; display:flex; align-items:center; gap:12px; border:2px solid var(--primary); border-radius:var(--radius); text-decoration:none; color:var(--primary); background:transparent; font-weight:700; }
.a-btn-primary { background:var(--primary); color:var(--surface); }
.a-btn-num { font-family:var(--display); font-size:1.5rem; opacity:.65; }
.a-btn span:nth-child(2) { flex:1; }
.a-btn small { display:block; font-weight:500; font-size:.7rem; opacity:.75; }
.a-btn-arrow { font-size:1.1rem; }
.a-split { display:grid; grid-template-columns:1.5fr 1fr; gap:20px; border-top:1px solid var(--ink); padding-top:14px; }
.a-split h3 { font-family:var(--display); font-size:1.18rem; margin:0 0 8px; }
.a-split ol { margin:0; padding-left:20px; font-size:.86rem; }
.a-split li { margin:5px 0; }
.a-note { border-left:3px solid var(--accent); padding-left:12px; }
.a-note-label { font-size:.66rem; font-weight:800; text-transform:uppercase; letter-spacing:.1em; color:var(--accent); }
.a-note p { margin:4px 0 0; font-size:.8rem; color:var(--muted); }
.a-ticks { display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; }
.a-tick { min-height:44px; border:1px solid var(--line); background:var(--surface); border-radius:var(--radius); padding:8px 12px; font-size:.78rem; color:var(--ink); }
.a-phone-head { display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--ink); padding-bottom:8px; margin-bottom:14px; font-size:.78rem; font-weight:800; letter-spacing:.08em; }
.a-phone-head span { color:var(--muted); font-weight:600; font-size:.7rem; }
.a-phone h3 { font-family:var(--display); font-size:1.55rem; line-height:1.08; letter-spacing:-.03em; margin:0 0 12px; }
.a-verdict { border:2px solid var(--primary); padding:12px; margin:12px 0; }
.a-verdict span { display:block; font-size:.66rem; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
.a-verdict strong { display:block; font-family:var(--display); font-size:1.6rem; color:var(--primary); margin:3px 0; }
.a-verdict small { color:var(--muted); }
.a-slider { display:flex; align-items:center; gap:8px; margin:14px 0 6px; font-size:.7rem; color:var(--muted); }
.a-slider input { flex:1; accent-color:var(--primary); }
.a-band { display:grid; grid-template-columns:1fr 1fr; gap:6px; margin:8px 0 14px; }
.a-window { background:var(--soft); border:1px solid var(--primary); padding:6px; font-size:.64rem; color:var(--primary); }
.a-window.amber { border-color:var(--accent); color:var(--accent); background:#F4EBD8; }
.a-cols { display:grid; grid-template-columns:1fr 1fr; gap:10px; border-top:1px solid var(--ink); padding-top:10px; }
.a-cols b { font-family:var(--display); font-size:1.1rem; }
.a-cols p { font-size:.72rem; color:var(--muted); margin:4px 0; }
.a-link { display:inline-block; margin-top:12px; border:0; border-bottom:1px solid var(--primary); background:none; color:var(--primary); padding:2px 0; font-weight:800; font-size:.75rem; }
.a-field { margin:12px 0; }
.a-field label { display:block; font-size:.7rem; font-weight:800; letter-spacing:.04em; margin-bottom:4px; }
.a-input { min-height:44px; border:1px solid var(--line); border-radius:var(--radius); background:var(--surface); padding:10px 11px; font-variant-numeric:tabular-nums; font-size:.84rem; }
.a-upload { border:1px dashed var(--primary); padding:13px; margin:14px 0; background:#FBF6EC; }
.a-upload b { font-family:var(--display); color:var(--primary); }
.a-upload p { font-size:.75rem; color:var(--muted); margin:5px 0 10px; }
.a-mini-btn { min-height:42px; width:100%; border:2px solid var(--primary); background:var(--primary); color:var(--surface); border-radius:var(--radius); font-weight:800; }
.a-note-small { font-size:.7rem; color:var(--muted); border-left:3px solid var(--accent); padding-left:8px; }
""",
        "tokens": lambda: "".join([
            token_box("Palette", swatches([("paper", "#F3EEE4"), ("ink", "#1C1B17"), ("rust", "#A33F28"), ("ochre", "#8A6212")])),
            token_box("Type", '<p class="type-demo">पैसे रुकवाइए, फिर समझिए।<small>Georgia / Noto Serif Devanagari · body system sans</small></p>'),
            token_box("Signature move", "<p>Hard rules, numbered actions, marginal legal note. One action color only.</p>"),
        ]),
        "screens": lambda: "".join([
            article("wide", "01 · Emergency report · desktop / tablet", """
<div class="a-screen">
  <div class="a-masthead">
    <div class="a-brand"><span>वापस</span><small>WAPAS · RECOVERY COMPANION</small></div>
    <div class="a-meta"><span>हिंदी FIRST</span><span>LOCAL DEMO</span></div>
  </div>
  <div class="a-rule"></div>
  <p class="a-kicker">सबसे पहले ये दो काम करें</p>
  <h2>पैसे रुकवाइए,<br>फिर समझिए।</h2>
  <p class="a-lede">घबराइए मत। यह ऐप सरकारी सेवा नहीं है और पैसे वापसी की गारंटी नहीं देता। पहले इन दो कदमों से आपके अधिकार बचते हैं।</p>
  <div class="a-actions">
    <a class="a-btn a-btn-primary"><span class="a-btn-num">01</span><span>1930 पर कॉल करें<small>Call now</small></span><span class="a-btn-arrow" aria-hidden="true">↗</span></a>
    <a class="a-btn"><span class="a-btn-num">02</span><span>ऑनलाइन रिपोर्ट दर्ज करें<small>cybercrime.gov.in</small></span><span class="a-btn-arrow" aria-hidden="true">↗</span></a>
  </div>
  <div class="a-split">
    <section>
      <h3>अपने बैंक ऐप में UPI / कार्ड ब्लॉक करें</h3>
      <ol><li>ऐप खोलें → सुरक्षा / Security</li><li>UPI या कार्ड को ब्लॉक / लॉक करें</li><li>स्क्रीनशॉट और SMS रखें — मिटाएँ नहीं</li></ol>
    </section>
    <aside class="a-note">
      <span class="a-note-label">क्या यह ऐप पैसे वापस करेगा?</span>
      <p>नहीं। यह नियम-आधारित मार्गदर्शिका है; अंतिम निर्णय बैंक और कानूनी प्रणाली का है।</p>
    </aside>
  </div>
  <div class="a-ticks"><button class="a-tick" type="button">✓ मैंने 1930 पर कॉल किया</button><button class="a-tick" type="button">✓ मैंने बैंक को सूचित किया</button></div>
</div>"""),
            article("phone", "02 · Recovery timeline · 390px", """
<div class="a-phone a-screen">
  <div class="a-phone-head">वापस <span>अधिकार</span></div>
  <p class="a-kicker">आपकी रिकवरी टाइमलाइन</p>
  <h3>तारीख बदलिए,<br>result बदलिए</h3>
  <div class="a-verdict"><span>नमूना केस · ₹18,500</span><strong>अधिकार संभव</strong><small>2027 नियम · रिपोर्ट दिन 2</small></div>
  <div class="a-slider"><span>0</span><input type="range" min="0" max="10" value="2" aria-label="Report day"><span>10</span></div>
  <div class="a-band"><div class="a-window">दिन 1–3 · तेज़ रास्ता</div><div class="a-window amber">दिन 4–10 · सीमित</div></div>
  <div class="a-cols"><div><b>2017 नियम</b><p>गलती के आधार पर रास्ता बदलता है।</p></div><div><b>2027 नियम</b><p>समय और गलती के आधार पर अलग रास्ता।</p></div></div>
  <button class="a-link" type="button">क्यों? RBI पैराग्राफ देखें</button>
</div>"""),
            article("phone", "03 · Evidence intake · 390px", """
<div class="a-phone a-screen">
  <div class="a-phone-head">वापस <span>सबूत</span></div>
  <p class="a-kicker">क्या हुआ?</p>
  <h3>जानकारी डालें,<br>फिर जाँच लें</h3>
  <div class="a-field"><label for="a-amount-preview">राशि (₹)</label><div class="a-input" id="a-amount-preview">18,500</div></div>
  <div class="a-field"><label for="a-utr-preview">UTR / संदर्भ संख्या</label><div class="a-input" id="a-utr-preview">UPIREF123456789</div></div>
  <div class="a-field"><label for="a-date-preview">लेनदेन की तारीख</label><div class="a-input" id="a-date-preview">10 Jan 2027 · 10:00</div></div>
  <div class="a-upload"><b>स्क्रीनशॉट से फ़ील्ड निकालें</b><p>फ़ाइल चुनें → सुझाव → आपकी पुष्टि</p><button class="a-mini-btn" type="button">फ़ील्ड सुझाव दें</button></div>
  <p class="a-note-small">कोई AI मॉडल नहीं चलता; हर फ़ील्ड आप ही कन्फ़र्म करते हैं।</p>
</div>"""),
        ]),
    },
    "b": {
        "title": "Human-Centred Recovery",
        "letter": "B",
        "summary": "Calm, warm and stepwise. The interface behaves like a steady companion: fewer choices, explicit reassurance, visible progress and confirmation at every sensitive field.",
        "vars": {
            "paper": "#F7F4ED", "surface": "#FFFFFF", "ink": "#1D2B28", "muted": "#5B6864",
            "line": "#D6DFDA", "primary": "#16655C", "accent": "#B44B34", "soft": "#E5EFEA",
            "radius": "14px", "display": '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", sans-serif',
        },
        "extra_css": """
.b-top { display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:18px; }
.b-logo { display:flex; align-items:center; gap:9px; font-weight:800; font-size:1.15rem; color:var(--primary); }
.b-logo i { width:34px; height:34px; border-radius:50%; background:var(--primary); color:white; display:grid; place-items:center; font-style:normal; }
.b-safe { font-size:.68rem; font-weight:700; color:var(--muted); background:var(--soft); border-radius:999px; padding:6px 10px; }
.b-hero { display:grid; grid-template-columns:1.5fr .8fr; gap:18px; align-items:center; }
.b-kicker { margin:0 0 6px; color:var(--primary); font-weight:800; font-size:.7rem; letter-spacing:.1em; text-transform:uppercase; }
.b-hero h2 { margin:0 0 10px; font-size:clamp(1.8rem,3vw,2.7rem); line-height:1.1; letter-spacing:-.03em; }
.b-hero p { color:var(--muted); font-size:.88rem; max-width:560px; }
.b-care { border:1px solid var(--line); border-radius:var(--radius); background:#F3F8F5; padding:12px; text-align:center; }
.b-care svg { width:100%; height:92px; }
.b-care span { display:block; font-size:.72rem; font-weight:700; color:var(--primary); }
.b-actions { display:grid; gap:10px; margin:18px 0; }
.b-action { display:grid; grid-template-columns:42px 1fr auto; gap:12px; align-items:center; min-height:72px; padding:12px 14px; border:1px solid var(--line); border-left:5px solid var(--primary); border-radius:var(--radius); background:var(--surface); }
.b-action.emergency { border-left-color:var(--accent); }
.b-action .step { width:34px; height:34px; border-radius:50%; background:var(--soft); display:grid; place-items:center; color:var(--primary); font-weight:800; }
.b-action.emergency .step { background:#F8E7E1; color:var(--accent); }
.b-action b { display:block; }
.b-action small { color:var(--muted); }
.b-action .arrow { color:var(--primary); font-size:1.1rem; }
.b-steps { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; border-top:1px solid var(--line); padding-top:14px; }
.b-step { padding:12px; border-radius:var(--radius); background:#F5F8F6; }
.b-step b { display:block; font-size:.8rem; }
.b-step span { font-size:.7rem; color:var(--muted); }
.b-gentle { margin-top:14px; padding:10px 12px; border-radius:var(--radius); background:var(--soft); color:var(--primary); font-size:.76rem; font-weight:700; }
.b-progress { display:flex; align-items:center; gap:10px; margin-bottom:14px; font-size:.68rem; font-weight:800; color:var(--muted); }
.b-bar { flex:1; height:6px; border-radius:99px; background:var(--soft); overflow:hidden; }
.b-bar i { display:block; width:57%; height:100%; background:var(--primary); }
.b-phone h3 { font-size:1.5rem; line-height:1.15; letter-spacing:-.02em; margin:0 0 12px; }
.b-card { border:1px solid var(--line); border-radius:var(--radius); padding:13px; background:var(--surface); margin:12px 0; }
.b-card .amount { font-size:1.8rem; font-weight:800; color:var(--primary); font-variant-numeric:tabular-nums; }
.b-card .state { font-size:.8rem; color:var(--muted); }
.b-choice { display:flex; gap:10px; align-items:flex-start; padding:10px 0; border-top:1px solid var(--line); }
.b-choice i { width:18px; height:18px; flex:0 0 auto; border:2px solid var(--primary); border-radius:50%; margin-top:2px; }
.b-choice b { display:block; font-size:.82rem; }
.b-choice span { font-size:.72rem; color:var(--muted); }
.b-next { width:100%; min-height:46px; border:0; border-radius:var(--radius); background:var(--primary); color:white; font-weight:800; }
.b-helper { background:#F8E7E1; color:#8A3A29; border-radius:var(--radius); padding:9px 11px; font-size:.72rem; font-weight:700; margin-bottom:12px; }
.b-suggestion { border:1px solid var(--line); border-left:5px solid var(--accent); border-radius:var(--radius); padding:12px; margin:12px 0; }
.b-suggestion span { font-size:.64rem; font-weight:800; text-transform:uppercase; letter-spacing:.1em; color:var(--accent); }
.b-suggestion strong { display:block; font-size:1.25rem; }
.b-confirm { width:100%; min-height:42px; border:2px solid var(--primary); color:var(--primary); background:var(--surface); border-radius:var(--radius); font-weight:800; }
.b-note { font-size:.7rem; color:var(--muted); }
""",
        "tokens": lambda: "".join([
            token_box("Palette", swatches([("paper", "#F7F4ED"), ("deep teal", "#16655C"), ("coral", "#B44B34"), ("sage", "#E5EFEA")])),
            token_box("Type", '<p class="type-demo">पहले पैसे रुकवाइए।<small>System sans · heavy hierarchy · 18px+ body</small></p>'),
            token_box("Signature move", "<p>Progress rail, confirmation cards, and a read-only helper banner that never hides.</p>"),
        ]),
        "screens": lambda: "".join([
            article("wide", "01 · Emergency report · desktop / tablet", """
<div class="b-screen">
  <div class="b-top"><div class="b-logo"><i aria-hidden="true">व</i><span>वापस <small style="font-weight:500;color:var(--muted)">Wapas</small></span></div><span class="b-safe">सुरक्षित · केवल इस टैब में</span></div>
  <div class="b-hero">
    <div><p class="b-kicker">अभी दो काम</p><h2>पहले पैसे रुकवाइए।<br>बाकी चरणों में देखेंगे।</h2><p>घबराइए मत। आपको एक ही बार में सब कुछ तय नहीं करना। हम हर कदम अलग से दिखाएँगे, और हर तथ्य आप ही पुष्टि करेंगे।</p></div>
    <div class="b-care" aria-hidden="true"><svg viewBox="0 0 200 100" fill="none"><path d="M24 72c22-34 46-48 76-44 25 3 43 19 76 44" stroke="#16655C" stroke-width="3" stroke-linecap="round"/><circle cx="45" cy="58" r="11" stroke="#B44B34" stroke-width="3"/><circle cx="154" cy="58" r="11" stroke="#16655C" stroke-width="3"/><path d="M100 22v52M78 44h44" stroke="#16655C" stroke-width="2" stroke-linecap="round"/></svg><span>आपके कदम, आपकी गति</span></div>
  </div>
  <div class="b-actions">
    <div class="b-action emergency"><span class="step">1</span><span><b>1930 पर कॉल करें</b><small>सबसे तेज़ पहला कदम</small></span><span class="arrow" aria-hidden="true">↗</span></div>
    <div class="b-action"><span class="step">2</span><span><b>ऑनलाइन रिपोर्ट दर्ज करें</b><small>cybercrime.gov.in पर जाएँ</small></span><span class="arrow" aria-hidden="true">↗</span></div>
  </div>
  <div class="b-steps"><div class="b-step"><b>बैंक ऐप खोलें</b><span>Security / सुरक्षा</span></div><div class="b-step"><b>UPI या कार्ड लॉक करें</b><span>स्क्रीनशॉट रखें</span></div><div class="b-step"><b>SMS मिटाएँ नहीं</b><span>बाद में काम आएगा</span></div></div>
  <div class="b-gentle">यह सरकारी सेवा नहीं है और वसूली की गारंटी नहीं देता। निर्णय नियमों से, आपके तथ्यों के आधार पर।</div>
</div>"""),
            article("phone", "02 · Recovery timeline · 390px", """
<div class="b-phone b-screen">
  <div class="b-progress"><span>चरण 4 / 7</span><div class="b-bar"><i></i></div></div>
  <p class="b-kicker">आपकी रिकवरी टाइमलाइन</p>
  <h3>दिन 2 पर आपके पास क्या विकल्प हैं?</h3>
  <div class="b-card"><span class="state">नमूना केस · 2027 नियम</span><div class="amount">₹18,500</div><span class="state">अधिकार संभव · बैंक की ज़िम्मेदारी पर निर्भर</span></div>
  <div class="b-card"><b style="font-size:.8rem">अगले तीन कदम</b><div class="b-choice"><i></i><span><b>रिपोर्ट की तारीख पक्की करें</b><span>दिन बदलने पर result बदलता है।</span></span></div><div class="b-choice"><i></i><span><b>बैंक का जवाब पढ़ें</b><span>केवल वर्गीकरण, निर्णय बैंक का।</span></span></div><div class="b-choice"><i></i><span><b>सबूतों की कमी देखें</b><span>पैकेट बनाने से पहले।</span></span></div></div>
  <button class="b-next" type="button">अगला: सबूत</button>
</div>"""),
            article("phone", "03 · Evidence intake · 390px", """
<div class="b-phone b-screen">
  <div class="b-helper">केवल-पढ़ने की सहायक पहुँच — आप तथ्य बदल नहीं सकते।</div>
  <p class="b-kicker">क्या हुआ?</p>
  <h3>जानकारी डालें, फिर जाँच लें</h3>
  <div class="b-card"><span class="b-note">स्क्रीनशॉट या SMS से मिले सुझाव</span><div class="b-suggestion"><span>सुझाव · आपकी पुष्टि ज़रूरी</span><strong>₹18,500</strong><button class="b-confirm" type="button">पुष्टि करें</button></div></div>
  <div class="b-card"><b style="font-size:.8rem">बाकी जानकारी</b><p class="b-note">UTR / तारीख / बैंक का नाम — एक-एक करके।</p></div>
  <button class="b-next" type="button">जानकारी कन्फ़र्म करें</button>
</div>"""),
        ]),
    },
    "c": {
        "title": "Modern Civic Utility",
        "letter": "C",
        "summary": "High-contrast, form-forward and procedurally clear. It borrows the legibility of public-service systems while stating plainly that Wapas is not a government service.",
        "vars": {
            "paper": "#F3F5F3", "surface": "#FFFFFF", "ink": "#10243A", "muted": "#51606E",
            "line": "#C7D0D9", "primary": "#163A5F", "accent": "#B84415", "soft": "#E8EEF3",
            "radius": "4px", "display": '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans Devanagari", sans-serif',
        },
        "extra_css": """
.c-bar { display:flex; justify-content:space-between; gap:10px; background:var(--primary); color:white; padding:8px 12px; font-size:.66rem; letter-spacing:.1em; font-weight:800; }
.c-alert { margin:16px 0 6px; display:inline-block; background:var(--accent); color:white; padding:4px 9px; font-size:.64rem; font-weight:900; letter-spacing:.12em; text-transform:uppercase; }
.c-screen h2 { margin:0 0 16px; font-size:clamp(1.8rem,3vw,2.65rem); line-height:1.08; letter-spacing:-.03em; }
.c-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.c-card { border:1px solid var(--line); border-top:5px solid var(--primary); background:var(--surface); padding:15px; }
.c-card.hot { border-top-color:var(--accent); }
.c-num { font-size:2.25rem; font-weight:900; color:var(--primary); font-variant-numeric:tabular-nums; line-height:1; }
.c-card.hot .c-num { color:var(--accent); }
.c-card h3 { margin:7px 0 4px; font-size:1rem; }
.c-card p { margin:0 0 12px; font-size:.76rem; color:var(--muted); }
.c-act { min-height:44px; width:100%; border:0; border-radius:var(--radius); background:var(--primary); color:white; font-weight:800; }
.c-card.hot .c-act { background:var(--accent); }
.c-steps { margin-top:16px; display:grid; grid-template-columns:repeat(3,1fr); border:1px solid var(--line); }
.c-step { padding:12px; border-right:1px solid var(--line); }
.c-step:last-child { border-right:0; }
.c-step b { display:block; font-size:.72rem; text-transform:uppercase; letter-spacing:.07em; color:var(--primary); }
.c-step span { font-size:.74rem; color:var(--muted); }
.c-disclaimer { margin-top:12px; padding:10px 12px; border:1px dashed var(--accent); color:#8A3A16; font-size:.75rem; font-weight:700; }
.c-phone-head { background:var(--primary); color:white; margin:-14px -14px 14px; padding:10px 14px; display:flex; justify-content:space-between; font-size:.7rem; font-weight:800; letter-spacing:.08em; }
.c-phone h3 { margin:0 0 12px; font-size:1.42rem; line-height:1.1; letter-spacing:-.02em; }
.c-tag { display:inline-block; background:var(--soft); color:var(--primary); font-size:.64rem; font-weight:800; padding:3px 7px; letter-spacing:.06em; }
.c-table { width:100%; border-collapse:collapse; margin:12px 0; font-size:.72rem; }
.c-table th, .c-table td { border:1px solid var(--line); padding:8px; text-align:left; }
.c-table th { background:var(--soft); font-size:.65rem; letter-spacing:.06em; text-transform:uppercase; }
.c-table td strong { color:var(--primary); }
.c-counter { border-left:5px solid var(--accent); background:#FFF6F0; padding:10px; font-size:.74rem; }
.c-counter b { display:block; color:#8A3A16; }
.c-form-row { margin:12px 0; }
.c-form-row label { display:block; font-size:.68rem; font-weight:800; text-transform:uppercase; letter-spacing:.07em; margin-bottom:4px; }
.c-form-row div { min-height:44px; border:1px solid var(--line); border-radius:var(--radius); padding:10px; font-variant-numeric:tabular-nums; }
.c-validate { border-left:4px solid var(--accent); background:#FFF6F0; padding:8px 10px; font-size:.7rem; color:#8A3A16; margin:8px 0; }
.c-upload { border:2px dashed var(--primary); padding:12px; font-size:.75rem; }
.c-upload b { color:var(--primary); }
.c-primary-btn { width:100%; min-height:46px; background:var(--primary); color:white; border:0; border-radius:var(--radius); font-weight:800; }
""",
        "tokens": lambda: "".join([
            token_box("Palette", swatches([("paper", "#F3F5F3"), ("navy", "#163A5F"), ("signal", "#B84415"), ("line", "#C7D0D9")])),
            token_box("Type", '<p class="type-demo">1930 · ₹18,500 · दिन 2<small>System sans · tabular numerals · uppercase labels</small></p>'),
            token_box("Signature move", "<p>Grid-aligned forms, explicit status labels, comparison tables, and a visible not-government disclaimer.</p>"),
        ]),
        "screens": lambda: "".join([
            article("wide", "01 · Emergency report · desktop / tablet", """
<div class="c-screen">
  <div class="c-bar"><span>WAPAS / ACTION</span><span>LOCAL DEMO · NO LOGIN · NO GUARANTEE</span></div>
  <span class="c-alert">तत्काल कार्रवाई</span>
  <h2>पैसे रोकने का सबसे सीधा रास्ता</h2>
  <div class="c-grid2">
    <div class="c-card hot"><span class="c-num">1930</span><h3>कॉल करें</h3><p>फ़ोन करते समय लेनदेन की तारीख, राशि और UTR पास रखें।</p><button class="c-act" type="button">कॉल शुरू करें</button></div>
    <div class="c-card"><span class="c-num">02</span><h3>ऑनलाइन रिपोर्ट</h3><p>cybercrime.gov.in पर रिपोर्ट दर्ज करें; प्रक्रिया केवल मार्गदर्शिका है।</p><button class="c-act" type="button">लिंक खोलें</button></div>
  </div>
  <div class="c-steps"><div class="c-step"><b>STEP 03</b><span>बैंक ऐप खोलें → Security</span></div><div class="c-step"><b>STEP 04</b><span>UPI / कार्ड ब्लॉक करें</span></div><div class="c-step"><b>STEP 05</b><span>SMS और स्क्रीनशॉट रखें</span></div></div>
  <div class="c-disclaimer">यह सरकारी सेवा नहीं है। कोई वसूली गारंटी नहीं। सभी परिणाम नियम-आधारित नमूने से आते हैं; अंतिम निर्णय बैंक / कानूनी प्रणाली का है।</div>
</div>"""),
            article("phone", "02 · Recovery timeline · 390px", """
<div class="c-phone c-screen">
  <div class="c-phone-head"><span>वापस / अधिकार</span><span>2027</span></div>
  <h3>दिन बदलिए, परिणाम देखिए</h3>
  <span class="c-tag">नमूना केस · ₹18,500</span>
  <table class="c-table"><thead><tr><th>संस्करण</th><th>दिन 2</th><th>दिन 5</th></tr></thead><tbody><tr><td>2017</td><td><strong>सीमित</strong></td><td>बंद</td></tr><tr><td>2027</td><td><strong>संभव</strong></td><td>शर्तों पर निर्भर</td></tr></tbody></table>
  <div class="c-counter"><b>काउंटरफैक्चुअल</b>अगर रिपोर्ट दिन 2 के बजाय दिन 5 होती, तो यह रास्ता बदल जाता। “क्यों?” खोलकर RBI पैराग्राफ देखें।</div>
  <button class="c-primary-btn" type="button" style="margin-top:12px">अगला: सबूत</button>
</div>"""),
            article("phone", "03 · Evidence intake · 390px", """
<div class="c-phone c-screen">
  <div class="c-phone-head"><span>वापस / सबूत</span><span>4 / 7</span></div>
  <h3>फ़ील्ड जाँचें, फिर आगे</h3>
  <div class="c-form-row"><label for="c-amount">राशि (₹)</label><div id="c-amount">18,500</div></div>
  <div class="c-validate">सुझाव OCR / पाठ से आया है। आप इसे बदल या हटा सकते हैं; यह अंतिम तथ्य तब होगा जब आप इसे पुष्टि करें।</div>
  <div class="c-form-row"><label for="c-date">लेनदेन की तारीख</label><div id="c-date">10 Jan 2027 · 10:00</div></div>
  <div class="c-upload"><b>स्क्रीनशॉट / SMS छवि</b><br>.png, .jpg, .webp · केवल इस टैब में</div>
  <button class="c-primary-btn" type="button" style="margin-top:12px">जानकारी कन्फ़र्म करें</button>
</div>"""),
        ]),
    },
}


def article(kind: str, label: str, content: str) -> str:
    return f'<article class="frame {kind}"><div class="frame-label">{label}</div><div class="viewport">{content}</div></article>'


for key, direction in DIRECTIONS.items():
    css = Template(BASE_CSS).substitute(**direction["vars"], extra_css=direction["extra_css"])
    page = PAGE.substitute(
        title=direction["title"],
        kicker=f"Direction {direction['letter']} · static visual preview · not production code",
        summary=direction["summary"],
        letter=direction["letter"],
        css=css,
        tokens=direction["tokens"](),
        screens=direction["screens"](),
    )
    path = ROOT / f"direction-{key}.html"
    path.write_text(page, encoding="utf-8")
    print(f"Wrote {path}")
