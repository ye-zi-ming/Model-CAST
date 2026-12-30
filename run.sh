#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p tests/checks
for js in ./*.js; do node --check "$js";done
node tests/probes.cjs --strict --verbose > tests/checks/policy.json
node tests/routing.cjs . > tests/checks/adoption.json
node tests/acceptance.cjs . > tests/checks/acceptance.json
node tests/context.cjs
node tests/regression.cjs . tests/checks > tests/core.log
node tests/help.cjs --browser
node tests/reuse-ui.cjs
node tests/dom.cjs > tests/checks/dom.json
node tests/ui.cjs
node tests/edits.cjs
node tests/reuse-ui.cjs index.html
node tests/pages.cjs
