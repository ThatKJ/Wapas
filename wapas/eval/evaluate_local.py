#!/usr/bin/env python3
"""Offline local evaluation harness for Wapas extract/voice helpers.

This script exercises ONLY local Python code:
- extract.validate on parser-shaped proposals
- extract.manual fallback
- voice.fields_from_text on synthetic transcripts

It does NOT import boto3, does NOT contact AWS, and does NOT claim Bedrock or
Transcribe accuracy. All datasets are synthetic (provenance=synthetic).
"""
from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
WAPAS = HERE.parent
BACKEND = WAPAS / "backend"
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

from extract import FIELDS as EXTRACT_FIELDS, manual as extract_manual, validate as extract_validate  # noqa: E402
from voice import fields_from_text as voice_fields_from_text  # noqa: E402

CONFIDENCE_THRESHOLD = 0.7


def load_jsonl(path: Path) -> list[dict[str, Any]]:
    rows = []
    with path.open("r", encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            row = json.loads(line)
            row["_line"] = i
            rows.append(row)
    return rows


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def field_comparison(expected: dict[str, Any], actual: dict[str, Any], confidence: dict[str, Any]) -> dict[str, Any]:
    per_field = {}
    exact_matches = 0
    confident_matches = 0
    for field in EXTRACT_FIELDS:
        exp = expected.get(field)
        act = actual.get(field)
        conf = confidence.get(field, 0.0)
        is_match = exp == act
        meets_threshold = isinstance(conf, (int, float)) and conf >= CONFIDENCE_THRESHOLD
        per_field[field] = {
            "expected": exp,
            "actual": act,
            "exact_match": is_match,
            "confidence": conf,
            "meets_confidence_threshold": meets_threshold,
        }
        if is_match:
            exact_matches += 1
            if meets_threshold or exp is None:
                # For null-expected fields, confidence threshold is not required for "correct absence"
                confident_matches += 1
    return {
        "per_field": per_field,
        "exact_field_matches": exact_matches,
        "total_fields": len(EXTRACT_FIELDS),
        "all_fields_exact_match": exact_matches == len(EXTRACT_FIELDS),
        "confident_field_matches": confident_matches,
    }


def evaluate_extraction() -> dict[str, Any]:
    manifest = HERE / "synthetic_extraction_dataset" / "manifest.jsonl"
    rows = load_jsonl(manifest)
    cases = []
    seen_utrs: dict[str, list[str]] = {}
    exact_case_matches = 0
    total_field_matches = 0
    total_fields = 0

    for row in rows:
        cid = row["id"]
        expected = row["expected"]
        proposal = row.get("proposal")
        mode = "manual_fallback" if proposal is None else "validate_proposal"
        if proposal is None:
            result = extract_manual()
        else:
            result = extract_validate(proposal)

        actual = result.get("fields", {})
        confidence = result.get("confidence", {})
        warnings = result.get("warnings", [])
        comparison = field_comparison(expected, actual, confidence)

        utr = actual.get("utr")
        if isinstance(utr, str) and utr:
            seen_utrs.setdefault(utr, []).append(cid)

        if comparison["all_fields_exact_match"]:
            exact_case_matches += 1
        total_field_matches += comparison["exact_field_matches"]
        total_fields += comparison["total_fields"]

        cases.append({
            "id": cid,
            "mode": mode,
            "provenance": row.get("provenance"),
            "notes": row.get("notes"),
            "image": row.get("image"),
            "expected": expected,
            "actual": actual,
            "confidence": confidence,
            "warnings": warnings,
            "comparison": comparison,
        })

    duplicate_utrs = {utr: ids for utr, ids in seen_utrs.items() if len(ids) > 1}
    return {
        "dataset": str(manifest.relative_to(WAPAS)),
        "dataset_sha256": sha256_file(manifest),
        "case_count": len(cases),
        "exact_case_matches": exact_case_matches,
        "exact_case_match_rate": (exact_case_matches / len(cases)) if cases else 0.0,
        "field_exact_matches": total_field_matches,
        "field_total": total_fields,
        "field_exact_match_rate": (total_field_matches / total_fields) if total_fields else 0.0,
        "duplicate_utrs_detected": duplicate_utrs,
        "cases": cases,
    }


def evaluate_voice() -> dict[str, Any]:
    path = HERE / "synthetic_voice_dataset" / "transcripts.jsonl"
    rows = load_jsonl(path)
    cases = []
    exact_case_matches = 0
    total_field_matches = 0
    total_fields = 0

    for row in rows:
        cid = row["id"]
        transcript = row["transcript"]
        expected = row["expected"]
        result = voice_fields_from_text(transcript)
        actual = result.get("fields", {})
        confidence = result.get("confidence", {})
        warnings = result.get("warnings", [])
        comparison = field_comparison(expected, actual, confidence)

        if comparison["all_fields_exact_match"]:
            exact_case_matches += 1
        total_field_matches += comparison["exact_field_matches"]
        total_fields += comparison["total_fields"]

        cases.append({
            "id": cid,
            "provenance": row.get("provenance"),
            "notes": row.get("notes"),
            "transcript": transcript,
            "expected": expected,
            "actual": actual,
            "confidence": confidence,
            "warnings": warnings,
            "comparison": comparison,
        })

    return {
        "dataset": str(path.relative_to(WAPAS)),
        "dataset_sha256": sha256_file(path),
        "case_count": len(cases),
        "exact_case_matches": exact_case_matches,
        "exact_case_match_rate": (exact_case_matches / len(cases)) if cases else 0.0,
        "field_exact_matches": total_field_matches,
        "field_total": total_fields,
        "field_exact_match_rate": (total_field_matches / total_fields) if total_fields else 0.0,
        "cases": cases,
    }


def main() -> int:
    extraction = evaluate_extraction()
    voice = evaluate_voice()
    summary = {
        "status": "LOCAL_ONLY_SYNTHETIC_EVAL",
        "aws_contacted": False,
        "aws_dependent_rows_executed": False,
        "provenance": "synthetic",
        "confidence_threshold": CONFIDENCE_THRESHOLD,
        "not_measured": {
            "screenshot_extraction_accuracy": "NOT MEASURED — no OCR or model was run on the PNGs",
            "speech_transcription_accuracy": "NOT MEASURED — no Amazon Transcribe or speech model was run",
        },
        "extraction": {
            "measurement": "local structured-proposal validation (extract.validate / extract.manual) on synthetic manifests",
            "case_count": extraction["case_count"],
            "proposal_exact_case_matches": extraction["exact_case_matches"],
            "proposal_exact_case_match_rate": extraction["exact_case_match_rate"],
            "proposal_field_exact_matches": extraction["field_exact_matches"],
            "proposal_field_total": extraction["field_total"],
            "proposal_field_exact_match_rate": extraction["field_exact_match_rate"],
            "duplicate_utrs_detected": extraction["duplicate_utrs_detected"],
        },
        "voice": {
            "measurement": "local transcript-text parsing (voice.fields_from_text), not speech recognition",
            "case_count": voice["case_count"],
            "transcript_exact_case_matches": voice["exact_case_matches"],
            "transcript_exact_case_match_rate": voice["exact_case_match_rate"],
            "transcript_field_exact_matches": voice["field_exact_matches"],
            "transcript_field_total": voice["field_total"],
            "transcript_field_exact_match_rate": voice["field_exact_match_rate"],
        },
    }
    report = {
        "summary": summary,
        "extraction": extraction,
        "voice": voice,
        "notes": [
            "All datasets are synthetic and locally generated; provenance=synthetic.",
            "No AWS service was contacted. No boto3 import. No Bedrock/Transcribe execution.",
            "Extraction figures measure structured-proposal validation only, not screenshot/OCR accuracy.",
            "Voice figures measure transcript-text parsing only, not speech-transcription accuracy.",
            "Expected outputs are frozen independent ground truth; parser changes never rewrite them.",
            "Do not interpret these results as extraction or transcription accuracy against AWS.",
        ],
    }
    out = HERE / "eval_results.json"
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2, ensure_ascii=False, sort_keys=True))
    print(f"WROTE:{out.relative_to(WAPAS)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
