# Lane C: AWS and technical feasibility (as of 2026-11-28)
Labels: [F]=fact fetched this session, [U]=unverified/from prior knowledge, [I]=inference.

## Account model [F: C-001, C-002]
- New accounts choose Free plan or Paid plan. Both get $100 sign-up credit plus up to $100 more for completing activities.
- Free plan ends at 6 months or when credits run out, whichever is first. The account then closes, and AWS keeps content 90 days. Upgrading to Paid within 90 days restores access.
- Free plan = select services only, no charges, no other promo credits. Paid plan = all services; usage beyond credits is billed.
- Free plan auto-upgrades to Paid if you join AWS Organizations or Control Tower. Do not do either.
- [I] The hackathon (Round 1 30 Nov, finals 17 Dec) fits easily inside 6 months. Use the Free plan so overspend is impossible.
- The AWS Free page says Bedrock, S3 and DynamoDB are "available on both plans". It gave no numeric limits for anything else, so every numeric limit below is [U] and must be checked in the console Free Tier page.

## Service table
| Service | Free-plan status | Key limit | India/Indic relevance | Source |
|---|---|---|---|---|
| Lambda | always-free [U, not listed on page] | ~1M req + 400k GB-s/mo [U] | core compute, ap-south-1 | C-001 |
| API Gateway HTTP API | [U] allowed; the 12-month 1M-call offer is legacy | ~$1/M calls beyond credits [U] | Lambda Function URL is a free alternative [I] | C-001 |
| DynamoDB | available on both plans [F] | 25 GB + 25 RCU/WCU [U] | on-demand mode is fine | C-001 |
| S3 | available on both plans [F] | 5 GB [U] | static hosting | C-001 |
| CloudFront | always-free [U] | 1 TB out/mo [U] | edge in India | - |
| Amplify Hosting | [U] | small free build/serve quota [U] | quick front end | - |
| Cognito | [U] | ~10k MAU [U] | phone OTP uses SMS and is billable, so prefer email or none | - |
| EventBridge Scheduler / Step Functions / SQS / SNS | [U] | Step Functions ~4k transitions, SQS 1M, SNS 1M publishes [U] | cheap glue | - |
| SNS SMS to India | billable, not free [F: no India free SMS on pricing page] | per-message price not published; DLT registration is required for India [I from known TRAI rule, unverified] | trap: do not build the demo on SMS | C-007 |
| Bedrock | page says available on both plans [F]; real quota/credit use [U] | Nova Micro/Lite/Pro in ap-south-1 via geo cross-Region inference only, not in-Region [F]. Claude Haiku 5.5 via global inference [F]. | Nova price not retrieved [U]. Indic quality of Nova unverified, so test Hindi, Marathi and Tamil yourself | C-003 |
| Bedrock AgentCore | Paid-plan exclusive [F] | - | avoid | C-001 |
| Textract (Core) | [U] | Insights only in us-east-1/us-west-2 [F] | Hindi support not confirmed on the page fetched [U]. Text support is Latin-script focused, so verify before relying on it. | C-008 |
| Transcribe | [U] | Indic batch + streaming: hi-IN, bn-IN, ta-IN, te-IN, kn-IN, ml-IN, mr-IN, gu-IN, pa-IN, or-IN, en-IN [F]. Streaming for most Indic langs is marked * (not available in some Regions). | strong asset for voice input | C-004 |
| Translate | [U] | Indic: hi, bn, gu, kn, ml, mr, pa, ta, te, ur, plus en [F] | strong | C-005 |
| Polly | [U] | hi-IN voices Aditi (standard), Kajal (neural + generative), Arjun and Kiara (generative); en-IN also. No other Indic language [F] | Hindi only | C-006 |
| Rekognition | [U] | - | image labels only | - |
| Comprehend | [U] | no Indic language support in sentiment/entities [U] | skip | - |
| Location Service | [U] | free-tier terms not on the page fetched | page mentions Grab and gave no India coverage info [F]. Treat India routing as unverified; test before use. | C-009 |

## Agent Toolkit [F: C-010]
- Launched 2026-05-06, free. It has 40+ agent skills for IaC, serverless and AI. It also has the managed **AWS MCP Server** (GA) and plugins (Core, Data Analytics, Agents).
- The AWS MCP Server provides IAM guardrails, CloudTrail logging, sandboxed code execution and doc search. It is in us-east-1 and eu-central-1 only. AWS Labs MCP servers remain available.
- Use for builders: documentation lookup and IaC help while coding. It is not a reason to add MCP to the product.

## Cost safety [U unless noted]
- Stay on the Free plan: it cannot be billed [F].
- Also set a Budget at $5 with email alerts, Lambda reserved concurrency of 5-10, and API stage throttling.
- CloudWatch Logs retention of 3-7 days.
- Skip WAF. It is billed per web ACL and per rule, and it burns credits.
- Cap Bedrock use with an app-level daily counter in DynamoDB.
- Do not use NAT Gateway, Aurora, OpenSearch, or provisioned anything.

## Public India data [C-011..C-013]
| Source | Access | Notes |
|---|---|---|
| data.gov.in OGD | account API key needed [U]; site returned 403 to fetch | licence GODL-India [U] |
| Agmarknet mandi prices | data.gov.in resource page says "API does not exist, request API" [F]. Third-party tutorials call a resource ID with a key. | fragile; cache a sample snapshot |
| CPCB real-time AQI | the data.gov.in page says no API [F]; community use of a resource ID exists | fragile |
| IMD | not confirmed [F: nothing found] | verify at imd.gov.in |
| Delhi OTD (otd.delhi.gov.in) | bus static + realtime, free for developers per platform, key signup [F partial] | the only reliably open city feed |
| BMTC GTFS | announced 2024, release unclear [F] | skip |
| Mumbai GTFS | no official feed found [F] | skip |
| Bhashini | ULCA/Dhruva API; needs user ID + API key from portal. Free status and limits unverified [F partial]. | optional ASR/NMT/TTS for more Indic languages |
| Railways, census, PLFS | not checked (cap) | unverified |

## Recommended minimal stack + traps
**Stack:** static front end on S3 + CloudFront (or Amplify). Lambda Function URL or HTTP API. DynamoDB on-demand. EventBridge Scheduler for refreshes. Bedrock Nova Lite via the Mumbai geo profile for extraction and reasoning. Transcribe (Hindi/regional) and Polly (Hindi) for voice. Translate for Indic text. Everything in ap-south-1 except Bedrock, which routes via the India geo profile.
**Traps:**
1. Free plan closes the account on day 180. Take a code/export backup and set a calendar reminder.
2. Bedrock model access and quotas in new accounts may be low or need approval. Request this on day 1 and test.
3. SNS SMS to India needs DLT and is billable. Use a web link or WhatsApp-style flow instead.
4. Cognito phone auth uses SMS. Avoid it.
5. Do not rely on live data.gov.in/CPCB/Agmarknet APIs for the demo. Snapshot and cache them, and label the data honestly.
6. Joining an Organization or Control Tower silently converts to Paid.
7. Verify Indic quality of Nova. Fall back to Translate + English prompt.
8. Textract Hindi OCR is unconfirmed. Do not build on it without a test.
9. Live URL must stay up until 17 Dec: keep it static plus Lambda, with no cron that grows storage.

## Local machine [F: C-014]
aws-cli 2.36.47 installed. `~/.aws` exists with config, login and cli entries. Profile list: `default`. No AWS_* env vars. Not tested with sts (no calls made); credentials may be SSO/login-based.
