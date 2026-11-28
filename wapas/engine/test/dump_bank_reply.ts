// Generates TypeScript bank-reply outputs for Python == TypeScript differential.
import { writeFileSync } from "node:fs";
import raw from "./fixtures/bank_reply_cases.json" with { type: "json" };
import { classifyBankReply } from "../src/bank_reply.ts";

const out: Record<string, unknown> = {};
for (const c of raw.cases) {
  out[c.id] = classifyBankReply(c.text, { ...raw.profile, transactions: raw.profile.transactions.map(t => ({ ...t })) }, c.asOf);
}
const outPath = process.argv[2] ?? new URL("./fixtures/bank_reply_ts.json", import.meta.url).pathname;
writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
console.log(`wrote ${Object.keys(out).length} bank-reply snapshots`);
