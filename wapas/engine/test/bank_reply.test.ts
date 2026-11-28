// Rule-only bank-reply suite: same fixtures used by backend/test_bank_reply.py.
import test from "node:test";
import assert from "node:assert/strict";
import raw from "./fixtures/bank_reply_cases.json" with { type: "json" };
import { classifyBankReply } from "../src/bank_reply.ts";

for (const c of raw.cases) {
  test(`${c.id} bank reply — ${c.why}`, () => {
    const facts = { ...raw.profile, transactions: raw.profile.transactions.map(t => ({ ...t })) };
    const result = classifyBankReply(c.text, facts as never, c.asOf);
    assert.equal(result.class, c.expectClass, `${c.id}: class`);
    assert.equal(result.bank_decides, true, `${c.id}: bank must decide`);
    assert.ok(result.next_steps.length >= 2, `${c.id}: next steps`);
    assert.ok(result.cite, `${c.id}: citation`);
    assert.ok(!/guarantee|will get|पक्का/i.test(result.next_steps.join(" ")), `${c.id}: prohibited wording`);
  });
}
