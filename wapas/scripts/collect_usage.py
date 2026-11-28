"""Record measured AWS resource usage and the visibility-only cost budget.

No cost is inferred from request counts. Cost Explorer was denied for this
account; the AWS Budget is an alert, not a spending limit.
"""
from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

import boto3

ROOT = Path(__file__).resolve().parent.parent
REGION = "ap-south-1"
END = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
START = END - timedelta(hours=24)
CW = boto3.client("cloudwatch", region_name=REGION)
CFN = boto3.client("cloudformation", region_name=REGION)
ACCOUNT = boto3.client("sts", region_name="us-east-1").get_caller_identity()["Account"]


def physical(logical: str) -> str:
    rows = CFN.describe_stack_resources(StackName="wapas")["StackResources"]
    return next(r["PhysicalResourceId"] for r in rows if r["LogicalResourceId"] == logical)


def stats(namespace: str, metric: str, dimensions: list[dict], statistic: str = "Sum"):
    points = CW.get_metric_statistics(Namespace=namespace, MetricName=metric, Dimensions=dimensions,
                                      StartTime=START, EndTime=END, Period=300,
                                      Statistics=[statistic])["Datapoints"]
    return round(sum(float(p[statistic]) for p in points), 3), len(points)


def dim(*pairs):
    return [{"Name": k, "Value": v} for k, v in pairs]


table = physical("CasesTable")
bucket = physical("EvidenceBucket")
api = dim(("ApiName", "wapas"), ("Stage", "dev"))
fn = dim(("FunctionName", "wapas-dev"))
budgets = boto3.client("budgets", region_name="us-east-1").describe_budgets(AccountId=ACCOUNT)
budget = next((b for b in budgets["Budgets"] if b["BudgetName"] == "wapas-demo-day-5usd"), {})
summary = {
    "window_utc": {"start": START.isoformat(), "end": END.isoformat()},
    "lambda": {
        "invocations": stats("AWS/Lambda", "Invocations", fn),
        "errors": stats("AWS/Lambda", "Errors", fn),
        "max_duration_ms": stats("AWS/Lambda", "Duration", fn, "Maximum"),
    },
    "api_gateway": {
        "requests": stats("AWS/ApiGateway", "Count", api),
        "latency_avg_ms": stats("AWS/ApiGateway", "Latency", api, "Average"),
        "client_errors_4xx": stats("AWS/ApiGateway", "4XXError", api),
        "server_errors_5xx": stats("AWS/ApiGateway", "5XXError", api),
    },
    "dynamodb": {
        "table": table,
        "reads": stats("AWS/DynamoDB", "ConsumedReadCapacityUnits", dim(("TableName", table))),
        "writes": stats("AWS/DynamoDB", "ConsumedWriteCapacityUnits", dim(("TableName", table))),
    },
    "bedrock": {"invocations_attempted": stats("AWS/Bedrock", "Invocations", [])},
    "s3_evidence_bucket": bucket,
    "cost_visibility": {
        "cost_explorer": "AccessDeniedException — user not enabled for cost explorer access",
        "budget": {
            "name": budget.get("BudgetName"),
            "monthly_limit_usd": (budget.get("BudgetLimit") or {}).get("Amount"),
            "actual_spend_usd": ((budget.get("CalculatedSpend") or {}).get("ActualSpend") or {}).get("Amount"),
            "health": (budget.get("HealthStatus") or {}).get("Status"),
            "alert": "80% of $5 to SNS topic wapas-cost-alerts (no subscriber configured)",
            "type": "visibility alert only — not a hard spending limit",
        },
        "observed_cost": "not available from AWS APIs; no cost claimed",
        "user_verified_credits": "$139.97 USD remaining, 111 days, expires 2027-03-18",
    },
}
out = ROOT / "artifacts" / "aws_resource_usage.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(summary, indent=2, default=str), encoding="utf-8")
print(json.dumps(summary, indent=2, default=str))
