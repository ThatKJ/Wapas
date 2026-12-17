"""Train the W.A.P.A.S. scam-likeness model (logistic regression) and write backend/rules/scam_model.json.

Usage (from wapas/):
  python3 ml/train.py --uci SMSSpamCollection --clove clove.tsv --shield sms_fraud_classification.json

Data (downloaded separately, not committed; see ml/README.md):
- UCI SMS Spam Collection (Almeida & Gomez Hidalgo, 2011; CC BY 4.0).
- CloveAI/india-spam-sms (MIT): 20,010 Indian SMS, label 1 = scam. Machine-generated: only 63 patterns
  once names and numbers are removed, so it adds coverage, not independent evidence.
- haxrits/ScamShield-IN (OpenRAIL): 577 labelled Indian SMS (label legit/fraud); the rest of the file is unrelated.
- ml/india_examples.tsv: 80 Indian scam and genuine messages written by the team (no real people's data).

Every accuracy figure is measured on messages the scoring model never trained on:
- Clove: whole patterns are held out (see template()), so test messages are never renamed copies.
- ScamShield-IN and the team's examples: 5-fold cross-validation.
- The rule-based check is measured on the same messages, alone and together with the model.
The shipped model then learns from everything. Deterministic (fixed seed). Pure Python, no extra libraries.
"""
from __future__ import annotations

import argparse
import json
import re
import zlib
import math
import random
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from ml_model import features  # noqa: E402  (same tokeniser as the server)
import network_rules  # noqa: E402

SEED = 7
TEAM_WEIGHT = 5         # the team's 80 examples count 5 times
SHIELD_WEIGHT = 3       # ScamShield-IN's 577 count 3 times
MIN_DF = 2
MAX_FEATURES = 15000
EPOCHS = 12


def _tsv(path: Path, labels: dict) -> list:
    rows = []
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        if not line or line.startswith("#"):
            continue
        label, _, text = line.partition("\t")
        if label in labels and text.strip():
            rows.append((labels[label], " ".join(text.split())))
    return rows


def load(args) -> dict:
    shield, seen = [], set()
    for item in json.loads(Path(args.shield).read_text(encoding="utf-8")):
        text = " ".join(str(item.get("message") or "").split())
        if item.get("label") in ("legit", "fraud") and text and text not in seen:
            seen.add(text)
            shield.append((1 if item["label"] == "fraud" else 0, text))
    return {"uci": _tsv(Path(args.uci), {"ham": 0, "spam": 1}),
            "clove": _tsv(Path(args.clove), {"0": 0, "1": 1}),
            "shield": shield,
            "team": _tsv(ROOT / "ml" / "india_examples.tsv", {"ham": 0, "scam": 1})}


def template(text: str) -> str:
    """The message pattern: links, numbers and capitalised names (banks, brands, places) removed.
    Clove's 20,010 messages reduce to 63 such patterns, so they are split by pattern, never by message."""
    t = re.sub(r"https?://\S+|www\.\S+|\S+\.(?:com|in|co)\b|\S*\d\S*", " ", text)
    return " ".join(w.lower() for w in re.findall(r"[A-Za-z]+", t) if not w[0].isupper())


def split(rows: list, test_share: float) -> tuple[list, list]:
    rng = random.Random(SEED)
    train, test = [], []
    for y in (0, 1):
        group = [r for r in rows if r[0] == y]
        rng.shuffle(group)
        k = round(len(group) * test_share)
        test += group[:k]
        train += group[k:]
    return train, test


def fit(rows: list[tuple[int, str, int]]) -> dict:
    """Logistic regression on word/word-pair presence, trained with SGD (fixed seed), L2-regularised."""
    docs = [(y, features(t), w) for y, t, w in rows]
    df = Counter(f for _, fs, w in docs for f in fs for _ in range(w))
    vocab = {f for f, c in df.items() if c >= MIN_DF}
    docs = [(y, [f for f in fs if f in vocab], w) for y, fs, w in docs]
    pos = sum(w for y, _, w in docs if y)
    neg = sum(w for y, _, w in docs if not y)
    cw = {1: (pos + neg) / (2 * pos), 0: (pos + neg) / (2 * neg)}   # balanced classes
    weights: dict[str, float] = {}
    bias, rng, l2 = 0.0, random.Random(SEED), 1e-4
    order = [d for d in docs for _ in range(d[2])]
    for epoch in range(EPOCHS):
        rng.shuffle(order)
        lr = 0.5 / (1 + epoch)
        for y, fs, _ in order:
            z = bias + sum(weights.get(f, 0.0) for f in fs)
            p = 1 / (1 + math.exp(-max(-30.0, min(30.0, z))))
            g = (p - y) * cw[y]
            bias -= lr * g
            for f in fs:
                w = weights.get(f, 0.0)
                weights[f] = w - lr * (g + l2 * w)
    weights = dict(sorted(weights.items(), key=lambda kv: -abs(kv[1]))[:MAX_FEATURES])
    return {"bias": round(bias, 4), "weights": {k: round(v, 3) for k, v in weights.items() if abs(v) >= 0.01}}


def evaluate(model: dict, rows: list) -> dict:
    tp = fp = tn = fn = 0
    for y, text in rows:
        z = model["bias"] + sum(model["weights"].get(f, 0.0) for f in features(text))
        pred = 1 if z >= 0 else 0
        tp += pred and y
        fp += pred and not y
        tn += (not pred) and (not y)
        fn += (not pred) and y
    prec = tp / (tp + fp) if tp + fp else 0.0
    rec = tp / (tp + fn) if tp + fn else 0.0
    return {"messages": len(rows), "accuracy": round((tp + tn) / len(rows), 4), "precision": round(prec, 4),
            "recall": round(rec, 4), "false_positive_rate": round(fp / (fp + tn), 4) if fp + tn else 0.0,
            "tp": tp, "fp": fp, "tn": tn, "fn": fn}


def _rate(t: dict, n: int) -> dict:
    tp, fp, tn, fn = t["tp"], t["fp"], t["tn"], t["fn"]
    return {"messages": n, "accuracy": round((tp + tn) / n, 4),
            "precision": round(tp / (tp + fp), 4) if tp + fp else 0.0, "recall": round(tp / (tp + fn), 4) if tp + fn else 0.0,
            "false_positive_rate": round(fp / (fp + tn), 4) if fp + tn else 0.0, **t}


def _count(rows: list, preds: list) -> dict:
    t = {"tp": 0, "fp": 0, "tn": 0, "fn": 0}
    for (y, _), p in zip(rows, preds):
        t[("t" if bool(p) == bool(y) else "f") + ("p" if p else "n")] += 1
    return t


def _predict(model: dict, text: str) -> bool:
    return model["bias"] + sum(model["weights"].get(f, 0.0) for f in features(text)) >= 0


def cross_validated(fixed: list, rows: list, weight: int, folds: int = 5) -> list:
    """A prediction for every row from a model that never saw that row."""
    rng = random.Random(SEED)
    order = list(range(len(rows)))
    rng.shuffle(order)
    preds = [False] * len(rows)
    for k in range(folds):
        held = [i for j, i in enumerate(order) if j % folds == k]
        model = fit(fixed + [(rows[i][0], rows[i][1], weight) for j, i in enumerate(order) if j % folds != k])
        for i in held:
            preds[i] = _predict(model, rows[i][1])
    return preds


def rules_flag(text: str) -> bool:
    """The deterministic rule-based check warns (medium or high)."""
    weights, signals, critical, _ = network_rules.analyze_message(text)
    return network_rules.assemble(weights, signals, critical, [])["risk"]["level"] in ("medium", "high")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--uci", required=True)
    ap.add_argument("--clove", required=True)
    ap.add_argument("--shield", required=True)
    d = load(ap.parse_args())
    uci_train, uci_test = split(d["uci"], 0.2)
    cl_train = [r for r in d["clove"] if zlib.crc32(template(r[1]).encode()) % 5]
    cl_test = [r for r in d["clove"] if not zlib.crc32(template(r[1]).encode()) % 5]
    assert not {template(t) for _, t in cl_train} & {template(t) for _, t in cl_test}
    base = [(y, t, 1) for y, t in uci_train] + [(y, t, 1) for y, t in cl_train]
    team_w = [(y, t, TEAM_WEIGHT) for y, t in d["team"]]

    held = fit(base + team_w + [(y, t, SHIELD_WEIGHT) for y, t in d["shield"]])
    patterns: dict = {}
    for y, t in cl_test:
        patterns.setdefault((template(t), y), []).append(t)
    per_pattern = [sum(_predict(held, t) == bool(y) for t in ts) / len(ts) for (_, y), ts in patterns.items()]
    metrics = {"uci_held_out": evaluate(held, uci_test),
               "clove_unseen_patterns": {**evaluate(held, cl_test), "patterns": len(patterns),
                                         "patterns_total": len({template(t) for _, t in d["clove"]}),
                                         "per_pattern_accuracy": round(sum(per_pattern) / len(per_pattern), 4)}}
    for name, rows, fixed, w in (("scamshield_in_cv", d["shield"], base + team_w, SHIELD_WEIGHT),
                                 ("team_examples_cv", d["team"], base + [(y, t, SHIELD_WEIGHT) for y, t in d["shield"]], TEAM_WEIGHT)):
        ml = cross_validated(fixed, rows, w)
        rules = [rules_flag(t) for _, t in rows]
        metrics[name] = {"model": _rate(_count(rows, ml), len(rows)), "rules": _rate(_count(rows, rules), len(rows)),
                         "rules_or_model": _rate(_count(rows, [a or b for a, b in zip(ml, rules)]), len(rows))}

    model = fit([(y, t, 1) for y, t in d["uci"]] + [(y, t, 1) for y, t in d["clove"]] + team_w +
                [(y, t, SHIELD_WEIGHT) for y, t in d["shield"]])
    s = metrics["scamshield_in_cv"]["model"]
    note = (f"Accuracy {s['accuracy']:.1%} on {s['messages']} independently labelled Indian SMS it never trained on "
            "(ScamShield-IN, 5-fold cross-validation). A second opinion, not proof.")
    note_hi = (f"अलग से लेबल किए गए {s['messages']} भारतीय SMS पर, जिन पर इसे प्रशिक्षित नहीं किया गया, {s['accuracy']:.1%} सटीकता "
               "(ScamShield-IN, 5-फ़ोल्ड क्रॉस-वैलिडेशन)। दूसरी राय, सबूत नहीं।")
    out = {"model": "wapas-lr-2", "kind": "logistic_regression", "accuracy_note": note, "accuracy_note_hi": note_hi,
           "trained_on": {"uci_sms_spam_collection": len(d["uci"]), "clove_india_spam_sms": len(d["clove"]),
                          "scamshield_in": len(d["shield"]), "team_examples": len(d["team"]),
                          "weights": {"team": TEAM_WEIGHT, "scamshield_in": SHIELD_WEIGHT}, "seed": SEED},
           "metrics": metrics, **model}
    path = ROOT / "backend" / "rules" / "scam_model.json"
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(json.dumps({"features": len(model["weights"]), "bytes": path.stat().st_size, "metrics": metrics}, indent=1))


if __name__ == "__main__":
    main()
