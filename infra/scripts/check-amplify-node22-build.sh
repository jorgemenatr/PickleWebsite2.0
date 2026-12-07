#!/usr/bin/env bash
# Read-only check of the studio site's latest Amplify build of main (app d2zwl2kxvq5ahb, ca-central-1).
# Prints the newest jobs, the newest job's status and commit, the Node version its build log shows, and
# the HTTP status of https://picklellama.studio. Changes nothing: only list/get calls and a GET.
set -euo pipefail
export AWS_DEFAULT_REGION="ca-central-1"
APP_ID="d2zwl2kxvq5ahb"
BRANCH="main"
T=$(mktemp -d "${TMPDIR:-/tmp}/amplify-check.XXXXXX")
trap 'rm -rf "$T"' EXIT

echo "== Site"
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 https://picklellama.studio || true)
echo "https://picklellama.studio returned HTTP $code"

echo "== Newest Amplify jobs on $BRANCH"
if ! aws amplify list-jobs --app-id "$APP_ID" --branch-name "$BRANCH" --max-results 5 \
  --query 'jobSummaries[].[jobId,status,commitId,startTime,endTime]' --output table; then
  echo "Cannot read Amplify with these credentials; only the site check above is possible."
  exit 0
fi

JOB=$(aws amplify list-jobs --app-id "$APP_ID" --branch-name "$BRANCH" --max-results 1 \
  --query 'jobSummaries[0].jobId' --output text)
echo "== Job $JOB"
aws amplify get-job --app-id "$APP_ID" --branch-name "$BRANCH" --job-id "$JOB" \
  --query 'job.summary.[status,commitId,commitMessage]' --output text
aws amplify get-job --app-id "$APP_ID" --branch-name "$BRANCH" --job-id "$JOB" \
  --query 'job.steps[].[stepName,status]' --output text

echo "== Node version in the build log"
URL=$(aws amplify get-job --app-id "$APP_ID" --branch-name "$BRANCH" --job-id "$JOB" \
  --query 'job.steps[?stepName==`BUILD`].logUrl | [0]' --output text)
if [ -z "$URL" ] || [ "$URL" = None ]; then
  echo "No build log URL for job $JOB yet."
else
  curl -s --max-time 60 "$URL" -o "$T/build.log"
  grep -iE 'node( |:|-v|js)|v[0-9]+\.[0-9]+\.[0-9]+|nvm|Now using' "$T/build.log" | head -20 || echo "No Node line found in the log."
fi
