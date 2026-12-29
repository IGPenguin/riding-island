#!/bin/sh
# syntax of every module, and names that do not exist. Silence means fine.
cd "$(dirname "$0")/.." || exit 1
printf '%s\n' src/*.js | xargs -P 8 -I{} sh -c 'node --input-type=module --check < "$1" 2>&1 | head -5' _ {}
if command -v eslint >/dev/null; then L=eslint; elif command -v npx >/dev/null; then L='npx --yes eslint'; else echo 'no eslint: unknown names are not checked (npm i -g eslint)' >&2; exit 0; fi
$L -c tools/eslint.config.mjs src 2>&1 | grep -B1 -A1 error | head -20
