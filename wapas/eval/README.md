# Wapas Offline Evaluation Harness

This directory contains a **local-only, synthetic-data** evaluation harness for the Wapas prototype. It exercises local validator/parser behavior only.

## Scope and safety

- **Synthetic data exclusively.** All extraction images and voice transcripts are locally generated synthetic artifacts with `provenance: "synthetic"`.
- **No real PII/payment data.** No real names, emails, phone numbers, or real payment data are included.
- **No AWS contact.** The harness does **not** import `boto3`, does **not** call Amazon Bedrock, does **not** call Amazon Transcribe, and does **not** make network requests.
- **No accuracy claims against AWS.** Results are local validator/parser measurements on synthetic inputs only. Do not interpret them as extraction accuracy or voice accuracy against AWS.

## Layout

- `synthetic_extraction_dataset/` — 12 synthetic PNG screenshot/SMS-like cases + `manifest.jsonl` with expected fields, parser-shaped proposals, and `provenance: "synthetic"`. Includes adversarial cases: prompt-injection text in image, low-confidence proposals, missing fields, oversized amount, duplicate UTR.
- `synthetic_voice_dataset/` — `transcripts.jsonl` with 12 synthetic Hindi/English/Hinglish transcripts, expected fields, and `provenance: "synthetic"`. Includes code-mixed, missing-field, wrong/conflicting amount, and prompt-injection-like strings.
- `evaluate_local.py` — deterministic offline harness.
- `eval_results.json` — generated output (per-case results + summary).
- `benchmarks/A_B_C_D.md` — comparative decision-quality benchmark: A = general LLM without regulations, B = same LLM with primary RBI regulations, C = manual official-guidance workflow, D = Wapas.
- `benchmarks/COMPONENT_ABLATION.md` — separate local component ablation; must not be confused with A/B/C/D.
- `benchmarks/cases.json` — reproducible benchmark inputs, hashes, metrics, and statuses.

## How to run

From the `wapas/` directory:

```sh
python3 eval/evaluate_local.py
```

The command writes `eval/eval_results.json` and prints a JSON summary to stdout.

## What is proven locally

- `extract.validate(...)` accepts/rejects parser-shaped proposals deterministically on synthetic cases.
- `extract.manual()` returns the deterministic no-model fallback shape.
- `voice.fields_from_text(...)` extracts deterministic field proposals from synthetic transcripts.
- Field-level agreement counts and confidence-threshold checks are computed locally. The 12/12, 72/72 extraction figures are **structured-proposal validation only**, not screenshot/OCR extraction accuracy.
- The 12/12, 72/72 voice figures are **transcript-text parsing only**, not speech-transcription accuracy.
- Duplicate UTRs in validator outputs are detected and reported.
- Frozen ground truth is separate from tuning data; see `engine/test/fixtures/FROZEN.md` (created after the engine workstream finishes).
- Two independent parser defects were fixed without changing expectations: a bank name falsely detected inside a VPA (`voice_05`) and trailing punctuation captured in a VPA (`voice_10`).
- Arm D of the comparative benchmark was executed locally on frozen synthetic fixtures. Arms A/B/C are defined but not executed.

## What remains unverified

- **Amazon Bedrock extraction quality/latency/cost** — NOT EXECUTED, no authorized AWS account/permissions.
- **Amazon Transcribe transcription quality/latency/cost** — NOT EXECUTED, no authorized AWS account/permissions.
- **End-to-end AWS pipeline behavior** — PARTIALLY VERIFIED live: API Gateway, Lambda, DynamoDB, IAM, S3 upload and case-delete cleanup passed 34/34 live checks; CloudFront, Bedrock and Transcribe remain blocked/unverified.
- **Real-world extraction/voice accuracy** — not measured; synthetic local results are not AWS accuracy claims.
- Any A/B/C/D rows marked AWS-dependent in `benchmarks/cases.json` and `benchmarks/A_B_C_D.md` are **NOT EXECUTED — AWS service denied in ap-south-1**.
