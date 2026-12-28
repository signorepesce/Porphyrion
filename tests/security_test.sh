#!/bin/bash
# Checks that only our own page (or a non-browser client) can use the server.
# Usage: tests/security_test.sh [path/to/sam-porter]. Needs port 8099 free.
# Runs in a temporary folder, so the real data/requests.json is never touched.
set -eu
ROOT=$(cd "$(dirname "$0")/.." && pwd)
BIN=$(realpath "${1:-$ROOT/sam-porter}")
B=http://127.0.0.1:8099
if curl -s -m 2 -o /dev/null "$B/"; then echo "port 8099 is in use" >&2; exit 1; fi

T=$(mktemp -d)
PID=
trap '[ -z "$PID" ] || kill "$PID" 2>/dev/null; rm -rf "$T"' EXIT
mkdir "$T/data"; ln -s "$ROOT/web" "$ROOT/resources" "$T/"
echo '["KEEP"]' > "$T/data/requests.json"
cd "$T"; "$BIN" > /dev/null & PID=$!
for _ in $(seq 50); do curl -s -o /dev/null "$B/" && break; sleep 0.1; done

FAIL=0
check() { # name, expected status, curl args...
    local name=$1 want=$2 got; shift 2
    got=$(curl -s -m 5 -o /dev/null -w '%{http_code}' "$@" || true)
    if [ "$got" = "$want" ]; then echo "ok   $name"; else echo "FAIL $name: got $got, want $want"; FAIL=1; fi
}
check "no Origin (curl)"          200 "$B/requests.json"
check "own origin, localhost"     200 -H 'Host: localhost:8099' -H 'Origin: http://localhost:8099' "$B/requests.json"
check "own origin, 127.0.0.1"     200 -H 'Origin: http://127.0.0.1:8099' "$B/requests.json"
check "other site saving"         403 -H 'Origin: https://evil.example' -d '[]' "$B/save"
check "other local port saving"   403 -H 'Origin: http://127.0.0.1:3000' -d '[]' "$B/save"
check "null origin saving"        403 -H 'Origin: null' -d '[]' "$B/save"
check "origin prefix trick"       403 -H 'Origin: http://127.0.0.1:8099.evil.example' -d '[]' "$B/save"
check "other site preflight"      403 -X OPTIONS -H 'Origin: https://evil.example' "$B/proxy"
check "other site stress test"    403 -H 'Origin: https://evil.example' -d '{}' "$B/stress/start"
check "DNS rebinding host"        403 -H 'Host: evil.example:8099' "$B/requests.json"
check "host prefix trick"         403 -H 'Host: localhost.evil.example' "$B/requests.json"
check "missing host"              403 -H 'Host:' "$B/requests.json"
if [ "$(cat data/requests.json)" = '["KEEP"]' ]; then echo "ok   data untouched"; else echo "FAIL data was overwritten"; FAIL=1; fi
if curl -si "$B/stress/status" | grep -qi '^access-control'; then echo "FAIL CORS header present"; FAIL=1; else echo "ok   no CORS headers"; fi
IP=$(hostname -I 2>/dev/null | cut -d' ' -f1)
[ -z "$IP" ] || check "unreachable from network" 000 -H 'Host: localhost' "http://$IP:8099/requests.json"
exit $FAIL
