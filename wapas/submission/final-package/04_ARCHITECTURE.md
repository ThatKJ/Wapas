# Actual architecture diagram — Wapas

This diagram describes the **deployed** system, not an aspirational one. Solid lines are live paths. Dotted lines are either optional, configured only, or blocked on this AWS account.

## Mermaid diagram

```mermaid
flowchart LR
  U["Person on phone / desktop"]
  H["Trusted helper (read-only)"]

  subgraph LOCAL["Browser / device"]
    OCR["Tesseract.js 5.1.1 loaded from CDN<br/>OCR runs on device"]
    UI["Five-step Wapas UI<br/>English first + Hindi toggle"]
    FRAG["Helper invitation in URL fragment<br/>not sent to server"]
  end

  subgraph AWS["AWS ap-south-1 — deployed"]
    AGW["API Gateway REST API p26f7xi088<br/>stage /dev — / and /proxy+ ANY"]
    LAM["Lambda wapas-dev<br/>Python 3.12 · 512 MB · 25 s"]
    ALLOW["Static allowlist (15 paths)<br/>HTML, JS, CSS, guide, workspace, engine, packs, fixtures"]
    ROUTER["JSON router<br/>/health /intake /assess /simulate /cases ..."]
    DDB[("DynamoDB CasesTable<br/>on demand · 30-day TTL<br/>conditional revision writes")]
    S3[("S3 EvidenceBucket<br/>private · AES256 · 2 MB cap · 1-day lifecycle")]
    IAM["IAM roles/policies<br/>Lambda + Scheduler"]
    CW["CloudWatch logs and metrics"]
    SCHED["EventBridge Scheduler role<br/>configured, email path not exercised"]
    SES["SES send permission<br/>not exercised"]
  end

  ENG["Deterministic rule engine<br/>TS browser + Python API<br/>R2017 / R2027, user-confirmed facts only"]
  PACKET["Case packet + SHA-256 index<br/>.ics deadline reminders"]
  HELP["One-time exchange → 30-min scoped bearer<br/>hashed tokens · read-only writes refused"]

  BLOCK["Blocked / not in live path:<br/>CloudFront distribution, Bedrock invoke,<br/>Transcribe jobs, Cost Explorer"]

  U -->|"HTTPS GET /dev[/]"| AGW
  AGW --> LAM
  LAM --> ALLOW
  ALLOW --> UI
  LAM --> ROUTER
  ROUTER --> DDB
  ROUTER --> S3
  ROUTER --> ENG
  ENG --> PACKET
  LAM --> IAM
  LAM --> CW
  LAM -. "configured only" .-> SCHED
  SCHED -. "no email sent" .-> SES

  OCR -. "field proposals only" .-> UI
  UI -. "pasted Hindi/English text" .-> ROUTER
  UI -->|"user confirms fields"| ENG
  H -.-> FRAG
  FRAG -.-> UI
  UI -.-> HELP
  HELP -.-> ROUTER

  LAM -. "denied / not deployed" .-> BLOCK
```

## Text fallback

```text
Phone or desktop browser
  └─ HTTPS → API Gateway REST API p26f7xi088, stage dev
       └─ Lambda wapas-dev
            ├─ static allowlist (15 paths) → guided recovery + workspace
            ├─ JSON router → /health, /intake, /assess, /simulate, /cases/*
            ├─ DynamoDB CasesTable (30-day TTL)
            ├─ S3 EvidenceBucket (private, 2 MB cap, 1-day lifecycle)
            ├─ IAM + CloudWatch
            └─ optional Scheduler role → SES permission (not exercised)

Browser-local Tesseract.js OCR → proposals → user confirmation → deterministic engine
Helper URL fragment → one-time exchange → 30-minute scoped token → read-only view

Not in live path: CloudFront (account verification denied),
Bedrock (Operation not allowed), Transcribe (SubscriptionRequiredException),
Cost Explorer (access denied).
```

## Component table

| Component | Deployment reality | Evidence |
|---|---|---|
| API Gateway | `AWS::Serverless::Api`, stage `dev`, serves `/` and `/{proxy+}` | [`../infra/template.yaml`](../infra/template.yaml), live 56/56 |
| Lambda | One `wapas-dev` function, Python 3.12, handler `app.lambda_handler` | Template + final evidence |
| Static frontend | 11 explicit paths from `backend/public_assets.py`, staged into `backend/public/` | Live static/MIME/leak checks |
| Rule engine | TypeScript in browser, Python in API, same fixtures and digests | `npm run verify:all`, `/health` engine `1.0.0` |
| Cases | DynamoDB on-demand, TTL `expires_at`, key `case_id`, atomic compare-and-set revisions | Template + live persistence and 16-writer concurrency checks |
| Evidence | S3 private bucket, AES256, public access blocks, 1-day expiry, 2 MB cap | Template + live upload/delete checks |
| Reminders | `.ics` generated from engine deadlines; SES not exercised | Live reminders check |
| Helper access | Fragment invitation, one-time exchange, hashed scoped bearer token | 16/16 live feature checks |
| CloudWatch | Logs and metrics observed during usage window | `artifacts/aws_resource_usage.json` |
| CloudFront | Conditional template resources excluded with `IncludeCloudFront=false` | `artifacts/aws_integration_attempts.json` |
| Bedrock | Permission in IAM, invocation denied; API returns manual fallback | Same blocker evidence |
| Transcribe | Permission in IAM, subscription required; typed intake replaces it | Same blocker evidence |
| SES | Permission in IAM, sender parameter set, no send attempted | Same blocker evidence |

## Important boundary

The browser-local OCR and the deterministic typed-text parser are **not AWS services**. OCR loads Tesseract.js from a CDN and runs on the person's device; pasted text is sent to the public API's deterministic parser. Neither can decide rights. Only user-confirmed facts reach the rule engine.

## Live URL

<https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/>

Keep this URL live through 2026-12-17. Do not create new AWS resources or redeploy during final review.
