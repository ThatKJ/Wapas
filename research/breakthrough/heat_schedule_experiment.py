"""Experiment: forecast-driven heat-safe shift optimisation vs fixed shifts.
REAL input: Open-Meteo archive, Ahmedabad (23.03N, 72.58E), May 2026, hourly. No synthetic weather.
WBGT: Australian BoM shade approximation WBGT = 0.567*Ta + 0.393*e + 3.94 (e = vapour pressure, hPa).
  ponytail: shade-only approximation UNDERESTIMATES sun-exposed WBGT; replace with Liljegren (globe temp from
  shortwave radiation + wind) before product use. Results below are therefore optimistic for baselines.
Work-rest allowance per hour (ILLUSTRATIVE graded table, configurable; not quoted from ISO 7243):
  WBGT <= L: 60 min, <= L+1: 45, <= L+2: 30, <= L+3: 15, else 0.   L = 28 C (moderate work, acclimatised; press-cited, unverified).
Task: 8 productive hours/day of moderate work. Shift options must lie within 05:00-20:00.
"""
import json, math, sys, itertools
L = float(sys.argv[1]) if len(sys.argv) > 1 else 28.0
d = json.load(open(__file__.rsplit('/', 1)[0] + '/openmeteo_ahmedabad_2026-05.json'))['hourly']

def wbgt(t, rh):
    e = rh / 100 * 6.105 * math.exp(17.27 * t / (237.7 + t))
    return 0.567 * t + 0.393 * e + 3.94

def allow(w):
    for k, m in ((0, 60), (1, 45), (2, 30), (3, 15)):
        if w <= L + k: return m
    return 0

days = {}
for ts, t, rh in zip(d['time'], d['temperature_2m'], d['relative_humidity_2m']):
    days.setdefault(ts[:10], {})[int(ts[11:13])] = wbgt(t, rh)

BASE = {"standard 08-17 (lunch 12-13)": [8, 9, 10, 11, 13, 14, 15, 16],
        "advisory 07-12 + 15-18 (no work 12-15)": [7, 8, 9, 10, 11, 15, 16, 17]}
NEED = 480

def evaluate(day, hours):
    prod = sum(allow(day[h]) for h in hours)                          # compliant productive minutes
    viol = sum(60 - allow(day[h]) for h in hours)                     # minutes over limit if crew works full hours (as practised)
    return prod, viol

def optimise(day):
    """Best schedule: up to 2 blocks, total <= 11 paid hours, in 05..19; maximise compliant productive minutes
    (capped at NEED), tie-break fewer paid hours. Exhaustive (tiny search space, provably optimal for this model)."""
    best = None
    H = range(5, 20)
    blocks = [(a, b) for a in H for b in H if b >= a]
    for (a1, b1), (a2, b2) in itertools.product(blocks, [(None, None)] + blocks):
        hrs = set(range(a1, b1 + 1)) | (set(range(a2, b2 + 1)) if a2 is not None and a2 > b1 + 1 else set())
        if a2 is not None and not a2 > b1 + 1: continue
        if len(hrs) > 11: continue
        prod = min(NEED, sum(allow(day[h]) for h in hrs))
        key = (prod, -len(hrs))
        if best is None or key > best[0]: best = (key, sorted(hrs))
    return best[1]

tot = {k: [0, 0, 0] for k in list(BASE) + ["optimised"]}   # prod, viol, days meeting 8h compliant
for date, day in sorted(days.items()):
    if len(day) < 24: continue
    for k, hrs in BASE.items():
        p, v = evaluate(day, hrs); tot[k][0] += min(p, NEED); tot[k][1] += v; tot[k][2] += p >= NEED
    hrs = optimise(day); p, v = evaluate(day, hrs)
    tot["optimised"][0] += min(p, NEED); tot["optimised"][1] += 0; tot["optimised"][2] += p >= NEED
n = sum(1 for x in days.values() if len(x) == 24)
print(f"Ahmedabad May 2026, {n} days, limit L={L} C (shade WBGT approx)")
print(f"{'schedule':42} {'compliant prod h/day':>21} {'over-limit min/day':>19} {'days with full 8h':>18}")
for k, (p, v, ok) in tot.items():
    print(f"{k:42} {p/n/60:21.2f} {v/n:19.1f} {ok:>14}/{n}")
peak = max(max(x.values()) for x in days.values())
print(f"peak hourly shade-WBGT: {peak:.1f} C")
sample = sorted(days)[14]; print("sample day", sample, "optimised hours:", optimise(days[sample]))
