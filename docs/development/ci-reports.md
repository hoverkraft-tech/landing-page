# CI reports

The site and its GitHub Actions run their own checks and validate native
reports before retaining them. The site's Vitest JSON report includes test
results and coverage. Each action package keeps separate test and coverage
results, so the consolidated report identifies which component needs attention.

One `reports` job waits for repository lint, the site and action packages. It
publishes annotations, a summary with expandable details, and one updated PR
comment. Coverage uses GitHub Code Quality when available, with the comment as
fallback. Packages do not publish competing comments.

The separate `CI complete` job depends on the `checks` group and `reports`.
The group exports every producer result automatically, including newly added jobs.
It fails on failed, cancelled or unexpectedly skipped jobs. Report publication
can succeed while reporting failed tests; the producer and `CI complete` remain
failed. Require the resulting `CI complete / Check jobs` check for merging instead of treating the reporting
workflow as the overall CI verdict.

Add new checks to the [checks workflow](../../.github/workflows/__checks.yml).
The publication and gate dependencies in [shared CI](../../.github/workflows/__shared-ci.yml)
stay unchanged.

Internal action packages use the native Node test preset. The site keeps its
custom test script so browser setup runs before Vitest; reporting options live in
`application/vitest.config.ts`. Its lint job runs the shared Biome preset and
`npm run lint:ci`. The latter collects TypeScript errors and Astro compiler
warnings in `astro-report.txt` and runs `humanize:check` for the Checkstyle
report. Both reports go to `CI_REPORTS_DIR` (locally, `.reports/`).

Astro's content mapper forwards only errors. The CI script also reads compiler
warnings directly so an unterminated HTML comment still fails the check. Each
check runs and retains its diagnostics even if another check fails.
