# Wapas verification entry points

All commands run from `wapas/`. No AWS service is contacted by any of them.
`npm install` supplies the local `tsc` used by `npm run typecheck`; on this
machine it is available via `PATH=/private/var/folders/13/0k9vbdm12j5g2c8nbk74y2s40000gn/T/opencode/tsc/node_modules/.bin:$PATH`.

```sh
# Complete local verification (engine + bank reply + API + built assets + infra,
# TypeScript typecheck, real-browser journey, rendered UI audit, synthetic eval)
npm run verify:all
```

Individual suites:

```sh
npm run test              # TS fixtures + Python parity + holdout + 10k invariants
npm run test:bank-reply   # 13 bank-reply fixtures + TS/Python differential
npm run test:api          # API/security router tests
npm run typecheck
npm run validate:infra    # offline CloudFormation structure/cycle checks
npm run test:browser      # real Chromium journey, desktop + mobile, screenshots
npm run test:ui           # contrast, typography, touch targets, overflow, states
npm run test:eval         # synthetic structured-proposal / transcript parsing
```

## Evidence outputs

- `artifacts/browser_report.json` and `artifacts/screenshots/`
- `artifacts/ui_audit.json`
- `eval/eval_results.json`
- `eval/benchmarks/A_B_C_D.md` (comparative decision benchmark; LLM/AWS arms NOT EXECUTED)
- `eval/benchmarks/COMPONENT_ABLATION.md` (separate local component ablation)

`sam validate`, `cfn-lint` and `aws cloudformation validate-template` are not
available/authorised here; see `docs/AWS_READINESS.md`.
