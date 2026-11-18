#!/usr/bin/env bash
# Puts the access keys of the old site S3 user back to Active.
# Undo for the IAM part of deactivate-site-s3-key.sh. Safe to run twice.
# It cannot restore the four Amplify variables the deactivate script removed: their values were not kept.
set -euo pipefail
USER_NAME="picklellama-amplify-s3-user"
echo "Keys of $USER_NAME before:"
aws iam list-access-keys --user-name "$USER_NAME" --query 'AccessKeyMetadata[].[AccessKeyId,Status]' --output text
for id in $(aws iam list-access-keys --user-name "$USER_NAME" --query 'AccessKeyMetadata[].AccessKeyId' --output text); do
  echo "Reactivating $id"
  aws iam update-access-key --user-name "$USER_NAME" --access-key-id "$id" --status Active
done
echo "Keys after:"
aws iam list-access-keys --user-name "$USER_NAME" --query 'AccessKeyMetadata[].[AccessKeyId,Status]' --output text
