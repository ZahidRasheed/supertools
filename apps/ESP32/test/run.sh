#!/usr/bin/env bash
# Tests the board-independent logic on this computer; no Atom needed.
set -euo pipefail
cd "$(dirname "$0")"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
"${CXX:-c++}" -std=c++11 -Wall -Wextra -Werror -I../include weigh_in_test.cpp -o "$out/test"
"$out/test"
