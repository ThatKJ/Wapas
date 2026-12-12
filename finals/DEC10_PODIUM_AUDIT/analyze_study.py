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
if rows:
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

# Wapas-only secondary tasks (outside primary timing): one row per participant per task.
secondary = path.with_name("study_secondary.csv")
if secondary.exists():
    with secondary.open(encoding="utf-8-sig", newline="") as stream:
        extra = list(csv.DictReader(stream))
    tasks = {"evidence_priority", "complaint_verification", "timeline_reasoning", "resolve_disagreement", "next_action", "record_report", "recovery_fee", "rejected_complaint", "parent_help"}
    by_task = defaultdict(list)
    for i, row in enumerate(extra, start=2):
        if not row["participant_id"].strip() or row["task"] not in tasks or row["correct"] not in {"0", "1"}:
            sys.exit(f"{secondary.name} row {i}: need an anonymous ID, task in {sorted(tasks)} and correct 0/1")
        if row.get("variant", "") not in {"", "A", "B"} or row.get("case", "") not in {"", "1", "2"}:
            sys.exit(f"{secondary.name} row {i}: variant must be A, B or blank; case 1, 2 or blank")
        # Times are only ever compared within the same task and the same case.
        by_task[(row["task"], row.get("case", "") or "-", row.get("variant", "") or "-")].append(row)
    print(f"Secondary observations: {len(extra)}.")
    for (task, case, variant), sample in sorted(by_task.items()):
        times = [float(r["seconds"]) for r in sample if r["correct"] == "1" and r["seconds"]]
        print(task, "case", case, "variant", variant, sum(int(r["correct"]) for r in sample), "/", len(sample),
              "median seconds (correct only):", median(times) if times else "unavailable",
              "prompted:", sum(1 for r in sample if r["help"] not in {"", "0"}))
