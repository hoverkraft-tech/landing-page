import { describe, expect, it } from 'vitest';
import type { Config } from '../../vendor/integration/utils/configBuilder';
import { createSitemapFilter } from './sitemap';

describe('sitemap indexing policy', () => {
  const includePage = createSitemapFilter({ i18n: { language: 'fr', textDirection: 'ltr' } });

  it.each(['/tag/releases', '/tag/releases/2', '/blog/2', '/en/blog/2', '/offers', '/partners'])(
    'does not submit the excluded or duplicate page %s',
    (path) => expect(includePage(`https://example.com${path}`)).toBe(false)
  );

  it.each(['/', '/offres', '/en/offers', '/blog', '/en/blog', '/blog/ci-dokumentor', '/formations/tag/docker'])(
    'submits the canonical indexable page %s',
    (path) => expect(includePage(`https://example.com${path}`)).toBe(true)
  );

  it('uses the configured taxonomy path and indexing choice', () => {
    const config = {
      i18n: { language: 'fr' },
      apps: { blog: { tag: { pathname: 'topics', robots: { index: false } } } },
    } as Config;
    expect(createSitemapFilter(config)('https://example.com/topics/docker')).toBe(false);
    config.apps!.blog!.tag.robots.index = true;
    expect(createSitemapFilter(config)('https://example.com/topics/docker')).toBe(true);
  });
});
