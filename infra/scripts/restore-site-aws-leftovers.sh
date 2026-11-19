#!/usr/bin/env bash
# Undo for retire-site-aws-leftovers.sh, in ca-central-1. Safe to run twice and after a partial run:
# each part is rebuilt only if it is missing.
#   - bucket picklellama-content: made again with its settings (versioning, SSE, public access block, CORS,
#     lifecycle) and its current objects from the archive. Old object versions are not restored.
#   - SES configuration set picklellama-emails and its event destinations.
#   - Cognito pool picklellama-users with its web client: EMPTY and with a NEW pool id. Users, passwords, the
#     domain and Google sign-in are not restored; the user emails stay in the archive for 90 days.
# The archive bucket picklellama-content-archive is left in place and keeps costing until it is deleted.
set -euo pipefail
export AWS_DEFAULT_REGION="ca-central-1"
POOL_NAME="picklellama-users"
SRC="picklellama-content"
ARC="picklellama-content-archive"
SET="picklellama-emails"
T=$(mktemp -d "${TMPDIR:-/tmp}/site-aws.XXXXXX")
trap 'rm -rf "$T"' EXIT

bucket_exists() { aws s3api head-bucket --bucket "$1" >/dev/null 2>&1; }
set_exists() { aws sesv2 get-configuration-set --configuration-set-name "$SET" >/dev/null 2>&1; }
pool_id() { aws cognito-idp list-user-pools --max-results 60 --query "UserPools[?Name=='$POOL_NAME'].Id | [0]" --output text; }
get() { aws s3 cp "s3://$ARC/$1" "$T/$2" --only-show-errors; }
has_setting() { [ "$(tr -d ' \n' < "$T/$1")" != null ]; }

echo "== What exists now"
echo "Cognito pool $POOL_NAME: $(pool_id)"
if bucket_exists "$SRC"; then echo "Bucket $SRC: exists"; else echo "Bucket $SRC: gone"; fi
if set_exists; then echo "SES configuration set $SET: exists"; else echo "SES configuration set $SET: gone"; fi

if ! bucket_exists "$ARC" || ! aws s3api head-object --bucket "$ARC" --key MANIFEST.json >/dev/null 2>&1; then
  echo "Nothing to restore from: $ARC has no MANIFEST.json (the retire script never finished archiving)."
  exit 0
fi

echo "== Bucket $SRC"
if ! bucket_exists "$SRC"; then
  aws s3api create-bucket --bucket "$SRC" --create-bucket-configuration "LocationConstraint=$AWS_DEFAULT_REGION" >/dev/null
fi
# The settings are applied every run (each put-* call is idempotent), so a run that stopped after create-bucket is finished by the next.
get settings/bucket-public-access-block.json p
if has_setting p; then aws s3api put-public-access-block --bucket "$SRC" --public-access-block-configuration "file://$T/p"; fi
get settings/bucket-versioning.json v
if has_setting v; then aws s3api put-bucket-versioning --bucket "$SRC" --versioning-configuration "Status=$(tr -d '"\n ' < "$T/v")"; fi
get settings/bucket-encryption.json e
if has_setting e; then aws s3api put-bucket-encryption --bucket "$SRC" --server-side-encryption-configuration "file://$T/e"; fi
get settings/bucket-cors.json c
if has_setting c; then aws s3api put-bucket-cors --bucket "$SRC" --cors-configuration "file://$T/c"; fi
get settings/bucket-lifecycle.json l
if has_setting l; then aws s3api put-bucket-lifecycle-configuration --bucket "$SRC" --lifecycle-configuration "file://$T/l"; fi
aws s3 sync "s3://$ARC/content/" "s3://$SRC" --only-show-errors

echo "== SES configuration set $SET"
if ! set_exists; then
  get settings/ses-set.json s
  if has_setting s; then
    python3 - "$T/s" > "$T/s.args" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
r, s, o = d.get("ReputationOptions", {}), d.get("SendingOptions", {}), d.get("DeliveryOptions", {})
print("ReputationMetricsEnabled=%s" % str(r.get("ReputationMetricsEnabled", True)).lower())
print("SendingEnabled=%s" % str(s.get("SendingEnabled", True)).lower())
print("TlsPolicy=%s" % o.get("TlsPolicy", "REQUIRE"))
PY
    { read -r rep; read -r snd; read -r tls; } < "$T/s.args"
    aws sesv2 create-configuration-set --configuration-set-name "$SET" \
      --reputation-options "$rep" --sending-options "$snd" --delivery-options "$tls"
    get settings/ses-destinations.json d
    python3 - "$T/d" "$T" <<'PY'
import json, sys
for i, x in enumerate(json.load(open(sys.argv[1])).get("EventDestinations") or []):
    name = x.pop("Name")
    json.dump(x, open("%s/dest-%d.json" % (sys.argv[2], i), "w"))
    open("%s/dest-%d.name" % (sys.argv[2], i), "w").write(name)
PY
    for f in "$T"/dest-*.json; do
      [ -e "$f" ] || continue
      aws sesv2 create-configuration-set-event-destination --configuration-set-name "$SET" \
        --event-destination-name "$(cat "${f%.json}.name")" --event-destination "file://$f"
    done
  fi
fi

echo "== Cognito pool $POOL_NAME (empty, new id)"
NEW=$(pool_id)
if [ "$NEW" = None ]; then
  get settings/cognito-pool.json pool
  python3 - "$T/pool" > "$T/pool.args" <<'PY'
import json, sys
p = json.load(open(sys.argv[1]))["UserPool"]
print(json.dumps({"PoolName": p["Name"], "UsernameAttributes": p.get("UsernameAttributes", ["email"]),
  "AutoVerifiedAttributes": p.get("AutoVerifiedAttributes", ["email"]), "Policies": p.get("Policies", {}),
  "AccountRecoverySetting": p.get("AccountRecoverySetting", {}), "MfaConfiguration": "OFF"}))
PY
  NEW=$(aws cognito-idp create-user-pool --cli-input-json "file://$T/pool.args" --query UserPool.Id --output text)
  echo "Created pool $NEW"
fi
# The client is created whenever the pool has none named picklellama-web-client, so a run that stopped after create-user-pool is finished by the next.
if [ -z "$(aws cognito-idp list-user-pool-clients --user-pool-id "$NEW" --max-results 60 --query "UserPoolClients[?ClientName=='picklellama-web-client'].ClientId | [0]" --output text | sed 's/^None$//')" ]; then
  get settings/cognito-clients.json clients
  python3 - "$T/clients" "$NEW" "$T" <<'PY'
import json, sys
keep = ["ClientName", "RefreshTokenValidity", "AccessTokenValidity", "IdTokenValidity", "TokenValidityUnits",
  "ExplicitAuthFlows", "SupportedIdentityProviders", "CallbackURLs", "LogoutURLs", "AllowedOAuthFlows",
  "AllowedOAuthScopes", "AllowedOAuthFlowsUserPoolClient", "PreventUserExistenceErrors"]
for i, c in enumerate(json.load(open(sys.argv[1]))):
    c = c["UserPoolClient"]
    out = {k: c[k] for k in keep if k in c}
    # The Google provider is not recreated, so only COGNITO may stay or create-user-pool-client is refused.
    out["SupportedIdentityProviders"] = ["COGNITO"]
    out["UserPoolId"] = sys.argv[2]
    out["GenerateSecret"] = False
    json.dump(out, open("%s/client-%d.in" % (sys.argv[3], i), "w"))
PY
  for f in "$T"/client-*.in; do
    [ -e "$f" ] || continue
    aws cognito-idp create-user-pool-client --cli-input-json "file://$f" >/dev/null
  done
fi

echo "== What exists after"
echo "Cognito pool $POOL_NAME: $(pool_id)"
if bucket_exists "$SRC"; then echo "Bucket $SRC: exists"; else echo "Bucket $SRC: gone"; fi
if set_exists; then echo "SES configuration set $SET: exists"; else echo "SES configuration set $SET: gone"; fi
echo "Archive bucket $ARC left in place: it keeps costing until it is deleted."
