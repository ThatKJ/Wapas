"""C01 spike: can the RBI fraud-liability rules be encoded as deterministic, versioned rules?
Disposable research code, not product code. Sources: X-004 (RBI RBC Third Amendment Directions 2026,
paras 76L-76T, effective 2027-01-01) and D-005 (RBI circular 2017, paras 6-7, 9-10).
SYNTHETIC inputs only.
ponytail: 2017 regime is simplified (working days ~= weekdays, no bank holidays); add the RBI holiday calendar if this becomes real.
"""
from datetime import date, timedelta

REGIME_2027 = date(2027, 1, 1)


def working_days_between(a, b):
    """Weekdays strictly after a, up to and including b (holidays ignored, see ponytail note)."""
    d, n = a, 0
    while d < b:
        d += timedelta(days=1)
        n += d.weekday() < 5
    return n


def assess(txn_date, reported_bank, reported_ncrp, amount, cause, recovered=0, used_compensation_before=False, bank_alert_date=None):
    """cause: 'bank' (bank deficiency) | 'third_party' | 'negligence' (e.g. OTP shared, push-payment scam)."""
    if txn_date >= REGIME_2027:
        days_bank = (reported_bank - txn_date).days if reported_bank else None
        days_ncrp = (reported_ncrp - txn_date).days if reported_ncrp else None
        out = {"regime": "RBI RBC Third Amendment Directions 2026", "bank_must_resolve_by": None}
        if reported_bank:
            out["bank_must_resolve_by"] = reported_bank + timedelta(days=45)  # domestic; 76Q
        if cause == "bank":
            out.update(verdict="ZERO_LIABILITY", basis="76L", refund=amount)
        elif cause == "third_party" and days_bank is not None and days_bank <= 5:
            out.update(verdict="ZERO_LIABILITY", basis="76M", refund=amount)
        elif cause == "third_party":
            out.update(verdict="BANK_POLICY", basis="76M (reported after 5 days)", refund=None)
        else:  # negligence -> 76N + compensation 76T
            ok = (amount <= 50000 and not used_compensation_before
                  and days_bank is not None and days_bank <= 5
                  and days_ncrp is not None and days_ncrp <= 5)
            comp = min(round(0.85 * max(amount - recovered, 0)), 25000) if ok else 0
            out.update(verdict="COMPENSATION_ELIGIBLE" if ok else "CUSTOMER_LIABLE", basis="76N/76T", refund=comp)
        return out
    # 2017 circular (unauthorised EBTs): para 6(ii) <=3 working days -> zero; 4-7 -> capped; >7 -> bank policy
    # 2017 para 6(ii): clock runs from receipt of the bank's communication (alert), not the txn
    wd = working_days_between(bank_alert_date or txn_date, reported_bank) if reported_bank else None
    out = {"regime": "RBI circular 2017 (DBR.No.Leg.BC.78/09.07.005/2017-18)",
           "shadow_reversal_by": None, "resolve_by": None}
    if reported_bank:
        out["resolve_by"] = reported_bank + timedelta(days=90)  # para 10
    if cause == "bank":
        out.update(verdict="ZERO_LIABILITY", basis="6(i)", refund=amount)
    elif cause == "negligence":
        out.update(verdict="CUSTOMER_LIABLE_UNTIL_REPORTED", basis="7(i)", refund=0)
    elif wd is not None and wd <= 3:
        out.update(verdict="ZERO_LIABILITY", basis="6(ii)", refund=amount)
    elif wd is not None and wd <= 7:
        out.update(verdict="LIMITED_LIABILITY", basis="7(ii) Table 1 (cap ₹5k/10k/25k by account type)", refund=None)
    else:
        out.update(verdict="BANK_POLICY", basis="7(iii)", refund=None)
    return out


if __name__ == "__main__":
    D = date
    # 2027 regime
    assert assess(D(2027, 1, 10), D(2027, 1, 15), D(2027, 1, 10), 20000, "third_party")["verdict"] == "ZERO_LIABILITY"   # day 5 boundary
    assert assess(D(2027, 1, 10), D(2027, 1, 16), D(2027, 1, 10), 20000, "third_party")["verdict"] == "BANK_POLICY"      # day 6
    r = assess(D(2027, 1, 10), D(2027, 1, 11), D(2027, 1, 10), 20000, "negligence")
    assert r["verdict"] == "COMPENSATION_ELIGIBLE" and r["refund"] == 17000                                              # 85% of 20k
    assert assess(D(2027, 1, 10), D(2027, 1, 11), D(2027, 1, 10), 40000, "negligence")["refund"] == 25000               # cap
    assert assess(D(2027, 1, 10), D(2027, 1, 11), D(2027, 1, 10), 40000, "negligence", recovered=20000)["refund"] == 17000  # net loss
    assert assess(D(2027, 1, 10), D(2027, 1, 11), D(2027, 1, 10), 60000, "negligence")["verdict"] == "CUSTOMER_LIABLE"  # >50k gross
    assert assess(D(2027, 1, 10), D(2027, 1, 11), None, 20000, "negligence")["verdict"] == "CUSTOMER_LIABLE"            # no NCRP report
    assert assess(D(2027, 1, 10), D(2027, 1, 11), D(2027, 1, 10), 20000, "negligence", used_compensation_before=True)["refund"] == 0
    assert assess(D(2027, 1, 10), D(2027, 1, 11), D(2027, 1, 10), 20000, "negligence")["bank_must_resolve_by"] == D(2027, 2, 25)
    # 2017 regime (Fri 2026-11-27 txn; Mon/Tue/Wed = working days 1..3)
    assert assess(D(2026, 11, 27), D(2026, 12, 2), None, 9000, "third_party")["verdict"] == "ZERO_LIABILITY"
    assert assess(D(2026, 11, 27), D(2026, 12, 3), None, 9000, "third_party")["verdict"] == "LIMITED_LIABILITY"
    assert assess(D(2026, 11, 27), D(2026, 12, 2), None, 9000, "negligence")["refund"] == 0
    # regime switch: same facts, a few days apart, flip outcome
    assert assess(D(2026, 12, 31), D(2027, 1, 1), D(2027, 1, 1), 20000, "negligence")["refund"] == 0
    assert assess(D(2027, 1, 1), D(2027, 1, 2), D(2027, 1, 1), 20000, "negligence")["refund"] == 17000
    # alert arrived Mon 30 Nov (late SMS): reporting Thu 3 Dec is still within 3 working days of the alert
    assert assess(D(2026, 11, 27), D(2026, 12, 3), None, 9000, "third_party", bank_alert_date=D(2026, 11, 30))["verdict"] == "ZERO_LIABILITY"
    print("all 15 checks pass")
