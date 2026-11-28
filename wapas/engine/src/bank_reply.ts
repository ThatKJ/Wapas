// Browser port of backend/bank_reply.py. Rule-only: no model, no liability decision.
import { assess, istDate } from "./index.ts";
import type { CaseFacts } from "./types.ts";

const CITE_BANK = "RBI RBC (CB) 3rd Amendment Directions 2026, paras 76K and 76Q";
const CITE_2017 = "RBI circular 2017, paras 9 and 10";
const NEGLIGENCE = ["negligen", "otp", "pin shared", "customer fault", "customer's fault", "shared the otp", "गलती", "ओटीपी", "लापरवाही"];
const REJECTION = ["reject", "declined", "not accepted", "अस्वीकृत", "खारिज"];
const PARTIAL = ["partial", "part payment", "आंशिक", "कुछ राशि"];
const RESOLVED = ["credited", "refunded", "reversed", "full refund", "वापस", "क्रेडिट", "पूरी राशि"];
const REASON = ["because", "reason", "under para", "according to", "कारण", "पैराग्राफ"];

const has = (text: string, words: string[]) => words.some(w => text.includes(w));

function deadline(facts: CaseFacts, asOf: string): { due: string | null; cite: string } {
  const result = assess(facts, asOf);
  const today = istDate(asOf) ?? asOf.slice(0, 10);
  const candidates = result.deadlines.filter(d => /response|resolution|bank/.test(d.id));
  const past = candidates.find(d => d.dueDate && today > d.dueDate);
  const chosen = past ?? candidates.find(d => d.dueDate);
  const regime = result.regimes.map(r => r.regime).includes("R2017") ? "R2017" : "R2027";
  return { due: chosen?.dueDate ?? null, cite: chosen?.cite ?? (regime === "R2017" ? CITE_2017 : CITE_BANK) };
}

export function classifyBankReply(text: string, facts: CaseFacts, asOf: string) {
  const low = (text || "").toLowerCase();
  const { due, cite } = deadline(facts, asOf);
  const base = { deadline: due, cite, bank_decides: true };
  if (!low.trim()) {
    return { ...base, class: due && (istDate(asOf) ?? asOf.slice(0, 10)) > due ? "SILENT_PAST_DEADLINE" : "NO_REPLY_YET",
      next_steps: [
        "Send a written reminder to the bank quoting the deadline and ask for a reasoned decision.",
        "Keep the delivery proof. Escalate to the RBI Ombudsman after the applicable waiting period.",
      ] };
  }
  if (has(low, PARTIAL)) return { ...base, class: "PARTIAL", next_steps: [
    "Keep the credit and record the exact amount and date.",
    "Ask in writing for the balance under the cited paragraph and for reasons for the short payment.",
  ] };
  if (has(low, RESOLVED)) return { ...base, class: "RESOLVED", next_steps: [
    "Confirm the full amount in your account statement and keep the bank message.",
    "Cancel unused reminders, but keep the case packet until the statement arrives.",
  ] };
  // A customer-fault finding is a kind of rejection: require a rejection cue,
  // so ordinary prose like "OTP verification pending" is not mis-routed.
  if (has(low, NEGLIGENCE) && has(low, REJECTION)) return { ...base, class: "REJECTED_NEGLIGENCE", next_steps: [
    "Ask the bank to state the specific paragraph and evidence for its customer-fault finding.",
    "Reply with your timeline and 1930 acknowledgement; the bank decides, but must give reasons.",
  ] };
  if (has(low, REJECTION)) return { ...base,
    class: has(low, REASON) ? "REJECTED_WITH_REASON" : "REJECTED_NO_REASON",
    next_steps: [
      "Ask for the missing written reasons and the paragraph the bank relied on.",
      "If the reply is late or unreasoned, escalate to the RBI Ombudsman with the case packet.",
    ] };
  return { ...base, class: "UNCLASSIFIED_RULE_ONLY", next_steps: [
    "Do not send this reply to a language model for a decision; treat it as evidence.",
    "Enter the bank's date and reasons manually, then re-run the timeline.",
  ] };
}
