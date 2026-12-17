# Browser OCR benchmark (real Tesseract.js path)

Checkpoint: `7311f94` · Generated (UTC): `2026-12-17T02:33:32+00:00`

All counts and percentages below are produced from `wapas/artifacts/ocr_benchmark.json` in the same run. No numbers are copied from an earlier run or from the implementation.

## Scope and command

- Command: `python3 wapas/tests/ocr_benchmark.py --base http://127.0.0.1:8775/`
- Base URL: `http://127.0.0.1:8775/` (existing local preview; no duplicate server started)
- Path exercised: `#ocrFields` → `suggestFields(true)` → `browserOcr()` → Tesseract.js `recognize(file, 'eng')` → `proposalsFromOcr()` → `renderProposal()`. The synthetic structured-proposal parser (`#extractFields`, `#parseHindi`) was not used.
- Screenshots and authored manifest: `wapas/eval/ocr_benchmark_screenshots/` (`manifest.json`, 14 case PNGs, 1 privacy-shield PNG, 1 masked copy).
- Ground truth is authored in the manifest from the image specification before the browser runs; it is not read from `app.js`.

## Results

- Cases: **14**; field comparisons: **84** (6 fields × 14 cases).
- Field-level exact accuracy: **83/84 = 98.8%**.
- Exact-case accuracy (all six fields): **13/14 = 92.9%**.
- Incorrect non-null suggestions: **0** (wrong values: 0; invented values where the spec says null: 0).
- Missing-field handling: **25/25** authored-null fields were left empty; **0** were invented; **1** authored-present fields were left for the user.
- OCR failures: **0/14**; page errors: **0**.

| Case | Field matches | Exact case | Latency (s) | Incorrect suggestions | Status |
| --- | --- | --- | ---: | --- | --- |
| `upi_success_sms` | 6/6 | yes | 4.282 | 0 | Done — check every detail below |
| `bank_debit_sms` | 5/6 | no | 2.229 | 0 | Done — check every detail below |
| `payment_app_receipt` | 6/6 | yes | 2.250 | 0 | Done — check every detail below |
| `blurry_noisy` | 6/6 | yes | 2.235 | 0 | Done — check every detail below |
| `missing_amount` | 6/6 | yes | 2.238 | 0 | Done — check every detail below |
| `missing_utr` | 6/6 | yes | 1.740 | 0 | Done — check every detail below |
| `duplicate_utr_two_records` | 6/6 | yes | 2.251 | 0 | Done — check every detail below |
| `oversized_amount` | 6/6 | yes | 1.733 | 0 | Done — check every detail below |
| `hindi_mixed_script` | 6/6 | yes | 1.748 | 0 | Done — check every detail below |
| `injection_like_text` | 6/6 | yes | 2.235 | 0 | Done — check every detail below |
| `gpay_style_receipt` | 6/6 | yes | 2.232 | 0 | Done — check every detail below |
| `phonepe_style_receipt` | 6/6 | yes | 2.237 | 0 | Done — check every detail below |
| `bank_sms_inr` | 6/6 | yes | 2.221 | 0 | Done — check every detail below |
| `paytm_style_sms` | 6/6 | yes | 2.243 | 0 | Done — check every detail below |

Per-field exact accuracy:

- `utr`: 14/14 = 100.0%
- `amount_paise`: 14/14 = 100.0%
- `txn_at`: 13/14 = 92.9%
- `payee_vpa`: 14/14 = 100.0%
- `bank`: 14/14 = 100.0%
- `app`: 14/14 = 100.0%

Latency aggregate (click to rendered suggestion card, wall clock): n=14, mean=2.277s, median=2.235s, min=1.733s, max=4.282s, first/cold=4.282s. The first case includes CDN script/worker/traineddata loading.

## On-device / network verification

- Requests recorded: 479; external asset URLs: 4; non-allowlisted requests: 0.
- External URLs observed:

  - `https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz`
  - `https://cdn.jsdelivr.net/npm/tesseract.js-core@v5.1.1/tesseract-core-simd-lstm.wasm.js`
  - `https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js`
  - `https://cdn.jsdelivr.net/npm/tesseract.js@v5.1.1/dist/worker.min.js`

- Requests with any body: 0; requests carrying screenshot bytes: 0; screenshot_bytes_sent: **false**.
- Enforcement: any URL outside the local preview, `https://cdn.jsdelivr.net/`, or blob/data/about/chrome-extension was aborted by a Playwright route and listed above.
- No user confirmation was clicked during the OCR cases; `#factsConfirmed` remained unchecked, so the suggestions never became rule inputs in this benchmark.

## Privacy Shield (automatic suggestions and manual redaction)

- Auto-detect status: `3 suggested mask(s) for phone numbers, emails or long account/card numbers. Review before sharing — automatic detection can miss things.`; masks reported: 3 (authored expectation: 3).
- Region checks on the live canvas:

  - `phone` (`9876543210`): masked=True, expected=True, correct=True, pixel=[16, 24, 40]
  - `email` (`secret@example.com`): masked=True, expected=True, correct=True, pixel=[16, 24, 40]
  - `account` (`1234567890123456`): masked=True, expected=True, correct=True, pixel=[16, 24, 40]
  - `keep` (`Rs 18400`): masked=False, expected=False, correct=True, pixel=[211, 212, 215]

- Manual drag: count `3 mask(s)` → `4 mask(s)`; masked=True; pass=true.
- Downloaded masked copy: saved=true; markers in file bytes=[].
- Sensitive markers leaked into case state or network: none.

## Bugs / material findings

- None found by this benchmark.

## Limitations

- Synthetic images are drawn with PIL; they are not screenshots from real phones or banking/UPI apps. Raw Tesseract text is captured per case in the artifact as a diagnostic.
- Tesseract is invoked with 'eng' only; Devanagari glyphs are not recognised. The Hindi case is scored only on its English tokens.
- Latency is wall-clock from click to rendered suggestion card on this machine; the first case includes CDN/worker/traineddata loading.
- The null expectations for the duplicate-UTR and oversized-amount cases are authored policy decisions (ask the user), not a product-spec citation.
- Suggestions are measured before confirmation. The app requires explicit confirmation; no rule or case-state decision was exercised here.
- Only the local preview and the on-device OCR / Privacy Shield controls were exercised; paste-to-API, save-case and helper sessions were not.
- Privacy Shield detection relies on Tesseract word boxes; a single synthetic image cannot establish recall for all phone/email/account layouts.
- All names, numbers and messages are synthetic; no real personal or transaction data was used.

## Exact claim wording (safe to quote)

> On this machine, against the local preview at http://127.0.0.1:8775/ using Chromium and Tesseract.js 5.1.1 with the 'eng' language, the real browser OCR path produced 83/84 exact field matches (98.8%) and 13/14 exact cases (92.9%) before user confirmation. Network interception recorded 4 distinct external asset URLs and 0 requests carrying screenshot bytes. This is a synthetic, English-token benchmark of suggestions; it does not establish accuracy on real screenshots, on Devanagari text, or after the user edits a field.

Do not shorten this to “OCR is X% accurate” — the measurement is of pre-confirmation suggestions on authored synthetic images in one local browser environment.
