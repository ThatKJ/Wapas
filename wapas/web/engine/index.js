// Wapas deterministic engine. The rule parameters live in rules/packs.json; this
// module is the shared interpreter used by the browser and (ported line-for-line)
// by backend/engine.py. All money is integer paise; all dates are IST dates.
import rawPacks from "../rules/packs.json" with { type: "json" };
             
                                                                                     
                                                                             
                    

export * from "./types.js";

const ENGINE_VERSION = "1.0.0";
const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 5 * 3_600_000 + 30 * 60_000;
const REGIME_CUTOVER = "2027-01-01";

                
                  
                             
                   
                          
                               
                                    
                                          
                                                
                    
                                                                       
                                                                      
      
                                  
     
                                                                          
 
const packs = rawPacks                   ;

/* ------------------------------------------------------------------ dates */

export function istDate(instant                )                     {
  if (!instant) return undefined;
  const ms = Date.parse(instant);
  return Number.isFinite(ms) ? new Date(ms + IST_OFFSET_MS).toISOString().slice(0, 10) : undefined;
}
function utcMs(date        )         {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}
function addDays(date        , n        )         {
  return new Date(utcMs(date) + n * DAY_MS).toISOString().slice(0, 10);
}
function diffDays(a        , b        )         {
  return Math.round((utcMs(b) - utcMs(a)) / DAY_MS);
}
function dayOfWeek(date        )         {
  return new Date(utcMs(date)).getUTCDay();
}
/** Sundays and 2nd/4th Saturdays are non-working. Other bank holidays are not modelled. */
export function isWorkingDay(date        )          {
  const dow = dayOfWeek(date);
  if (dow === 0) return false;
  if (dow === 6) {
    const ordinal = Math.floor((Number(date.slice(8, 10)) - 1) / 7) + 1;
    return ordinal !== 2 && ordinal !== 4;
  }
  return true;
}
/** Working days d with from < d <= to. */
export function workingDaysAfter(from        , to        )         {
  if (diffDays(from, to) <= 0) return 0;
  let n = 0;
  for (let d = addDays(from, 1); diffDays(d, to) >= 0; d = addDays(d, 1)) {
    if (isWorkingDay(d)) n++;
  }
  return n;
}
export function nthWorkingDayAfter(from        , n        )         {
  let d = from, seen = 0;
  while (seen < n) {
    d = addDays(d, 1);
    if (isWorkingDay(d)) seen++;
  }
  return d;
}
                                                                               
function workingWindow(from        , report        , limit        , uncertainty        )               {
  const elapsed = workingDaysAfter(from, report);
  if (elapsed <= limit) return { within: true, uncertain: false, elapsed };
  return { within: false, uncertain: elapsed - Math.min(uncertainty, elapsed) <= limit, elapsed };
}
export function regimeFor(txn             )           {
  const d = istDate(txn.occurredAt);
  return !d || d < REGIME_CUTOVER ? "R2017" : "R2027";
}
function inr(paise         )         {
  return paise === undefined ? "unknown" : `₹${(paise / 100).toFixed(2)}`;
}

/* --------------------------------------------------------------- builders */

               
                   
                   
                      
              
                     
                             
                                                                    
                                                                 
 
function trace(ctx     , ruleId        , cite        , inputs                         , result        )       {
  ctx.trace.push({ ruleId, cite, inputs, result });
}
function gap(ctx     , id        , severity                 , message        , field         )       {
  if (ctx.gaps.some(g => g.id === id)) return;
  ctx.gaps.push({ id, severity, message, ...(field ? { field } : {}) });
}
function path(p                                                            , ctx     )          {
  return { ...p, citeVerified: p.citeVerified ?? ctx.verified(ctx.facts.bankCategory) };
}
function cond(text        , met     , cite         )            {
  return { text, met, ...(cite ? { cite } : {}) };
}
function dueState(due        , event                    , asOf        )                    {
  if (!due) return "pending_event";
  if (event) return event <= due ? "met" : "missed";
  return asOf > due ? "missed" : "upcoming";
}
function deadline(
  id        , regime          , dueDate        , label        , cite        ,
  event                    , ctx     , approximate = false,
)           {
  return { id, regime, dueDate, label, cite, state: dueState(dueDate, event, ctx.asOfDate), ...(approximate ? { approximate: true } : {}) };
}
function sumAmounts(txns               )         {
  return txns.reduce((s, t) => s + (Number.isInteger(t.amountPaise) && t.amountPaise > 0 ? t.amountPaise : 0), 0);
}
function hasConflict(ctx     , ids          )          {
  return ids.some(id => ctx.bankruptFacts.has(id));
}

/* ---------------------------------------------------------------- 2017 */

function buildR2017(ctx     , txns               )                                                 {
  const { facts } = ctx;
  const p = packs.regimes.R2017;
  const c = (key        , fallback        ) => ctx.cite("R2017", key, fallback);
  const pathways            = [];
  const deadlines             = [];
  const amountsValid = txns.every(t => Number.isInteger(t.amountPaise) && t.amountPaise > 0);
  const total = sumAmounts(txns);
  const earliest = txns.map(t => istDate(t.occurredAt)).filter(Boolean).sort()[0] ?? ctx.asOfDate;
  const alerts = txns.map(t => istDate(t.bankAlertAt)).filter((d)              => !!d).sort();
  const alert = alerts[0];
  const from = alert ?? earliest;
  const reported = istDate(facts.reportedToBankAt);
  const reportedInstant = facts.reportedToBankAt ? Date.parse(facts.reportedToBankAt) : undefined;
  const zeroLimit = p.windows.zeroLiabilityWorkingDays;
  const limitedLimit = p.windows.limitedLiabilityWorkingDays;
  const uncertainty = p.windows.holidayUncertaintyDays;
  const baseInputs = { earliest, alert: alert ?? null, reported: reported ?? null, asOf: ctx.asOfDate };
  const conflicting = hasConflict(ctx, ["conflict.report_before_txn", "conflict.alert_before_txn", "invalid.amount", "conflict.duplicate_txn"]);
  const conditionalForConflict = (s               )                =>
    conflicting && (s === "likely" || s === "window_closed" || s === "not_applicable") ? "conditional" : s;
  const alwaysConditional = (s               )                => s === "likely" ? "conditional" : s;

  if (facts.bankCategory === "unknown") gap(ctx, "missing.bankCategory", "important", "Bank type is unknown; paragraph numbering is verified for commercial banks only.", "bankCategory");

  // Window deadlines always exist for a 2017 case, even when no alert was recorded.
  const reportDue = nthWorkingDayAfter(from, zeroLimit);
  const limitedDue = nthWorkingDayAfter(from, limitedLimit);
  deadlines.push(deadline("R2017.report_bank", "R2017", reportDue, "Report to the bank (3 working days from its alert)", c("zeroThirdParty", "para 6(b)"), reported, ctx, true));
  deadlines.push(deadline("R2017.limited_window", "R2017", limitedDue, "Last day of the 4-7 working day limited-liability window", c("limited", "para 7(ii)"), reported, ctx, true));
  if (reported) {
    deadlines.push(deadline("R2017.shadow_reversal", "R2017", nthWorkingDayAfter(reported, p.bankDeadlines.shadowReversalWorkingDays), "Bank should complete shadow reversal (10 working days)", c("shadowReversal", "para 9"), facts.bankRespondedAt ? istDate(facts.bankRespondedAt) : undefined, ctx, true));
    deadlines.push(deadline("R2017.resolution", "R2017", addDays(reported, p.bankDeadlines.resolutionCalendarDays), "Bank resolution deadline (90 days)", c("resolution", "para 10"), facts.bankRespondedAt ? istDate(facts.bankRespondedAt) : undefined, ctx));
  } else {
    deadlines.push(deadline("R2017.shadow_reversal", "R2017", "", "Shadow reversal: starts when you report to the bank", c("shadowReversal", "para 9"), undefined, ctx));
    deadlines.push(deadline("R2017.resolution", "R2017", "", "Resolution: starts when you report to the bank", c("resolution", "para 10"), undefined, ctx));
  }

  const zeroConditions = () => [
    cond("Unauthorised electronic transaction", true),
    cond(`Reported within ${zeroLimit} working days of the bank's alert`, reported ? workingWindow(from, reported, zeroLimit, uncertainty).within : null, c("zeroThirdParty", "para 6(b)")),
    cond("Bank confirms third-party deficiency", null, "The bank decides (para 6)"),
  ];
  const liabilityFor = (t             ) => {
    const cap = facts.accountType !== "unknown" ? p.liabilityCapsPaise?.[facts.accountType] : undefined;
    return cap === undefined ? undefined : Math.min(t.amountPaise, cap);
  };

  const emitLimited = (status               , reasons          ) => {
    if (facts.accountType === "unknown") gap(ctx, "missing.accountType", "important", "Account type sets the ₹5,000/₹10,000/₹25,000 cap.", "accountType");
    const multiple = txns.length > 1;
    txns.forEach(t => {
      const liability = liabilityFor(t);
      pathways.push(path({
        id: multiple ? `R2017.limited_liability#${t.id}` : "R2017.limited_liability",
        kind: "limited_liability", regime: "R2017", status: liability === undefined ? "conditional" : status,
        txnIds: [t.id], amountPaise: liability === undefined ? undefined : t.amountPaise - liability,
        liabilityCapPaise: liability,
        conditions: [cond("Reported in working days 4-7", true, c("limited", "para 7(ii)")), ...reasons.map(r => cond(r, null))],
        cite: c("limited", "para 7(ii) and Table 1"),
        note: liability === undefined ? "Cap depends on your account type." : `${inr(liability)} is the table cap for this account type.`,
      }, ctx));
    });
  };

  const addBranches = (fault                    , forceConditional         ) => {
    const adjust = (s               )                => forceConditional ? alwaysConditional(s) : conditionalForConflict(s);
    if (fault === "bank" || fault === "unknown") {
      pathways.push(path({
        id: "R2017.zero_liability.bank", kind: "zero_liability", regime: "R2017",
        status: adjust("likely"), txnIds: txns.map(t => t.id), amountPaise: amountsValid ? total : undefined,
        conditions: [cond("Bank deficiency", fault === "bank" ? true : null, c("zeroBank", "para 6(a)"))],
        cite: c("zeroBank", "para 6(a)"), note: "Reporting time does not affect this pathway.",
      }, ctx));
    }
    if (fault === "third_party" || fault === "unknown") {
      if (!alert) gap(ctx, "missing.bankAlertAt", "important", "Under the 2017 rules the clock starts at the bank's alert, not at the transaction.", "bankAlertAt");
      let status                = "conditional";
      let w                          ;
      if (alert && reported) {
        w = workingWindow(from, reported, zeroLimit, uncertainty);
        status = w.within ? (w.uncertain ? "conditional" : "likely") : "window_closed";
      } else if (!reported && alert) {
        status = diffDays(from, ctx.asOfDate) <= zeroLimit && isWorkingDay(ctx.asOfDate) ? "conditional" : "window_closed";
      }
      trace(ctx, "R17-window", c("zeroThirdParty", "para 6(b)"), baseInputs, w ? `${w.elapsed} working days elapsed; within=${w.within}; uncertain=${w.uncertain}` : "no report or alert recorded");
      pathways.push(path({
        id: "R2017.zero_liability.third_party", kind: "zero_liability", regime: "R2017",
        status: adjust(status), txnIds: txns.map(t => t.id), amountPaise: status === "likely" || status === "conditional" && !reported ? (amountsValid ? total : undefined) : undefined,
        conditions: zeroConditions(), cite: c("zeroThirdParty", "para 6(b)"),
        note: w?.uncertain ? "Unmodelled bank holidays may move this boundary." : undefined,
      }, ctx));
      if (fault === "third_party") {
        const limitedWindow = reported && alert ? workingWindow(from, reported, limitedLimit, uncertainty) : undefined;
        if (limitedWindow?.within) emitLimited(adjust(limitedWindow.uncertain ? "conditional" : "likely"), limitedWindow.uncertain ? ["A bank holiday may change the working-day count"] : []);
        else if (!reported && diffDays(from, ctx.asOfDate) <= limitedLimit) emitLimited("conditional", ["Still inside the 4-7 working day window if you report now"]);
        else pathways.push(path({
          id: "R2017.bank_policy", kind: "bank_policy", regime: "R2017", status: adjust("likely"),
          txnIds: txns.map(t => t.id), conditions: [cond("Reported after 7 working days", true, c("bankPolicy", "para 7(iii)"))],
          cite: c("bankPolicy", "para 7(iii)"), note: "Outcome depends on the bank's board-approved policy.",
        }, ctx));
      }
    }
    if (fault === "customer" || fault === "unknown") {
      pathways.push(path({
        id: "R2017.customer_liable", kind: "customer_liable", regime: "R2017", status: adjust("likely"),
        txnIds: txns.map(t => t.id), conditions: [cond("Customer authorised or shared credentials", fault === "customer" ? true : null, c("customer", "para 7(i)"))],
        cite: c("customer", "para 7(i)"), note: "The customer bears the loss until the bank is notified.",
      }, ctx));
    }
  };

  if (facts.fault === "unknown") gap(ctx, "missing.fault", "important", "Tell us who was at fault if you know; the bank makes the final decision.", "fault");
  addBranches(facts.fault, facts.fault === "unknown");

  const after = txns.filter(t => reportedInstant !== undefined && Date.parse(t.occurredAt) > reportedInstant);
  if (after.length) pathways.push(path({
    id: "R2017.post_report_reversal", kind: "post_report_reversal", regime: "R2017", status: conditionalForConflict("likely"),
    txnIds: after.map(t => t.id), amountPaise: amountsValid ? sumAmounts(after) : undefined,
    conditions: [cond("Transaction occurred after you reported", true, c("postReport", "para 7(i)"))],
    cite: c("postReport", "para 7(i)"),
  }, ctx));

  if (pathways.some(x => x.kind !== "zero_liability" && x.kind !== "post_report_reversal")) {
    pathways.push(path({
      id: "R2017.bank_waiver", kind: "bank_waiver", regime: "R2017", status: "guidance", txnIds: txns.map(t => t.id),
      conditions: [cond("Ask the bank to consider a discretionary waiver", true)], cite: c("waiver", "para 9"),
      note: packs.guidance.waiver.body,
    }, ctx));
  }
  return { pathways, deadlines };
}

/* ---------------------------------------------------------------- 2027 */

const CUSTOMER_ACTION                                                   = {
  shared_credentials: ["Your card, OTP or PIN details were obtained by fraud (a fraudulent EBT)", true],
  coerced: ["You approved the payment under coercion or duress (a fraudulent EBT)", true],
  voluntary: ["A payment you approved freely may not count as a fraudulent EBT", null],
};
const VOLUNTARY_NOTE = "Para 4(15A) names credentials obtained by fraud and approvals given under coercion or duress. A payment you approved freely is not named, so no amount is shown. The bank classifies your complaint (para 76K); ask it in writing.";

function buildR2027(ctx     , txns               )                                                 {
  const { facts } = ctx;
  const p = packs.regimes.R2027;
  const comp = p.compensation ;
  const c = (key        , fallback        ) => ctx.cite("R2027", key, fallback);
  const pathways            = [];
  const deadlines             = [];
  const amountsValid = txns.every(t => Number.isInteger(t.amountPaise) && t.amountPaise > 0);
  const total = sumAmounts(txns);
  const earliest = txns.map(t => istDate(t.occurredAt)).filter(Boolean).sort()[0] ?? ctx.asOfDate;
  const reported = istDate(facts.reportedToBankAt);
  const ncrp = istDate(facts.reportedToNcrpAt);
  const daysBank = reported ? diffDays(earliest, reported) : undefined;
  const daysNcrp = ncrp ? diffDays(earliest, ncrp) : undefined;
  const reportDays = p.windows.reportCalendarDays;
  const reportDue = addDays(earliest, reportDays);
  const crossBorder = txns.some(t => t.crossBorder === true);
  const conflicting = hasConflict(ctx, ["conflict.report_before_txn", "conflict.ncrp_before_txn", "invalid.amount", "conflict.duplicate_txn", "conflict.recovered_exceeds_loss"]);
  const adjust = (s               )                => conflicting && s === "likely" ? "conditional" : s;
  if (facts.bankCategory === "unknown") gap(ctx, "missing.bankCategory", "important", "Bank type is unknown; paragraph numbering is verified for commercial banks only.", "bankCategory");

  deadlines.push(deadline("R2027.report_bank", "R2027", reportDue, `Report to the bank within ${reportDays} calendar days`, c("zeroThirdParty", "para 76M"), reported, ctx));
  deadlines.push(deadline("R2027.report_ncrp", "R2027", reportDue, `Report to 1930 / NCRP within ${reportDays} calendar days`, c("compensation", "para 76T(1)"), ncrp, ctx));
  const responseDays = crossBorder ? p.bankDeadlines.crossBorderResponseCalendarDays : p.bankDeadlines.responseCalendarDays;
  deadlines.push(deadline("R2027.bank_response", "R2027", reported ? addDays(reported, responseDays) : "", `Bank response deadline (${responseDays} days${crossBorder ? ", cross-border" : ""})`, c("response", "para 76Q"), facts.bankRespondedAt ? istDate(facts.bankRespondedAt) : undefined, ctx));
  if (facts.accountType.startsWith("credit_card_")) {
    deadlines.push(deadline("R2027.cc_shadow_reversal", "R2027", reported ? addDays(reported, p.bankDeadlines.creditCardShadowReversalCalendarDays) : "", "Credit-card shadow reversal (5 calendar days)", c("ccResponse", "para 76Q"), facts.bankRespondedAt ? istDate(facts.bankRespondedAt) : undefined, ctx));
  }

  if (facts.fault === "unknown") gap(ctx, "missing.fault", "important", "Tell us who was at fault if you know; the bank makes the final decision.", "fault");
  const addBranches = (forceConditional         ) => {
    // Contract line 70: with fault=unknown every computed fault branch is
    // "conditional" with an unmet fault condition, even when the reporting
    // window has closed. Guidance and verified-abstention ("unsupported")
    // statuses are preserved.
    const a = (s               )                => forceConditional && (s === "likely" || s === "window_closed" || s === "not_applicable") ? "conditional" : adjust(s);
    if (facts.fault === "bank" || facts.fault === "unknown") {
      pathways.push(path({
        id: "R2027.zero_liability.bank", kind: "zero_liability", regime: "R2027", status: a("likely"),
        txnIds: txns.map(t => t.id), amountPaise: amountsValid ? total : undefined,
        conditions: [cond("Bank deficiency", facts.fault === "bank" ? true : null, c("zeroBank", "para 76L"))],
        cite: c("zeroBank", "para 76L"), note: "Reporting time does not affect this pathway.",
      }, ctx));
    }
    if (facts.fault === "third_party" || facts.fault === "unknown") {
      let status                = "conditional";
      if (reported && daysBank !== undefined) status = daysBank <= reportDays ? "likely" : "window_closed";
      else if (!reported && ctx.asOfDate > reportDue) status = "window_closed";
      trace(ctx, "R27-window", c("zeroThirdParty", "para 76M"), { earliest, reported, daysBank, reportDue }, `zero-liability window: ${status}`);
      pathways.push(path({
        id: "R2027.zero_liability.third_party", kind: "zero_liability", regime: "R2027", status: a(status),
        txnIds: txns.map(t => t.id), amountPaise: status === "likely" || (status === "conditional" && !reported) ? (amountsValid ? total : undefined) : undefined,
        conditions: [cond("Reported to the bank within 5 calendar days", daysBank === undefined ? null : daysBank <= reportDays, c("zeroThirdParty", "para 76M"))],
        cite: c("zeroThirdParty", "para 76M"),
      }, ctx));
      if (reported && daysBank !== undefined && daysBank > reportDays) {
        pathways.push(path({
          id: "R2027.bank_policy", kind: "bank_policy", regime: "R2027", status: a("likely"), txnIds: txns.map(t => t.id),
          conditions: [cond("Reported after 5 calendar days", true, c("bankPolicy", "para 76M"))], cite: c("bankPolicy", "para 76M"),
          note: "Outcome depends on the bank's board-approved policy.",
        }, ctx));
      }
    }
    if (facts.fault === "customer" || facts.fault === "unknown") {
      pathways.push(path({
        id: "R2027.customer_liable", kind: "customer_liable", regime: "R2027", status: a("likely"), txnIds: txns.map(t => t.id),
        conditions: [cond("Customer shared credentials or authorised the payment", facts.fault === "customer" ? true : null, c("customer", "para 76N"))],
        cite: c("customer", "para 76N"), note: "Liable only to the extent not eligible for compensation, until reported.",
      }, ctx));
      if (facts.holderType === "unknown") gap(ctx, "missing.holderType", "important", "Compensation depends on whether the holder is an individual or sole proprietor.", "holderType");
      if (facts.compensationUsedBefore === undefined || facts.compensationUsedBefore === null) gap(ctx, "missing.compensationUsedBefore", "important", "Compensation under 76T is available once in a lifetime.", "compensationUsedBefore");
      const conditions              = [
        cond("Holder is an individual or sole proprietor", facts.holderType === "unknown" ? null : comp.eligibleHolders.includes(facts.holderType), c("compensation", "para 76T(1)")),
        cond("Gross loss is at most ₹50,000", amountsValid ? total <= comp.grossLossCapPaise : null, c("compensation", "para 76N")),
        cond(`Reported to the bank within ${reportDays} calendar days`, daysBank === undefined ? null : daysBank <= reportDays, c("compensation", "para 76T(1)")),
        cond(`Reported to 1930 / NCRP within ${reportDays} calendar days`, daysNcrp === undefined ? null : daysNcrp <= reportDays, c("compensation", "para 76T(1)")),
        cond("Compensation not claimed before", facts.compensationUsedBefore == null ? null : facts.compensationUsedBefore === false, c("compensation", "para 76T(1)")),
      ];
      // Para 4(15A): is this a "fraudulent EBT" at all? Only read for customer fault.
      const action = facts.fault === "customer" && facts.customerAction ? CUSTOMER_ACTION[facts.customerAction] : undefined;
      if (action) conditions.unshift(cond(action[0], action[1], c("fraudulentEbt", "para 4(15A)")));
      const voluntary = facts.fault === "customer" && facts.customerAction === "voluntary";
      const unknown = conditions.some(x => x.met === null);
      const failedWindowOnly = conditions.filter(x => x.met === false).every(x => x.text.includes("calendar days"));
      const hasFailed = conditions.some(x => x.met === false);
      let status                = unknown ? "conditional" : !hasFailed ? "likely" : failedWindowOnly ? "window_closed" : "not_applicable";
      const unsupportedTxn = txns.some(t => (istDate(t.occurredAt) ?? "") >= comp.untilExclusive);
      if (unsupportedTxn) status = "unsupported";
      const recovered = facts.recoveredPaise ?? 0;
      const net = Math.max(0, total - recovered);
      const amount = amountsValid && Number.isFinite(recovered) && !unsupportedTxn && !voluntary && (status === "likely" || status === "conditional")
        ? Math.min(Math.floor((net * comp.ratePercent) / 100), comp.capPaise) : undefined;
      trace(ctx, "R27-compensation", c("compensation", "paras 76N, 76T(1)"),
        { grossPaise: total, recoveredPaise: recovered, daysBank, daysNcrp, holder: facts.holderType, usedBefore: facts.compensationUsedBefore, ...(action ? { action: facts.customerAction } : {}) },
        `${status}; ${amount === undefined ? "no amount" : inr(amount)}`);
      pathways.push(path({
        id: "R2027.compensation", kind: "compensation", regime: "R2027", status: a(status), txnIds: txns.map(t => t.id),
        amountPaise: amount, conditions, cite: c("compensation", "paras 76N and 76T(1)"),
        note: voluntary ? VOLUNTARY_NOTE : amount === undefined ? undefined : "Calculated from the dates you entered. RBI does not state a rounding rule; we round down in paise. The bank decides.",
        ...(unsupportedTxn ? { note: "Transactions on or after 1 Jan 2028 are outside the verified mechanism; the scheme may be reviewed." } : {}),
      }, ctx));
    }
  };
  addBranches(facts.fault === "unknown");

  const reportedInstant = facts.reportedToBankAt ? Date.parse(facts.reportedToBankAt) : undefined;
  const after = txns.filter(t => reportedInstant !== undefined && Date.parse(t.occurredAt) > reportedInstant);
  if (after.length) pathways.push(path({
    id: "R2027.post_report_reversal", kind: "post_report_reversal", regime: "R2027", status: adjust("likely"),
    txnIds: after.map(t => t.id), amountPaise: amountsValid ? sumAmounts(after) : undefined,
    conditions: [cond("Transaction occurred after you reported", true, c("postReport", "para 76O"))], cite: c("postReport", "para 76O"),
  }, ctx));
  if (pathways.some(x => x.kind !== "zero_liability" && x.kind !== "post_report_reversal")) {
    pathways.push(path({
      id: "R2027.bank_waiver", kind: "bank_waiver", regime: "R2027", status: "guidance", txnIds: txns.map(t => t.id),
      conditions: [cond("Ask the bank to consider a discretionary waiver", true)], cite: c("waiver", "para 76P"), note: packs.guidance.waiver.body,
    }, ctx));
  }
  return { pathways, deadlines };
}

/* ------------------------------------------------------------ assessment */

function citationPrefix(bankCategory                           )         {
  if (bankCategory === "commercial" || bankCategory === "unknown") return "RBI RBC (CB) 3rd Amendment Directions 2026";
  const names                         = {
    small_finance: "Small Finance Banks", payments: "Payments Banks", local_area: "Local Area Banks",
    regional_rural: "Regional Rural Banks", urban_coop: "Urban Co-operative Banks", rural_coop: "Rural Co-operative Banks",
  };
  return `RBI RBC Directions for ${names[bankCategory] ?? bankCategory}`;
}
/** Paragraph numbers are verified for commercial banks only. */
function makeCiter(bankCategory                           ) {
  return (regime          , key        , fallback        ) => {
    if (regime === "R2017") return `RBI circular 2017 (DBR.No.Leg.BC.78/09.07.005/2017-18), ${fallback}`;
    if (bankCategory === "commercial" || bankCategory === "unknown") return `${citationPrefix(bankCategory)}, ${fallback}`;
    return `${citationPrefix(bankCategory)}, paragraph numbering per your bank type's directions (${key})`;
  };
}

export function assess(facts           , asOf        )             {
  const asOfDate = istDate(asOf) ?? asOf.slice(0, 10);
  const ctx      = {
    facts, asOfDate, regimes: [], gaps: [], trace: [], bankruptFacts: new Set(),
    cite: makeCiter(facts.bankCategory),
    verified: cat => cat === "commercial",
  };
  const txns = Array.isArray(facts.transactions) ? facts.transactions : [];
  const seen = new Set        ();
  const total = sumAmounts(txns);
  const instants = txns.map(t => Date.parse(t.occurredAt)).filter(Number.isFinite);
  const earliestInstant = instants.length ? Math.min(...instants) : undefined;
  for (const t of txns) {
    if (seen.has(t.id)) { gap(ctx, "conflict.duplicate_txn", "blocker", "Two entries share the same transaction id.", "transactions"); ctx.bankruptFacts.add("conflict.duplicate_txn"); }
    seen.add(t.id);
    if (!Number.isInteger(t.amountPaise) || t.amountPaise <= 0) {
      gap(ctx, "invalid.amount", "blocker", "Amounts must be positive whole paise.", "transactions"); ctx.bankruptFacts.add("invalid.amount");
    }
    if (t.bankAlertAt && Date.parse(t.bankAlertAt) < Date.parse(t.occurredAt)) {
      gap(ctx, "conflict.alert_before_txn", "blocker", "The bank alert is dated before the transaction.", "bankAlertAt"); ctx.bankruptFacts.add("conflict.alert_before_txn");
    }
  }
  if (earliestInstant !== undefined) {
    if (facts.reportedToBankAt && Date.parse(facts.reportedToBankAt) < earliestInstant) {
      gap(ctx, "conflict.report_before_txn", "blocker", "The bank report is dated before the transaction.", "reportedToBankAt"); ctx.bankruptFacts.add("conflict.report_before_txn");
    }
    if (facts.reportedToNcrpAt && Date.parse(facts.reportedToNcrpAt) < earliestInstant) {
      gap(ctx, "conflict.ncrp_before_txn", "blocker", "The 1930 report is dated before the transaction.", "reportedToNcrpAt"); ctx.bankruptFacts.add("conflict.ncrp_before_txn");
    }
  }
  if (facts.recoveredPaise !== undefined && facts.recoveredPaise > total) {
    gap(ctx, "conflict.recovered_exceeds_loss", "blocker", "Recovered amount is greater than the total loss.", "recoveredPaise"); ctx.bankruptFacts.add("conflict.recovered_exceeds_loss");
  }
  if (!facts.reportedToBankAt) gap(ctx, "missing.reportedToBankAt", "important", "The bank-report timestamp sets your deadlines.", "reportedToBankAt");
  if (!facts.reportedToNcrpAt) gap(ctx, "missing.reportedToNcrpAt", "important", "The 1930/NCRP report is needed for compensation and money restoration.", "reportedToNcrpAt");
  if (facts.reportedToNcrpAt && !facts.ncrpAckNumber) gap(ctx, "missing.ncrpAckNumber", "important", "Without the 14-digit acknowledgement you cannot use the I4C restoration module.", "ncrpAckNumber");

  const regimes = [...new Set(txns.map(regimeFor))]              ;
  ctx.regimes = regimes;
  const regimesList = txns.map(t => ({ txnId: t.id, regime: regimeFor(t) }));
  trace(ctx, "regime", "RBI RBC Third Amendment Directions 2026, para 3(2)", { asOf, txnDates: txns.map(t => istDate(t.occurredAt)) }, regimes.join(",") || "no transactions");
  let pathways            = [];
  let deadlines             = [];
  if (regimes.includes("R2017")) {
    const r = buildR2017(ctx, txns.filter(t => regimeFor(t) === "R2017"));
    pathways = pathways.concat(r.pathways); deadlines = deadlines.concat(r.deadlines);
  }
  if (regimes.includes("R2027")) {
    const r = buildR2027(ctx, txns.filter(t => regimeFor(t) === "R2027"));
    pathways = pathways.concat(r.pathways); deadlines = deadlines.concat(r.deadlines);
  }
  pathways.push(path({
    id: "freeze_restoration", kind: "freeze_restoration", regime: null, status: "guidance", txnIds: txns.map(t => t.id),
    conditions: [cond("Report to 1930 / cybercrime.gov.in and ask the bank to freeze the receiving account", true)],
    cite: packs.guidance.freeze.cite, citeVerified: true, note: packs.guidance.freeze.body,
  }, ctx));
  pathways.push(path({
    id: "ombudsman", kind: "ombudsman", regime: null, status: "guidance", txnIds: txns.map(t => t.id),
    conditions: [cond("Escalate after the bank's response or deadline", true)],
    cite: packs.guidance.ombudsman.cite, citeVerified: true, note: packs.guidance.ombudsman.body,
  }, ctx));
  return {
    engineVersion: ENGINE_VERSION, asOf, hypothetical: false, regimes: regimesList,
    pathways, deadlines, gaps: ctx.gaps, trace: ctx.trace,
  };
}

/** What-if: returns a fresh assessment and a diff against the base assessment. */
export function simulate(base           , patch           , asOf        )             {
  const before = assess(base, asOf);
  const next = assess({ ...base, ...patch }, asOf);
  const changes           = [];
  const beforeById = new Map(before.pathways.map(p => [p.id, p]));
  for (const p of next.pathways) {
    const old = beforeById.get(p.id);
    if (!old) continue;
    if (old.status !== p.status) changes.push({ id: p.id, field: "status", from: old.status, to: p.status });
    if (old.amountPaise !== p.amountPaise) changes.push({ id: p.id, field: "amountPaise", from: old.amountPaise, to: p.amountPaise });
  }
  return { ...next, hypothetical: true, changes };
}

export { packs };
