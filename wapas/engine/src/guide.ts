// Guided recovery: a deterministic orchestrator over the engine. No model, no I/O, no clock.
// It reads a short statement with fixed keyword rules and the existing evidence parser,
// treats everything it reads as a proposal, asks one question at a time, and builds the case
// from confirmed answers only. Every outcome comes from assess() and buildStrategy().
import { assess, istDate } from "./index.ts";
import type { AccountType, Assessment, BankCategory, CaseFacts, Fault, HolderType } from "./types.ts";
import {
  buildStrategy, findContradictions, newModel, nextAction, parseEvidenceText, provKey, sameValue,
} from "./workspace.ts";
import type { Candidate, CaseModel, Contradiction, Source, StrategyAction } from "./workspace.ts";

export type Intent = "lost_money" | "unauthorised_debit" | "bank_rejected" | "paid_scammer" | "partial_recovery" | "unknown";
export type QuestionId = "amount" | "when" | "fault" | "ncrp" | "bank" | "recovered" | "bankCategory" | "accountType" | "holderType" | "compensationUsedBefore";
export type ProposalField = "amount" | "when" | "reference" | "ack";

export interface Ncrp { done: boolean; at?: string | null; ack?: string | null }
export interface BankReport { done: boolean; at?: string | null }
export interface Answers {
  amount?: number; when?: string; fault?: Fault; ncrp?: Ncrp; bank?: BankReport; recovered?: number;
  bankCategory?: BankCategory; accountType?: AccountType; holderType?: HolderType; compensationUsedBefore?: boolean | null;
}
export interface GuideState {
  v: 1;
  text: string;                                         // what the user wrote (trimmed, capped)
  intent: Intent;
  proposals: Partial<Record<ProposalField, string | number>>; // read from the text; never facts until confirmed
  answers: Answers;
}
export interface Question {
  id: QuestionId;
  /** Value read from the user's own words, offered for confirmation. */
  proposal?: string | number;
  /** A reply the statement points to. Highlighted only; the user still chooses. */
  suggested?: string;
  options?: string[];
}

export const MAX_TEXT = 2000;
const MAX_PAISE = 1_000_000_000; // ₹1 crore
const FAULTS: Fault[] = ["customer", "third_party", "bank", "unknown"];
const BANKS: BankCategory[] = ["commercial", "small_finance", "payments", "regional_rural", "urban_coop", "unknown"];
const ACCOUNTS: AccountType[] = ["unknown", "savings", "bsbd", "current_msme", "current_individual_le25l", "credit_card_le5l", "credit_card_gt5l", "current_other", "ppi"];
const HOLDERS: HolderType[] = ["individual", "sole_proprietor", "other", "unknown"];
const INTENTS: Intent[] = ["lost_money", "unauthorised_debit", "bank_rejected", "paid_scammer", "partial_recovery", "unknown"];

/* ───────────── reading the statement ───────────── */

// First match wins. Only these five situations are recognised; anything else is "unknown"
// and the user is simply asked the questions.
const INTENT_RULES: [Intent, RegExp][] = [
  ["bank_rejected", /\b(reject\w*|declin\w*|denied|refused)\b|अस्वीकार|रिजेक्ट|मना कर/i],
  ["partial_recovery", /\b(partial\w*|part of|only (got|received|returned|refunded)|some of (my|the) money)\b|आंशिक|कुछ ही पैसे|आधे पैसे/i],
  ["unauthorised_debit", /without (my )?(permission|knowledge|consent)|\bsomeone (took|debited|withdrew|stole)\b|\bunauthori[sz]ed\b|\bdid ?n[o']t (make|do|authori[sz]e)\b|(जानकारी|अनुमति) के बिना|किसी ने/i],
  ["paid_scammer", /\b(i|we) (paid|sent|transferred)\b|\bshared (my |the )?(otp|pin)\b|\bapproved (a |the )?(collect )?request\b|मैंने .{0,30}(भेजे|भुगतान|पे किया)|ओटीपी (बताया|दिया)/i],
  ["lost_money", /\b(lost|scam\w*|fraud\w*|cheat\w*)\b|ठगी|धोखा|फ्रॉड|गंवा/i],
];
/** Which reply the statement points to. A hint only: the user always confirms. */
const FAULT_HINT: Partial<Record<Intent, Fault>> = { paid_scammer: "customer", unauthorised_debit: "third_party" };

export function detectIntent(text: string): Intent {
  const s = String(text ?? "").slice(0, MAX_TEXT);
  for (const [intent, re] of INTENT_RULES) if (re.test(s)) return intent;
  return "unknown";
}

const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** today / yesterday / N days ago (and Hindi आज / कल / N दिन पहले), relative to asOf. Date only. */
function relativeDate(text: string, asOf: string): string | undefined {
  const today = istDate(asOf);
  if (!today) return undefined;
  const ago = text.match(/\b(\d{1,2}) days? ago\b|(\d{1,2}) दिन पहले/i);
  if (ago) return addDays(today, -Number(ago[1] ?? ago[2]));
  if (/\byesterday\b|\bकल\b/i.test(text)) return addDays(today, -1);
  if (/\btoday\b|\bआज\b/i.test(text)) return today;
  return undefined;
}

/** Plain "10,000" or "10000 rupees" without a currency symbol, as people type it. */
function bareRupees(text: string): number | undefined {
  const m = text.match(/\b(\d{1,3}(?:,\d{2,3})+|\d{3,8})\s*(?:rupees|rs|inr|रुपये|रुपए|रु)\b/i) ?? text.match(/\b(?:lost|paid|sent|took|debited|गंवाए)\s+(\d{1,3}(?:,\d{2,3})+|\d{3,8})\b/i);
  if (!m) return undefined;
  const rupees = Number(m[1].replaceAll(",", ""));
  return rupees > 0 ? Math.round(rupees * 100) : undefined;
}

/** Start a guide from a free-text statement. Nothing read here is a fact yet. */
export function startGuide(text: string, asOf: string): GuideState {
  const s = String(text ?? "").trim().slice(0, MAX_TEXT);
  const parsed = parseEvidenceText(s);
  const proposals: GuideState["proposals"] = {};
  const amount = parsed.amountPaise ?? bareRupees(s);
  if (amount && amount <= MAX_PAISE) proposals.amount = amount;
  const when = parsed.when ?? relativeDate(s, asOf);
  if (when && when.slice(0, 10) <= (istDate(asOf) ?? "9999")) proposals.when = when;
  if (parsed.reference) proposals.reference = parsed.reference;
  if (parsed.ackNumber) proposals.ack = parsed.ackNumber;
  return { v: 1, text: s, intent: detectIntent(s), proposals, answers: {} };
}

/* ───────────── choosing the next question ───────────── */

const is2027 = (when?: string) => typeof when === "string" && when >= "2027-01-01";

/** The questions this case needs, in order. Questions the rules do not use are never asked. */
export function plannedQuestions(state: GuideState): QuestionId[] {
  const a = state.answers;
  const qs: QuestionId[] = ["amount", "when", "fault", "ncrp", "bank"];
  if (state.intent === "partial_recovery") qs.push("recovered");
  qs.push("bankCategory");
  if (a.fault === "third_party" || a.fault === "unknown") qs.push("accountType");
  if (is2027(a.when) && (a.fault === "customer" || a.fault === "unknown")) qs.push("holderType", "compensationUsedBefore");
  return qs;
}

export function nextQuestion(state: GuideState): Question | null {
  const id = plannedQuestions(state).find(q => state.answers[q] === undefined);
  if (!id) return null;
  const q: Question = { id };
  if (id === "amount" && state.proposals.amount !== undefined) q.proposal = state.proposals.amount;
  if (id === "when" && state.proposals.when !== undefined) q.proposal = state.proposals.when;
  if (id === "fault") { q.options = FAULTS; const hint = FAULT_HINT[state.intent]; if (hint) q.suggested = hint; }
  if (id === "ncrp" && state.proposals.ack !== undefined) { q.proposal = state.proposals.ack; q.suggested = "yes"; }
  if (id === "bank" && (state.intent === "bank_rejected" || state.intent === "partial_recovery")) q.suggested = "yes";
  if (id === "bankCategory") q.options = BANKS;
  if (id === "accountType") q.options = ACCOUNTS;
  if (id === "holderType") q.options = HOLDERS;
  return q;
}

export function progress(state: GuideState): { answered: number; total: number } {
  const qs = plannedQuestions(state);
  return { answered: qs.filter(q => state.answers[q] !== undefined).length, total: qs.length };
}

/* ───────────── recording answers ───────────── */

export type AnswerError = "invalid" | "future" | "before_txn" | "ack_format" | "needs_time" | "too_large";

const isInstant = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(v) && Number.isFinite(Date.parse(v));
function checkInstant(v: unknown, asOf: string, notBefore?: string): AnswerError | null {
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)) return "needs_time";
  if (!isInstant(v) || v < "2000") return "invalid";
  if (Date.parse(v) > Date.parse(asOf)) return "future";
  if (notBefore && Date.parse(v) < Date.parse(notBefore)) return "before_txn";
  return null;
}

/** Validate and record one answer. Returns a new state; the input state is never changed. */
export function answer(state: GuideState, id: QuestionId, value: unknown, asOf: string): { state: GuideState } | { error: AnswerError } {
  const a = state.answers;
  if (!plannedQuestions(state).includes(id)) return { error: "invalid" };
  let v: unknown = value;
  switch (id) {
    case "amount":
    case "recovered": {
      if (typeof v !== "number" || !Number.isInteger(v) || v <= 0) return { error: "invalid" };
      if (v > MAX_PAISE) return { error: "too_large" };
      if (id === "recovered" && a.amount !== undefined && v > a.amount) return { error: "too_large" };
      break;
    }
    case "when": { const e = checkInstant(v, asOf); if (e) return { error: e }; break; }
    case "fault": if (!FAULTS.includes(v as Fault)) return { error: "invalid" }; break;
    case "bankCategory": if (!BANKS.includes(v as BankCategory)) return { error: "invalid" }; break;
    case "accountType": if (!ACCOUNTS.includes(v as AccountType)) return { error: "invalid" }; break;
    case "holderType": if (!HOLDERS.includes(v as HolderType)) return { error: "invalid" }; break;
    case "compensationUsedBefore": if (v !== true && v !== false && v !== null) return { error: "invalid" }; break;
    case "ncrp":
    case "bank": {
      const r = v as { done?: unknown; at?: unknown; ack?: unknown } | null;
      if (!r || typeof r !== "object" || typeof r.done !== "boolean") return { error: "invalid" };
      if (!r.done) { v = { done: false }; break; }
      const e = checkInstant(r.at, asOf, a.when);
      if (e) return { error: e };
      if (id === "ncrp") {
        const ack = r.ack === undefined || r.ack === null || r.ack === "" ? null : String(r.ack).replace(/\D/g, "");
        if (ack !== null && ack.length !== 14) return { error: "ack_format" };
        v = { done: true, at: r.at, ack };
      } else v = { done: true, at: r.at };
      break;
    }
    default: return { error: "invalid" };
  }
  const answers: Answers = { ...a, [id]: v };
  // A changed fault or date can make later questions irrelevant; drop their stale answers.
  if (id === "fault" || id === "when") {
    const keep = new Set(plannedQuestions({ ...state, answers }));
    for (const q of Object.keys(answers) as QuestionId[]) if (!keep.has(q)) delete answers[q];
  }
  return { state: { ...state, answers } };
}

/** Go back one question: forget the most recent planned answer. */
export function undo(state: GuideState): GuideState {
  const answered = plannedQuestions(state).filter(q => state.answers[q] !== undefined);
  const last = answered[answered.length - 1];
  if (!last) return state;
  const answers = { ...state.answers };
  delete answers[last];
  return { ...state, answers };
}

/* ───────────── building the case ───────────── */

/** Where each confirmed value came from. A value read from the text and accepted unchanged is "text". */
export function factSource(state: GuideState, id: "amount" | "when" | "ack"): "text" | "manual" | "disputed" | null {
  const a = state.answers;
  const confirmed = id === "ack" ? a.ncrp?.ack ?? undefined : a[id];
  const proposed = state.proposals[id];
  if (confirmed === undefined || confirmed === null) return null;
  if (proposed === undefined) return "manual";
  const field = id === "amount" ? "amountPaise" : id === "when" ? "occurredAt" : "ncrpAckNumber";
  return sameValue(field, proposed, confirmed) ? "text" : "disputed";
}

/** Confirmed answers → a workspace case. Requires amount and time; everything else may be unknown. */
export function toCase(state: GuideState, at: string): CaseModel | null {
  const a = state.answers;
  if (a.amount === undefined || a.when === undefined) return null;
  const ref = typeof state.proposals.reference === "string" ? state.proposals.reference : "PAYMENT-1";
  const facts: CaseFacts = {
    transactions: [{ id: ref, occurredAt: a.when, amountPaise: a.amount, bankAlertAt: null }],
    bankCategory: a.bankCategory ?? "unknown",
    accountType: a.accountType ?? "unknown",
    holderType: a.holderType ?? "unknown",
    fault: a.fault ?? "unknown",
    compensationUsedBefore: a.compensationUsedBefore ?? null,
    reportedToNcrpAt: a.ncrp?.done ? a.ncrp.at ?? null : null,
    ncrpAckNumber: a.ncrp?.done ? a.ncrp.ack ?? null : null,
    reportedToBankAt: a.bank?.done ? a.bank.at ?? null : null,
  };
  if (a.recovered !== undefined) facts.recoveredPaise = a.recovered;
  const model = newModel(facts, at);
  const prov: Record<string, Source> = {};
  const candidates: Candidate[] = [];
  const pairs: ["amount" | "when" | "ack", "amountPaise" | "occurredAt" | "ncrpAckNumber", string | null][] =
    [["amount", "amountPaise", ref], ["when", "occurredAt", ref], ["ack", "ncrpAckNumber", null]];
  for (const [id, field, txnId] of pairs) {
    const src = factSource(state, id);
    if (src === null) continue;
    prov[provKey(field, txnId)] = src === "text" ? "text" : "manual";
    // The user typed something different from what they wrote: keep both, unresolved.
    if (src === "disputed") candidates.push({ id: `guide-${id}`, field, txnId, value: state.proposals[id]!, source: "text", status: "open" });
  }
  for (const k of ["reportedToNcrpAt", "reportedToBankAt"] as const) if (facts[k]) prov[provKey(k, null)] = "manual";
  if (a.recovered !== undefined) prov[provKey("recoveredPaise", null)] = "manual";
  model.provenance = prov;
  model.candidates = candidates;
  model.txnMeta = { [ref]: { group: "A", ...(state.proposals.reference ? {} : { noRef: true }) } };
  return model;
}

export interface Plan {
  model: CaseModel;
  assessment: Assessment;
  actions: StrategyAction[];
  next: StrategyAction | undefined;
  contradictions: Contradiction[];
  provisional: boolean;       // questions remain, so the plan can still change
}

/** The live plan, recomputed from the engine after every answer. Null until amount and time are known. */
export function plan(state: GuideState, asOf: string): Plan | null {
  const model = toCase(state, asOf);
  if (!model) return null;
  const assessment = assess(model.facts, asOf);
  const contradictions = findContradictions(model, asOf);
  const actions = buildStrategy(model, assessment, { asOf, contradictions, bankReplyClass: null });
  return { model, assessment, actions, next: nextAction(actions), contradictions, provisional: nextQuestion(state) !== null };
}

/** Which workspace module to open when the guide finishes. */
export function landingModule(state: GuideState): "overview" | "bank" | "evidence" {
  if (state.intent === "bank_rejected" && state.answers.bank?.done) return "bank";
  return "overview";
}

/** 1930 guidance stays visible until the user says the money was reported. */
export const showEmergency = (state: GuideState | null) => !state || state.answers.ncrp?.done !== true;

/* ───────────── persistence ───────────── */

/** Validate stored guide state. Anything malformed is discarded, never partly trusted. */
export function restoreGuide(raw: unknown, asOf: string): GuideState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== 1 || typeof r.text !== "string" || !INTENTS.includes(r.intent as Intent)) return null;
  // Re-derive proposals from the text instead of trusting stored ones, then replay answers through validation.
  let state: GuideState = { ...startGuide(r.text, asOf), intent: r.intent as Intent };
  const answers = r.answers && typeof r.answers === "object" ? r.answers as Record<string, unknown> : {};
  for (const q of ["amount", "when", "fault", "ncrp", "bank", "recovered", "bankCategory", "accountType", "holderType", "compensationUsedBefore"] as QuestionId[]) {
    if (!(q in answers)) continue;
    const out = answer(state, q, answers[q], asOf);
    if ("error" in out) return null;
    state = out.state;
  }
  return state;
}

