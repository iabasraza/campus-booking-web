#!/usr/bin/env bash
# Regenerates evidence/ from real runs, except tests.png and the live screenshots (12-14). Usage: bash scripts/evidence.sh
set -euo pipefail
cd "$(dirname "$0")/.."

reg_no=$(sed -n "s/.*regNo: '\([^']*\)'.*/\1/p" src/config/student.ts)
[ -n "$reg_no" ] || { echo "No regNo found in src/config/student.ts" >&2; exit 1; }
id="exam-$reg_no"

# Refuse to run over servers that someone else started.
for port in 3000 3100 4000 4100; do
  if lsof -nP -iTCP:"$port" -sTCP:LISTEN >/dev/null; then
    echo "Port $port is in use. Stop that server first." >&2
    exit 1
  fi
done

# Local values only, so .env.local is not needed.
export API_BASE_URL=http://localhost:4000
export NEXTAUTH_URL=http://localhost:3000
export NEXTAUTH_SECRET=local-evidence-secret-not-for-production

tmp=$(mktemp -d)
pids=()
cleanup() {
  # Only the two servers started below.
  for pid in ${pids[@]+"${pids[@]}"}; do
    kill "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
  done
  rm -rf "$tmp"
}
trap cleanup EXIT

wait_for() {
  for _ in $(seq 60); do
    curl -sf -o /dev/null "$1" && return
    sleep 1
  done
  echo "No answer from $1" >&2
  exit 1
}

mkdir -p evidence/screenshots

echo "1/4 npm test"
FORCE_COLOR=0 npm test 2>&1 | tee evidence/tests.txt

echo "2/4 build and start"
rm -rf .next
PORT=4000 node mock-api/server.js >"$tmp/api.log" 2>&1 &
pids+=($!)
wait_for http://localhost:4000/api/v1/resources
npm run build # after the API, so the event pages are prerendered
node node_modules/next/dist/bin/next start -p 3000 >"$tmp/web.log" 2>&1 &
pids+=($!)
wait_for http://localhost:3000/login

echo "3/4 correlation id logs"
command="curl -i -H \"x-correlation-id: $id\" http://localhost:3000/api/health"
response=$(curl -si -H "x-correlation-id: $id" http://localhost:3000/api/health | tr -d '\r')
sleep 1 # give both servers time to write their log lines
{
  echo "# Command"
  echo "\$ $command"
  echo
  echo "# Response (headers and body)"
  echo "$response"
  echo
  echo "# Web app log lines (pino) with this correlation id"
  grep -F "\"correlationId\":\"$id\"" "$tmp/web.log"
  echo
  echo "# Mock API log line for the same request"
  grep -F "\"correlationId\":\"$id\"" "$tmp/api.log"
} >evidence/logs.txt
cat evidence/logs.txt

echo "4/4 screenshots"
node scripts/screenshots.mjs
