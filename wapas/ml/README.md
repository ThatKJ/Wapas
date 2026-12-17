# W.A.P.A.S. scam-likeness model

A small logistic-regression text classifier that W.A.P.A.S. trains itself. It is a **second opinion**
shown next to the rule-based check (`/v1/analyze/message`, `/v1/analyze/screenshot`, field `ml`). It never
sets the warning level, never blocks anything and never decides a right. If the model file is missing or
broken the field is simply left out.

- Code: `backend/ml_model.py` (inference, pure Python, well under 5 ms) and `ml/train.py` (training).
- Model: `backend/rules/scam_model.json` (word and word-pair weights). Digits are never features, so no
  OTP or account number can be learned or shown.
- Data:
  - The UCI SMS Spam Collection: T. A. Almeida and J. M. Gómez Hidalgo, 2011, CC BY 4.0,
    https://archive.ics.uci.edu/dataset/228/sms+spam+collection. Downloaded for training, not committed.
  - `ml/india_examples.tsv`: 40 scam-style and 40 genuine Indian messages written by the team, containing
    no real person's data.
- Retrain: `python3 ml/train.py /path/to/SMSSpamCollection`. The seed is fixed, so the result is the same each time.

## Measured accuracy (17 Dec 2026)

| Test set | Messages | Accuracy | Precision | Recall | Genuine messages flagged |
|---|---|---|---|---|---|
| UCI SMS, held out (never seen in training) | 1,114 | 99.0% | 96.0% | 96.6% | 0.6% |
| Indian examples, 5-fold cross-validation | 80 | 75.0% | 77.8% | 70.0% | 20% |

The Indian set is small and written by us. The weight given to it (20) was picked from 5, 10 and 20 on
one split, so treat 75% as a rough figure. More real Indian data is the obvious next step. The model
is UK SMS-heavy and English or Hinglish only, and it can be wrong. That is why it is only a second opinion.
