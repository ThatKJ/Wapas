// Reporting log: what the person did to report, kept apart from facts until they state a time.
import { test } from "node:test";
import assert from "node:assert/strict";
import { assess } from "../src/index.ts";
import type { CaseFacts } from "../src/types.ts";
import { newModel, logReport, reportChronology, findContradictions, toStored, restoreModel, readiness, reportTimeIssue, buildStrategy, nextAction } from "../src/workspace.ts";

const IST = (d: string, t = "00:00") => `${d}T${t}:00+05:30`;
const AS_OF = IST("2026-11-29", "09:00");
const facts = (): CaseFacts => ({
  transactions: [{ id: "UPI634100218893", occurredAt: IST("2026-11-26", "19:10"), amountPaise: 1840000 }],
  bankCategory: "commercial", accountType: "savings", holderType: "individual", fault: "third_party",
});
const at = IST("2026-11-26", "19:30");

test("opening a channel, trying to call or getting through never marks reporting as done", () => {
  let m = newModel(facts(), at);
  for (const kind of ["opened", "attempted", "contacted"] as const) m = logReport(m, { channel: "ncrp", kind, loggedAt: at }, at);
  m = logReport(m, { channel: "bank", kind: "contacted", loggedAt: at }, at);
  assert.equal(m.facts.reportedToNcrpAt ?? null, null);
  assert.equal(m.facts.reportedToBankAt ?? null, null);
  assert.equal(m.reportLog!.length, 4);
  const r = readiness(m, assess(m.facts, AS_OF), []);
  assert.equal(r.items.find(i => i.id === "reported_1930")!.ok, false);
  assert.equal(r.items.find(i => i.id === "reported_bank")!.ok, false);
});

test("a stated report time fills an empty fact and is labelled as the person's own log, not a document", () => {
  const m = logReport(newModel(facts(), at), { channel: "bank", kind: "reported_at", loggedAt: at, at: IST("2026-11-26", "19:25") }, at);
  assert.equal(m.facts.reportedToBankAt, IST("2026-11-26", "19:25"));
  assert.equal(m.provenance["case:reportedToBankAt"], "report_log");
  const bank = reportChronology(m).find(c => c.channel === "bank")!;
  assert.equal(bank.documented, false, "a Wapas-side record is never documentary proof");
  assert.equal(bank.disputed, false);
});

test("a stated time that differs from a confirmed one becomes a disagreement to resolve, never an overwrite", () => {
  const base = { ...facts(), reportedToBankAt: IST("2026-11-27", "14:00") };
  const m = logReport(newModel(base, at), { channel: "bank", kind: "reported_at", loggedAt: AS_OF, at: IST("2026-11-26", "21:20") }, AS_OF);
  assert.equal(m.facts.reportedToBankAt, IST("2026-11-27", "14:00"));
  const c = findContradictions(m, AS_OF).find(x => x.field === "reportedToBankAt");
  assert.ok(c, "the two times are compared like any other evidence");
  assert.ok(c!.values.some(v => v.sources.includes("report_log")));
  assert.equal(reportChronology(m).find(x => x.channel === "bank")!.disputed, true);
});

test("a 14-digit 1930 acknowledgement fills the number; anything else is kept only as a note", () => {
  let m = logReport(newModel(facts(), at), { channel: "ncrp", kind: "acknowledgement", loggedAt: at, ref: "3151 1260 0123 45" }, at);
  assert.equal(m.facts.ncrpAckNumber ?? null, null, "spaces are not silently stripped into an official number");
  m = logReport(m, { channel: "ncrp", kind: "acknowledgement", loggedAt: at, ref: "31511260012345" }, at);
  assert.equal(m.facts.ncrpAckNumber, "31511260012345");
  m = logReport(m, { channel: "bank", kind: "acknowledgement", loggedAt: at, ref: "SR-99812" }, at);
  assert.equal(m.reportLog!.at(-1)!.ref, "SR-99812");
});

test("the log survives storage, and corrupt entries are rejected", () => {
  const m = logReport(newModel(facts(), at), { channel: "ncrp", kind: "attempted", loggedAt: at }, at);
  const back = restoreModel(JSON.parse(JSON.stringify(toStored(m))))!;
  assert.deepEqual(back.reportLog, m.reportLog);
  const bad: any = JSON.parse(JSON.stringify(toStored(m)));
  bad.ws.reportLog = [{ id: "x", channel: "police", kind: "opened", loggedAt: at }];
  assert.equal(restoreModel(bad), null);
  const old: any = JSON.parse(JSON.stringify(toStored(newModel(facts(), at))));
  assert.equal(restoreModel(old)!.reportLog, undefined, "older cases without a log still load");
});

test("impossible report times never become facts, candidates or log entries", () => {
  const base = newModel(facts(), at);
  for (const bad of [IST("2026-12-01", "10:00"), "not-a-date", "", IST("2026-11-26", "18:00")]) {
    const m = logReport(base, { channel: "bank", kind: "reported_at", loggedAt: at, at: bad }, at);
    assert.equal(m, base, `refused: ${bad}`);
  }
  assert.equal(reportTimeIssue(facts(), IST("2026-12-01", "10:00"), at), "future");
  assert.equal(reportTimeIssue(facts(), IST("2026-11-26", "18:00"), at), "before_debit");
  assert.equal(reportTimeIssue(facts(), IST("2026-11-26", "19:25"), at), null);
});

test("repeating the same time adds no candidate and no corroboration", () => {
  let m = newModel(facts(), at);
  for (let i = 0; i < 3; i++) m = logReport(m, { channel: "bank", kind: "reported_at", loggedAt: at, at: IST("2026-11-26", "19:25") }, at);
  assert.equal(m.candidates.length, 0);
  assert.equal(m.reportLog!.length, 3, "each note is kept in the person's log");
  assert.equal(reportChronology(m).find(c => c.channel === "bank")!.documented, false);
});

test("a missing 1930 report comes before settling a disputed bank time", () => {
  const m = newModel({ ...facts(), reportedToBankAt: IST("2026-11-26", "21:20") }, at);
  m.candidates = [{ id: "c1", field: "reportedToBankAt", txnId: null, value: IST("2026-11-27", "14:00"), source: "bank_reply", status: "open" }];
  const contradictions = findContradictions(m, AS_OF);
  assert.equal(contradictions.length, 1);
  const st = buildStrategy(m, assess(m.facts, AS_OF), { asOf: AS_OF, contradictions });
  assert.equal(nextAction(st)!.id, "report_1930");
});
