# Demo scenario v2 — "Meera" (synthetic, current law)

Every outcome below is computed by the engine and asserted in `tests/workspace_journey.py`.
The case is labelled synthetic on screen. Its dates are relative to the day of the demo (the transaction is three days earlier), so the demo stays current.

**Story:** Meera, 58, approves a fake "KYC update" UPI collect request: ₹18,400 at 19:10. She calls 1930 at 21:05 and gets a 14-digit acknowledgement number. Later she remembers the loss as ₹20,000.

| Time | Do this | The screen shows (engine-verified) | Line |
|---|---|---|---|
| 0:00–0:15 | Landing page | The emergency strip (Call 1930, File online report) sits above everything | "Filing is not recovering. Meera reported in time. Now what?" |
| 0:15–0:35 | Start recovery → Load synthetic sample → Suggest fields → Confirm. In Manual, type **20000** → Continue | Screenshot preview and SHA-256 hash; fields stay unconfirmed until she confirms | "The screenshot never leaves the phone." |
| 0:35–0:50 | Questions: "I shared an OTP/PIN", 1930 time, acknowledgement → **Open my recovery workspace** | Overview: **Customer bears loss until reported · 2017 circular**. Recovery Atlas: 1930 done, bank complaint is *Do now* | "Honest current law: she authorised it, so no zero-liability claim. Her routes are the freeze, restoration and a waiver." |
| 0:50–1:10 | Evidence | **Disputed amount: ₹20,000 (manual) vs ₹18,400 (screenshot) — "No rule outcome changes — documents still need the right value".** Strategy marks the written complaint *Blocked: resolve disputed facts first*, while 1930 and bank reporting stay open | "Wapas runs the engine on both values and tells her whether the disagreement matters." |
| 1:10–1:20 | Use ₹18,400 | The dispute clears. *What changed* records it | |
| 1:20–1:50 | Digital Twin → tick **Same facts under the 2027 Directions**, then tap **day 6** for the bank report | First: the confirmed column stays the 2017 result, and the hypothetical shows **Small-value compensation · ₹15,640 (85% of ₹18,400)** with the label "Future regulatory simulation … not your current legal position". Then day 6: the compensation window becomes **Window missed**, and the reason is shown as "✓→✗ Reported to the bank within 5 calendar days" | "Move one fact and see exactly which routes open or close, and why." |
| 1:50–2:10 | Bank replies → Fill sample reply → Classify | **Rejected — customer-fault allegation**. Strategy: *Ask for written reasons* becomes Do now; the Ombudsman becomes available, with "timing not verified" | |
| 2:10–2:25 | Appeal Studio → Request written reasons | The draft cites only the 2017 circular's verified paragraphs. It never cites the customer-liability rule, and no 2027 paragraph appears for a 2017 case | "No AI writes the law. Every citation is checked." |
| 2:25–2:45 | Save case securely → Family Assist → Create read-only link → open it on a second phone | The case is stored in DynamoDB (30-day expiry). The helper sees a read-only workspace and cannot write (the API returns 403) | "Her son in Pune sees the same plan." |
| 2:45–3:00 | Case packet | Facts, sources, assessment, deadlines, change history and hashes | "Rules decide, not AI. 155 engine and workspace tests. Live on Lambda, DynamoDB and S3." |

**Never say:** that a refund is guaranteed, that AI decides, that Wapas replaces 1930 or the Money Restoration Module, or that the 2027 rules apply today.
**Fallbacks:** "Explore a synthetic demo" opens a ready-made case. Every module works without network except OCR and saving.
