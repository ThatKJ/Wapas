"""Train the W.A.P.A.S. scam-likeness model (logistic regression) and write backend/rules/scam_model.json.

Usage (from wapas/): python3 ml/train.py /path/to/SMSSpamCollection

Data:
- UCI SMS Spam Collection (Almeida & Hidalgo, 2011; CC BY 4.0), downloaded separately, not committed:
  https://archive.ics.uci.edu/dataset/228/sms+spam+collection
- ml/india_examples.tsv: Indian scam and genuine messages written by the team (no real people's data).

Deterministic: fixed seed, stratified split. Metrics are measured on held-out messages the model never saw
and are written into the model file. Pure Python, no extra libraries.
"""
from __future__ import annotations

import json
import math
import random
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from ml_model import features  # noqa: E402  (same tokeniser as the server)

SEED = 7
INDIA_WEIGHT = 20       # the Indian examples are few; each counts 20 times (picked from 5/10/20 on one split)
MIN_DF = 2
MAX_FEATURES = 6000
EPOCHS = 12


def load(uci_path: str) -> tuple[list, list]:
    uci = []
    for line in Path(uci_path).read_text(encoding="utf-8", errors="replace").splitlines():
        label, _, text = line.partition("\t")
        if label in ("ham", "spam") and text:
            uci.append((1 if label == "spam" else 0, text))
    india = []
    for line in (ROOT / "ml" / "india_examples.tsv").read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        label, _, text = line.partition("\t")
        india.append((1 if label == "scam" else 0, text))
    return uci, india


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


def india_cross_validation(uci_train: list, india: list, folds: int = 5) -> dict:
    """Each Indian example is scored by a model that never saw it (5 folds, stratified, fixed seed)."""
    rng = random.Random(SEED)
    by = {0: [r for r in india if r[0] == 0], 1: [r for r in india if r[0] == 1]}
    for g in by.values():
        rng.shuffle(g)
    parts = [[r for y in (0, 1) for i, r in enumerate(by[y]) if i % folds == k] for k in range(folds)]
    total = {"tp": 0, "fp": 0, "tn": 0, "fn": 0}
    for k in range(folds):
        train_rows = [(y, t, 1) for y, t in uci_train] + \
            [(y, t, INDIA_WEIGHT) for j, part in enumerate(parts) if j != k for y, t in part]
        m = evaluate(fit(train_rows), parts[k])
        for key in total:
            total[key] += m[key]
    tp, fp, tn, fn = total["tp"], total["fp"], total["tn"], total["fn"]
    return {"messages": len(india), "folds": folds, "accuracy": round((tp + tn) / len(india), 4),
            "precision": round(tp / (tp + fp), 4) if tp + fp else 0.0, "recall": round(tp / (tp + fn), 4) if tp + fn else 0.0,
            "false_positive_rate": round(fp / (fp + tn), 4) if fp + tn else 0.0, **total}


def main() -> None:
    uci, india = load(sys.argv[1])
    uci_train, uci_test = split(uci, 0.2)
    # The shipped model learns from every Indian example; its Indian accuracy comes from cross-validation.
    model = fit([(y, t, 1) for y, t in uci_train] + [(y, t, INDIA_WEIGHT) for y, t in india])
    metrics = {"uci_held_out": evaluate(model, uci_test), "india_cross_validated": india_cross_validation(uci_train, india)}
    note = (f"Accuracy {metrics['uci_held_out']['accuracy']:.1%} on {len(uci_test)} held-out UCI SMS messages and "
            f"{metrics['india_cross_validated']['accuracy']:.1%} on {len(india)} Indian examples written by the team "
            "(5-fold cross-validation). A second opinion, not proof.")
    u, i = metrics["uci_held_out"], metrics["india_cross_validated"]
    note_hi = (f"{len(uci_test)} अनदेखे UCI SMS संदेशों पर {u['accuracy']:.1%} और टीम के लिखे {len(india)} भारतीय उदाहरणों पर "
               f"{i['accuracy']:.1%} सटीकता (5-फ़ोल्ड क्रॉस-वैलिडेशन)। दूसरी राय, सबूत नहीं।")
    out = {"model": "wapas-lr-1", "accuracy_note_hi": note_hi, "kind": "logistic_regression", "trained_on": {
        "uci_sms_spam_collection": len(uci_train), "india_examples": len(india), "india_weight": INDIA_WEIGHT,
        "seed": SEED}, "metrics": metrics, "accuracy_note": note, **model}
    path = ROOT / "backend" / "rules" / "scam_model.json"
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(json.dumps({"features": len(model["weights"]), "bytes": path.stat().st_size, "metrics": metrics}, indent=1))


if __name__ == "__main__":
    main()
