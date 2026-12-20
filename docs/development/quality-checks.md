# Quality checks

Run `npm run lint` from `application/` for Biome, Astro diagnostics and content
checks. Use `make test` for ordinary tests and `make test-coverage` for coverage
across the application and action packages. The application preserves its browser
setup hook for both commands. `make ci` installs locked dependencies, runs the
linters, builds the site and tests all packages. Run `make lint-fix` or
`make audit-fix` separately to change files.

Run `npm run lint:astro` in `application/` for Astro diagnostics alone.
To fail on warnings as [CI](ci-reports.md) does, run
`npm run lint:astro -- --minimumFailingSeverity warning`.

When adding a JavaScript action under `.github/actions/`, include its directory
in the [CI matrix](../../.github/workflows/__checks.yml). Local Make targets
discover packages from their manifests. Use a private package with a lockfile
and a standard `node --test` script. Node.js CI collects the test results and
coverage automatically. The application job runs CodeQL and dependency review
once for the whole repository.

Logo SVGs in `application/src/assets/images/brand/logo/` are imported unchanged
from `hoverkraft-tech/branding` by the branding update workflow. These design-tool
exports contain XML CDATA and editor metadata. Biome cannot parse the embedded
CDATA styles, so the application configuration excludes only these imported
SVGs from its scanner. The exclusion also applies to repository-level Biome
commands; source code and other SVGs remain checked.

Keep logo changes in the branding source. Do not reformat imported exports to
satisfy the source-code formatter: the next branding update replaces them.

## Dependency updates

[Dependabot](../../.github/dependabot.yml) updates npm dependencies, GitHub
Actions, Dockerfile images and dev container features. TypeScript major updates
are paused until the checker can enforce Astro warnings on the next major.

[Renovate](../../.github/renovate.json) updates Puppeteer together with its
exact `allowScripts` permission. Check that the approved version matches the
lockfile before merging.

Renovate groups the Node.js LTS major across the five `.node-version` files,
the application engine, dev container and sandbox. It tracks npm releases
bundled with Node.js LTS and keeps both requirements in the readme in sync.
It also updates npm overrides, the dev container base image and pinned MCP
servers.

The [Renovate workflow](../../.github/workflows/__renovate.yml) runs weekly
and supports manual runs from GitHub Actions. It uses the repository's CI bot
and waits seven days for releases with a publication timestamp. Review the
proposed updates in the dependency dashboard and their pull requests.
