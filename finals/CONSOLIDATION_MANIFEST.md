# Consolidation manifest · 12 December 2026

Inventory taken at about 17:15 IST. Nothing was deleted, reset, stashed away or force-pushed. Paths under `~` are on Kirtan's Mac.

## Where work lives

| Location | Branch / HEAD | Uncommitted | Unique value | Disposition |
|---|---|---|---|---|
| `~/Hackathons/AWS-IITB` (original) | `main` 5a26967 = `submission/main` | Untracked competition PDF | Problem statement PDF | Becomes the canonical checkout |
| worktree `iodized-quilt-a0a67797` | `finale/recovered-product` (PR #4) | Regenerated test artifacts only | **Strongest code**: Sprint 02–05 | Merge into `main` via PR #4 |
| worktree `accurate-intelligence-90f6f708` | `wapas-final-submission` 5a26967 | `FINALS_PLAYBOOK.md` edit; untracked `finals/DEC10_PODIUM_AUDIT/` (104 KB), `wapas/submission/drive-package/` (35 MB), `.playwright-mcp/` | Dec 10 audit set and Drive package | Backed up; audit files already partly carried into PR #4 |
| worktree `caffeine-integration` | `finale/integration` b52824d (main + PR #3) | 11 source files | Drafted PR #3 review fixes (quota key, IPv6 ports, consent read) and team-name edits | Review fixes carried as a separate commit on `integration/candidate-2026-12-12`; rest superseded by PR #4 |
| worktree `wapas-caffeine-finale` | `finale/caffeine-dec10` 41a7d26 (PR #3 head) | 6 files | Team-name/playbook wording; rest superseded | Backed up |
| worktree `wapas-pair-verification` | detached 44f0b06 | 9 staged files (PR #2 + PR #3 combination test) | Verification scratch | Backed up |
| worktrees `wapas-pr2-verification`, `wapas-pr3-verification` | detached 44f0b06 / 41a7d26 | Test artifacts only | None | Backed up |
| local branch `accurate-intelligence-90f6f708` | 68f6dfe | — | Already an ancestor of `main` | Nothing to recover |
| local branches `iodized-quilt-a0a67797`, `local-initial-checkpoint` | 759465d | — | Original empty commit | Keep |
| `stash@{0}` | on `wapas-final-submission` | 59 artifact files | Screenshot churn only | Keep (not deleted) |
| Tags | `round1-production` 6757d535, `round1-docs` e229332, `pre-main-default` 5a26967 | — | Round 1 reference points | Keep |

GitHub (refreshed 12 Dec): PR #1 (ishan-one8) merged. PR #2 (aryangetsreal) open at 44f0b06. PR #3 (Cyberhet) open at 41a7d26, changes requested. PR #4 (ThatKJ) open. All three open PRs merge without textual conflicts on top of PR #4 (`git merge-tree`).

Production: API Gateway `dev` stage still serves the Round 1 build; `/dev/health` OK on 12 Dec. Deployment config is `wapas/infra/template.yaml` with runbook `wapas/docs/RELEASE_RUNBOOK.md`.

Local services: dev server on 127.0.0.1:8765, started from the PR #4 worktree.

## Backups (all outside Git history, nothing pushed)

- `~/Hackathons/AWS-IITB-backups/2026-12-12/all-refs.bundle`: every branch, tag, stash and checkpoint ref (`git bundle verify` OK).
- `.../patches/<worktree>.full.patch` and `.source.patch`: each worktree's uncommitted diff.
- `.../untracked/`: the Dec 10 audit folder, Drive package, Playwright notes, competition PDF.
- Local refs `refs/checkpoints/2026-12-12/<worktree>`: a commit of each worktree's uncommitted state (`git stash create`), working trees untouched.

## Documentation ownership

| Document | Role |
|---|---|
| `README.md` | Product overview and reproducible setup |
| `CLAUDE.md` | Agent instructions and conventions |
| `finals/DEVELOPMENT_LOG.md` | Current engineering state and handoff |
| `finals/FINALS_PLAYBOOK.md` | Competition execution |
| `finals/AWS_RELEASE_READINESS.md` | The release-readiness checklist and AWS proposal |
| `wapas/docs/ENGINE_CONTRACT.md` | Architecture and engine contract |
| `wapas/engine/rules/packs.json` | Regulatory source registry (versioned rule pack with cited paragraphs per regime) |
| `finals/DEC10_PODIUM_AUDIT/08_BHARAT_IMPACT_STUDY.md` + CSVs | Human-validation kit and dataset |
| `wapas/submission/`, `research/`, other `wapas/docs/*` | Historical Round 1 material; not edited |

## Proposed path to one canonical `main` (needs approval)

1. Merge PR #4 into `main` (merge commit, history kept).
2. In `~/Hackathons/AWS-IITB`: `git pull --ff-only submission main`. Run the app from there.
3. PR #3: ask Het to take the review-fix commit (or approve pushing it to a `review/pr3-fixes` branch for him), fix CloudFront Authorization forwarding, then merge.
4. PR #2: rerun the visual suite twice on the merged base; merge if stable.
5. Only after the canonical checkout is verified and you approve: remove the Paradev worktrees (their contents are in the bundle and patches).
