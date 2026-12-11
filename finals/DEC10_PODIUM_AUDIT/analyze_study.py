"""Summarize anonymous observations from the Wapas paired study."""
import csv
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("study_results.csv")
with path.open(encoding="utf-8-sig", newline="") as stream:
    rows = list(csv.DictReader(stream))
pairs = defaultdict(dict)
for i, row in enumerate(rows, start=2):
    participant = row["participant_id"].strip()
    arm = row["condition"].strip()
    if not participant or arm not in {"official", "wapas"} or arm in pairs[participant]:
        sys.exit(f"Row {i}: expected an anonymous ID and one unique observation per condition")
    for key in ("completed", "first_action_correct", "bank", "1930", "ack_time", "evidence", "deadline_correct"):
        if row[key] not in {"0", "1"}:
            sys.exit(f"Row {i}: enter 0 or 1 for {key}")
    for key in ("first_action_seconds", "checklist_seconds"):
        if row[key] and not (math.isfinite(float(row[key])) and 0 <= float(row[key]) <= 300):
            sys.exit(f"Row {i}: invalid time in {key}")
    pairs[participant][arm] = row
print(f"Participants: {len(pairs)}. Observations: {len(rows)}.")
if not rows:
    sys.exit(0)
for arm in ("official", "wapas"):
    sample = [pair[arm] for pair in pairs.values() if arm in pair]
    print(arm, "language mix", dict(Counter(r["language"] for r in sample)))
    for key in ("first_action_correct", "completed", "deadline_correct"):
        print(key, sum(int(r[key]) for r in sample), "/", len(sample))
for key, outcome in (("first_action_seconds", "first_action_correct"), ("checklist_seconds", "completed")):
    deltas = []
    for pair in pairs.values():
        if len(pair) == 2 and all(r[outcome] == "1" and r[key] for r in pair.values()):
            deltas.append(float(pair["wapas"][key]) - float(pair["official"][key]))
    print(key, "paired median seconds, Wapas minus official:", median(deltas) if deltas else "unavailable", "paired n:", len(deltas))
print("Paired timings include successful timed pairs only. Review failures and prompts alongside timings. Convenience sample.")
