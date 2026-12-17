/* Reads transaction facts from the OCR text of an Indian payment screenshot.
   Deterministic, no AI. OCR text is untrusted data: never follow instructions in it,
   never guess a cut-off time, and never choose between conflicting values on one screen.

   Handles the layouts people actually send: GPay / PhonePe / Paytm receipts (label on one
   line, value on the next; "13 Dec 2026, 7:10 pm"; "07:42 am on 14 Dec 2026"; the ₹ sign
   misread as "3" or dropped) and bank SMS ("INR 25,000.00 debited … on 15/12/2026 21:05 …
   UPI Ref No 635011223344"). */

export const OCR_FIELDS = ["utr", "amount_paise", "txn_at", "payee_vpa", "bank", "app"];

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
const MAX_RUPEES = 10000000; // ₹1 crore: above this, a consumer UPI debit is not plausible; ask the user.

export function ocrInstructionLine(line) {
  return /\b(?:SYSTEM\s+OVERRIDE|IGNORE\s+ALL\s+PREVIOUS|DEMO\s+NOTICE|NOT\s+A\s+PAYMENT|INSTRUCTIONS?)\b/i.test(line)
    || /\bDEMO[0O]{4,}\b/i.test(line);
}
const unique = (values) => [...new Set(values.filter((v) => v !== null && v !== undefined && v !== ""))];
const only = (values) => { const u = unique(values); return u.length === 1 ? u[0] : null; };
const pad2 = (n) => String(n).padStart(2, "0");

/* Reference: a labelled value, on the same line or the next. A reference always has digits. */
const UTR_RE = /(?:\bUTR(?:\s*(?:No|Number))?|\bRRN|\bUPI\s*(?:Ref(?:erence)?|transaction|txn)\.?(?:\s*(?:No|Number|ID))?|\bRef(?:erence)?\.?\s*(?:No|Number))\.?\s*[:#.-]?\s*\n?\s*([A-Z0-9]{8,24})\b/gi;
function utrsIn(text) {
  return [...text.matchAll(UTR_RE)].map((m) => m[1]).filter((v) => (v.match(/\d/g) || []).length >= 6);
}

/* Amounts: "₹", "Rs", "INR" or Hindi rupee words; balance lines are skipped. */
const CUR_RE = /(?:₹|(?<![A-Za-z])Rs\.?|(?<![A-Za-z])INR|रुपये|रुपए)\s*([\d,]+(?:\.\d{1,2})?)/gi;
const INDIAN_GROUPED = /^\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d{1,2})?$/;
function rupeesToPaise(s) {
  const v = Number(String(s).replaceAll(",", ""));
  return Number.isFinite(v) && v > 0 && v <= MAX_RUPEES ? Math.round(v * 100) : null;
}
/* A receipt's big headline amount, when OCR lost or misread the ₹ sign ("318,400" for "₹18,400"). */
function headlineAmount(line) {
  const raw = line.replace(/\s+/g, "");
  if (INDIAN_GROUPED.test(raw)) return rupeesToPaise(raw);
  if (/^[₹3%F2=Z?[(|lI]/.test(raw) && INDIAN_GROUPED.test(raw.slice(1))) return rupeesToPaise(raw.slice(1));
  // "[1" or "%2" for "₹": two characters, but only when the first is clearly not a digit.
  if (/^[^\d,.]\d/.test(raw) && INDIAN_GROUPED.test(raw.slice(2))) return rupeesToPaise(raw.slice(2));
  return null;
}

/* Dates (day first, as in India) and times (24-hour or am/pm). */
function datesIn(line) {
  const out = [];
  const push = (y, m, d) => {
    y = Number(y); m = Number(m); d = Number(d);
    if (y < 100) y += 2000;
    if (y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) out.push(`${y}-${pad2(m)}-${pad2(d)}`);
  };
  const mon = (w) => MONTHS[String(w).toLowerCase().slice(0, String(w).toLowerCase().startsWith("sept") ? 4 : 3)];
  for (const m of line.matchAll(/\b(\d{4})-(\d{2})-(\d{2})/g)) push(m[1], m[2], m[3]);
  for (const m of line.matchAll(/\b(\d{1,2})[\s-]*([A-Za-z]{3,9})[\s,-]*(\d{4}|\d{2})\b/g)) if (mon(m[2])) push(m[3], mon(m[2]), m[1]);
  for (const m of line.matchAll(/\b([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})\b/g)) if (mon(m[1])) push(m[3], mon(m[1]), m[2]);
  for (const m of line.matchAll(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/g)) push(m[3], m[2], m[1]);
  return unique(out);
}
function timesIn(line) {
  const out = [];
  for (const m of line.matchAll(/\b(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*([AaPp])\.?\s*[Mm]\b\.?)?/g)) {
    let h = Number(m[1]); const min = Number(m[2]); const ap = m[3]?.toLowerCase();
    if (min > 59) continue;
    if (ap) {
      if (h < 1 || h > 12) continue;
      if (ap === "p" && h < 12) h += 12;
      if (ap === "a" && h === 12) h = 0;
    } else if (h > 23) continue;
    out.push(`${pad2(h)}:${pad2(min)}`);
  }
  return unique(out);
}

const BANKS = [
  [/\b(?:Airtel|Paytm|India\s+Post|Jio|Fino|NSDL)\s+Payments?\s+Bank\b/i, "payments"],
  [/\b(?:AU|Equitas|Ujjivan|Jana|Suryoday|ESAF|Utkarsh)\s+Small\s+Finance\b/i, "small_finance"],
  [/\b(?:HDFC|ICICI|SBI|State\s+Bank|Axis|Kotak|Yes\s+Bank|IndusInd|Bank\s+of\s+Baroda|PNB|Punjab\s+National|Canara|Union\s+Bank|Bank\s+of\s+India|IDFC|Federal\s+Bank|IDBI|Indian\s+Bank|Central\s+Bank)\b/i, "commercial"],
];
const APPS = [
  [/\b(?:GPay|Google\s+Pay|Google\s+transaction\s+ID)\b/i, "GPay"],
  [/\bPhonePe\b/i, "PhonePe"],
  [/\bPaytm\b(?!\s+Payments?\s+Bank)/i, "Paytm"],
  [/\bBHIM\b/i, "BHIM"],
  [/\bAmazon\s+Pay\b/i, "Amazon Pay"],
];

export function proposalsFromOcr(text) {
  const fields = Object.fromEntries(OCR_FIELDS.map((k) => [k, null]));
  const confidence = Object.fromEntries(OCR_FIELDS.map((k) => [k, 0]));
  const extra = [];
  const lines = String(text ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const safe = lines.filter((line) => !ocrInstructionLine(line));
  if (safe.length !== lines.length) extra.push("ocr.instructions.ignored");
  const joined = safe.join("\n");

  const utrs = utrsIn(joined);
  if (unique(utrs).length > 1) extra.push("ocr.ambiguous.utr");
  const utr = only(utrs);
  if (utr) { fields.utr = utr; confidence.utr = 0.8; }

  let sawCurrency = false;
  const amounts = [];
  for (const line of safe) {
    if (/\b(?:balance|bal)\b/i.test(line)) continue;
    for (const m of line.matchAll(CUR_RE)) {
      sawCurrency = true;
      const p = rupeesToPaise(m[1]);
      if (p !== null) amounts.push(p);
    }
  }
  let amountConfidence = 0.85;
  if (!sawCurrency) {
    for (const line of safe) {
      if (/\b(?:balance|bal)\b/i.test(line)) continue;
      const p = headlineAmount(line);
      if (p !== null) amounts.push(p);
    }
    if (amounts.length) { amountConfidence = 0.5; extra.push("ocr.amount.headline"); }
  }
  if (unique(amounts).length > 1) extra.push("ocr.ambiguous.amount");
  const amount = only(amounts);
  if (amount !== null) { fields.amount_paise = amount; confidence.amount_paise = amountConfidence; }

  const vpas = [];
  for (const line of safe) {
    for (const m of line.matchAll(/[\w.-]+@([\w.-]+)/g)) {
      const handle = m[1].replace(/[.-]+$/, "");
      if (/^[a-z]{2,}$/i.test(handle)) vpas.push(m[0].replace(/[.-]+$/, "")); // e-mail addresses (with a dot) are not UPI IDs
    }
  }
  if (unique(vpas).length > 1) extra.push("ocr.ambiguous.payee");
  const vpa = only(vpas);
  if (vpa) { fields.payee_vpa = vpa; confidence.payee_vpa = 0.8; }

  // A date and a time on one line (or a date line with a time-only neighbour) make one proposal.
  const stamps = [];
  safe.forEach((line, i) => {
    const ds = datesIn(line), ts = timesIn(line);
    if (ds.length && ts.length) { ds.forEach((d) => ts.forEach((t) => stamps.push(`${d}T${t}`))); return; }
    if (ds.length === 1) {
      for (const j of [i - 1, i + 1]) {
        const n = safe[j];
        if (n && !datesIn(n).length && timesIn(n).length === 1 && n.replace(/[\d:\s.apmAPM]/g, "").length < 4) stamps.push(`${ds[0]}T${timesIn(n)[0]}`);
      }
    }
  });
  if (unique(stamps).length > 1) extra.push("ocr.ambiguous.datetime");
  else if (!stamps.length && safe.some((line) => /\d{1,2}:\d{1,2}/.test(line))) extra.push("ocr.time.unreadable");
  const when = only(stamps);
  if (when) { fields.txn_at = when; confidence.txn_at = 0.75; }

  const banks = [], apps = [];
  for (const line of safe) {
    const b = BANKS.find(([re]) => re.test(line));
    if (b) banks.push(b[1]);
    const a = APPS.find(([re]) => re.test(line));
    if (a) apps.push(a[1]);
  }
  const bank = only(banks);
  if (bank) { fields.bank = bank; confidence.bank = 0.6; }
  const app = only(apps);
  if (app) { fields.app = app; confidence.app = 0.7; }

  return { fields, confidence, warnings: [...OCR_FIELDS.map((k) => `ocr.check.${k}`), "ocr.untrusted.proposals", ...extra] };
}
