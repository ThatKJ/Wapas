# W.A.P.A.S. scam-likeness model

A small logistic-regression text classifier that W.A.P.A.S. trains itself. It is a **second opinion**
shown next to the rule-based check (`/v1/analyze/message`, `/v1/analyze/screenshot`, field `ml`). It never
sets the warning level, never blocks anything and never decides a right. If the model file is missing or
broken, the field is simply left out.

- **Code:** `backend/ml_model.py` (inference, pure Python, about 0.1 ms) and `ml/train.py` (training).
- **Model:** `backend/rules/scam_model.json` (15,000 weights for words, word pairs and 4-letter pieces of
  words). Digits are never features, so no OTP or account number can be learned or shown.
- **Data** (downloaded for training, not committed):

  | Dataset | Licence | Messages | Notes |
  |---|---|---|---|
  | [UCI SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) (Almeida and Gómez Hidalgo, 2011) | CC BY 4.0 | 5,574 | Mostly UK and Singapore SMS; its "spam" includes ordinary marketing |
  | [CloveAI/india-spam-sms](https://huggingface.co/datasets/CloveAI/india-spam-sms) | MIT | 20,010 Indian SMS | Machine-generated: only 63 patterns once names and numbers are removed |
  | [haxrits/ScamShield-IN](https://huggingface.co/datasets/haxrits/ScamShield-IN) | OpenRAIL | 577 labelled Indian SMS | Independent source; labels are noisy (see below) |
  | `ml/india_examples.tsv` | this repo | 80 | Written by the team; no real person's data |

## Retrain

```bash
curl -LO https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip && unzip sms+spam+collection.zip
curl -LO https://huggingface.co/datasets/CloveAI/india-spam-sms/resolve/main/data/train-00000-of-00001.parquet
curl -LO https://huggingface.co/datasets/haxrits/ScamShield-IN/resolve/main/sms_fraud_classification.json
python3 -c "import pyarrow.parquet as pq; open('clove.tsv','w').writelines(f\"{r['label']}\t{' '.join(str(r['text']).split())}\n\" for r in pq.read_table('train-00000-of-00001.parquet').to_pylist())"
python3 ml/train.py --uci SMSSpamCollection --clove clove.tsv --shield sms_fraud_classification.json
```

The seed is fixed, so retraining gives the same model. Only the Clove conversion needs `pyarrow`.

## Measured accuracy (17 Dec 2026, model `wapas-lr-2`)

Every figure comes from messages the scoring model never trained on.

| Test | Messages | Model | Rules | Rules or model |
|---|---|---|---|---|
| ScamShield-IN, 5-fold cross-validation (independent Indian source) | 577 | **85.8%** (precision 64%, recall 80%) | 83.9% (recall 33%) | 85.3% |
| Team's Indian examples, 5-fold cross-validation | 80 | 85.0% | 88.8% | **91.3%** (recall 95%) |
| Clove, 15 of 63 patterns held out whole | 4,497 | 92.9% per message, 13 of 15 patterns | — | — |
| UCI SMS, held out | 1,114 | 99.0% (0.5% of genuine flagged) | — | — |

"Rules" means the rule-based check warns (medium or high). It is tuned to rarely warn on genuine
messages (precision 86–100%). The model catches more scams but also flags more genuine messages, which is
why the rules, not the model, set the warning.

## Honest limits

- **95% on independent Indian data is not reached.** The ceiling is the data. Clove looks large but is
  63 patterns. ScamShield-IN's labels are noisy: a book review, dating tips and a bank's own "never share
  your details" warning are labelled fraud, while near-identical property ads appear under both labels.
- Model choices were made by looking at these test sets (dropping Naive Bayes; adding 4-letter pieces;
  splitting Clove by pattern), so the figures are slightly optimistic.
- English and Hinglish only. Devanagari text scores on the few words the model has seen.
- **Next step:** real, consented Indian messages. Reports that the W.A.P.A.S. Network's operator has
  confirmed (with victims' details removed) are the natural source.
