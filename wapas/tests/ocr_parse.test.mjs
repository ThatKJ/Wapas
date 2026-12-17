// Receipt parser (web/ocr_parse.js) on text recognised from real-shaped Indian payment screenshots.
// Run: node --test tests/ocr_parse.test.mjs
// The rule: a field is either right or left blank for the user. A wrong value is a failure.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { proposalsFromOcr } from "../web/ocr_parse.js";

const cases = JSON.parse(readFileSync(new URL("./fixtures/ocr_receipts.json", import.meta.url), "utf8"));

for (const c of cases) {
  test(c.id, () => {
    const { fields } = proposalsFromOcr(c.text);
    for (const [key, want] of Object.entries(c.expected)) {
      assert.equal(fields[key] ?? null, want, `${c.id}: ${key}`);
    }
  });
}

test("never reads an e-mail address as a UPI ID", () => {
  const { fields } = proposalsFromOcr("Paid Rs 500 to shop@okaxis\nReceipt sent to someone@gmail.com\nUPI Ref 312987445566");
  assert.equal(fields.payee_vpa, "shop@okaxis");
});

test("never guesses a time the image cut off", () => {
  const { fields, warnings } = proposalsFromOcr("Rs 12,750.00 debited on 14 Nov 2026 08:4\nUTR: HDFC7748291002");
  assert.equal(fields.txn_at ?? null, null);
  assert.ok(warnings.length > 0);
});
