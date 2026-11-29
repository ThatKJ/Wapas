# Wapas, explained simply

Imagine someone gets a message: “₹18,500 was spent from your account, but you did not do it.” They are scared, and now they have to answer questions like:

- Should I call the bank first or 1930?
- Do I still have time?
- Which RBI rule applies — the old one or the new one?
- What if I made a mistake with the OTP?
- What should I write to the bank?

Wapas is a website that puts those answers in one calm, step-by-step place.

## The five steps

1. **Act Now.** It tells you the immediate reports to make before it asks you to fill anything.
2. **Evidence.** You can type the details, paste a message, or load a labelled sample screenshot. If you use OCR, it runs in your browser. Wapas may suggest fields, but you must check them.
3. **Questions.** It asks a few simple things: what kind of bank, what kind of account, whose fault it seems to be, and whether you reported it in time.
4. **Your rights.** It shows a timeline, possible outcomes, deadlines, why each outcome might apply, and what changes if you report on a different day. It also shows missing information.
5. **Case packet.** It creates a complaint you can print or save, plus a calendar file for deadlines.

## The most important thing

Wapas does **not** say “you will get your money back”. It says things like “this pathway may apply”, “this depends on the bank's decision”, or “this window may be missed”. That is not a weakness — that is honesty.

## Why no chatbot decides?

Banking rules depend on dates, categories and evidence. A chatbot can sound confident and still be wrong. Wapas uses a set of written rules that developers can test. The rule engine is checked against hundreds of cases and the same answers are produced by two implementations: one for the browser and one for the API.

## Does it use AI?

Not for the decision.

- Screenshot reading uses Tesseract.js inside the browser. The image is not uploaded.
- Pasted Hindi/English text uses a simple, deterministic parser.
- Amazon Bedrock and Amazon Transcribe were blocked on this AWS account, so no model or speech service is used.

Anything found by OCR or text parsing is only a **suggestion**. It becomes a fact only when the user confirms it.

## What does “helper view” mean?

If you want a trusted person to see your case, you can create a special link. The secret part of the link is hidden after the `#` sign, so websites normally do not send it to servers in page requests. Wapas exchanges it once for a short-lived pass that can only read the case. That person cannot change your facts.

## Where does the information live?

- Cases are stored in a DynamoDB table and expire after 30 days.
- Evidence files, if uploaded through the API, are private in S3, capped at 2 MB and deleted after one day.
- Screenshots used for browser OCR never leave the device.
- The app itself is served from one AWS HTTPS URL.

## What has actually been tested?

The team verified the live link from a browser: the app loads, the API responds, case creation and isolation work, the timeline renders, sample OCR and typed text fill the expected fields, helper access is read-only, and the packet/calendar downloads work. The final cache-free check passed 25 out of 25 checks.

## What has not been tested?

Wapas has not been used in a real pilot. There is no measured success rate for real cases, no structured user study, and no proof that OCR or speech works generally. The owner did share the concept informally with 20 friends; that is qualitative concept validation only, not a measured result. The “12 out of 12” numbers in the evaluation are for checking structured suggestions and typed text on synthetic examples — not for real screenshots or human speech. See [`../docs/HUMAN_FEEDBACK.md`](../docs/HUMAN_FEEDBACK.md).

## One sentence to remember

**Wapas is a tested, rules-first helper that turns a frightening payment problem into a clear, checkable plan — and leaves the final decision where it belongs: with the bank.**
