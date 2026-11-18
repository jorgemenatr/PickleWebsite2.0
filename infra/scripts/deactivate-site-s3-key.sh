#!/usr/bin/env bash
# 1. Deactivates (does not delete) the access keys of the IAM user the old site build used for S3.
#    The user name is the Terraform default: "<project_name>-amplify-s3-user" (terraform/s3.tf, variables.tf).
# 2. Removes the four app-level environment variables the site no longer reads from the Amplify app.
#    Values are NOT saved anywhere (they are secrets), so step 2 cannot be undone by the rollback script.
set -euo pipefail
USER_NAME="picklellama-amplify-s3-user"
APP_ID="d2zwl2kxvq5ahb"
REGION="ca-central-1"
DROP="S3_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY ANTHROPIC_API_KEY GOOGLE_AI_API_KEY"

echo "Keys of $USER_NAME before:"
aws iam list-access-keys --user-name "$USER_NAME" --query 'AccessKeyMetadata[].[AccessKeyId,Status]' --output text
for id in $(aws iam list-access-keys --user-name "$USER_NAME" --query 'AccessKeyMetadata[].AccessKeyId' --output text); do
  echo "Deactivating $id"
  aws iam update-access-key --user-name "$USER_NAME" --access-key-id "$id" --status Inactive
done
echo "Keys after:"
aws iam list-access-keys --user-name "$USER_NAME" --query 'AccessKeyMetadata[].[AccessKeyId,Status]' --output text

# update-app replaces the whole map, so read it, drop the four, write the rest back.
echo "Amplify app $APP_ID variable names before:"
aws amplify get-app --region "$REGION" --app-id "$APP_ID" --query 'app.environmentVariables' --output json \
  | python3 -c 'import json,sys; print(sorted((json.load(sys.stdin) or {}).keys()))'
NEW=$(aws amplify get-app --region "$REGION" --app-id "$APP_ID" --query 'app.environmentVariables' --output json \
  | DROP="$DROP" python3 -c '
import json,os,sys
env=json.load(sys.stdin) or {}
for k in os.environ["DROP"].split(): env.pop(k,None)
print(json.dumps(env))')
if [ "$NEW" = "{}" ]; then
  aws amplify update-app --region "$REGION" --app-id "$APP_ID" --environment-variables '{}' >/dev/null
else
  aws amplify update-app --region "$REGION" --app-id "$APP_ID" --environment-variables "$NEW" >/dev/null
fi
echo "Amplify app $APP_ID variable names after:"
aws amplify get-app --region "$REGION" --app-id "$APP_ID" --query 'app.environmentVariables' --output json \
  | python3 -c 'import json,sys; print(sorted((json.load(sys.stdin) or {}).keys()))'
