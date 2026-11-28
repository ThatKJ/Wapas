# Component ablation (separate from the A/B/C/D comparison)

This measures the effect of **local components** on field extraction from synthetic inputs. It is not a decision-quality benchmark and must not be presented as the A/B/C/D comparison in `A_B_C_D.md`.

| Arm | Components | Status | What the numbers mean |
|---|---|---|---|
| `ABL-0` | Deterministic rules + manual field entry only (`extract.manual`) | **DEFINED** — not run as a separate production system | Baseline for local field handling; no model and no proposal validator |
| `ABL-1` | `ABL-0` + local structured-proposal validation (`extract.validate`) + transcript-text parsing (`voice.fields_from_text`) | **EXECUTED LOCALLY** on synthetic datasets — `eval/eval_results.json` | **Structured-proposal validation** and **transcript-text parsing** accuracy only. These are NOT screenshot-extraction or speech-transcription accuracy. |
| `ABL-2` | `ABL-1` + Amazon Bedrock Nova Lite extraction from screenshots/SMS images | **NOT EXECUTED — no authorized AWS account/permissions** | Would measure image-to-field extraction; no result claimed |
| `ABL-3` | `ABL-2` + Amazon Transcribe for Hindi voice intake | **NOT EXECUTED — no authorized AWS account/permissions** | Would measure speech-to-text plus parsing; no result claimed |

## Local result labels (corrected)

`eval/eval_results.json` reports 12 extraction cases / 72 proposal fields and 12 voice cases / 72 transcript fields. Read them as:

- `proposal_field_exact_match_rate` — agreement between **structured proposals supplied in the manifest** and the validator's output. No image was read by a model or OCR.
- `transcript_field_exact_match_rate` — agreement between **text transcripts supplied directly** and the parser's output. No audio was transcribed.

Explicitly not measured: screenshot extraction accuracy and speech transcription accuracy.

## Parser correctness

Voice expectations are independent ground truth. Two real parser defects were found and fixed **without changing expectations**:

- `voice_05`: `SBI` inside the VPA domain `safe.merchant@oksbi` was extracted as a bank. Bank matching now requires whole words; expected bank remains `null`.
- `voice_10`: a sentence-ending `.` was captured in `merchant@indus.`. The VPA is now stripped of trailing punctuation; expected VPA remains `merchant@indus`.

See `eval/eval_results.json` for per-case outputs and `eval/README.md` for the run command.
