# Quality checks

Run `npm run lint` from `application/` for Biome, type checks and content
checks. Use `make test` for ordinary tests and `make test-coverage` for coverage
across the application and action packages. The application preserves its browser
setup hook for both commands. `make ci` installs locked dependencies, runs the
linters, builds the site and tests all packages. Run `make lint-fix` or
`make audit-fix` separately to change files.

Run `npm run lint:astro` in `application/` to check types independently. It runs
`astro sync` to generate project types, then `tsc --noEmit --runExternalCode`.
TypeScript 7.1 uses Astro's experimental
[content mapper](https://github.com/withastro/astro/tree/main/packages/language-tools/ts-content-mapper)
to check frontmatter, templates and browser scripts in `.astro` files. The flag
allows TypeScript to execute the mapper configured in `tsconfig.json`. Only run
it in a trusted checkout. [CI also checks compiler warnings](ci-reports.md).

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
