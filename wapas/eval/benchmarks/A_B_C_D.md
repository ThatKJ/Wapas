# Comparative evaluation A/B/C/D — frozen ground truth

This is the **comparative decision-quality benchmark** requested for the prototype. It is distinct from the component ablation in `COMPONENT_ABLATION.md`.

**Ground truth policy:** expected outcomes are authored independently from the implementation and frozen before any optimization. They are never edited to match observed program behaviour. Development cases and the blind holdout are stored separately (`engine/test/fixtures/cases.json` and `engine/test/fixtures/holdout.json`); their SHA-256 digests are recorded in `engine/test/fixtures/FROZEN.md`. The parser-correctness fixes for `voice_05` and `voice_10` changed the **parser**, not the expectations.

**Status:** the AWS account is authenticated, but Bedrock model invocation in `ap-south-1` returned `ValidationException: Operation not allowed` for Nova Lite and Nova Micro, and Titan Text Express is end-of-life. A and B are therefore **NOT EXECUTED** with a real LLM. C is **NOT EXECUTED** because no independent participants are available. D was executed locally on frozen synthetic fixtures only. **No AI accuracy, latency or cost figure is claimed.**

## Arms

| Arm | Definition | Ground truth | Status | Metrics to collect |
|---|---|---|---|---|
| **A** | General-purpose LLM given only the user's case facts and the question, **without** supplied regulations. | Frozen dev cases + blind holdout | **NOT EXECUTED — Bedrock invoke denied in ap-south-1 (`Operation not allowed`)** | exact decision match; monetary result; deadlines; uncertainty handling; citation correctness; recovery pathway match; refusals |
| **B** | **Same LLM** with the relevant **primary RBI regulations** supplied in the prompt (2017 circular paras 9–10; RBC (CB) 3rd Amendment Directions 2026 paras 76K/76Q; plus the applicable compensation provisions). | Frozen dev cases + blind holdout | **NOT EXECUTED — same Bedrock access blocker as A** | identical metrics to A, plus citation-grounding rate and unsupported-claim rate |
| **C** | **Manual workflow** using official guidance only: a person follows the RBI documents and produces the same decision sheet, with no Wapas code and no model. | Frozen dev cases + blind holdout | **DEFINED — NOT EXECUTED** (no independent human operators available) | identical metrics to A/B; operator time; inter-operator agreement |
| **D** | **Wapas**: deterministic rules and user-confirmed fields; no model in the decision path. Screenshot/voice helpers only propose fields and are optional. | Frozen dev cases + blind holdout | **EXECUTED LOCALLY** on synthetic fixtures: TS/Python differential, fixture and invariant suites; see `engine/test/TEST_MATRIX.md`. Not an accuracy claim about real cases or AWS services. | identical metrics to A/B/C; deterministic repeatability; TS/Python parity |

## Comparison protocol (to run only when A/B/C are authorized)

1. Use the frozen dev set for prompt/workflow development; open the blind holdout **once**, after all prompts and workflows are fixed, and record the opening time and digest.
2. For each case, score: monetary result (paise), each deadline date, stated uncertainty, each regulatory citation, and each recovery pathway. A case counts as correct only when **all** of those fields match the frozen expectation.
3. Record raw model/workflow outputs, model IDs and versions, request IDs, timestamps, account alias/region and costs. Never substitute a local parser result for an LLM arm.
4. Report A and B together to measure the effect of supplying regulations; report C as the human baseline; report D separately as a deterministic system, not as a model comparison.

## Reproducible inputs

- `eval/benchmarks/cases.json` — dataset inventory and input SHA-256 hashes (regenerated after each frozen-input change).
- `engine/test/fixtures/cases.json` — frozen development ground truth.
- `engine/test/fixtures/holdout.json` — frozen blind holdout, not used for tuning.
- `eval/synthetic_extraction_dataset/`, `eval/synthetic_voice_dataset/` — synthetic inputs for the **separate** component ablation only; they are not decision-quality ground truth.

## Reporting rules

- Every AWS/LLM-dependent row stays **NOT EXECUTED** until that service is actually exercised and the evidence is retained. Current blocker: Bedrock invoke denied in `ap-south-1`; see `artifacts/aws_integration_attempts.json`.
- Do not fabricate latency, cost, accuracy or speedup numbers.
- Local numbers are labelled by what they actually measure; see `eval/README.md`.
