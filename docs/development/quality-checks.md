# Quality checks

Run `npm run lint` from `application/` for Biome, Astro diagnostics and content
checks. Use `make test` for ordinary tests and `make test-coverage` for coverage
across the application and action packages. The application preserves its browser
setup hook for both commands. `make ci` installs locked dependencies, runs the
linters, builds the site and tests all packages. Run `make lint-fix` or
`make audit-fix` separately to change files.

Run `npm run lint:astro` in `application/` for Astro diagnostics alone.
Use the [CI warning threshold](#typescript-upgrades) when checking an upgrade.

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
Actions, Dockerfile images and dev container features. It opens separate pull
requests for TypeScript so a compiler incompatibility with Astro cannot block
other development dependency updates.

For Puppeteer, the build and test hooks install the matching Chrome version
with `npm run setup:browser`. No version-specific install permission is needed.

The site uses [Astro's HTML compression](https://docs.astro.build/en/reference/configuration-reference/#compresshtml)
and [Vite's build minifiers](https://vite.dev/config/build-options#build-minify).
When changing these settings, check the generated page titles and links in
`application/dist/` and both PDFs in `application/dist/brand/downloads/`.

The [SVGO overrides](../../application/package.json) update `css-what` and let
`css-select` resolve a patched `domutils`. When upgrading SVGO, run
`npm ls svgo css-select css-what domutils` and `npm audit` from `application/`.
Remove overrides once SVGO's own dependency ranges cover the fixes.

[Renovate](../../.github/renovate.json) groups the Node.js LTS major across
the five `.node-version` files, the application engine, dev container and
sandbox. It tracks npm releases bundled with Node.js LTS and keeps both
requirements in the readme in sync. It also updates npm overrides, the dev
container base image and pinned MCP servers.

The [Renovate workflow](../../.github/workflows/__renovate.yml) runs weekly
and supports manual runs from GitHub Actions. It uses the repository's CI bot
and waits seven days for releases with a publication timestamp. Review the
proposed updates in the dependency dashboard and their pull requests.

### TypeScript upgrades

From `application/`, run `npm ci --strict-peer-deps` to check compatibility
with `@astrojs/check`. Then verify that warnings still fail [CI](ci-reports.md).

1. Create a temporary `.astro` file in `src/` containing only `<!-- unclosed`.
2. Run `npm run lint:astro -- --minimumFailingSeverity warning`. It should exit
   with code 1 and report one `Unterminated comment` warning and no errors.
3. Delete the temporary file and confirm the same command passes.
