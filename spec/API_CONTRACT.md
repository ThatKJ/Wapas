# API contract (HTTP API, JSON, all money in integer paise, all times ISO-8601 IST)
Auth: `Authorization: Bearer <case_token>`, a 128-bit random capability token returned once at creation. Only its SHA-256 is stored. Helper invitations travel in a URL fragment, are exchanged once for a 30-minute scoped bearer token, and are revocable. Query strings are never accepted as credentials and are not forwarded by CloudFront.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| POST | /cases | `{lang, events?:[{type,at}]}` | `201 {case_id, case_token}` | 429 |
| PATCH | /cases/{id} | `{bank_type?, holder_type?, fault?, gross_paise?, recovered_paise?, comp_used_before?, events?}` | `200 case` | 400 validation, 401, 404 |
| POST | /cases/{id}/uploads | `{kind, content_type, bytes}` (≤2 MB, png/jpg/webp, or m4a/webm for voice) | `{upload, evidence_id, uploaded:false}` (presigned POST form, 0–2 MB policy, 5 min) | 413, 415 |
| POST | /cases/{id}/extract | `{evidence_id}` | `{fields:{utr,amount_paise,txn_at,payee_vpa,bank,app}, confidence:{…}, warnings:[]}`. Original deleted only after successful parse; retained on AI failure | 422 unreadable, 503 AI unavailable (`fallback:"manual"`), 429 daily cap |
| POST | /cases/{id}/assess | `{overrides?:{events?,fault?}}` (what-if) | `{regime, verdicts:[{status, amount_paise?, deadline?, trace}], deadlines:[{type,due,cite}], gaps:[{id,severity,consequence,fix}], other_paths:[…]}` | 400 |
| POST | /cases/{id}/reminders | `{email?}` | `{scheduled:[{type,due}], ics_url}` | 409 SES unverified (`ics_only:true`) |
| POST | /cases/{id}/packet | `{}` | `{pdf_url, evidence_index:[{id,sha256}]}` | 409 missing required fields (list) |
| POST | /cases/{id}/bank-reply (P1) | `{text}` | `{class: REJECTED_NEGLIGENCE \| REJECTED_NO_REASON \| PARTIAL \| RESOLVED \| SILENT_PAST_DEADLINE, next_steps:[…], cite}` | 503 → rule-only classification |
| POST | /cases/{id}/helpers (P1, owner only) | `{scope}` | `{helper_url}` with `#helper=<invite>&case=<id>` fragment, 15-min invite | 403 |
| POST | /cases/{id}/helper-exchange (P1) | `{invite}` | `{token, scope, expires_in:1800}`; bearer token only, invite single-use | 401 expired/invalid |
| DELETE | /cases/{id} | — | `204` (all items, S3 objects and schedules deleted) | |
| GET | /rules/packs | — | packs + version hashes (public) | |

Also: `assess` is deterministic and its body is the same function shipped to the browser. The backend output for any fixture must equal the frontend output (contract test).
