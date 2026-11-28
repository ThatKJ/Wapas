"""Deadline reminders: one EventBridge schedule per legal deadline, SES email.

SES starts in sandbox mode, so unverified recipients fall back to the .ics file.
"""
from __future__ import annotations

import json
import os
from datetime import date, datetime, time, timedelta, timezone
from typing import Any


class SandboxOnly(Exception):
    pass


def deadline_instant(due_date: str, hour_ist: int = 9) -> datetime:
    """Morning of the due date in IST, returned as UTC."""
    ist = timezone(timedelta(hours=5, minutes=30))
    return datetime.combine(date.fromisoformat(due_date), time(hour=hour_ist), tzinfo=ist).astimezone(timezone.utc)


def schedule_payload(case_id: str, deadline: dict) -> dict:
    return {"case_id": case_id, "deadline_id": deadline["id"], "label": deadline["label"],
            "due_date": deadline["dueDate"], "cite": deadline["cite"]}


def schedule(case_id: str, deadlines: list[dict], email: str, *, region: str = "ap-south-1") -> list[str]:
    import boto3

    scheduler = boto3.client("scheduler", region_name=region)
    role = os.environ.get("SCHEDULER_ROLE_ARN")
    target = os.environ.get("REMINDER_LAMBDA_ARN")
    if not role or not target:
        raise RuntimeError("SCHEDULER_ROLE_ARN and REMINDER_LAMBDA_ARN must be set")
    names = []
    for d in deadlines:
        if not d.get("dueDate"):
            continue
        name = f"wapas-{case_id}-{d['id'].replace('.', '-')}"[:64]
        scheduler.create_schedule(
            Name=name, ScheduleExpression=f"at({deadline_instant(d['dueDate']).strftime('%Y-%m-%dT%H:%M:%S')})",
            Target={"Arn": target, "RoleArn": role, "Input": json.dumps(schedule_payload(case_id, d))},
            FlexibleTimeWindow={"Mode": "OFF"}, ActionAfterCompletion="DELETE",
        )
        names.append(name)
    return names


def delete_schedules(case_id: str, *, region: str = "ap-south-1") -> int:
    """Remove every reminder for a case when the case is deleted."""
    import boto3

    scheduler = boto3.client("scheduler", region_name=region)
    prefix = f"wapas-{case_id}-"
    names = [item["Name"] for page in scheduler.get_paginator("list_schedules").paginate()
             for item in page.get("Schedules", []) if item["Name"].startswith(prefix)]
    for name in names:
        scheduler.delete_schedule(Name=name)
    return len(names)


def send_email(to: str, subject: str, body: str, *, region: str = "ap-south-1") -> str:
    import boto3
    from botocore.exceptions import ClientError

    ses = boto3.client("ses", region_name=region)
    try:
        return ses.send_email(Source=os.environ["SES_SENDER"], Destination={"ToAddresses": [to]},
                              Message={"Subject": {"Data": subject}, "Body": {"Text": {"Data": body}}})["MessageId"]
    except ClientError as exc:
        if "MessageRejected" in str(exc) or "not verified" in str(exc):
            raise SandboxOnly("recipient not verified in SES sandbox") from exc
        raise
