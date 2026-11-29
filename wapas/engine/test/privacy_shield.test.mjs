// Privacy Shield detection rules (pure; the canvas UI is exercised by tests/workspace_journey.py).
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.document ??= undefined;
const { sensitiveWord } = await import("../../web/workspace.js");

test("masks phones, emails and long account/card numbers; keeps the case reference, acknowledgement, amounts and VPAs", () => {
  const keep = new Set(["UPI634100218893", "31511260012345"]);
  assert.equal(sensitiveWord("9876543210", keep), "phone");
  assert.equal(sensitiveWord("+919876543210", keep), "phone");
  assert.equal(sensitiveWord("meera.k@gmail.com", keep), "email");
  assert.equal(sensitiveWord("123456789012", keep), "account");
  assert.equal(sensitiveWord("4111111111111111", keep), "account");
  assert.equal(sensitiveWord("UPI634100218893", keep), null, "case reference stays visible");
  assert.equal(sensitiveWord("31511260012345", keep), null, "acknowledgement stays visible");
  assert.equal(sensitiveWord("18,400.00", keep), null, "amount stays visible");
  assert.equal(sensitiveWord("kyc.update@ybl", keep), null, "payee VPA is transaction evidence");
  assert.equal(sensitiveWord("26-11-2026", keep), null, "dates stay visible");
});
