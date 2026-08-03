#!/bin/sh

set -u

if [ -z "${SUPABASE_URL:-}" ] || [ -z "${SUPABASE_ANON_KEY:-}" ]; then
  echo "SUPABASE_URL and SUPABASE_ANON_KEY are required" >&2
  exit 1
fi

SUPABASE_REST_URL="${SUPABASE_URL%/}/rest/v1/series?select=id&limit=1"

while true; do
  timestamp="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"

  if curl --fail --silent --show-error --max-time 20 \
    -H "apikey: ${SUPABASE_ANON_KEY}" \
    -H "Accept: application/json" \
    "${SUPABASE_REST_URL}" >/dev/null; then
    echo "[${timestamp}] Supabase keepalive succeeded"
  else
    echo "[${timestamp}] Supabase keepalive failed; will retry later" >&2
  fi

  # Run twice per day, leaving a large margin before the Free-plan threshold.
  sleep 43200
done
