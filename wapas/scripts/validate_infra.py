"""Offline sanity checks for infra/template.yaml.

`sam validate` is unavailable in this workspace and `aws cloudformation
validate-template` would contact AWS, so this checks the parts we can verify
locally: YAML syntax, required resources, and that packaged Lambda files exist.
No credentials and no network calls are used.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "infra" / "template.yaml"


class CloudFormationLoader(yaml.SafeLoader):
    pass


def _scalar(loader: yaml.SafeLoader, suffix: str, node: yaml.Node) -> str:
    return str(loader.construct_scalar(node))


CloudFormationLoader.add_multi_constructor("!", _scalar)


def main() -> int:
    with TEMPLATE.open(encoding="utf-8") as handle:
        template = yaml.load(handle, Loader=CloudFormationLoader)
    if not isinstance(template, dict):
        raise SystemExit("template is not a mapping")
    if template.get("AWSTemplateFormatVersion") != "2010-09-09":
        raise SystemExit("unexpected AWSTemplateFormatVersion")
    if template.get("Transform") != "AWS::Serverless-2016-10-31":
        raise SystemExit("missing SAM transform")

    resources = template.get("Resources") or {}
    required = {"WapasApi", "WapasFunction", "CasesTable", "EvidenceBucket",
                "WebBucket", "WebOac", "ApiCachePolicy", "WebDistribution",
                "WebBucketPolicy", "SchedulerRole"}
    missing = required - resources.keys()
    if missing:
        raise SystemExit(f"missing resources: {', '.join(sorted(missing))}")

    function = resources["WapasFunction"]["Properties"]
    code_uri = (ROOT / "infra" / str(function["CodeUri"])).resolve()
    handler = str(function["Handler"]).split(".", 1)[0]
    if not (code_uri / f"{handler}.py").is_file():
        raise SystemExit(f"Lambda handler missing: {code_uri / (handler + '.py')}")
    packs = code_uri / "rules" / "packs.json"
    if not packs.is_file():
        raise SystemExit(f"packaged rules missing: {packs} (run npm run build:engine)")
    json.loads(packs.read_text(encoding="utf-8"))

    env = function["Environment"]["Variables"]
    for name in ("CASES_TABLE", "EVIDENCE_BUCKET", "BEDROCK_MODEL_ID", "SES_SENDER",
                 "SCHEDULER_ROLE_ARN", "REMINDER_LAMBDA_ARN"):
        if name not in env:
            raise SystemExit(f"missing Lambda env var: {name}")

    print(f"infra local checks OK: {len(resources)} resources, Lambda files packaged")
    return 0


if __name__ == "__main__":
    sys.exit(main())
