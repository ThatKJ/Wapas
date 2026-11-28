# Frozen ground truth

These files are the independent outcome ground truth for the Wapas comparative benchmark and the TS/Python differential suites. Expected values were authored from the rules, not derived from implementation output. They are frozen before optimization and must **never** be edited merely to match observed behaviour. If a parser or engine disagrees, change the implementation.

| Dataset | Path | Cases | SHA-256 |
|---|---|---:|---|
| Development | `engine/test/fixtures/cases.json` | 120 | `4407f1a76663582bf9737785dc41293a1b466e87d35748d577ccab78a9d2a684` |
| Blind holdout | `engine/test/fixtures/holdout.json` | 12 | `8d0b09b74e5d57d59088804d2de2674e5bfb6b3ac6829b9f570fd41f447f71f0` |

The development set is used for implementation work and the 10,000 deterministic invariants. The holdout is opened only after the implementation and prompts/workflows are fixed; it is not used for tuning. The cross-language digest is pinned in `engine/test/TEST_MATRIX.md`.

## Change policy

1. Record the reason for any change in this file and in `docs/HARDENING_REPORT.md`, and update the SHA-256 immediately.
2. Correcting a parser/engine defect requires a code change, not an expectation change (see `voice_05` and `voice_10` in `eval/benchmarks/COMPONENT_ABLATION.md`).
3. Adding a case requires a distinct id, synthetic provenance, and an independent expectation authored before running the implementation.
4. Any benchmark arm that opens the holdout must record the opening time and the digest above.

Verify with:

```sh
shasum -a 256 engine/test/fixtures/cases.json engine/test/fixtures/holdout.json
```
