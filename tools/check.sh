#!/bin/sh
# syntax of every module, and names that do not exist. Silence means fine.
cd "$(dirname "$0")/.." || exit 1
for f in src/*.js; do node --input-type=module --check < "$f" 2>&1 | head -5; done
command -v eslint >/dev/null && eslint -c tools/eslint.config.mjs src 2>&1 | grep -B1 -A1 error | head -20
