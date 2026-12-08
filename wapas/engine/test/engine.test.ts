// Shared fixture suite. cases.json and holdout.json are also consumed by
// backend/test_engine.py. Run with:
//   node --test --experimental-strip-types engine/test/engine.test.ts
import test, { describe } from "node:test";
import assert from "node:assert/strict";
import rawCases from "./fixtures/cases.json" with { type: "json" };
import rawHoldout from "./fixtures/holdout.json" with { type: "json" };
import { assess, simulate, type Assessment, type CaseFacts } from "../src/index.ts";
import {
  FNV_OFFSET, canonical, EXPECTED_DIGESTS, forEachInvariantCase, hex32, rollCase,
  SIMULATE_EVERY, INVARIANT_COUNT,
} from "./dump_snapshots.ts";

type CondExpect = { t: string; m: boolean | null; c?: string };
type PathExpect = {
  k?: string; r?: string | null; s?: string; a?: number | null; cap?: number | null;
  tx?: string[]; cite?: string; cv?: boolean; cond?: CondExpect[]; note?: string | null;
};
type Expect = {
  px?: string[];
  p?: Record<string, PathExpect>;
  // Ordered form used for generated cases: duplicate pathway ids are legal (C17).
  pa?: PathExpect[];
  dx?: string[];
  d?: Record<string, { due?: string; state?: string; label?: string; cite?: string; approx?: boolean }>;
  g?: string[]; gx?: string[]; no?: string[]; cv?: boolean; allGuidance?: boolean;
};
type Case = {
  id: string; cat: string; profile: string; cite: string; why?: string;
  set?: Partial<CaseFacts> & { asOf?: string }; asOf?: string; expect: Expect;
};
type FixtureFile = {
  profiles: Record<string, { asOf: string; facts: CaseFacts }>;
  cases: Case[];
};

const fixtures = rawCases as unknown as FixtureFile;
const holdout = rawHoldout as unknown as FixtureFile;
const PROHIBITED = /will get|guarantee|पक्का|निश्चित रूप से पैसे/i;

function buildCase(file: FixtureFile, c: Case) {
  const profile = file.profiles[c.profile];
  const { asOf: setAsOf, ...set } = c.set ?? {};
  return {
    facts: { ...profile.facts, ...set } as CaseFacts,
    asOf: setAsOf ?? c.asOf ?? profile.asOf,
  };
}

function assertPath(label: string, p: Assessment["pathways"][number], exp: PathExpect): void {
  if (exp.k !== undefined) assert.equal(p.kind, exp.k, `${label} kind`);
  if (exp.r !== undefined) assert.equal(p.regime, exp.r, `${label} regime`);
  if (exp.s !== undefined) assert.equal(p.status, exp.s, `${label} status`);
  if (exp.a !== undefined) assert.equal(p.amountPaise ?? undefined, exp.a ?? undefined, `${label} amount`);
  if (exp.cap !== undefined) assert.equal(p.liabilityCapPaise ?? undefined, exp.cap ?? undefined, `${label} cap`);
  if (exp.tx !== undefined) assert.deepEqual(p.txnIds, exp.tx, `${label} txnIds`);
  if (exp.cite !== undefined) assert.equal(p.cite, exp.cite, `${label} cite`);
  if (exp.cv !== undefined) assert.equal(p.citeVerified, exp.cv, `${label} citeVerified`);
  if (exp.note !== undefined) assert.equal(p.note ?? undefined, exp.note ?? undefined, `${label} note`);
  if (exp.cond !== undefined) {
    assert.deepEqual(p.conditions.map(c => ({ t: c.text, m: c.met, ...(c.cite ? { c: c.cite } : {}) })),
      exp.cond, `${label} conditions`);
  }
}

function assertExpect(label: string, e: Expect, r: Assessment): void {
  if (e.px) assert.deepEqual(r.pathways.map(x => x.id), e.px, `${label}: pathway ids`);
  for (const [id, exp] of Object.entries(e.p ?? {})) {
    const p = r.pathways.find(x => x.id === id);
    assert.ok(p, `${label}: missing pathway ${id}`);
    assertPath(`${label}: ${id}`, p, exp);
  }
  if (e.pa) {
    assert.equal(r.pathways.length, e.pa.length, `${label}: pathway count`);
    e.pa.forEach((exp, i) => assertPath(`${label}: pathway#${i}`, r.pathways[i], exp));
  }
  if (e.dx) assert.deepEqual(r.deadlines.map(x => x.id), e.dx, `${label}: deadline ids`);
  for (const [id, exp] of Object.entries(e.d ?? {})) {
    const d = r.deadlines.find(x => x.id === id);
    assert.ok(d, `${label}: missing deadline ${id}`);
    if (exp.due !== undefined) assert.equal(d.dueDate, exp.due, `${label}: ${id} due date`);
    if (exp.state !== undefined) assert.equal(d.state, exp.state, `${label}: ${id} state`);
    if (exp.label !== undefined) assert.equal(d.label, exp.label, `${label}: ${id} label`);
    if (exp.cite !== undefined) assert.equal(d.cite, exp.cite, `${label}: ${id} cite`);
    if (exp.approx !== undefined) assert.equal(Boolean(d.approximate), exp.approx, `${label}: ${id} approximate`);
  }
  const gapIds = r.gaps.map(g => g.id);
  for (const id of e.g ?? []) assert.ok(gapIds.includes(id), `${label}: missing gap ${id}`);
  if (e.gx) assert.deepEqual([...gapIds].sort(), [...e.gx].sort(), `${label}: gap ids`);
  if (e.cv !== undefined) {
    for (const p of r.pathways.filter(x => x.regime)) {
      assert.equal(p.citeVerified, e.cv, `${label}: ${p.id} citeVerified`);
    }
  }
  if (e.allGuidance) {
    for (const id of ["freeze_restoration", "ombudsman"]) {
      assert.ok(r.pathways.some(x => x.id === id && x.status === "guidance"), `${label}: missing ${id}`);
    }
  }
  if (e.no) {
    const text = [
      ...r.pathways.flatMap(p => [p.note ?? "", ...p.conditions.map(c => c.text)]),
      ...r.deadlines.map(d => d.label),
      ...r.gaps.map(g => g.message),
    ].join(" ").toLowerCase();
    for (const word of e.no) assert.ok(!text.includes(word.toLowerCase()), `${label}: prohibited wording ${word}`);
  }
}

function assertWording(file: FixtureFile, label: string, c: Case): void {
  const { facts, asOf } = buildCase(file, c);
  const r = assess(facts, asOf);
  const text = r.pathways.map(p => `${p.note ?? ""} ${p.conditions.map(x => x.text).join(" ")}`).join(" ");
  assert.ok(!PROHIBITED.test(text), `${label}/${c.id}: prohibited wording`);
}

describe("shared fixtures", () => {
  for (const c of fixtures.cases) {
    test(`${c.id} [${c.cat}] ${c.cite}`, () => {
      const { facts, asOf } = buildCase(fixtures, c);
      assertExpect(c.id, c.expect, assess(facts, asOf));
    });
  }
});

describe("holdout fixtures", () => {
  for (const c of holdout.cases) {
    test(`holdout/${c.id} [${c.cat}] ${c.cite}`, () => {
      const { facts, asOf } = buildCase(holdout, c);
      assertExpect(`holdout/${c.id}`, c.expect, assess(facts, asOf));
    });
  }
});

// The first 60 shared cases are the baseline fixtures and keep their original
// shape; every case added for this hardening pass must explain its purpose.
test("new shared cases and all holdout cases record why", () => {
  assert.ok(fixtures.cases.length > 60, "expected added shared cases");
  for (const c of fixtures.cases.slice(60)) assert.ok(c.why, `${c.id}: missing why`);
  for (const c of holdout.cases) assert.ok(c.why, `holdout/${c.id}: missing why`);
});

test("Counterfactual: dragging the bank report from day 2 to day 6 removes compensation", () => {
  const base: CaseFacts = { ...fixtures.profiles.r27.facts, fault: "customer" };
  const sim = simulate(base, { reportedToBankAt: "2027-01-16T10:00:00+05:30" }, "2027-01-20T09:00:00+05:30");
  assert.equal(sim.hypothetical, true);
  assert.ok(sim.changes?.some(x => x.id === "R2027.compensation" && x.field === "amountPaise" && x.to === undefined));
  assert.equal(base.reportedToBankAt, "2027-01-11T10:00:00+05:30", "base facts must not be mutated");
});

test("Wording guardrails: no promise of money and guidance always present", () => {
  for (const c of fixtures.cases) assertWording(fixtures, "case", c);
  for (const c of holdout.cases) assertWording(holdout, "holdout", c);
});

function assertInvariants(index: number, facts: CaseFacts, r: Assessment): void {
  const label = `invariant ${index}`;
  const gross = facts.transactions.reduce((s, t) => s + (Number.isInteger(t.amountPaise) ? t.amountPaise : 0), 0);
  assert.ok((facts.recoveredPaise ?? 0) <= gross, `${label}: recovered exceeds generated gross`);

  for (const p of r.pathways) {
    for (const amount of [p.amountPaise, p.liabilityCapPaise]) {
      if (amount === undefined) continue;
      assert.ok(Number.isInteger(amount) && amount >= 0, `${label}: ${p.id} non-integer/negative paise`);
    }
    if (p.kind === "compensation" && p.amountPaise !== undefined) {
      assert.ok(p.amountPaise <= 2_500_000, `${label}: compensation cap exceeded`);
      const net = Math.max(0, gross - (facts.recoveredPaise ?? 0));
      assert.ok(p.amountPaise <= Math.floor((net * 85) / 100), `${label}: compensation above 85% of net`);
    }
    if (p.kind === "limited_liability" && p.liabilityCapPaise !== undefined) {
      assert.ok(p.liabilityCapPaise <= 2_500_000, `${label}: Table 1 cap exceeded`);
    }
    assert.ok(p.cite.length > 0, `${label}: ${p.id} missing citation`);
    if (p.regime) {
      assert.equal(p.citeVerified, facts.bankCategory === "commercial", `${label}: ${p.id} citation verification`);
    } else {
      assert.equal(p.citeVerified, true, `${label}: ${p.id} guidance citation verification`);
    }
    // Unknown bank categories keep the fallback wording plus a gap; only a
    // known non-commercial bank gets the rule-key suffix.
    if (p.regime === "R2027" && !["commercial", "unknown"].includes(facts.bankCategory)) {
      assert.ok(p.cite.includes("paragraph numbering per your bank type's directions"),
        `${label}: ${p.id} missing non-commercial rule-key citation`);
    }
  }

  for (const d of r.deadlines) {
    assert.ok(d.cite.length > 0 && d.label.length > 0, `${label}: ${d.id} missing citation/label`);
    assert.ok(["upcoming", "met", "missed", "pending_event"].includes(d.state), `${label}: ${d.id} bad state`);
    if (d.regime === "R2017" && ["R2017.report_bank", "R2017.limited_window"].includes(d.id)) {
      assert.equal(d.approximate, true, `${label}: ${d.id} must be approximate`);
    }
    if (d.id === "R2017.shadow_reversal") {
      assert.equal(d.approximate, d.dueDate.length > 0 ? true : undefined,
        `${label}: R2017.shadow_reversal approximate flag must follow a real report date`);
    }
    if (d.regime === "R2027") assert.equal(d.approximate, undefined, `${label}: ${d.id} must not be approximate`);
  }

  for (const t of facts.transactions) {
    const expected = t.occurredAt.slice(0, 10) < "2027-01-01" ? "R2017" : "R2027";
    assert.equal(r.regimes.find(x => x.txnId === t.id)?.regime, expected, `${label}: ${t.id} regime`);
  }

  for (const id of ["freeze_restoration", "ombudsman"]) {
    assert.ok(r.pathways.some(p => p.id === id && p.status === "guidance"), `${label}: missing guidance ${id}`);
  }
  const text = r.pathways.flatMap(p => [p.note ?? "", ...p.conditions.map(c => c.text)]).join(" ");
  assert.ok(!PROHIBITED.test(text), `${label}: prohibited wording`);
}

function withoutChanges(r: Assessment): Assessment {
  const { changes: _changes, ...rest } = r;
  return { ...rest, hypothetical: false };
}

test("10,000 deterministic invariants: bounds, guidance, repeatability, rolled digests", () => {
  let assessmentRoll = FNV_OFFSET;
  let simulateRoll = FNV_OFFSET;
  let simulateCount = 0;
  forEachInvariantCase(({ index, facts, asOf, patch }) => {
    const result = assess(facts, asOf);
    assertInvariants(index, facts, result);
    assert.equal(canonical(result), canonical(assess(facts, asOf)), `invariant ${index}: not repeatable`);
    assessmentRoll = rollCase(assessmentRoll, index, result);
    if (index % SIMULATE_EVERY === 0) {
      const before = JSON.stringify(facts);
      const first = simulate(facts, patch, asOf);
      const second = simulate(facts, patch, asOf);
      assert.equal(before, JSON.stringify(facts), `invariant ${index}: simulate mutated base facts`);
      assert.equal(first.hypothetical, true, `invariant ${index}: hypothetical flag`);
      assert.equal(canonical(first), canonical(second), `invariant ${index}: simulate not idempotent`);
      const empty = simulate(facts, {}, asOf);
      assert.deepEqual(empty.changes ?? [], [], `invariant ${index}: empty patch changed outcomes`);
      assert.equal(canonical(withoutChanges(first)), canonical(assess({ ...facts, ...patch }, asOf)),
        `invariant ${index}: simulate differs from patched assessment`);
      simulateRoll = rollCase(simulateRoll, index, first);
      simulateCount++;
    }
  });
  assert.deepEqual({
    assessment: hex32(assessmentRoll), simulate: hex32(simulateRoll),
    count: INVARIANT_COUNT, simulateCount,
  }, EXPECTED_DIGESTS);
});

// Para 4(15A) of the 2026 Directions: credentials obtained by fraud and approvals given under
// coercion or duress are "fraudulent EBTs" (so 76N + 76T apply); a freely approved payment is
// not named, so no compensation amount is promised. Expectations authored from the RBI text.
describe("fraudulent EBT classification (para 4(15A))", () => {
  const r27 = (fixtures.profiles.r27.facts);
  const AS_OF = fixtures.profiles.r27.asOf;
  const run = (set: Partial<CaseFacts>) => assess({ ...structuredClone(r27), ...set } as CaseFacts, AS_OF);
  const comp = (a: Assessment) => a.pathways.find(p => p.id === "R2027.compensation");
  const CITE = "RBI RBC (CB) 3rd Amendment Directions 2026, para 4(15A)";

  test("coerced approval ('digital arrest') is a fraudulent EBT: compensation stays likely", () => {
    const c = comp(run({ fault: "customer", customerAction: "coerced" }))!;
    assert.equal(c.status, "likely");
    assert.equal(c.amountPaise, 1700000);
    assert.deepEqual(c.conditions[0], { text: "You approved the payment under coercion or duress (a fraudulent EBT)", met: true, cite: CITE });
    assert.equal(c.conditions.length, 6);
  });
  test("credentials obtained by fraud is a fraudulent EBT", () => {
    const c = comp(run({ fault: "customer", customerAction: "shared_credentials" }))!;
    assert.equal(c.status, "likely");
    assert.equal(c.amountPaise, 1700000);
    assert.equal(c.conditions[0].met, true);
  });
  test("a freely approved payment never shows a compensation amount", () => {
    const a = run({ fault: "customer", customerAction: "voluntary" });
    const c = comp(a)!;
    assert.equal(c.status, "conditional");
    assert.equal(c.amountPaise, undefined);
    assert.equal(c.conditions[0].met, null);
    assert.match(c.note ?? "", /para 76K/);
    assert.ok(a.trace.some(t => t.ruleId === "R27-compensation" && (t.inputs as any).action === "voluntary"));
  });
  test("customerAction is ignored unless the customer is at fault, and unknown values are ignored", () => {
    const tp = run({ fault: "third_party", customerAction: "coerced" });
    assert.equal(comp(tp), undefined);
    const base = comp(run({ fault: "customer" }))!;
    const junk = comp(run({ fault: "customer", customerAction: "xyz" as any }))!;
    assert.deepEqual(junk, base);
    assert.equal(base.conditions.length, 5);
  });
});
