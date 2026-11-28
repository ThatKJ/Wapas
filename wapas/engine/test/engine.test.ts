// Shared fixture suite. The exact same cases.json is consumed by backend/test_engine.py.
// Run with: node --test --experimental-strip-types engine/test/engine.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import raw from "./fixtures/cases.json" with { type: "json" };
import { assess, simulate, type CaseFacts } from "../src/index.ts";

const fixtures = raw as unknown as {
  profiles: Record<string, { asOf: string; facts: CaseFacts }>;
  cases: Array<{
    id: string; cat: string; profile: string; cite: string;
    set?: Partial<CaseFacts> & { asOf?: string };
    asOf?: string;
    expect: {
      p?: Record<string, { s?: string; a?: number | null }>;
      d?: Record<string, { due?: string; state?: string }>;
      g?: string[];
      cv?: boolean;
      allGuidance?: boolean;
    };
  }>;
};

function build(c: (typeof fixtures.cases)[number]) {
  const profile = fixtures.profiles[c.profile];
  const { asOf: setAsOf, ...set } = c.set ?? {};
  return {
    facts: { ...profile.facts, ...set } as CaseFacts,
    asOf: setAsOf ?? c.asOf ?? profile.asOf,
  };
}

for (const c of fixtures.cases) {
  test(`${c.id} [${c.cat}] ${c.cite}`, () => {
    const { facts, asOf } = build(c);
    const result = assess(facts, asOf);
    for (const [id, exp] of Object.entries(c.expect.p ?? {})) {
      const p = result.pathways.find(x => x.id === id);
      assert.ok(p, `${c.id}: missing pathway ${id}`);
      if (exp.s !== undefined) assert.equal(p.status, exp.s, `${c.id}: ${id} status`);
      if (exp.a !== undefined) assert.equal(p.amountPaise, exp.a ?? undefined, `${c.id}: ${id} amount`);
    }
    for (const [id, exp] of Object.entries(c.expect.d ?? {})) {
      const d = result.deadlines.find(x => x.id === id);
      assert.ok(d, `${c.id}: missing deadline ${id}`);
      if (exp.due !== undefined) assert.equal(d.dueDate, exp.due, `${c.id}: ${id} due date`);
      if (exp.state !== undefined) assert.equal(d.state, exp.state, `${c.id}: ${id} state`);
    }
    for (const id of c.expect.g ?? []) {
      assert.ok(result.gaps.some(g => g.id === id), `${c.id}: missing gap ${id}`);
    }
    if (c.expect.cv !== undefined) {
      for (const p of result.pathways.filter(x => x.regime)) {
        assert.equal(p.citeVerified, c.expect.cv, `${c.id}: ${p.id} citeVerified`);
      }
    }
    if (c.expect.allGuidance) {
      for (const id of ["freeze_restoration", "ombudsman"]) {
        assert.ok(result.pathways.some(x => x.id === id && x.status === "guidance"), `${c.id}: missing ${id}`);
      }
    }
  });
}

test("Counterfactual: dragging the bank report from day 2 to day 6 removes compensation", () => {
  const profile = fixtures.profiles.r27.facts;
  const base: CaseFacts = { ...profile, fault: "customer" };
  const sim = simulate(base, { reportedToBankAt: "2027-01-16T10:00:00+05:30" }, "2027-01-20T09:00:00+05:30");
  assert.equal(sim.hypothetical, true);
  assert.ok(sim.changes?.some(x => x.id === "R2027.compensation" && x.field === "amountPaise" && x.to === undefined));
  assert.equal(base.reportedToBankAt, "2027-01-11T10:00:00+05:30", "base facts must not be mutated");
});

test("Precision: 1,000 random cases stay in bounds and all amounts are integer paise", () => {
  let seed = 42;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < 1000; i++) {
    const gross = Math.floor(rand() * 8_000_000) + 1;
    const recovered = Math.floor(rand() * (gross + 1));
    const day = 1 + Math.floor(rand() * 10);
    const facts: CaseFacts = {
      ...fixtures.profiles.r27.facts, fault: "customer", recoveredPaise: recovered,
      transactions: [{ id: "T1", occurredAt: "2027-01-10T10:00:00+05:30", amountPaise: gross }],
      reportedToBankAt: `2027-01-${String(9 + day).padStart(2, "0")}T10:00:00+05:30`,
      reportedToNcrpAt: `2027-01-${String(9 + day).padStart(2, "0")}T10:00:00+05:30`,
    };
    const p = assess(facts, "2027-01-25T09:00:00+05:30").pathways.find(x => x.id === "R2027.compensation")!;
    const expected = Math.min(Math.floor((Math.max(0, gross - recovered) * 85) / 100), 2_500_000);
    if (p.status === "likely" && gross <= 5_000_000) {
      assert.equal(p.amountPaise, expected);
      assert.ok(p.amountPaise! >= 0 && p.amountPaise! <= 2_500_000);
      assert.ok(Number.isInteger(p.amountPaise));
    }
  }
});

test("Wording guardrails: no promise of money and guidance always present", () => {
  const words = /will get|guarantee|पक्का|निश्चित रूप से पैसे/i;
  for (const c of fixtures.cases) {
    const { facts, asOf } = build(c);
    const result = assess(facts, asOf);
    const text = result.pathways.map(p => `${p.note ?? ""} ${p.conditions.map(x => x.text).join(" ")}`).join(" ");
    assert.ok(!words.test(text), `${c.id}: prohibited wording`);
    assert.ok(result.pathways.some(p => p.id === "freeze_restoration"), `${c.id}: missing other path`);
    assert.ok(result.pathways.some(p => p.id === "ombudsman"), `${c.id}: missing escalation path`);
  }
});
