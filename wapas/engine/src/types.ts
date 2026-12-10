// Public contract of the Wapas engine. Fixtures, UI and API depend only on this file.
// Money: integer paise. Instants: ISO-8601 strings WITH offset (e.g. "2027-01-10T14:05:00+05:30").
// Calendar dates are evaluated in IST (Asia/Kolkata, fixed +05:30, no DST).

export type Tri = boolean | null; // null = unknown

export type BankCategory =
  | "commercial" | "small_finance" | "payments" | "local_area" | "regional_rural"
  | "urban_coop" | "rural_coop" | "unknown";

// 2017 circular Table 1 buckets (para 7(ii)). "credit_card_*" also drives the 2027 credit-card shadow reversal.
export type AccountType =
  | "bsbd"                       // ₹5,000 cap
  | "savings"                    // other SB — ₹10,000
  | "ppi"                        // prepaid instruments / gift cards — ₹10,000
  | "current_msme"               // MSME current/CC/OD — ₹10,000
  | "current_individual_le25l"   // individual current/CC/OD, avg balance/limit <= ₹25 lakh — ₹10,000
  | "credit_card_le5l"           // ₹10,000
  | "current_other"              // ₹25,000
  | "credit_card_gt5l"           // ₹25,000
  | "unknown";

export type HolderType = "individual" | "sole_proprietor" | "other" | "unknown";

/** Who was at fault, as the user believes. The BANK decides (2026 Dir. 76K). */
export type Fault = "bank" | "third_party" | "customer" | "unknown";

/** When the customer is at fault: how the payment happened. Under the 2026 Directions
 *  para 4(15A), credentials obtained by fraud and approvals given under coercion or duress
 *  are "fraudulent EBTs"; a payment approved freely is not named there. */
export type CustomerAction = "shared_credentials" | "coerced" | "voluntary";

export interface Transaction {
  id: string;                 // e.g. UTR or user label; must be unique within a case
  occurredAt: string;         // instant
  amountPaise: number;        // > 0
  bankAlertAt?: string | null;// instant the customer received the bank's alert (2017 clock starts here)
  crossBorder?: Tri;
}

export interface CaseFacts {
  transactions: Transaction[];
  bankCategory: BankCategory;
  accountType: AccountType;
  holderType: HolderType;
  fault: Fault;
  customerAction?: CustomerAction | null;  // only read when fault = "customer" (2027 rules)
  reportedToBankAt?: string | null;   // instant of first report to the bank
  reportedToNcrpAt?: string | null;   // instant of report to 1930 / cybercrime.gov.in
  ncrpAckNumber?: string | null;      // 14-digit acknowledgement
  recoveredPaise?: number;            // amounts already recovered (before/after compensation)
  compensationUsedBefore?: Tri;       // 76T: once in a lifetime
  bankRespondedAt?: string | null;
}

export type RegimeId = "R2017" | "R2027";

export type PathwayKind =
  | "zero_liability"        // full reversal
  | "limited_liability"     // 2017 Table 1 cap
  | "bank_policy"           // outcome per bank's board-approved policy
  | "customer_liable"       // customer bears loss (until reported)
  | "compensation"          // 2027 small-value compensation (76T)
  | "post_report_reversal"  // txns after reporting borne by bank (2017 7(i) / 2027 76O)
  | "freeze_restoration"    // 1930/NCRP freeze + I4C restoration (guidance only)
  | "ombudsman"             // RBI Ombudsman escalation (guidance only)
  | "bank_waiver";          // discretionary waiver (2017 para 9 / 2027 76P)

/**
 * likely       — all known conditions met; still the bank decides
 * conditional  — depends on unknown facts or bank determination (see conditions with met=null)
 * window_closed— a required window was missed (other pathways remain!)
 * not_applicable — facts exclude this pathway
 * guidance     — informational pathway, never computed (always shown)
 * unsupported  — situation outside verified coverage (engine abstains)
 */
export type PathwayStatus = "likely" | "conditional" | "window_closed" | "not_applicable" | "guidance" | "unsupported";

export interface Condition { text: string; met: Tri; cite?: string }

export interface Pathway {
  id: string;                 // stable id, e.g. "R2027.compensation", "R2017.zero_liability.third_party"
  kind: PathwayKind;
  regime: RegimeId | null;    // null for regime-independent guidance
  status: PathwayStatus;
  txnIds: string[];           // transactions this pathway covers
  amountPaise?: number;       // amount the customer may get back / be liable for (see kind)
  liabilityCapPaise?: number; // for limited_liability
  conditions: Condition[];
  cite: string;               // primary-source citation
  citeVerified: boolean;      // false when paragraph numbering not verified for this bank category
  note?: string;
}

export interface Deadline {
  id: string;                 // e.g. "R2027.report_bank", "R2027.bank_response"
  regime: RegimeId | null;
  dueDate: string;            // IST calendar date YYYY-MM-DD (inclusive last day)
  label: string;
  cite: string;
  state: "upcoming" | "met" | "missed" | "pending_event"; // relative to `asOf` and recorded events
  approximate?: boolean;      // true when bank holidays could shift it
}

export interface Gap {
  id: string;                 // e.g. "missing.reportedToNcrpAt", "conflict.report_before_txn"
  severity: "blocker" | "important" | "info";
  field?: keyof CaseFacts | string;
  message: string;            // plain English; UI localises by id
}

export interface TraceStep { ruleId: string; cite: string; inputs: Record<string, unknown>; result: string }

export interface Change {
  id: string;                 // pathway id
  field: "status" | "amountPaise";
  from: string | number | undefined;
  to: string | number | undefined;
}

export interface Assessment {
  engineVersion: string;
  asOf: string;               // IST date used for deadline states
  hypothetical: boolean;
  regimes: { txnId: string; regime: RegimeId }[];
  pathways: Pathway[];
  deadlines: Deadline[];
  gaps: Gap[];
  trace: TraceStep[];
  changes?: Change[];         // populated by simulate() only
}

export type CasePatch = Partial<CaseFacts>;
