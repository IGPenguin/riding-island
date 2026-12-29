#!/bin/sh
# Puts the game online: tools/publish.sh "what changed". Fetches what the other one did, checks, stamps the version, commits, pushes and waits until GitHub Pages has it.
cd "$(dirname "$0")/.." || exit 1
[ -n "$1" ] || { echo 'Usage: tools/publish.sh "what changed"'; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo 'Only main goes online.'; exit 1; }
git pull -q --rebase --autostash origin main || { echo 'Both of us changed the same lines. Settle that first (git status), then again.'; exit 1; }
[ -z "$(git diff --name-only --diff-filter=U)" ] || { echo 'Both of us changed the same lines. Settle that first (git status), then again.'; exit 1; }
bad=$(tools/check.sh); [ -z "$bad" ] || { echo "$bad"; echo 'Not published.'; exit 1; }
python3 tools/stamp.py && git add -A && git commit -qm "$1" && git push -q origin main || exit 1
command -v gh >/dev/null || { echo 'Pushed. Install gh to see here when it is online.'; exit 0; }
sha=$(git rev-parse HEAD); i=0
while [ $i -lt 40 ]; do
  sleep 8; i=$((i + 1)); r=$(gh run list --commit "$sha" --limit 1 --json databaseId,status,conclusion --jq '.[]|"\(.databaseId) \(.status) \(.conclusion)"')
  case "$r" in
    *"completed success") echo "Online: https://igpenguin.github.io/riding-island/"; exit 0 ;;
    *completed*) echo "The deploy failed. Usually it is enough to run it again: gh run rerun ${r%% *}"; exit 1 ;;
  esac
done
echo 'Still not finished after five minutes: gh run list'; exit 1
