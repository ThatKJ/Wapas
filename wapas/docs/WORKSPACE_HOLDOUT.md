# Workspace holdout validation (checkpoint `7311f94`)

Independent adversarial validation of the workspace layer in `engine/src/workspace.ts`. This is a **holdout**: expectations were authored from written rules before any expectation was checked against execution. The implementation was not modified during expectation authoring; the post-fix status below records the later integration changes.

## Scope and files

| Path | Role |
|---|---|
| `engine/test/fixtures/workspace_holdout.json` | Hand-written cases, inputs, expected values, per-case rule justification |
| `engine/test/workspace_holdout.test.ts` | Node test runner harness; projects real outputs into the fixture's expectation shape |
| `docs/WORKSPACE_HOLDOUT.md` | This document |

During holdout authoring no other paths were written (`research/RUN_STATE.md`, `package.json`, `web/*`, `backend/*`, existing tests and `engine/src/*` were read only or untouched). In the later integration, `engine/src/workspace.ts` and this document were updated; the fixture and harness were not changed.

## Methodology

1. Read `engine/src/workspace.ts`, `engine/src/types.ts`, `engine/src/index.ts`, `engine/rules/packs.json` and `docs/ENGINE_CONTRACT.md` as **specification text**.
2. Wrote 27 fresh cases and their expected values into the fixture, each with a `justification` string citing the applicable written rule. No case value was obtained by running the engine or an existing test.
3. Wrote a projection-only harness: each case calls the relevant public workspace function, projects the result into the fixture's shape, and `assert.deepEqual`s it against the hand-written expectation. The harness contains no expected values of its own.
4. Ran the harness. On the first run, 7 cases failed. Each failure was re-checked against the written rule rather than against code:
   - **4 were author errors and were corrected in the fixture** (still rule-derived): WH01 omitted the `amount` impact that necessarily accompanies a `status+amount` pathway change; WH03 expected an absent compensation amount where the contract's zero floor gives `0` paise; WH04 used a "duplicate" id with an extra `UPI` prefix that does not normalise to the original reference; WH25 omitted the `R2027.post_report_reversal` pathway that the contract creates when the shifted instant falls after the bank report.
   - **3 remained as justified failing holdouts** (WH22, WH26, WH27) and were documented below. None was "fixed" by editing the fixture or its expectations.
5. Re-ran the harness at that checkpoint: **27 cases, 24 pass, 3 fail**.
6. After integration by other workstreams (D1/WH22 in `index.ts`/`backend/engine.py`) and the workspace-engine fixes (D2/WH26 and D3/WH27 in `workspace.ts`), re-ran both workspace suites. Final result: **27/27 holdout cases pass; 19/19 existing workspace tests pass**.

## Provenance of expected values

| Rule text | What it fixed in the holdout |
|---|---|
| `docs/ENGINE_CONTRACT.md` § Regime selection | 2026-12-31 → R2017, 2027-01-01 → R2027, mixed case, regime-crossing dispute (WH09–WH11, WH25) |
| `docs/ENGINE_CONTRACT.md` § Calendar arithmetic and deadlines | 5 calendar days for 76M/76T, +45 bank response, early-report conflicts (WH01, WH06, WH25) |
| `docs/ENGINE_CONTRACT.md` § Money | `floor(85 × net / 100)`, net floored at 0, `recoveredPaise` subtraction, per-transaction caps (WH03, WH05, WH07, WH27) |
| `docs/ENGINE_CONTRACT.md` § Pathway IDs and decision rules | conditional statuses for unknown facts, post-report reversal, bank waiver and never-“nothing can be done” guidance (WH09–WH11, WH22) |
| `docs/ENGINE_CONTRACT.md` § Gap IDs, § Counterfactuals | missing/conflict/invalid gap ids, conditional-not-throw, `base` never mutated (WH22–WH24, WH12–WH13) |
| `engine/src/types.ts` | integer paise, instants with offset, 14-digit acknowledgement, status vocabulary (WH23, WH24, WH26, WH27) |
| `engine/rules/packs.json` | 2017/2027 windows, response deadlines, compensation cap and eligibility (WH01, WH05, WH09, WH10) |
| `engine/src/workspace.ts` documented invariants | impact ranking and `blocksDocuments`, emergency reporting never blocked, history snapshots and 15-entry limit, twin isolation, citation verification limited to commercial banks (WH01–WH02, WH14–WH21) |

## Coverage

| Requested area | Cases |
|---|---|
| Multiple simultaneous contradictions | WH01 (amount + deadline + pathway + information, corroborating source), WH25 (regime-crossing dispute) |
| Financial aggregation errors | WH03 (recovery > loss), WH27 (invalid amount in group total, probe) |
| Partial refunds | WH05 (85% of net), WH06 (balance claim), WH07 (draft discloses outstanding), WH08 (full recovery) |
| Duplicate transactions | WH04 (normalised-reference rejection, two-minute heuristic, no double count) |
| Current vs future regimes | WH09 (pre-2027, labelled), WH10 (post-cutover, labelled), WH11 (mixed), WH12 (whole-year shift), WH25 |
| Assessment history | WH14 (15-entry cap, snapshot isolation) |
| Strategy dependencies | WH06, WH08, WH15, WH16, WH17 |
| Appeal correctness | WH18–WH21 (citation verification, gating, disputed-value handling) |
| Hypothetical state isolation | WH02, WH12, WH13, WH26 |
| Missing and malformed facts | WH22, WH23, WH24 |

By category: contradictions 2, resolve 1, investigate 4, strategy 5, draft 5, twin 3, history 1, regime 3, audit 2, storage 1.

## Results

Commands (Node `v26.5.0`):

```
cd wapas/engine && node --test --experimental-strip-types test/workspace_holdout.test.ts
cd wapas/engine && node --test --experimental-strip-types test/workspace.test.ts
cd wapas && npm run typecheck
```

Initial holdout run (checkpoint `7311f94`): `tests 27 / pass 24 / fail 3`.
After the D1 integration, before the workspace-engine fixes: `tests 27 / pass 25 / fail 2` (WH22 passing; WH26 and WH27 failing).

**Final run after all fixes:**

| Command | Result |
|---|---|
| `node --test --experimental-strip-types test/workspace_holdout.test.ts` (from `wapas/engine`) | `tests 27 / pass 27 / fail 0` |
| `node --test --experimental-strip-types test/workspace.test.ts` (from `wapas/engine`) | `tests 19 / pass 19 / fail 0` |
| `npm run typecheck` (from `wapas`) | `tsc -p engine --noEmit` completed with no output and exit code 0 |

All 27 holdout cases now pass, including WH22, WH26 and WH27. D1/WH22 was fixed in `engine/src/index.ts` and mirrored in `backend/engine.py` by forcing every computed fault-unknown branch to `conditional`; the pinned 10,000-case digests were re-confirmed in TS and Python.

## Defect register

### D1 — WH22: fault-unknown third-party branch is `window_closed`, not `conditional`

- **Rule**: `docs/ENGINE_CONTRACT.md` line 70 — “fault = unknown: emit the branches for bank, third_party and customer as applicable, **each conditional** with condition ‘Fault classification (the bank decides, 76K)’ `met: null`”. The case also carries `gap missing.fault` and no bank report, so no definitive window has been established against an unclassified fault.
- **Repro**: `p27_unreported` facts, patched to `bankCategory/accountType/holderType/fault = "unknown"` and `compensationUsedBefore = null`; `asOf = 2027-01-22T09:00:00+05:30`; call `assess(facts, asOf)` (as surfaced by the `audit` projection).
- **Expected**: `R2027.zero_liability.third_party.status === "conditional"`.
- **Observed**: `"window_closed"`; all other gaps, readiness flags and pathway statuses in the case match.
- **Likely location**: `engine/src/index.ts`, `buildR2027` `addBranches` (~lines 307–324): for `fault === "unknown"` the local `a()` only downgrades `"likely"` to `"conditional"`; a computed `"window_closed"` passes through. `buildR2017` has the analogous `alwaysConditional` pattern (~lines 207–233), so the same deviation may affect R2017 cases with a missed window.
- **Impact**: the UI can tell a user whose fault is unclassified that the zero-liability route is definitively closed, contradicting the contract's “bank decides” caveat and “never a definitive nothing can be done” rule.
- **Status: FIXED (lead).** `buildR2027.addBranches` now maps `likely`, `window_closed` and `not_applicable` to `conditional` when `fault === "unknown"`, preserving `guidance` and `unsupported`. The same rule is mirrored in `backend/engine.py`; TS 136/136 and Python 8/8 pass with re-pinned digests `d13be19b` / `6990b331`. This influenced 740/10,000 deterministic invariant cases, each a fault-unknown case whose branch status is now rule-correct.

### D2 — WH26 [PROBE]: `twinFacts` emits an unparseable instant for a date-only report

- **Rule**: `engine/src/types.ts` line 3 — instant fields are ISO-8601 strings with an offset; `engine/src/workspace.ts` `setField` documents that a date-only value keeps the existing time of day or 12:00 IST. A twin control must therefore preserve a parseable instant.
- **Repro**: `p27_customer` facts with `reportedToBankAt = "2027-01-12"` (date-only); `twinFacts(facts, { bankReportDay: 3 }, "2027-01-22T09:00:00+05:30")`.
- **Expected**: `reportedToBankAt = "2027-01-13T12:00:00+05:30"` (earliest txn 10 Jan + 3 days; fallback time 12:00), `Date.parse` finite, `dayOffset = 3`.
- **Observed**: `reportedToBankAt = "2027-01-13T:00+05:30"`, `Date.parse` → `NaN`, `dayOffset` → `NaN`.
- **Likely location**: `engine/src/workspace.ts` `atDay` (~lines 498–504): `normalize("reportedToBankAt", existing).slice(11, 16)` returns `""` for a date-only `existing`, so the template produces `T:00`. Fix should mirror `setField`'s fallback rather than assume an instant.
- **Impact**: hypothetical timelines built from evidence-derived date-only timestamps silently produce invalid instants; downstream `assess()` treats an unparseable but truthy report date as present while its deadlines cannot be computed.
- **Status: FIXED (workspace engine).** `atDay()` now uses the deterministic `12:00` midday fallback when the existing report value is date-only, while full timestamps keep their normalized time. WH26 passes with `reportedToBankAt = "2027-01-13T12:00:00+05:30"`, finite `Date.parse` and `dayBank = 3`.

### D3 — WH27 [PROBE]: `investigate` group totals aggregate invalid amounts

- **Rule**: `engine/src/types.ts` line 31 — `amountPaise > 0` and integer; `docs/ENGINE_CONTRACT.md` § Gap IDs makes `invalid.amount` conditional rather than throwing. The investigation's overall total already excludes invalid amounts, so group totals must not disagree with it.
- **Repro**: `p17_customer` plus a second transaction `{ id: "WHREF20261126B", occurredAt: "2026-11-26T19:12:00+05:30", amountPaise: -500 }`, `txnMeta` group `B`; `investigate(model, assess(model.facts, "2026-11-29T09:00:00+05:30"))`.
- **Expected**: `groups` B `totalPaise = 0`, overall `totalPaise = 1,000,000`.
- **Observed**: group B `totalPaise = -500`; overall total is correctly `1,000,000`.
- **Likely location**: `engine/src/workspace.ts` `investigate` (~lines 330 and 337): `amount(id)` returns the raw `amountPaise`, while `totalPaise` at line 331 applies the `Number.isInteger && > 0` guard. Reuse the same guard in `amount(id)`.
- **Impact**: group summaries can show negative exposure that does not reconcile with the case total, misleading the financial aggregation view.
- **Status: FIXED (workspace engine).** `investigate()` now applies one shared validity predicate (positive integer paise, matching the engine's `invalid.amount` rule) to both the overall total and each group's `amount(id)` lookup. WH27 passes with group B `totalPaise = 0` and overall `totalPaise = 1,000,000`.

## Additional workspace-engine hardening

`restoreModel()` now rejects malformed stored `ws` payloads (wrong field types, non-array/non-object maps or lists, invalid candidate/source values, and `__proto__`/`constructor`/`prototype` keys) while still accepting legitimate `toStored()`/`restoreModel()` round-trips, direct pre-serialization `toStored()` output, unknown extra keys, and demo-model shapes. This is a defensive change to the same owned file; **no security-harness result is asserted here** — that harness was not run for this update.

## Notes for the lead

- All three original failures were retained deliberately; none is an implementation-derived expectation. The fixture and harness were not edited to match code.
- D1 is an engine (`index.ts`) deviation surfaced through a workspace holdout, not a `workspace.ts` defect; D2 and D3 are `workspace.ts` defects.
- Re-run after any fix with the commands in Results; the final harness result is 27/27.
