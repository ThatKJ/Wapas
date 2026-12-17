"""W.A.P.A.S. scam-likeness model: a small Naive Bayes text classifier we trained ourselves.

It is a SECOND OPINION shown next to the rule-based check. It never sets the warning level,
never blocks anything and never decides a right. Trained by wapas/ml/train.py on the UCI SMS
Spam Collection (CC BY 4.0) plus Indian examples written by the team; the measured accuracy is
stored in the model file and shown in docs. Pure Python, no extra libraries, about a millisecond.

If the model file is missing or broken, score() returns None and the rule-based check is
unchanged. Digits are never features, so an OTP can never appear among the words it shows.
"""
from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any

MODEL_FILE = Path(__file__).resolve().parent / "rules" / "scam_model.json"

_LOOKALIKE = str.maketrans("АВЕКМНОРСТХУаеорсухіΑΒΕΖΗΙΚΜΝΟΡΤΥΧον", "ABEKMHOPCTXYaeopcyxiABEZHIKMNOPTYXov")
_URL = re.compile(r"(?:https?://|www\.)\S+|\b[\w-]+\.(?:com|in|net|org|co|info|xyz|top|example|link|ly|me|app)\b(?:/\S*)?", re.I)
_UPI = re.compile(r"\b[\w.-]{2,}@[a-z]{2,}\b", re.I)
_PHONE = re.compile(r"(?:\+?91[\s-]?)?\b[6-9]\d{9}\b|\b\d{5}\s\d{5}\b")
_MONEY = re.compile(r"(?:₹|\brs\.?|\binr)\s?[\d,]+(?:\.\d+)?|\b[\d,]+\s?(?:rupees|lakh|crore)\b", re.I)
_DIGITS = re.compile(r"\d+")
_WORD = re.compile(r"[a-zऀ-ॿ]+|__[a-z]+__")
# Shown words skip filler; they still count in the score.
_FILLER = {"a", "an", "and", "the", "your", "you", "to", "of", "for", "is", "are", "in", "on", "at", "or", "it", "this",
           "be", "will", "with", "by", "from", "now", "me", "my", "we", "our", "i", "please", "__num__"}
READABLE = {"__url__": "a link", "__upi__": "a UPI ID", "__phone__": "a phone number",
            "__money__": "an amount of money", "__num__": "a number"}


def features(text: str) -> set[str]:
    """Words, word pairs and 4-letter pieces of words. Links, UPI IDs, phone numbers, amounts and digits become placeholders."""
    t = str(text or "")[:5000].translate(_LOOKALIKE)
    t = _URL.sub(" __url__ ", t)
    t = _UPI.sub(" __upi__ ", t)
    t = _PHONE.sub(" __phone__ ", t)
    t = _MONEY.sub(" __money__ ", t)
    t = _DIGITS.sub(" __num__ ", t).lower()
    words = _WORD.findall(t)
    out = set(words) | {f"{a} {b}" for a, b in zip(words, words[1:])}
    # 4-letter pieces of each word, so "verifcation", "kycupdate" or "ur a/c" still match what was learned.
    for w in set(words):
        if not w.startswith("__"):
            p = f"<{w}>"
            out |= {"#" + p[i:i + 4] for i in range(max(1, len(p) - 3))}
    return out


_cache: tuple[float, dict] | None = None


def _load() -> dict | None:
    global _cache
    try:
        mtime = MODEL_FILE.stat().st_mtime
        if _cache is None or _cache[0] != mtime:
            data = json.loads(MODEL_FILE.read_text())
            if not isinstance(data.get("weights"), dict) or not isinstance(data.get("bias"), (int, float)):
                return None
            _cache = (mtime, data)
        return _cache[1]
    except (OSError, ValueError):
        return None


def _readable(token: str) -> str | None:
    if token.startswith("#") or any(len(w) < 2 or w == "__num__" for w in token.split(" ")):
        return None  # pieces of words, single letters and bare numbers are not readable reasons
    return " ".join(READABLE.get(w, w) for w in token.split(" "))


def score(text: str) -> dict[str, Any] | None:
    """{"kind": "ml", "model", "scam_likeness" (0-1), "label", "top_words"} or None if unavailable."""
    model = _load()
    if model is None or not str(text or "").strip():
        return None
    weights = model["weights"]
    present = [(w, weights[w]) for w in features(text) if w in weights]
    z = float(model["bias"]) + sum(v for _, v in present)
    p = 1 / (1 + math.exp(-max(-30.0, min(30.0, z))))
    # The words that pushed it towards "scam-like" (only shown when it is scam-like).
    top = [r for r in (_readable(w) for w, v in sorted(present, key=lambda x: -x[1])
                       if v > 0.3 and not set(w.split(" ")) <= _FILLER) if r][:5] if p >= 0.5 else []
    return {"kind": "ml", "model": model.get("model", "wapas-nb"), "scam_likeness": round(p, 3),
            "label": "scam_like" if p >= 0.5 else "normal_like", "top_words": top,
            "accuracy_note": model.get("accuracy_note", ""), "accuracy_note_hi": model.get("accuracy_note_hi", "")}
