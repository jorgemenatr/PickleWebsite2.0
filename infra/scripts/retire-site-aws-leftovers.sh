#!/usr/bin/env bash
# Retires three leftovers of the old site login, in ca-central-1, after archiving what cannot be recreated:
#   1. SES configuration set picklellama-emails (the two SES identities STAY: Torq sends mail from them)
#   2. S3 bucket picklellama-content (every object and version is deleted, then the bucket)
#   3. Cognito domain, then user pool picklellama-users
# Archive bucket picklellama-content-archive is made HERE, not in Terraform: this site's Terraform state is one
# local file on John's Mac and terraform/ still declares a removed database, so it cannot be applied.
# The archive bucket is private and encrypted. Only cognito/ (user emails) expires, after 90 days.
# It is never deleted by these scripts and keeps costing until someone deletes it.
# Undo: restore-site-aws-leftovers.sh. Safe to run twice and after a partial run.
set -euo pipefail
export AWS_DEFAULT_REGION="ca-central-1"
REGION="$AWS_DEFAULT_REGION"
USER_NAME="picklellama-amplify-s3-user"
POOL_NAME="picklellama-users"
SRC="picklellama-content"
ARC="picklellama-content-archive"
SET="picklellama-emails"
MAX_BYTES=$((2 * 1024 * 1024 * 1024))
T=$(mktemp -d "${TMPDIR:-/tmp}/site-aws.XXXXXX")
trap 'rm -rf "$T"' EXIT

bucket_exists() { aws s3api head-bucket --bucket "$1" >/dev/null 2>&1; }
set_exists() { aws sesv2 get-configuration-set --configuration-set-name "$SET" >/dev/null 2>&1; }
pool_id() { aws cognito-idp list-user-pools --max-results 60 --query "UserPools[?Name=='$POOL_NAME'].Id | [0]" --output text; }
# Runs a read; a missing setting is stored as null.
or_null() { "$@" 2>/dev/null || echo null; }
# Runs a delete. A piece that is already gone (NotFoundException) is skipped; any other error stops the script.
skip_if_gone() {
  local err
  if err=$("$@" 2>&1); then return 0; fi
  if printf '%s' "$err" | grep -q 'NotFoundException'; then echo "  already gone, skipping"; return 0; fi
  printf '%s\n' "$err" >&2; return 1
}
put() { aws s3 cp "$T/$1" "s3://$ARC/$2" --only-show-errors; }

echo "== What exists now"
POOL=$(pool_id)
echo "Cognito pool $POOL_NAME: $POOL"
if bucket_exists "$SRC"; then echo "Bucket $SRC: exists"; else echo "Bucket $SRC: gone"; fi
if set_exists; then echo "SES configuration set $SET: exists"; else echo "SES configuration set $SET: gone"; fi
aws sesv2 list-email-identities --query 'EmailIdentities[].IdentityName' --output text

echo "== Checks (any failure stops the script before anything is changed)"
active=$(aws iam list-access-keys --user-name "$USER_NAME" --query "AccessKeyMetadata[?Status=='Active'].AccessKeyId" --output text)
if [ -n "$active" ]; then echo "REFUSED: $USER_NAME still has Active keys: $active. Run deactivate-site-s3-key.sh first."; exit 1; fi
echo "Keys of $USER_NAME: none Active"
# Covers IAM policies (managed and inline, users, roles, groups) only; it cannot read code. Torq code was checked by grep at build time.
aws iam get-account-authorization-details --filter LocalManagedPolicy User Role Group --output json > "$T/iam.json"
if grep -q "$SET" "$T/iam.json"; then echo "REFUSED: an IAM policy names $SET."; exit 1; fi
echo "No IAM policy names $SET"
ARCHIVED=no
if bucket_exists "$ARC" && aws s3api head-object --bucket "$ARC" --key MANIFEST.json >/dev/null 2>&1; then ARCHIVED=yes; fi
if [ "$ARCHIVED" = no ] && bucket_exists "$SRC"; then
  aws s3 ls "s3://$SRC" --recursive --summarize > "$T/ls.txt"
  BYTES=$(sed -n 's/^ *Total Size: *//p' "$T/ls.txt")
  echo "Size of $SRC (current objects): ${BYTES:-0} bytes"
  if [ "${BYTES:-0}" -gt "$MAX_BYTES" ]; then echo "REFUSED: $SRC is over 2 GB."; exit 1; fi
fi

echo "== Archive in $ARC"
if ! bucket_exists "$ARC"; then
  aws s3api create-bucket --bucket "$ARC" --create-bucket-configuration "LocationConstraint=$REGION" >/dev/null
fi
aws s3api put-public-access-block --bucket "$ARC" --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-encryption --bucket "$ARC" --server-side-encryption-configuration \
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'
aws s3api put-bucket-lifecycle-configuration --bucket "$ARC" --lifecycle-configuration \
  '{"Rules":[{"ID":"cognito-users-90-days","Status":"Enabled","Filter":{"Prefix":"cognito/"},"Expiration":{"Days":90}}]}'
if [ "$ARCHIVED" = yes ]; then
  echo "Already archived (MANIFEST.json present): not archiving again"
else
  if bucket_exists "$SRC"; then
    aws s3 sync "s3://$SRC" "s3://$ARC/content/" --only-show-errors
    or_null aws s3api get-bucket-versioning --bucket "$SRC" --query Status --output json > "$T/v"; put v settings/bucket-versioning.json
    or_null aws s3api get-bucket-encryption --bucket "$SRC" --query ServerSideEncryptionConfiguration --output json > "$T/e"; put e settings/bucket-encryption.json
    or_null aws s3api get-public-access-block --bucket "$SRC" --query PublicAccessBlockConfiguration --output json > "$T/p"; put p settings/bucket-public-access-block.json
    or_null aws s3api get-bucket-cors --bucket "$SRC" --query '{CORSRules:CORSRules}' --output json > "$T/c"; put c settings/bucket-cors.json
    or_null aws s3api get-bucket-lifecycle-configuration --bucket "$SRC" --query '{Rules:Rules}' --output json > "$T/l"; put l settings/bucket-lifecycle.json
  fi
  if [ "$POOL" != None ]; then
    aws cognito-idp describe-user-pool --user-pool-id "$POOL" --output json > "$T/pool"; put pool settings/cognito-pool.json
    n=0
    for cid in $(aws cognito-idp list-user-pool-clients --user-pool-id "$POOL" --max-results 60 --query 'UserPoolClients[].ClientId' --output text); do
      n=$((n + 1)); aws cognito-idp describe-user-pool-client --user-pool-id "$POOL" --client-id "$cid" --output json > "$T/client-$n.json"
    done
    python3 -c 'import json,sys; print(json.dumps([json.load(open(f)) for f in sys.argv[1:]]))' "$T"/client-*.json > "$T/clients" 2>/dev/null || echo '[]' > "$T/clients"
    put clients settings/cognito-clients.json
    aws cognito-idp list-users --user-pool-id "$POOL" --output json > "$T/users"; put users cognito/users.json
    echo "Cognito users archived: $(python3 -c 'import json,sys; print(len(json.load(open(sys.argv[1])).get("Users",[])))' "$T/users")"
  fi
  if set_exists; then
    aws sesv2 get-configuration-set --configuration-set-name "$SET" --output json > "$T/s"; put s settings/ses-set.json
    aws sesv2 get-configuration-set-event-destinations --configuration-set-name "$SET" --output json > "$T/d"; put d settings/ses-destinations.json
  fi
  printf '{"archived_at":"%s","source_bucket":"%s","pool":"%s","pool_id":"%s","ses_set":"%s"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$SRC" "$POOL_NAME" "$POOL" "$SET" > "$T/m"; put m MANIFEST.json
  echo "Archive written. What it holds:"
  aws s3 ls "s3://$ARC" --recursive --summarize | tail -n 3
fi

echo "== Retire"
if set_exists; then
  for d in $(aws sesv2 get-configuration-set-event-destinations --configuration-set-name "$SET" --query 'EventDestinations[].Name' --output text); do
    echo "Deleting event destination $d"
    skip_if_gone aws sesv2 delete-configuration-set-event-destination --configuration-set-name "$SET" --event-destination-name "$d"
  done
  echo "Deleting SES configuration set $SET"
  skip_if_gone aws sesv2 delete-configuration-set --configuration-set-name "$SET"
fi
if bucket_exists "$SRC"; then
  echo "Emptying $SRC (all versions)"
  while :; do
    aws s3api list-object-versions --bucket "$SRC" --max-items 500 --output json > "$T/vers.json"
    if ! python3 - "$T/vers.json" > "$T/del.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
o = [{"Key": x["Key"], "VersionId": x["VersionId"]} for x in (d.get("Versions") or []) + (d.get("DeleteMarkers") or [])]
if not o:
    sys.exit(3)
print(json.dumps({"Objects": o, "Quiet": True}))
PY
    then break; fi
    aws s3api delete-objects --bucket "$SRC" --delete "file://$T/del.json" --output json > "$T/delres.json"
    # S3 reports refused deletes (AccessDenied, object lock) in Errors and still exits 0: stop, or the loop never ends.
    if ! python3 - "$T/delres.json" <<'PY'
import json, sys
raw = open(sys.argv[1]).read().strip()
errs = (json.loads(raw) if raw else {}).get("Errors") or []
for e in errs[:5]:
    print("Could not delete %s (%s): %s" % (e.get("Key"), e.get("Code"), e.get("Message")), file=sys.stderr)
sys.exit(1 if errs else 0)
PY
    then echo "delete-objects reported errors; stopping." >&2; exit 1; fi
  done
  echo "Deleting bucket $SRC"
  aws s3api delete-bucket --bucket "$SRC"
fi
if [ "$POOL" != None ]; then
  DOMAIN=$(aws cognito-idp describe-user-pool --user-pool-id "$POOL" --query 'UserPool.Domain' --output text)
  if [ "$DOMAIN" != None ] && [ -n "$DOMAIN" ]; then
    echo "Deleting Cognito domain $DOMAIN"
    aws cognito-idp delete-user-pool-domain --domain "$DOMAIN" --user-pool-id "$POOL"
  fi
  echo "Deleting Cognito pool $POOL ($POOL_NAME)"
  aws cognito-idp delete-user-pool --user-pool-id "$POOL"
fi

echo "== What exists after"
echo "Cognito pool $POOL_NAME: $(pool_id)"
if bucket_exists "$SRC"; then echo "Bucket $SRC: exists"; else echo "Bucket $SRC: gone"; fi
if set_exists; then echo "SES configuration set $SET: exists"; else echo "SES configuration set $SET: gone"; fi
aws sesv2 list-email-identities --query 'EmailIdentities[].IdentityName' --output text
echo "Archive bucket $ARC stays (undo: restore-site-aws-leftovers.sh)"
