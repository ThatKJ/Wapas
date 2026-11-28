"""Hindi voice intake with Amazon Transcribe.

Voice is optional P1. It proposes fields for confirmation; the deterministic
rule engine never consumes raw transcript text as a decision.
"""
from __future__ import annotations

import json
import re
import secrets
from typing import Any

FIELDS = ("utr", "amount_paise", "txn_at", "payee_vpa", "bank", "app")

_FORMAT = {"audio/mp4": "mp4", "audio/webm": "webm", "audio/x-wav": "wav", "audio/wav": "wav"}


def fields_from_text(text: str) -> dict[str, Any]:
    """Best-effort field proposals in Hindi or English, all left for confirmation."""
    out: dict[str, Any] = {key: None for key in FIELDS}
    confidence = {key: 0.0 for key in FIELDS}
    warnings: list[str] = []
    amount = re.search(r"(?:₹|rs\.?|रुपये|रुपए)\s*([\d,]+(?:\.\d{1,2})?)", text, re.I)
    if not amount:
        amount = re.search(r"\b(\d{4,9}(?:,\d{3})*)\b", text)
    if amount:
        try:
            rupees = float(amount.group(1).replace(",", ""))
            if 0 < rupees <= 10_000_000:
                out["amount_paise"] = round(rupees * 100)
                confidence["amount_paise"] = 0.8
        except ValueError:
            pass
    utr = re.search(r"(?:utr|upi\s*ref(?:erence)?|संदर्भ)\s*[:=\-]?\s*([A-Z0-9]{8,20})", text, re.I)
    if not utr:
        utr = re.search(r"\b(\d{12,16})\b", text)
    if utr:
        out["utr"] = utr.group(1)
        confidence["utr"] = 0.75
    vpa = re.search(r"[\w.\-]+@[\w.\-]+", text)
    if vpa:
        # Sentence-ending punctuation is not part of the VPA.
        out["payee_vpa"] = vpa.group(0).rstrip(".-")
        confidence["payee_vpa"] = 0.8
    when = re.search(r"\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2})?(?:[+-]\d{2}:\d{2})?", text)
    if when:
        out["txn_at"] = when.group(0).replace(" ", "T")
        confidence["txn_at"] = 0.7
    else:
        when = re.search(r"\d{1,2}[/-]\d{1,2}[/-]\d{4}(?:\s+\d{1,2}:\d{2})?", text)
        if when:
            out["txn_at"] = when.group(0)
            confidence["txn_at"] = 0.5
        else:
            months = {"jan": "01", "feb": "02", "mar": "03", "apr": "04", "may": "05",
                      "jun": "06", "jul": "07", "aug": "08", "sep": "09", "oct": "10",
                      "nov": "11", "dec": "12"}
            named = re.search(r"(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4})(?:\s+(\d{1,2}:\d{2}))?", text, re.I)
            if named and named.group(2).lower() in months:
                out["txn_at"] = (f"{named.group(3)}-{months[named.group(2).lower()]}-"
                                 f"{int(named.group(1)):02d}T{named.group(4) or '00:00'}")
                confidence["txn_at"] = 0.65
    # Whole-word match: a bank token inside a VPA (e.g. "...@oksbi") is not a
    # bank statement and must not become an extracted bank field.
    banks = {"HDFC": "HDFC", "ICICI": "ICICI", "SBI": "SBI", "AXIS": "Axis",
             "KOTAK": "Kotak", "YES BANK": "Yes Bank", "INDUSIND": "IndusInd"}
    bank = re.search(r"\b(HDFC|ICICI|SBI|Axis|Kotak|Yes\s+Bank|IndusInd)\b", text, re.I)
    if bank:
        key = re.sub(r"\s+", " ", bank.group(1)).upper()
        out["bank"] = banks.get(key, bank.group(1))
        confidence["bank"] = 0.7
    for app in ("GPay", "PhonePe", "Paytm", "BHIM"):
        if app.lower() in text.lower():
            out["app"] = app
            confidence["app"] = 0.7
            break
    warnings = [f"check.{key}" for key in FIELDS if out[key] is None or confidence[key] < 0.7]
    return {"fields": out, "confidence": confidence, "warnings": warnings}


def start(case_id: str, evidence_id: str, bucket: str, content_type: str,
          *, region: str = "ap-south-1") -> dict[str, Any]:
    import boto3

    job_name = f"wapas-{case_id}-{secrets.token_hex(4)}"[:80]
    media_format = _FORMAT.get(content_type, "mp4")
    boto3.client("transcribe", region_name=region).start_transcription_job(
        TranscriptionJobName=job_name, LanguageCode="hi-IN", MediaFormat=media_format,
        Media={"MediaFileUri": f"s3://{bucket}/{evidence_id}"},
        OutputBucketName=bucket, OutputKey=f"transcripts/{case_id}/{job_name}.json")
    return {"job_name": job_name, "status": "IN_PROGRESS", "language": "hi-IN"}


def result(job_name: str, bucket: str, *, region: str = "ap-south-1") -> dict[str, Any]:
    import boto3

    transcribe = boto3.client("transcribe", region_name=region)
    job = transcribe.get_transcription_job(TranscriptionJobName=job_name)["TranscriptionJob"]
    status = job["TranscriptionJobStatus"]
    if status == "FAILED":
        return {"status": status, "fallback": "manual", "error": "transcription failed"}
    if status != "COMPLETED":
        return {"status": status}
    uri = job["Transcript"]["TranscriptFileUri"]
    key = uri.split(f"{bucket}/", 1)[-1]
    body = boto3.client("s3", region_name=region).get_object(Bucket=bucket, Key=key)["Body"].read()
    transcript = json.loads(body)["results"]["transcripts"][0]["transcript"]
    return {"status": status, "text": transcript, **fields_from_text(transcript)}


def delete_media(evidence_id: str, bucket: str, *, region: str = "ap-south-1") -> None:
    import boto3

    boto3.client("s3", region_name=region).delete_object(Bucket=bucket, Key=evidence_id)
