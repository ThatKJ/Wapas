// Generates TypeScript engine outputs for every fixture so backend/test_engine.py
// can assert Python == TypeScript. Run: node --experimental-strip-types engine/test/dump_snapshots.ts
import { writeFileSync } from "node:fs";
import raw from "./fixtures/cases.json" with { type: "json" };
import { assess, simulate, type CaseFacts } from "../src/index.ts";

const fixtures = raw as unknown as {
  profiles: Record<string, { asOf: string; facts: CaseFacts }>;
  cases: Array<{ id: string; profile: string; set?: Record<string, unknown>; asOf?: string }>;
};
const out: Record<string, unknown> = {};
for (const c of fixtures.cases) {
  const profile = fixtures.profiles[c.profile];
  const { asOf: setAsOf, ...set } = c.set ?? {};
  const asOf = setAsOf ?? c.asOf ?? profile.asOf;
  out[c.id] = assess({ ...profile.facts, ...set } as CaseFacts, asOf);
}
const base = fixtures.profiles.r27.facts;
out._counterfactual = simulate({ ...base, fault: "customer" },
  { reportedToBankAt: "2027-01-16T10:00:00+05:30" }, "2027-01-20T09:00:00+05:30");
const outPath = process.argv[2] ?? new URL("./fixtures/ts_snapshots.json", import.meta.url).pathname;
writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${Object.keys(out).length} snapshots`);
