"""Read the text in a scam screenshot with Amazon Rekognition (AI): "AI reads, rules decide."

Rekognition only turns the picture into text. The warning level comes from the same
deterministic rules as a pasted message (network_rules), so the AI never decides the
risk. The image is held in memory for this one request and never stored by W.A.P.A.S.;
the text sent back has OTP- and PIN-like numbers hidden.

Limits, stated to the person: Rekognition reads Latin letters and digits (English,
Hinglish, numbers, links), not Devanagari, and up to about 100 words per image.

Off unless READ_IMAGE_ENABLED=1. Any failure returns {"source": "none"} so the person
can still paste the text.
"""
from __future__ import annotations

import os
import re
from typing import Any, Callable

MAX_BYTES = 2 * 1024 * 1024
MAX_TEXT = 5000
MAGIC = {"image/png": b"\x89PNG\r\n\x1a\n", "image/jpeg": b"\xff\xd8\xff"}


def enabled() -> bool:
    return os.environ.get("READ_IMAGE_ENABLED") == "1"


def _detect(data: bytes, *, region: str) -> list[dict]:
    import boto3

    out = boto3.client("rekognition", region_name=region).detect_text(Image={"Bytes": data})
    return out.get("TextDetections", [])


# The OCR sometimes returns Cyrillic or Greek look-alikes for Latin letters ("ОТР" for "OTP").
# Indian scam screenshots are Latin script here, so map them back before the rules read the text.
_LOOKALIKE = str.maketrans("АВЕКМНОРСТХУаеорсухіјѕԁԛԝΑΒΕΖΗΙΚΜΝΟΡΤΥΧον",
                           "ABEKMHOPCTXYaeopcyxijsdqwABEZHIKMNOPTYXov")
_URL_TAIL = re.compile(r"(?:https?://|www\.)\S*[-/.]$", re.I)


def lines_to_text(detections: list[dict]) -> tuple[str, int]:
    """Rekognition LINE detections in reading order (top to bottom, then left to right).

    A link that wraps onto the next line ("http://sbi-yono-" + "kyc.example/update") is joined back.
    """
    lines = []
    for d in detections:
        if d.get("Type") != "LINE" or not d.get("DetectedText"):
            continue
        box = (d.get("Geometry") or {}).get("BoundingBox") or {}
        lines.append((round(float(box.get("Top", 0)), 2), float(box.get("Left", 0)),
                      str(d["DetectedText"]).translate(_LOOKALIKE)))
    lines.sort()
    out: list[str] = []
    for _, _, line in lines:
        if out and _URL_TAIL.search(out[-1]) and line[:1].isalnum():
            first, _, rest = line.partition(" ")
            out[-1] += first
            if rest:
                out.append(rest)
        else:
            out.append(line)
    return "\n".join(out)[:MAX_TEXT], len(lines)


_SECRET_WORD = re.compile(r"otp|one[ -]?time|\bpin\b|passcode|password|cvv|\bcode\b|ओटीपी|पिन|कोड", re.I)
_DIGITS = re.compile(r"(?<![\d+])\d{4,8}(?!\d)")


def hide_secrets(text: str) -> str:
    """Mask 4-8 digit runs on lines that talk about an OTP, PIN, password or code. Years and amounts stay."""
    return "\n".join(_DIGITS.sub(lambda m: "*" * len(m.group(0)), line) if _SECRET_WORD.search(line) else line
                     for line in text.split("\n"))


def read_text(data: bytes, *, call: Callable[..., list[dict]] | None = None,
              region: str = "ap-south-1") -> dict[str, Any]:
    try:
        detections = (call or _detect)(data, region=region)
    except Exception:  # throttled, denied, bad image: the person can paste the text instead
        return {"source": "none"}
    text, n = lines_to_text(detections)
    return {"source": "rekognition", "text": text, "lines": n}
