#!/usr/bin/env bash
set -euo pipefail

export CI_REPORTS_DIR="${CI_REPORTS_DIR:-.reports}"
mkdir -p "$CI_REPORTS_DIR"

# The shared Astro report reader accepts TypeScript's pretty file:line:column diagnostics.
report="$CI_REPORTS_DIR/astro-report.txt"
status=0
npm run lint:astro -- --pretty true 2>&1 | tee "$report" || status=1
node ./scripts/check-astro-warnings.mjs 2>&1 | tee -a "$report" || status=1
npm run humanize:check || status=1
exit "$status"
