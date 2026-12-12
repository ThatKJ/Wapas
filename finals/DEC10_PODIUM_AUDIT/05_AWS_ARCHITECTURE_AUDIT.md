# AWS evidence boundary

Observed path: browser → Mumbai API Gateway URL → HTML, JS and health JSON. Historical stack evidence: API Gateway → Lambda → DynamoDB for case state and S3 for evidence. CloudWatch provides monitoring. Candidate optional paths: Lambda → APAC Nova Micro for missing fields and Lambda → Polly for audio. Browser rules and typed input support degraded operation.

|Service|Evidence, exposure and cost driver|Fallback|
|---|---|---|
|API Gateway|Live HTTP 200. Request billing. Template throttles are configuration only|Preloaded tab|
|Lambda|Health returns engine 1.0.0, packs 2026-11-28.1. Historical invocation metrics. Duration and invocation costs|Client assessment|
|DynamoDB|Historical reads/writes, conditional versioning, TTL. Capacity and storage|Tab-local synthetic case|
|S3|Historical evidence bucket, scoped presigned POST in source. Storage and requests|Local provenance demo|
|IAM|Template roles, latest hardening commit. Effective policies unknown|Keep optional flags off|
|CloudWatch|Historical metrics, candidate dashboard. Logs, metrics and dashboard can incur charges|Dated evidence explicitly labelled|
|Nova|Allowlisted proposed fields, APAC inference, daily counter. Tokens billed, redaction incomplete for free text|Rule reader then manual confirmation|
|Polly|Kajal then Aditi in code. Character usage and daily cap|Browser speech or read silently|

CloudFormation lookup refused expired AWS session. Re-checked 10 Dec: `aws sts get-caller-identity` again returned **session expired**, so nothing below could be refreshed. Live billing, credits, flags, aliases, version, alarm subscribers and successful Nova/Polly responses unknown. Historical aws_resource_usage.json reports 314 gateway requests, 6 server errors and a $5 budget with no subscriber in its recorded window. Bedrock has **0 successful invocations** on this account (nova-lite/micro both `ValidationException: Operation not allowed`); Polly was never invoked. A budget alert cannot enforce Free Tier. Reauthenticate for read-only verification, capture stack/Lambda identifiers and recent invocation evidence, and confirm an actual recipient. Do not invoke metered services to manufacture evidence.
