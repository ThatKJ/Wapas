# Security and privacy

| Threat | Control |
|---|---|
| Sensitive financial PII | Collect the minimum. No Aadhaar, card number, OTP or PIN fields. Model is told to omit 12/16-digit numbers except UTR. Originals deleted right after extraction (S3 lifecycle 1 day as a backstop). DynamoDB TTL 30 days. Delete-case endpoint |
| Unauthorised case access | 128-bit capability token, stored hashed. Helper tokens scoped and revocable. No enumeration (ULIDs + auth on every route) |
| Prompt injection via screenshot text | Bedrock is called with a strict JSON schema and no tools. Output validated (types, ranges, regex for UTR). The user must confirm every field. **Model output never reaches the rule engine without confirmation** |
| Cost abuse | API throttle. Lambda reserved concurrency 5. Global daily Bedrock cap 300 plus per-token 20/day. 2 MB upload cap. Free plan (no overspend) + $5 budget alert. Log retention 3 days |
| Malicious uploads | Content-type allowlist, size cap, never rendered as HTML, served only via presigned URLs |
| Data in transit/at rest | HTTPS only (CloudFront), S3 SSE, DynamoDB encryption at rest (default) |
| IAM | One role per function, scoped to the table, bucket prefix, `bedrock:InvokeModel` on one model/profile, and `scheduler:CreateSchedule` on one group |
| Legal/safety | "Not legal advice; bank decides." Act Now first. Never discourage reporting. Consent text before upload (DPDP-style notice) |
| Demo data | 100% synthetic. Labelled "SAMPLE" in UI and video |
