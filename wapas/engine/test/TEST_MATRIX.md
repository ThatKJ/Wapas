# Engine test matrix

## Scope and inventory

| Item | Count | Location |
| --- | ---: | --- |
| Baseline shared cases (unchanged expectations) | 60 | `engine/test/fixtures/cases.json` |
| Added shared cases | 60 | `engine/test/fixtures/cases.json` |
| Unseen holdout cases | 12 | `engine/test/fixtures/holdout.json` |
| Shared cases total | 120 | run as `shared fixtures` in both suites |
| Deterministic invariant cases | 10,000 | shared generator in `dump_snapshots.ts`, mirrored in `backend/test_engine.py` |
| Simulate checks inside invariant stream | 20 | every 500th case |
| Rolled digests pinned | `assessment=df4bffaa`, `simulate=f5bff3af` | both suites and generated snapshots |

`dump_snapshots.ts` emits `cases`, `holdout`, `_counterfactual`, and `_invariant` to one temporary JSON file. `backend/test_engine.py` compares every fixture and holdout output against it with a full comparator, not a narrow subset. The comparator covers regimes, pathways (ordered list, including duplicate ids), `kind`/`regime`/`status`, amounts and caps, `txnIds`, citations and verification flags, conditions (text, met state, optional cite), notes, deadlines (id, regime, due date, label, cite, state, approximate flag), gaps, trace steps, `engineVersion`, `asOf`, `hypothetical`, and simulate changes. Python `None` is mapped to absent only for `amountPaise`, `liabilityCapPaise`, `note`, `from`, and `to`, mirroring JSON serialization; explicit `null` values such as trace `usedBefore` are compared exactly.

## Invariant generator contract

Both languages use xorshift32 with seed `0xC0FFEE` and identical draw order:

1. `mode(10)`, `fault(4)`, `bankCategory(8)`, `accountType(9)`, `holderType(4)`, `usedChoice(4)`, `txCount(1..3)`.
2. Per transaction: regime mode/date offset, integer paise amount in `1..6,000,000`, alert choice, cross-border flag.
3. Aggregate earliest date and gross paise; draw recovered paise in `0..gross`.
4. Bank report choice, NCRP report choice, acknowledgement choice, `asOf`, response choice/patch.
5. Omit undefined fields; retain explicit `null` where it is a meaningful prior answer.

Each result is canonicalized with sorted object keys, `₹` normalized to `INR`, and `undefined`-equivalent fields mapped to `null`. FNV-1a 32-bit hashes feed a per-index roll string (`index:hash;`); TypeScript uses `Math.imul`, Python masks with `0xffffffff`. The same 10,000-case stream must produce the pinned digests in both languages.

## Axes

| Axis | Cells | Failure it catches | Coverage |
| --- | --- | --- | --- |
| Golden | G01–G39, H01/H06 | Wrong pathway status, amount, cite/note, or deadline for the core 76L/76M/76N/76P/76Q and 2017 para 6/7/9/10 outcomes. | Covered; both regimes and both report paths. |
| Boundary | B01–B30, H02/H04/H07/H08 | Off-by-one calendar windows, inclusive day 5, first minute after close, Sunday/Saturday working-day arithmetic, cutover instant, exact cap thresholds. | Covered; no exhaustive holiday calendar (see gaps). |
| Contradiction | C01–C23, H10/H11 | Missing conflicts/gaps, over-recovery clamping, duplicate ids, invalid amounts, alert/report before transaction, unsupported regime with missing inputs. | Covered. |
| Unknown input | U01–U06, H03/H09 | Unknown bank/account/holder/fault losing normal statuses, unverified citations, missing report or acknowledgement wrongly blocking computation. | Covered. |
| Cross-regime | X01–X04, H12 | Global inputs applied to the wrong regime, cutover split across transactions, cross-border extension leaking into 2017 transactions. | Covered. |
| Expiry | E01–E03 | Mid-2027 expiry handling, last IST second before 2028, first second of unsupported 2028. | Covered at contract boundaries. |
| Cap | K01–K03 | BSBD half-cap, per-transaction Table 1 caps, 2027 sole-proprietor exception applied at the wrong level. | Covered. |
| Partial recovery | P01–P03, H05 | Recovery subtracted after the rate instead of before, sub-rupee rounding, full recovery producing no compensation, recovery below cap. | Covered. |
| Guidance | D01–D03 | Freeze/restoration and ombudsman guidance suppressed when liability is zero, windows are missed, or transactions are empty. | Covered. |
| Regression | R01–R06 | Previously found Python/TypeScript divergences: non-commercial citer suffix, `isWorkingDay(asOf)` on an unreported 2017 window, exact no-report labels/states, guidance condition text, rupee Table 1 note, and R2027 conflicts downgrading a closed window to conditional. | Covered; each pins the exact string/status. |
| Holdout | H01–H12 | Fixture overfitting: same schema and profile shapes, but inputs are not copied into `cases.json`; run as distinctly labelled suites. | Covered; 12 unseen cases. |
| Invariants | 10,000 stream | Integer/nonnegative paise, 2,500,000 cap, recovered ≤ gross, compensation ≤ 85% of net, prohibited wording, mandatory guidance, citation verification/suffix rules, per-transaction regime, repeatability, idempotent and non-mutating `simulate`, no changes for an empty patch, cross-language digest drift. | Covered; digest pins the exact stream. |

## Justified gaps

- Working-day arithmetic follows the encoded rule (weekends plus 2nd/4th Saturdays). Jurisdiction-specific bank holidays are not modelled by the contract, so no fixture asserts them.
- Board-approved policy and waiver outcomes remain conditional/guidance; the engine does not claim an actual bank decision.
- MHA/1930 restoration procedure and ombudsman waiting periods are marked as press-reported or unverified in the contract; tests pin the wording and guidance presence, not first-hand verification.
- Real transaction feeds, malformed dates beyond the defined conflict/gap cases, and transport/UI behavior are outside this engine matrix.
- Random invariants cover the documented generator space, not every mathematical input combination; equality of the rolled digests is the proof that both languages traversed the same space.
