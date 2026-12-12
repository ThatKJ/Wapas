# Wapas AWS deploy plan · prepared 12 December 2026 · NOT EXECUTED

Run nothing here until the organizers allow a post-submission redeploy **and** Kirtan approves in writing. No AWS API call was made to prepare this plan. Validation ran offline with AWS credentials disabled.

| Item | Value |
|---|---|
| Stack / region / stage | `wapas` / `ap-south-1` / `dev` |
| Live URL (unchanged by this deploy) | `https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev/` |
| Live today | `6757d53` (tag `round1-production`) |
| Release candidate | tag `rc-2026-12-12` (exact SHA in `DEVELOPMENT_LOG.md`) |
| Parameters | `Stage=dev SesSender=no-reply@wapas.invalid IncludeCloudFront=false UnderstandEnabled=0 SpeakEnabled=0 AlarmEmail=<operator email>` |

## 1. Offline validation results (12 Dec)

- `cfn-lint 1.58.0 infra/template.yaml`: exit 0, no findings.
- `sam validate --lint` (SAM CLI 1.175.0, no credentials): "valid SAM Template".
- `python3 scripts/validate_infra.py`: OK, 19 resources (CloudFront ones excluded by condition), no dependency cycles.

**What changes against live.** Both templates were transformed locally with `samtranslator`, using the deploy parameters above.

New resources:
- `OpsDashboard`
- `LambdaErrors`, `LambdaThrottles`, `Api5xx`, `Api4xxSurge` (alarms)
- `AlarmTopic` and `AlarmTopicPolicy`, only when `AlarmEmail` is set

No resource is removed or replaced. The table, evidence bucket, function and API keep their identities.

Modified resources:
- `WapasApi`: compression 1 KB, stage throttle 20 rps / burst 40, metrics on. SAM creates a new deployment resource and moves the `dev` stage to it.
- `WapasFunction`: new environment variables for the optional AI flags, both `0`.
- **`WapasFunctionRole` inline policy (an IAM change).** It adds `polly:SynthesizeSpeech` and the APAC Nova inference-profile ARNs, both inert while the flags are `0`. Approving the deploy approves this IAM policy update. If you do not want it, say so, and I will remove those two statements before the deploy.

## 2. Least-privilege deployment

Prepared, not created. Creating these roles is itself an IAM change that needs approval.

- `finals/aws/deployer-policy.json` is for the human deployer, an IAM Identity Center user with MFA. It allows change sets on stack `wapas` only, passing the single execution role, artifact upload, and the rollback and verification calls below. It gives no IAM writes and no billing access.
- `finals/aws/cfn-exec-role-policy.json` is for the role `wapas-cfn-exec`. Its trust principal is `cloudformation.amazonaws.com`, and it is passed with `--role-arn`. It can touch only the resources this stack owns: function `wapas-dev`, API `p26f7xi088`, the two stack roles' inline policies, alarms `wapas-dev-*`, dashboard `wapas-dev` and topic `wapas-dev-alarms`. It has read-only access to the unchanged table and bucket.
- Replace `ACCOUNT_ID` and `SAM_ARTIFACT_BUCKET` in both files, then check them with the IAM policy simulator before first use. `logs:DescribeLogGroups` may need `Resource: "*"`.
- Root credentials are not used for any step.

## 3. Alarm delivery

The existing budget SNS topic has no subscribers, and its policy admits AWS Budgets, so CloudWatch alarms cannot publish to it. The template therefore creates `wapas-dev-alarms`. Its policy allows only `cloudwatch.amazonaws.com` from this account, with one email subscription from `AlarmEmail`. That address is given at deploy time and never committed. The recipient must click the AWS confirmation email; until then, nothing is delivered. Section 5 step 4 proves delivery end to end.

## 4. Deploy (exact commands)

```sh
cd /Users/kirtan/Hackathons/AWS-IITB && git fetch submission --tags && git switch --detach rc-2026-12-12
cd wapas && export AWS_REGION=ap-south-1 AWS_DEFAULT_REGION=ap-south-1 SAM_CLI_TELEMETRY=0
aws sts get-caller-identity --query Arn --output text           # must be the deployer, not root
aws cloudformation describe-stacks --stack-name wapas --query 'Stacks[0].StackStatus' --output text   # UPDATE_COMPLETE expected

# Save the live code package BEFORE deploying: this is the fast rollback (section 6A)
mkdir -p ../finals/aws/rollback && curl -sSo ../finals/aws/rollback/live-6757d53.zip \
  "$(aws lambda get-function --function-name wapas-dev --query Code.Location --output text)"
aws logs put-retention-policy --log-group-name /aws/lambda/wapas-dev --retention-in-days 14

npm ci && npm run verify:all                                     # must be green on this exact tag
TMP="$(mktemp -d)"
sam build --template infra/template.yaml --build-dir "$TMP/build"
sam package --template-file "$TMP/build/template.yaml" --output-template-file "$TMP/packaged.yaml" \
  --s3-bucket <SAM_ARTIFACT_BUCKET> --region ap-south-1
# Review the change set first; execute only if it matches section 1
sam deploy --template-file "$TMP/packaged.yaml" --stack-name wapas --capabilities CAPABILITY_IAM \
  --role-arn arn:aws:iam::<ACCOUNT_ID>:role/wapas-cfn-exec --no-execute-changeset \
  --parameter-overrides Stage=dev SesSender=no-reply@wapas.invalid IncludeCloudFront=false \
    UnderstandEnabled=0 SpeakEnabled=0 AlarmEmail=<operator email> --region ap-south-1
aws cloudformation describe-change-set --stack-name wapas --change-set-name <name printed above> \
  --query 'Changes[].ResourceChange.[Action,LogicalResourceId,Replacement]' --output table
aws cloudformation execute-change-set --stack-name wapas --change-set-name <name>
aws cloudformation wait stack-update-complete --stack-name wapas
```

If the deploy fails part-way, CloudFormation rolls the stack back to the live template by itself. Check with `describe-stack-events`.

## 5. Post-deploy verification

1. `python3 scripts/verify_live.py --base https://p26f7xi088.execute-api.ap-south-1.amazonaws.com/dev --report artifacts/live_aws_report.json` passes in full. Then run `python3 tests/live_features.py --base <same>/`.
2. `curl -sI -H 'accept-encoding: gzip' <base>/styles.css | grep -i content-encoding` shows `gzip`.
3. `python3 ../finals/perf/measure_first_load.py <base>/ 3`. Record the result next to the local simulation (284 KB, 4.1 s first paint, 7.5 s guide ready) as the deployed measurement.
4. Confirm the alarm subscription email. Then run `aws cloudwatch set-alarm-state --alarm-name wapas-dev-lambda-errors --state-value ALARM --state-reason "delivery test"`. The email must arrive, and the alarm returns to `OK` at the next evaluation.
5. In a browser, check the signature case: with the earlier bank-report time the ₹6,000 debit is post-report, and with the later time it is not. Then save, reopen, open the helper view, and delete (404).
6. Check `/health` shows `understand:false, speak:false` and the dashboard shows traffic.

## 6. Rollback, acting on live traffic

The API integration targets the function's unqualified ARN. In the transformed template the URI is `.../functions/${WapasFunction.Arn}/invocations`, which is `$LATEST`. **Publishing a Lambda version alone receives no traffic and is not a rollback.** The earlier proposal's wording was wrong and is corrected here. Live traffic changes only when `$LATEST` changes, or when the stack changes.

- **A. Code rollback, about 1 minute.** This replaces `$LATEST`, so it takes effect immediately:
  ```sh
  aws lambda update-function-code --function-name wapas-dev --zip-file fileb://../finals/aws/rollback/live-6757d53.zip
  ```
  Compression, alarms and the dashboard stay; none of them affects behaviour.
- **B. Full rollback.** It redeploys the live commit's template and code: `git worktree add /tmp/wapas-rollback round1-production`, then repeat section 4 from that checkout with the same parameters plus `IncludeCloudFront=false`. CloudFormation removes the alarms, dashboard and topic, and restores the API stage and the role policy.
- **Never** delete or replace the stack, table or bucket.

## 7. Expected cost (Free plan, figures recorded 11 Dec)

The account is on the Free plan with USD 179.95 in credits until 18 Mar 2027. I made no live billing query for this plan; re-check both figures in the Billing console before deploying.

| Item | Expected |
|---|---|
| Lambda, API Gateway, DynamoDB on-demand, S3 at demo traffic | within free tier or cents |
| 4 alarms | free (10 free) |
| 1 dashboard | free (3 free) |
| SNS email | free (first 1,000 emails) |
| Logs at 14-day retention | free at this volume |
| Bedrock, Polly | none while the flags are `0` |

No plan change is needed, and none may be made.
