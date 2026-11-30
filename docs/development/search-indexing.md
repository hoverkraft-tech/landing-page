# Search indexing

Site and blog indexing settings live in
[`application/src/config.yaml`](../../application/src/config.yaml).

The sitemap includes canonical pages intended for indexing. Blog tag archives
follow `apps.blog.tag.robots.index`. Paginated blog listings remain `noindex`
and are excluded from the sitemap, while their article links remain crawlable.
Category archives follow `apps.blog.category.robots.index`.

French page aliases such as `/offers` remain accessible. Their canonical URLs
use the localized routes, such as `/offres`, defined in
[`application/src/i18n/routes.ts`](../../application/src/i18n/routes.ts).
Only the localized URL is included in the sitemap. English pages retain their
own canonical URLs under `/en`.

Blog category and tag archives do not have translated routes. Switching language
from these archives or a paginated blog listing opens the target language's
blog index. Switching from a training tag opens the target language's catalogue,
because tag names are not mapped between languages. The current-language link
keeps the current page.

## Verification

Run the focused regression tests from `application/`:

```sh
npx vitest run src/utils/permalinks.test.ts src/utils/sitemap.test.ts src/i18n/utils.test.ts
```

Run `npm run lint` and `npm run build` before publishing. Check the generated
`dist/sitemap-0.xml` against the canonical and robots metadata in `dist/`.

After deployment, Search Console can still list redirects, duplicate URLs and
intentionally excluded archives. These states are expected when the desired
canonical pages are indexed. Check affected URLs and their last crawl dates
before requesting validation. Removing an excluded URL from the sitemap does
not remove it immediately from Google's reports.

See Google's guidance on
[indexing reports](https://support.google.com/webmasters/answer/7440203) and
[canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
