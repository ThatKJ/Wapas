"""Wapas API. One router, served locally by `python3 backend/app.py` and by Lambda.

The assessment function is the same engine used in the browser. Case data is
stored in DynamoDB when CASES_TABLE is set, otherwise in this process (local demo).
Only the SHA-256 of each 128-bit case token is stored.
"""
from __future__ import annotations

import base64
import binascii
import hashlib
import json
import os
import re
import secrets
import time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

import engine

MAX_EVIDENCE_BYTES = 2 * 1024 * 1024
# Base64 in JSON is ~4/3 of the binary size, plus field overhead.
MAX_BODY = 3 * 1024 * 1024
UPLOAD_TYPES = {
    "image/png": "screenshot", "image/jpeg": "screenshot", "image/webp": "screenshot",
    "audio/mp4": "voice", "audio/webm": "voice",
}
EVIDENCE_KINDS = {"screenshot", "sms", "bank_reply", "voice"}
_CASES: dict[str, dict] = {}
_LOCAL_EVIDENCE: dict[str, dict] = {}
_TABLE = os.environ.get("CASES_TABLE")


class ApiError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def _dynamo():
    if not _TABLE:
        return None
    import boto3  # available in Lambda

    return boto3.resource("dynamodb").Table(_TABLE)


def _load_case(case_id: str) -> dict:
    table = _dynamo()
    if table is not None:
        item = table.get_item(Key={"case_id": case_id}).get("Item")
        if not item:
            raise ApiError(404, "case not found")
        return item
    if case_id not in _CASES:
        raise ApiError(404, "case not found")
    return _CASES[case_id]


def _save_case(case: dict) -> None:
    table = _dynamo()
    if table is not None:
        table.put_item(Item=case)
    else:
        _CASES[case["case_id"]] = case


def _authorize(case_id: str, headers: dict[str, str], write: bool = False,
               query: dict[str, Any] | None = None) -> dict:
    case = _load_case(case_id)
    auth = headers.get("authorization", "")
    query = query or {}
    owner = False
    helper = False
    if auth.lower().startswith("bearer "):
        digest = hashlib.sha256(auth[7:].encode()).hexdigest()
        if secrets.compare_digest(digest, case["token_hash"]):
            owner = True
        elif case.get("helper_hash") and secrets.compare_digest(digest, case["helper_hash"]):
            helper = True
        else:
            raise ApiError(401, "invalid token")
    elif _query_value(query, "helper") and case.get("helper_hash"):
        digest = hashlib.sha256(_query_value(query, "helper").encode()).hexdigest()
        helper = secrets.compare_digest(digest, case["helper_hash"])
    else:
        raise ApiError(401, "bearer token required")
    if not owner and not helper:
        raise ApiError(401, "invalid token")
    if helper and write and case.get("helper_scope") == "read":
        raise ApiError(403, "read-only helper token")
    return case


def _sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def _query_value(query: dict[str, Any], key: str) -> str:
    value = query.get(key, "")
    if isinstance(value, list):
        return str(value[0]) if value else ""
    return str(value or "")


def _evidence_key(case_id: str, evidence_id: str) -> bool:
    """Evidence ids are S3 keys; never let a case extract another case's object."""
    return evidence_id.startswith(f"cases/{case_id}/")


def _upload(case_id: str, kind: str, content_type: str, raw: str | None) -> tuple[int, dict]:
    if kind not in EVIDENCE_KINDS:
        raise ApiError(400, "unsupported evidence kind")
    if content_type not in UPLOAD_TYPES:
        raise ApiError(415, "unsupported content type")
    if UPLOAD_TYPES[content_type] == "voice" and kind != "voice":
        raise ApiError(415, "voice content must be kind=voice")

    bucket = os.environ.get("EVIDENCE_BUCKET")
    evidence_id = f"cases/{case_id}/{secrets.token_hex(12)}"
    if raw is None:
        if not bucket:
            raise ApiError(400, "local demo requires base64 bytes in the request")
        import boto3

        url = boto3.client("s3", region_name=os.environ.get("AWS_REGION", "ap-south-1")).generate_presigned_url(
            "put_object", Params={"Bucket": bucket, "Key": evidence_id, "ContentType": content_type}, ExpiresIn=300)
        return 200, {"evidence_id": evidence_id, "upload_url": url, "uploaded": False}

    try:
        data = base64.b64decode(raw, validate=True)
    except (ValueError, binascii.Error):
        raise ApiError(400, "bytes must be valid base64")
    if not data:
        raise ApiError(400, "empty upload")
    if len(data) > MAX_EVIDENCE_BYTES:
        raise ApiError(413, "evidence exceeds 2 MB")
    digest = hashlib.sha256(data).hexdigest()
    if bucket:
        import boto3

        boto3.client("s3", region_name=os.environ.get("AWS_REGION", "ap-south-1")).put_object(
            Bucket=bucket, Key=evidence_id, Body=data, ContentType=content_type,
            ServerSideEncryption="AES256", Metadata={"case-id": case_id, "kind": kind, "sha256": digest})
    else:
        _LOCAL_EVIDENCE[evidence_id] = {"data": data, "case_id": case_id, "content_type": content_type}
    return 200, {"evidence_id": evidence_id, "upload_url": None, "uploaded": True,
                 "sha256": digest, "size": len(data)}


def _ai_budget(case: dict, *, record: bool = False) -> None:
    """Local/in-process counters; production uses the shared cases table."""
    day = datetime.now(timezone.utc).date().isoformat()
    table = _dynamo()
    if table is not None:
        counter = table.get_item(Key={"case_id": "__ai_counter__"}).get("Item") or {
            "case_id": "__ai_counter__", "counts": {}}
    else:
        counter = _CASES.setdefault("__ai_counter__", {"case_id": "__ai_counter__", "counts": {}})
    counts = counter.setdefault("counts", {})
    global_used = int(counts.get(day, 0))
    case_used = int(case.setdefault("ai_calls", {}).get(day, 0))
    if not record:
        if global_used >= int(os.environ.get("AI_DAILY_CAP", "300")):
            raise ApiError(429, "daily AI limit reached; enter fields manually")
        if case_used >= int(os.environ.get("AI_PER_CASE_CAP", "20")):
            raise ApiError(429, "case AI limit reached; enter fields manually")
        return
    counts[day] = global_used + 1
    case["ai_calls"][day] = case_used + 1
    _save_case(counter)
    _save_case(case)


def _is_owner(case: dict, headers: dict[str, str]) -> bool:
    auth = headers.get("authorization", "")
    if not auth.lower().startswith("bearer "):
        return False
    return secrets.compare_digest(hashlib.sha256(auth[7:].encode()).hexdigest(), case["token_hash"])


def _ics(assessment: dict) -> str:
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wapas//Reminders//EN"]
    for i, d in enumerate(x for x in assessment["deadlines"] if x["dueDate"]):
        lines += ["BEGIN:VEVENT", f"UID:wapas-{i}@wapas.local",
                  f"DTSTAMP:{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')}",
                  f"DTSTART;VALUE=DATE:{d['dueDate'].replace('-', '')}",
                  f"SUMMARY:{d['label'].replace(',', '\\,')}", "END:VEVENT"]
    lines.append("END:VCALENDAR")
    return "\r\n".join(lines)


def route(method: str, path: str, body: dict, headers: dict[str, str],
          query: dict[str, Any] | None = None) -> tuple[int, dict]:
    path = path.rstrip("/") or "/"
    if path == "/health" and method == "GET":
        return 200, {"ok": True, "engine": engine.ENGINE_VERSION, "packs": engine.PACKS["version"]}
    if path == "/rules/packs" and method == "GET":
        return 200, engine.PACKS
    if path in ("/assess", "/simulate") and method == "POST":
        if path == "/assess":
            return 200, engine.assess(body["facts"], body["asOf"])
        return 200, engine.simulate(body["base"], body["patch"], body["asOf"])

    if path == "/cases" and method == "POST":
        case_id, token = secrets.token_hex(8), secrets.token_urlsafe(24)
        case = {"case_id": case_id, "token_hash": _sha256_text(token),
                "facts": body.get("facts") or {}, "lang": body.get("lang", "hi"),
                "created_at": datetime.now(timezone.utc).isoformat(),
                "expires_at": int(time.time()) + 30 * 24 * 60 * 60}
        _save_case(case)
        return 201, {"case_id": case_id, "case_token": token}
    match = re.fullmatch(
        r"/cases/([A-Za-z0-9_-]+)"
        r"(?:/(assess|simulate|reminders|packet|helpers|uploads|extract|transcribe|bank-reply|transcripts))?"
        r"(?:/([A-Za-z0-9_-]+))?", path)
    if not match:
        raise ApiError(404, "not found")
    case_id, action, sub_id = match.groups()
    if sub_id and action != "transcripts":
        raise ApiError(404, "not found")
    case = _authorize(case_id, headers, write=method in ("PATCH", "POST"), query=query)
    if action is None and method == "GET":
        return 200, {k: case[k] for k in ("case_id", "facts", "created_at") if k in case}
    if action is None and method == "PATCH":
        case["facts"].update(body)
        case["updated_at"] = datetime.now(timezone.utc).isoformat()
        _save_case(case)
        return 200, case["facts"]
    if action is None and method == "DELETE":
        if os.environ.get("SCHEDULER_ROLE_ARN"):
            import remind

            remind.delete_schedules(case_id)
        bucket = os.environ.get("EVIDENCE_BUCKET")
        for item in case.get("evidence", []):
            if bucket:
                import boto3

                boto3.client("s3", region_name=os.environ.get("AWS_REGION", "ap-south-1")).delete_object(
                    Bucket=bucket, Key=item["id"])
            else:
                _LOCAL_EVIDENCE.pop(item["id"], None)
        table = _dynamo()
        if table is not None:
            table.delete_item(Key={"case_id": case_id})
        else:
            _CASES.pop(case_id, None)
        return 204, {}
    if action in ("assess", "simulate") and method == "POST":
        facts = dict(case["facts"])
        facts.update(body.get("overrides") or {})
        if action == "assess":
            return 200, engine.assess(facts, body.get("asOf", facts.get("asOf", datetime.now(timezone.utc).isoformat())))
        return 200, engine.simulate(facts, body["patch"], body["asOf"])
    if action == "reminders" and method == "POST":
        result = engine.assess(case["facts"], body["asOf"])
        due = [d for d in result["deadlines"] if d["dueDate"]]
        scheduled: list[str] = []
        ics_only = True
        if body.get("email") and os.environ.get("SCHEDULER_ROLE_ARN"):
            import remind

            scheduled = remind.schedule(case_id, due, body["email"])
            ics_only = False
        return 200, {"scheduled": [{"id": name, "due": next(d["dueDate"] for d in due if name.endswith(d["id"].replace(".", "-")))}
                                   for name in scheduled], "ics": _ics(result), "ics_only": ics_only}
    if action == "packet" and method == "POST":
        result = engine.assess(case["facts"], body["asOf"])
        text = json.dumps(result, ensure_ascii=False, sort_keys=True)
        return 200, {"assessment": result, "evidence_index": [{"id": "case", "sha256": _sha256_text(text)}]}
    if action == "uploads" and method == "POST":
        status, payload = _upload(case_id, body.get("kind", "screenshot"),
                                  body.get("content_type") or body.get("contentType") or "", body.get("bytes"))
        case.setdefault("evidence", []).append({
            "id": payload["evidence_id"], "kind": body.get("kind", "screenshot"),
            "content_type": body.get("content_type") or body.get("contentType"),
            "sha256": payload.get("sha256"), "bytes": payload.get("size"),
            "deleted_original": False, "user_confirmed": False,
        })
        _save_case(case)
        return status, payload
    if action == "extract" and method == "POST":
        import extract

        evidence_id = body["evidence_id"]
        bucket = os.environ.get("EVIDENCE_BUCKET")
        local = None
        if bucket:
            if not _evidence_key(case_id, evidence_id):
                raise ApiError(404, "evidence not found for this case")
        else:
            local = _LOCAL_EVIDENCE.get(evidence_id)
            if not local or local["case_id"] != case_id:
                raise ApiError(404, "evidence not found for this case")
        _ai_budget(case)
        status = 200
        try:
            if bucket:
                result = extract.extract(evidence_id, bucket)
            else:
                result = extract.manual()
        except ValueError as exc:
            raise ApiError(422, f"unreadable evidence: {exc}")
        except Exception:
            # AI failure must never become a dead end: fall back to confirmed manual entry.
            result = extract.manual()
            if bucket:
                status = 503
        if local is not None:
            _LOCAL_EVIDENCE.pop(evidence_id, None)
        if status == 200 and bucket:
            _ai_budget(case, record=True)
        if status != 200 or not bucket:
            result["fallback"] = "manual"
        record = next((e for e in case.get("evidence", []) if e.get("id") == evidence_id), None)
        if record is None:
            record = {"id": evidence_id}
            case.setdefault("evidence", []).append(record)
        record.update({"deleted_original": True, "extracted_fields": result["fields"],
                       "user_confirmed": False})
        _save_case(case)
        return status, result
    if action == "helpers" and method == "POST":
        token = secrets.token_urlsafe(18)
        case["helper_hash"] = _sha256_text(token)
        case["helper_scope"] = "write" if body.get("scope") == "write" else "read"
        _save_case(case)
        return 200, {"helper_url": f"/cases/{case_id}?helper={token}", "scope": case["helper_scope"]}
    if action == "helpers" and method == "DELETE":
        if not _is_owner(case, headers):
            raise ApiError(403, "owner token required")
        case.pop("helper_hash", None)
        case.pop("helper_scope", None)
        _save_case(case)
        return 200, {"revoked": True}
    if action == "bank-reply" and method == "POST":
        import bank_reply

        return 200, bank_reply.classify(body.get("text", ""), case["facts"],
                                        body.get("asOf", datetime.now(timezone.utc).isoformat()))
    if action == "transcribe" and method == "POST":
        import voice

        evidence_id = body["evidence_id"]
        bucket = os.environ.get("EVIDENCE_BUCKET")
        if not bucket:
            return 503, {"fallback": "manual", "error": "voice needs AWS Transcribe"}
        record = next((e for e in case.get("evidence", []) if e.get("id") == evidence_id), None)
        if not record or record.get("kind") != "voice":
            raise ApiError(404, "voice evidence not found for this case")
        job = voice.start(case_id, evidence_id, bucket, record.get("content_type", "audio/mp4"))
        record["transcribe_job"] = job["job_name"]
        _save_case(case)
        return 200, {**job, "poll_url": f"/cases/{case_id}/transcripts/{job['job_name']}"}
    if action == "transcripts" and method == "GET":
        import voice

        bucket = os.environ.get("EVIDENCE_BUCKET")
        if not bucket or not sub_id:
            return 503, {"fallback": "manual", "error": "voice needs AWS Transcribe"}
        result = voice.result(sub_id, bucket)
        record = next((e for e in case.get("evidence", []) if e.get("transcribe_job") == sub_id), None)
        if record is None:
            raise ApiError(404, "transcription job not found for this case")
        if result.get("status") == "COMPLETED":
            voice.delete_media(record["id"], bucket)
            record["deleted_original"] = True
            record["transcript_fields"] = result.get("fields", {})
            _save_case(case)
        return 200, result
    raise ApiError(405, "method not allowed")


def handle_event(event: dict) -> dict:
    """API Gateway proxy handler."""
    headers = {k.lower(): str(v) for k, v in (event.get("headers") or {}).items()}
    method = event.get("httpMethod", "GET")
    path = urlparse(event.get("path", "/")).path
    raw = event.get("body") or ""
    if event.get("isBase64Encoded"):
        raw = base64.b64decode(raw).decode()
    try:
        body = json.loads(raw) if raw else {}
        status, payload = route(method, path, body, headers, event.get("queryStringParameters") or {})
    except ApiError as exc:
        status, payload = exc.status, {"error": exc.message}
    except (KeyError, TypeError, ValueError) as exc:
        status, payload = 400, {"error": f"invalid request: {exc}"}
    return {"statusCode": status,
            "headers": {"content-type": "application/json; charset=utf-8", "cache-control": "no-store"},
            "body": json.dumps(payload, ensure_ascii=False)}


def lambda_handler(event: dict, _context: Any) -> dict:
    if event.get("task") == "remind":
        import remind

        detail = event.get("detail") or event
        try:
            remind.send_email(detail["email"], f"Wapas deadline: {detail['label']}",
                              f"Your {detail['label']} is due {detail['due_date']}. {detail.get('cite', '')}")
            return {"sent": True}
        except remind.SandboxOnly:
            return {"sent": False, "reason": "ses_sandbox"}
    return handle_event(event)


class Handler(BaseHTTPRequestHandler):
    def _reply(self, status: int, payload: dict) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("cache-control", "no-store")
        self.send_header("content-length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _dispatch(self) -> None:
        length = int(self.headers.get("content-length", "0") or 0)
        if length > MAX_BODY:
            self._reply(413, {"error": "body too large"})
            return
        raw = self.rfile.read(length).decode() if length else ""
        try:
            body = json.loads(raw) if raw else {}
            parsed = urlparse(self.path)
            query = {k: v for k, v in parse_qs(parsed.query).items()}
            status, payload = route(self.command, parsed.path, body,
                                    {k.lower(): v for k, v in self.headers.items()}, query)
        except ApiError as exc:
            status, payload = exc.status, {"error": exc.message}
        except (KeyError, TypeError, ValueError) as exc:
            status, payload = 400, {"error": f"invalid request: {exc}"}
        self._reply(status, payload)

    do_GET = do_POST = do_PATCH = do_DELETE = _dispatch

    def log_message(self, fmt: str, *args: Any) -> None:
        pass


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    print(f"Wapas API on http://127.0.0.1:{port} (engine {engine.ENGINE_VERSION})")
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
