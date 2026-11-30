# Three-minute recording guide

Record the verified production URL with no real personal or banking data. Use a 390×844 phone viewport through 1:12, then 1440×900 desktop. Target 2:50–2:57; never exceed 3:00.

| Time | Shot and action | Narration/caption | Transition |
|---|---|---|---|
| 0:00–0:08 | Full live URL, landing hero | “When money disappears, victims know to report—but not what comes next.” Caption: `LIVE ON AWS · SYNTHETIC CASE`. | Slow push into phone view. |
| 0:08–0:28 | Open guide; type `I lost 10k yesterday bro help me.` | “Before asking anything, Wapas puts 1930 first. It reads ‘10k’ but asks Riya to confirm.” | Cut on the Call 1930 button. |
| 0:28–0:52 | Answer the six short questions | “Urgent questions first; no legal labels, no guessed time, and never an OTP.” | Fast clean cuts; no typing dead time. |
| 0:52–1:08 | Recovery home | “One next action, the remaining list and dates in plain words.” | Hold 3 seconds on next action. |
| 1:08–1:15 | Hindi toggle | “The same recovery path works in Hindi.” | Match cut to desktop. |
| 1:15–1:25 | Open “See a conflict change the plan” | “Now the bank receipt disagrees with Riya about when she reported.” | Zoom to first conflict card. |
| 1:25–1:52 | Show both report-time alternatives | “If Riya reported the night before, ₹6,000 left after her report and para 7(i) changes the claim. If the bank receipt is right, that route disappears.” Caption: `SAME FACTS · ONE VALUE CHANGED`. | Alternate highlight between outcomes. |
| 1:52–2:04 | Show amount conflict card | “The ₹18,400 versus ₹20,000 conflict matters for the letter, but it does not change her options.” | Pause on `Not every conflict changes the decision`. |
| 2:04–2:25 | Resolve the bank time; open overview/history | “Wapas updates the plan and records why the old route no longer applies. Nothing is silently overwritten.” | Highlight history entry. |
| 2:25–2:42 | Brief AWS architecture overlay | “API Gateway and Lambda serve one HTTPS app; DynamoDB stores cases with atomic revision checks; private S3 evidence expires after one day.” | Use `05_ARCHITECTURE.md`. |
| 2:42–2:55 | Return to live URL and closing card | “Wapas is not an AI lawyer and never promises a refund. It helps a person act before a window closes. The bank decides.” | End on URL and team name. |

## Recording controls

- Preload both tabs and use a cache-busting query parameter.
- Hide bookmarks, notifications and unrelated tabs; keep the full AWS hostname visible at opening and close.
- Use cursor emphasis, not animated effects. Add captions for 1930, ₹6,000, para 7(i), and “bank decides”.
- Export at 1080p, verify audio/captions, and check duration before upload.
- Do not show terminals, AWS account identifiers, tokens, private repository URLs or participant information.
