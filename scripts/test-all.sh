#!/usr/bin/env bash
# Runs every test in the repo and lists what failed.
set -uo pipefail
cd "$(dirname "$0")/.."

failed=""
run() {
  local name="$1"
  shift
  echo "== $name"
  "$@" || failed="$failed\n  $name"
}

run "JavaScript" npm test
run "ESP32 weigh-in logic" apps/ESP32/test/run.sh
run "Assistant Clipper" swift test --package-path apps/macos-secondbrain-clipper

if [[ -x apps/instagram-downloader/.venv/bin/python ]]; then
  run "Instagram downloader" bash -c 'cd apps/instagram-downloader && .venv/bin/python -m pytest -q'
else
  echo "== Instagram downloader: skipped (no .venv)"
fi

if [[ -n "$failed" ]]; then
  echo -e "\nFAILED:$failed"
  exit 1
fi
echo -e "\nAll tests passed."
