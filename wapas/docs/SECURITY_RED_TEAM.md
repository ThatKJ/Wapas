# Wapas security red-team report

Checkpoint: `7311f94` · Preview: `http://127.0.0.1:8765/` · Evidence: `wapas/artifacts/security_redteam.json`

Final instruction was to stop code changes and finalize, so **no production fix was applied**. The harness and evidence are complete; the failures below are the live findings in the current tree.

## Findings by severity

### High — stored HTML injection / XSS through source labels
- **Where:** `wapas/web/workspace.js` lines 968 and 1038 (`class="ws-src src-${x}"`).
- **Reachability:** `restoreModel()` in `wapas/engine/src/workspace.ts` copies `ws.provenance` / candidates without validating source values. A write-scope helper can PATCH arbitrary `ws` into a case. A value such as `x"><img src=x onerror=...>` breaks out of the class attribute.
- **Evidence:** isolated real-Chromium probe produced one injected `img[src="x"]` node in the evidence module. The automated check is recorded as not passed because the `onerror` flag was sampled before the handler fired.
- **Status:** unfixed (finalization instruction).

### Medium — unauthenticated Lambda handler bypasses the body size cap
- **Where:** `wapas/backend/app.py` `handle_event()` (line ~614). The local `Handler` enforces `MAX_BODY` (413), but direct API Gateway events do not.
- **Evidence:** `api.handle_event_body_cap` — body of `MAX_BODY + 16` returned **200**, expected 413.
- **Status:** unfixed.

### Medium — concurrent PATCHes lose updates / can undo helper revocation
- **Where:** `wapas/backend/app.py` PATCH path (line ~378) reloads the whole case, mutates `facts`, then saves; no per-case serialization.
- **Evidence:** `api.concurrent_patch_no_lost_update` — two PATCHes both returned 200, but only one top-level update survived.
- **Status:** unfixed.

### Medium — corrupted case state is accepted and rendered
- **Where:** `wapas/engine/src/workspace.ts` `restoreModel()` (lines ~678-689) only checks `v` and `Array.isArray`.
- **Evidence:** `browser.corrupted_case_state_graceful` — a case with `candidates:[null]`, `files:[{name:"x.png"}]`, `bankReplies:[{text:42}]`, string/array maps and `synthetic:"yes"` was restored and rendered instead of rejected. No page error was observed, but malformed state is retained.
- **Status:** unfixed.

### Low — model-output confidence accepts booleans
- **Where:** `wapas/backend/extract.py` `validate()` (line ~41) treats `True` as `1.0`.
- **Evidence:** `extract.strict_shape` failed on that assertion. Strings are still length-limited and warnings capped, so impact is limited to an inflated confidence score.
- **Status:** unfixed.

### Low — unrecognized URL fragments are not cleared
- **Where:** `wapas/web/app.js` `initHelper()` (line ~1083) returns early when no `helper` parameter is present, leaving e.g. `#token=...` in the address bar.
- **Evidence:** `browser.owner_token_fragment_ignored` failed only on fragment clearing; the token was **not** trusted for auth and did not appear in page text.
- **Status:** unfixed.

## Controls that passed

- Bearer-only auth; query-string tokens rejected.
- Read-only helper scope: GET 200, PATCH 403, helper-admin 403.
- Write helper scope: PATCH 200, helper-admin 403.
- Invite stays in the URL fragment; wrong invite rejected; revoked helper token rejected; revoked link banner shown in Chromium.
- Cross-case evidence isolation; upload MIME/kind and 2 MB size limits.
- Evidence text, bank reply text, file names and pending-evidence text are escaped; no injected nodes in that probe.
- Legitimate provenance (`text`) still renders a source chip.

## Files changed

- `wapas/tests/security_redteam.py` (new harness; API + real-Chromium checks)
- `wapas/artifacts/security_redteam.json` (machine-readable evidence; final run)
- `wapas/docs/SECURITY_RED_TEAM.md` (this report)

No other path was touched. In particular, `research/RUN_STATE.md`, `package.json`, staged `wapas/backend/public/*`, and all other test/doc files are unchanged. The browser harness injected edited `web/*` sources through Playwright routes because the preview process serves staged assets.

## Tests run

- `python3 tests/security_redteam.py baseline` — recorded baseline failures.
- `python3 tests/security_redteam.py fixed` — final run: **13/19 passed** (exit code 1). Failed IDs: `api.handle_event_body_cap`, `api.concurrent_patch_no_lost_update`, `extract.strict_shape`, `browser.helper_readonly_and_fragment_cleared`, `browser.owner_token_fragment_ignored`, `browser.corrupted_case_state_graceful`.
- The helper-link browser check also failed because the harness consumed the single-use invite in Python before opening it in Chromium; helper scope/revocation is still covered by the passing API checks.
- `npm run test:api` and `npm run typecheck` were not run in the final window; no source files were changed, so those suites were not needed to validate this report.

## Residual risks

- All findings above remain live in the current tree.
- No CSP is set; the Tesseract CDN dependency was left untouched to avoid breaking OCR.
- DynamoDB write atomicity for concurrent PATCHes is not addressed; the local in-process case store is the only state exercised here.
- Browser coverage depends on route interception; the staged `backend/public` assets still contain the pre-red-team frontend.

## Update 2026-11-29: concurrency

- Every case save goes through `_save_case` as a compare-and-set on a `version` counter. In DynamoDB this is a `put_item` with a `ConditionExpression` (`#v = :expected`; for records written before versioning, `attribute_exists(case_id) AND attribute_not_exists(#v)`; on create, `attribute_not_exists(case_id)`). Locally a process lock gives the same check.
- PATCH is a field merge. On a conflict it reloads and re-applies, up to 5 times, then returns 409. Other writers (helpers, uploads, extract, transcripts) return 409 instead of overwriting.
- Verified: `security_redteam.py fixed` 19/19, with no process lock around PATCH, so the concurrency check exercises the conflict-and-retry path. `test_api.py` covers stale writes, legacy records, deleted-case resurrection and retry exhaustion, using a fake table that evaluates the exact condition strings.
- **Not verified:** behaviour against real DynamoDB or across separate Lambda execution environments. The conditional-write semantics are DynamoDB's documented behaviour, but no deployed concurrency test has been run. AI usage counters are separate atomic `ADD` updates and do not bump `version`.
