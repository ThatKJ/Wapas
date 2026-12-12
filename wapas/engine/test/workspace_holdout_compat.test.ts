// WH24 compatibility check. The frozen holdout (fixtures/workspace_holdout.json, checkpoint 7311f94) predates
// commit 5a26967, which added `customerAction` to CaseFacts (types.ts) and therefore to the stored top-level keys.
// The fixture is left untouched. This test re-checks WH24's original behavioural contract against the current
// code and names the one schema difference explicitly; customerAction itself is tested in workspace.test.ts.
// Run: node --test --experimental-strip-types test/workspace_holdout_compat.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "./fixtures/workspace_holdout.json" with { type: "json" };
import { newModel, toStored, restoreModel, storable } from "../src/workspace.ts";

const F = fixture as unknown as Record<string, any>;
const ADDED_AFTER_FREEZE = ["customerAction"];

test("WH24 contract holds on the current schema; the only stored-key difference is customerAction", () => {
  const c = F.cases.find((x: any) => x.id === "WH24");
  assert.ok(c, "WH24 present in the frozen fixture");
  const exp = c.expect.storage;
  const m: any = newModel({ ...structuredClone(F.profiles[c.profile]) }, c.asOf);
  const stored: any = toStored(m);
  const keys = Object.keys(stored).filter(k => k !== "ws").sort();

  assert.deepEqual(keys.filter(k => !ADDED_AFTER_FREEZE.includes(k)), exp.topLevelFactKeys);
  assert.deepEqual(keys.filter(k => !exp.topLevelFactKeys.includes(k)), ADDED_AFTER_FREEZE);
  assert.equal(stored.customerAction, null, "profile sets none, so it is stored as null");

  const back: any = restoreModel(JSON.parse(JSON.stringify(stored)));
  assert.equal(Object.prototype.hasOwnProperty.call(stored.ws, "facts"), exp.wsHasFacts);
  assert.deepEqual(back.facts.transactions, exp.roundTripTransactions);
  assert.equal(back.facts.ncrpAckNumber, exp.roundTripAck);
  assert.equal(restoreModel({ transactions: [] }) === null, exp.rejectsNoWs);
  assert.equal(restoreModel({ ...stored, ws: { ...stored.ws, v: 2 } }) === null, exp.rejectsBadVersion);
  assert.equal(!storable({ ...m, facts: { ...m.facts, recoveredPaise: 1.5 } }), exp.rejectsFloat);
  assert.equal(storable(m), exp.acceptsInteger);
});
