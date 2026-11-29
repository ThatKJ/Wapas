// Generates TypeScript outputs for every shared fixture and every holdout case so
// backend/test_engine.py can assert full Python == TypeScript parity. It also owns
// the deterministic invariant generator/digest used by both test suites.
// Run: node --experimental-strip-types engine/test/dump_snapshots.ts [out.json]
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import raw from "./fixtures/cases.json" with { type: "json" };
import rawHoldout from "./fixtures/holdout.json" with { type: "json" };
import { assess, simulate, type Assessment, type CaseFacts, type CasePatch, type Transaction } from "../src/index.ts";

export interface FixtureSet {
  profiles: Record<string, { asOf: string; facts: CaseFacts }>;
  cases: Array<{
    id: string; profile: string; set?: Record<string, unknown>; asOf?: string;
    expect?: Record<string, unknown>; why?: string;
  }>;
}

export function buildFixture(fixtures: FixtureSet, c: FixtureSet["cases"][number]) {
  const profile = fixtures.profiles[c.profile];
  const { asOf: setAsOf, ...set } = c.set ?? {};
  return {
    facts: { ...profile.facts, ...set } as CaseFacts,
    asOf: setAsOf ?? c.asOf ?? profile.asOf,
  };
}

/* ------------------------------------------------- shared invariant generator */

export const INVARIANT_COUNT = 10_000;
export const INVARIANT_SEED = 0xC0FFEE;
export const SIMULATE_EVERY = 500;
export const FNV_OFFSET = 0x811C9DC5;
const FNV_PRIME = 0x01000193;

class Rng {
  s = INVARIANT_SEED >>> 0;
  next(): number {
    this.s ^= this.s << 13; this.s >>>= 0;
    this.s ^= this.s >>> 17; this.s >>>= 0;
    this.s ^= this.s << 5; this.s >>>= 0;
    return this.s;
  }
  pick(n: number): number { return this.next() % n; }
}

function datePlus(base: string, n: number): string {
  const [y, m, d] = base.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
function at(date: string, hour: number): string {
  return `${date}T${String(hour).padStart(2, "0")}:00:00+05:30`;
}
const FAULTS = ["bank", "third_party", "customer", "unknown"] as const;
const BANKS = ["commercial", "small_finance", "payments", "local_area",
  "regional_rural", "urban_coop", "rural_coop", "unknown"] as const;
const ACCOUNTS = ["bsbd", "savings", "ppi", "current_msme", "current_individual_le25l",
  "credit_card_le5l", "current_other", "credit_card_gt5l", "unknown"] as const;
const HOLDERS = ["individual", "sole_proprietor", "other", "unknown"] as const;

export interface InvariantCase {
  index: number;
  facts: CaseFacts;
  asOf: string;
  patch: CasePatch;
}

function makeCase(index: number, rng: Rng): InvariantCase {
  const mode = rng.pick(10);
  const fault = FAULTS[rng.pick(FAULTS.length)];
  const bankCategory = BANKS[rng.pick(BANKS.length)];
  const accountType = ACCOUNTS[rng.pick(ACCOUNTS.length)];
  const holderType = HOLDERS[rng.pick(HOLDERS.length)];
  const usedChoice = rng.pick(4);
  const txCount = 1 + rng.pick(3);
  const transactions: Transaction[] = [];
  for (let j = 0; j < txCount; j++) {
    let base: string;
    let offset: number;
    if (mode < 4) { base = "2027-01-10"; offset = rng.pick(15); }
    else if (mode < 8) { base = "2026-11-27"; offset = rng.pick(15); }
    else { base = j === 0 ? "2026-12-30" : "2027-01-01"; offset = j === 0 ? rng.pick(2) : rng.pick(5); }
    const occurred = datePlus(base, offset);
    const amountPaise = 1 + rng.pick(6_000_000);
    const alertChoice = rng.pick(3);
    let bankAlertAt: string | undefined;
    if (alertChoice === 1) bankAlertAt = at(datePlus(occurred, rng.pick(4)), 11);
    else if (alertChoice === 2) bankAlertAt = at(datePlus(occurred, 4 + rng.pick(4)), 11);
    const crossBorder = rng.pick(4) === 0;
    transactions.push({ id: `T${j}`, occurredAt: at(occurred, 10), amountPaise, bankAlertAt, crossBorder });
  }
  const earliest = transactions.map(t => t.occurredAt.slice(0, 10)).sort()[0];
  const gross = transactions.reduce((s, t) => s + t.amountPaise, 0);
  const recovered = rng.pick(gross + 1);
  const reportDate = (choice: number): string | undefined => {
    if (choice === 0) return undefined;
    if (choice === 1) return datePlus(earliest, -2);
    if (choice === 2) return datePlus(earliest, rng.pick(7));
    return datePlus(earliest, 7 + rng.pick(5));
  };
  const reportedToBankAt = reportDate(rng.pick(4));
  const reportedToNcrpAt = reportDate(rng.pick(4));
  const ncrpAckNumber = rng.pick(4) < 2 ? "98765432109876" : null;
  const asOf = at(datePlus(earliest, rng.pick(18)), 9);
  const responseChoice = rng.pick(4);
  const bankRespondedAt = reportedToBankAt && responseChoice > 0
    ? at(datePlus(reportedToBankAt, 10 + rng.pick(51)), 12) : undefined;
  const facts: CaseFacts = {
    transactions, bankCategory, accountType, holderType, fault,
    reportedToBankAt, reportedToNcrpAt, ncrpAckNumber, recoveredPaise: recovered,
  };
  // undefined must be absent, not null: the engine distinguishes the two in trace inputs.
  if (usedChoice === 0) facts.compensationUsedBefore = false;
  else if (usedChoice === 1) facts.compensationUsedBefore = true;
  else if (usedChoice === 2) facts.compensationUsedBefore = null;
  if (bankRespondedAt) facts.bankRespondedAt = bankRespondedAt;
  return {
    index, facts, asOf,
    patch: { reportedToBankAt: at(datePlus(reportedToBankAt ?? earliest, 7), 10) },
  };
}

/** One pass over the same 10,000 cases in both languages. */
export function forEachInvariantCase(fn: (c: InvariantCase) => void): void {
  const rng = new Rng();
  for (let i = 0; i < INVARIANT_COUNT; i++) fn(makeCase(i, rng));
}

/* ------------------------------------------------- canonical digest machinery */

export function fnvUpdate(h: number, text: string): number {
  let out = h >>> 0;
  const bytes = new TextEncoder().encode(text);
  for (const b of bytes) { out ^= b; out = Math.imul(out, FNV_PRIME) >>> 0; }
  return out >>> 0;
}
export function fnv1a(text: string): number { return fnvUpdate(FNV_OFFSET, text); }
export function hex32(h: number): string { return (h >>> 0).toString(16).padStart(8, "0"); }
export function rollCase(roll: number, index: number, value: Assessment | Record<string, unknown>): number {
  return fnvUpdate(roll, `${index}:${hex32(fnv1a(canonical(value)))};`);
}
function norm(v: unknown): unknown {
  if (typeof v === "string") return v.replaceAll("₹", "INR");
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v as Record<string, unknown>)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, x]) => [k, norm(x)]));
  }
  return v;
}
/** Pure ASCII canonical form: rupee signs become INR, undefined keys vanish in JSON. */
export function canonical(r: Assessment | Record<string, unknown>): string {
  const changes = (r as Assessment).changes;
  return JSON.stringify(norm({
    ev: r.engineVersion, asOf: r.asOf, hyp: r.hypothetical,
    regimes: r.regimes,
    p: (r.pathways as Assessment["pathways"]).map(p => [
      p.id, p.kind, p.regime, p.status, p.amountPaise ?? null, p.liabilityCapPaise ?? null,
      p.citeVerified, p.cite, p.note ?? null, p.txnIds,
      p.conditions.map(c => [c.text, c.met, c.cite ?? null]),
    ]),
    d: (r.deadlines as Assessment["deadlines"]).map(x => [
      x.id, x.regime, x.dueDate, x.label, x.cite, x.state, x.approximate ?? false,
    ]),
    g: (r.gaps as Assessment["gaps"]).map(g => [g.id, g.severity, g.field ?? null, g.message]),
    t: (r.trace as Assessment["trace"]).map(t => [t.ruleId, t.cite, t.inputs, t.result]),
    ch: changes ? changes.map(c => [c.id, c.field, c.from ?? null, c.to ?? null]) : null,
  }));
}

export interface Digests { assessment: string; simulate: string; count: number; simulateCount: number }
export function invariantDigests(): Digests {
  let assessmentRoll = FNV_OFFSET;
  let simulateRoll = FNV_OFFSET;
  let simulateCount = 0;
  forEachInvariantCase(({ index, facts, asOf, patch }) => {
    assessmentRoll = rollCase(assessmentRoll, index, assess(facts, asOf));
    if (index % SIMULATE_EVERY === 0) {
      simulateRoll = rollCase(simulateRoll, index, simulate(facts, patch, asOf));
      simulateCount++;
    }
  });
  return { assessment: hex32(assessmentRoll), simulate: hex32(simulateRoll),
    count: INVARIANT_COUNT, simulateCount };
}

// Pinned after computing once; both engine.test.ts and backend/test_engine.py assert these.
export const EXPECTED_DIGESTS: Digests = {
  assessment: "d13be19b", simulate: "6990b331", count: INVARIANT_COUNT,
  simulateCount: INVARIANT_COUNT / SIMULATE_EVERY,
};

/* ------------------------------------------------------------- snapshot dump */

function dump(outPath: string): void {
  const fixtures = raw as unknown as FixtureSet;
  const holdout = rawHoldout as unknown as FixtureSet;
  const out: Record<string, unknown> = { cases: {}, holdout: {} };
  for (const c of fixtures.cases) {
    const { facts, asOf } = buildFixture(fixtures, c);
    (out.cases as Record<string, unknown>)[c.id] = assess(facts, asOf);
  }
  for (const c of holdout.cases) {
    const { facts, asOf } = buildFixture(holdout, c);
    (out.holdout as Record<string, unknown>)[c.id] = assess(facts, asOf);
  }
  const base = fixtures.profiles.r27.facts;
  out._counterfactual = simulate({ ...base, fault: "customer" },
    { reportedToBankAt: "2027-01-16T10:00:00+05:30" }, "2027-01-20T09:00:00+05:30");
  out._invariant = invariantDigests();
  writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
  console.log(`wrote ${fixtures.cases.length} fixture, ${holdout.cases.length} holdout snapshots`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  dump(process.argv[2] ?? new URL("./fixtures/ts_snapshots.json", import.meta.url).pathname);
}
