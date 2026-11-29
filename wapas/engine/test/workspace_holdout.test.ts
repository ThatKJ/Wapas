// Independent adversarial holdout for engine/src/workspace.ts at checkpoint 7311f94.
// Every expected value is hand-written from the written rule text in the companion fixture
// (fixtures/workspace_holdout.json); nothing here is derived from running the implementation.
// Run: node --test --experimental-strip-types test/workspace_holdout.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "./fixtures/workspace_holdout.json" with { type: "json" };
import { assess, istDate } from "../src/index.ts";
import {
  newModel, findContradictions, resolveContradiction, investigate, addTransaction,
  buildStrategy, nextAction, buildDraft, twinFacts, dayOffset, recordChange,
  sanityIssues, readiness, storable, toStored, restoreModel, compareAssessments, HISTORY_LIMIT,
} from "../src/workspace.ts";

const F = fixture as unknown as Record<string, any>;
const sorted = (xs: any[]) => [...xs].sort();
const pick = (obj: Record<string, any>, keys: string[]) =>
  Object.fromEntries(keys.map(k => [k, obj[k] ?? null]));

function factsFor(c: any): any {
  const base = structuredClone(F.profiles[c.profile]);
  return { ...base, ...structuredClone(c.factsPatch ?? {}) };
}

function modelFor(c: any, facts: any): any {
  const m: any = newModel(facts, c.asOf);
  const extras = c.model ?? {};
  if (extras.candidates) m.candidates = structuredClone(extras.candidates);
  if (extras.txnMeta) m.txnMeta = structuredClone(extras.txnMeta);
  if (extras.provenance) m.provenance = structuredClone(extras.provenance);
  if (extras.done) m.done = structuredClone(extras.done);
  if (c.txnMetaPatch) m.txnMeta = { ...m.txnMeta, ...structuredClone(c.txnMetaPatch) };
  return m;
}

function contradictionsView(list: any[]) {
  return list.map(c => ({
    key: c.key,
    field: c.field,
    impacts: c.impacts,
    values: c.values.map(v => v.value),
    affectedPathways: sorted(c.affectedPathways),
    affectedDeadlines: sorted(c.affectedDeadlines),
    blocksDocuments: c.blocksDocuments,
  }));
}

function investigationView(c: any, m: any) {
  const a = assess(m.facts, c.asOf);
  const inv = investigate(m, a);
  const comp: any = a.pathways.find((p: any) => p.id === "R2027.compensation");
  return {
    inv: {
      totalPaise: inv.totalPaise,
      recoveredPaise: inv.recoveredPaise,
      outstandingPaise: inv.outstandingPaise,
      regimes: inv.regimes,
      groups: inv.groups,
      duplicateRefs: inv.duplicateRefs,
      rows: inv.rows.map((r: any) => ({
        id: r.txn.id, regime: r.regime, group: r.group,
        gapMinutes: r.gapMinutes, possibleDuplicateOf: r.possibleDuplicateOf,
      })),
    },
    assessGaps: sorted(a.gaps.map((g: any) => g.id)),
    compensationStatus: comp?.status ?? null,
    compensationAmount: comp?.amountPaise ?? null,
  };
}

function strategyView(c: any, m: any) {
  const actions = buildStrategy(m, assess(m.facts, c.asOf), {
    asOf: c.asOf,
    bankReplyClass: c.bankReplyClass ?? null,
    contradictions: findContradictions(m, c.asOf),
  });
  return {
    nextAction: nextAction(actions)?.id ?? null,
    actions: (c.actionIds ?? []).map((id: string) => {
      const a: any = actions.find((x: any) => x.id === id);
      if (!a) return { id, cls: null, dependsOn: [] };
      const out: any = { id, cls: a.cls, dependsOn: a.dependsOn };
      if (a.reason) out.reason = a.reason;
      if (a.timingUnverified) out.timingUnverified = true;
      return out;
    }),
  };
}

function draftView(c: any, facts: any, m: any) {
  return (c.draftChecks ?? []).map((chk: any, idx: number) => {
    const f = { ...facts, ...structuredClone(chk.factsPatch ?? {}) };
    const model = chk.factsPatch ? newModel(f, c.asOf) : m;
    const ctx: any = {
      model,
      assessment: assess(f, c.asOf),
      contradictions: chk.useContradictions ? findContradictions(model, c.asOf) : [],
      lang: chk.lang,
      today: chk.today,
    };
    if (chk.bankReply) ctx.bankReply = chk.bankReply;
    const d: any = buildDraft(chk.kind, ctx);
    return {
      idx,
      appropriate: d.appropriate,
      reason: d.reason ?? null,
      missing: chk.expect.includes.filter((s: string) => !d.text.includes(s)),
      unexpected: chk.expect.excludes.filter((s: string) => d.text.includes(s)),
    };
  });
}

function twinView(c: any, facts: any) {
  const before = JSON.stringify(facts);
  const t: any = twinFacts(facts, c.controls ?? {}, c.asOf);
  return {
    shiftedYears: t.shiftedYears,
    asOfDate: istDate(t.asOf) ?? null,
    txnDates: t.facts.transactions.map((x: any) => istDate(x.occurredAt) ?? null),
    reportedToBankAt: t.facts.reportedToBankAt ?? null,
    reportedToNcrpAt: t.facts.reportedToNcrpAt ?? null,
    recoveredPaise: t.facts.recoveredPaise ?? null,
    dayBank: dayOffset(t.facts, t.facts.reportedToBankAt),
    bankReportParseable: Number.isFinite(Date.parse(String(t.facts.reportedToBankAt))),
    originalUnchanged: JSON.stringify(facts) === before,
  };
}

function historyView(c: any, m: any) {
  let model = m;
  for (let i = 1; i <= c.repeats; i++) {
    model = recordChange(model, { ...model.facts, recoveredPaise: i * 1000 }, c.asOf, `c${i}`);
  }
  return {
    length: model.history.length,
    limit: HISTORY_LIMIT,
    first: model.history[0]?.reason ?? null,
    last: model.history.at(-1)?.reason ?? null,
    snapshotAtC10: model.history.find((h: any) => h.reason === "c10")?.facts.recoveredPaise ?? null,
    final: model.facts.recoveredPaise,
  };
}

function regimeView(c: any, facts: any, m: any) {
  const a = assess(facts, c.asOf);
  const inv = investigate(m, a);
  const baseFacts = {
    ...facts,
    transactions: facts.transactions.filter((t: any) => c.baseTxnIds.includes(t.id)),
  };
  const d = compareAssessments(assess(baseFacts, c.asOf), a);
  return {
    regimes: a.regimes,
    investigationRegimes: inv.regimes,
    pathwayStatuses: pick(
      Object.fromEntries(a.pathways.map((p: any) => [p.id, p.status])),
      Object.keys(c.expect.regime.pathwayStatuses),
    ),
    diffRegimes: d.regimes.map((r: any) => ({ txnId: r.txnId, from: r.from ?? null, to: r.to ?? null })),
    material: d.material,
  };
}

function auditView(c: any, facts: any, m: any) {
  const a = assess(facts, c.asOf);
  const r = readiness(m, a, []);
  return {
    sanity: sorted(sanityIssues(facts, c.asOf).map(i => i.id)),
    gaps: sorted(a.gaps.map((g: any) => g.id)),
    readiness: pick(
      Object.fromEntries(r.items.map(i => [i.id, i.ok])),
      Object.keys(c.expect.audit.readiness),
    ),
    pathwayStatuses: pick(
      Object.fromEntries(a.pathways.map((p: any) => [p.id, p.status])),
      Object.keys(c.expect.audit.pathwayStatuses),
    ),
  };
}

function storageView(m: any) {
  const stored: any = toStored(m);
  const ws: any = stored.ws;
  const back: any = restoreModel(JSON.parse(JSON.stringify(stored)));
  return {
    topLevelFactKeys: sorted(Object.keys(stored).filter(k => k !== "ws")),
    wsHasFacts: Object.prototype.hasOwnProperty.call(ws, "facts"),
    roundTripTransactions: back?.facts.transactions ?? null,
    roundTripAck: back?.facts.ncrpAckNumber ?? null,
    rejectsNoWs: restoreModel({ transactions: [] }) === null,
    rejectsBadVersion: restoreModel({ ...stored, ws: { ...ws, v: 2 } }) === null,
    rejectsFloat: !storable({ ...m, facts: { ...m.facts, recoveredPaise: 1.5 } }),
    acceptsInteger: storable(m),
  };
}

function resolveView(c: any, m: any) {
  const original = structuredClone(m);
  const [con] = findContradictions(m, c.asOf);
  const chosen = con.values.find((v: any) => v.value === c.expect.resolve.chosenValue);
  const next: any = resolveContradiction(m, con, chosen, c.asOf);
  return {
    chosenValue: next.facts.transactions[0].amountPaise,
    statuses: Object.fromEntries(next.candidates.map((x: any) => [x.id, x.status])),
    provenance: next.provenance["WHREF20270110A:amountPaise"] ?? null,
    historyLastReason: next.history.at(-1)?.reason ?? null,
    historyFirstAmount: next.history[0].facts.transactions[0].amountPaise,
    originalCandidateStatus: original.candidates[0].status,
    originalAmount: original.facts.transactions[0].amountPaise,
    contradictionsAfter: findContradictions(next, c.asOf).length,
  };
}

for (const c of F.cases) {
  test(`${c.id} ${c.probe ? "[PROBE] " : ""}${c.label}`, () => {
    const facts = factsFor(c);
    let m = modelFor(c, facts);

    if (c.category === "contradictions") {
      assert.deepEqual(contradictionsView(findContradictions(m, c.asOf)), c.expect.contradictions);
      return;
    }
    if (c.category === "resolve") {
      assert.deepEqual(resolveView(c, m), c.expect.resolve);
      return;
    }
    if (c.category === "investigate") {
      if (c.addTxn) {
        const added: any = addTransaction(m, c.addTxn, c.addMeta ?? { group: "A" }, "manual", c.asOf);
        m = added.model;
        if (c.duplicateAddTxn) {
          const dup: any = addTransaction(m, c.duplicateAddTxn, c.addMeta ?? { group: "A" }, "manual", c.asOf);
          const view: any = investigationView(c, dup.model);
          view.duplicateAddError = dup.error ?? null;
          view.countAfterDuplicate = dup.model.facts.transactions.length;
          assert.deepEqual(view, c.expect);
          return;
        }
      }
      assert.deepEqual(investigationView(c, m), c.expect);
      return;
    }
    if (c.category === "strategy") {
      assert.deepEqual(strategyView(c, m), c.expect.strategy);
      return;
    }
    if (c.category === "draft") {
      const expected = c.draftChecks.map((chk: any, idx: number) => ({
        idx,
        appropriate: chk.expect.appropriate,
        reason: chk.expect.reason ?? null,
        missing: [],
        unexpected: [],
      }));
      assert.deepEqual(draftView(c, facts, m), expected);
      return;
    }
    if (c.category === "twin") {
      assert.deepEqual(twinView(c, facts), c.expect.twin);
      return;
    }
    if (c.category === "history") {
      assert.deepEqual(historyView(c, m), c.expect.history);
      return;
    }
    if (c.category === "regime") {
      assert.deepEqual(regimeView(c, facts, m), c.expect.regime);
      return;
    }
    if (c.category === "audit") {
      assert.deepEqual(auditView(c, facts, m), c.expect.audit);
      return;
    }
    if (c.category === "storage") {
      assert.deepEqual(storageView(m), c.expect.storage);
      return;
    }
    assert.fail(`unknown holdout category: ${c.category}`);
  });
}
