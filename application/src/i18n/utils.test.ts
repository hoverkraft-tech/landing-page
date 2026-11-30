import { describe, expect, it, vi } from 'vitest';

vi.mock('astrowind:config', () => ({
  I18N: { language: 'fr' },
  SITE: { site: 'https://example.com', base: '/', trailingSlash: false },
  APP_BLOG: {
    list: { pathname: 'blog' },
    category: { pathname: 'category' },
    tag: { pathname: 'tag' },
  },
}));

vi.mock('./path-translations', () => ({
  BLOG_TRANSLATION_KEY_BY_PATH: {},
  BLOG_TRANSLATIONS_BY_KEY: {},
}));

import { useTranslatedPath } from './utils';

describe('language links for archives without a translated route', () => {
  it.each(['/category/open-source/10', '/tag/releases/10', '/blog/7'])(
    'keeps %s in the current language and switches to the translated blog',
    (path) => {
      const translatePath = useTranslatedPath('fr');
      expect(translatePath(path, 'fr')).toBe(path);
      expect(translatePath(path, 'en')).toBe('/en/blog');
    }
  );

  it.each([
    ['fr', '/formations/tag/securite', 'en', '/en/trainings'],
    ['en', '/trainings/tag/security', 'fr', '/formations'],
  ] as const)('switches %s training tags to the %s catalogue', (lang, path, targetLang, expected) => {
    const translatePath = useTranslatedPath(lang);
    expect(translatePath(path, targetLang)).toBe(expected);
    expect(translatePath(path, lang)).toBe(lang === 'fr' ? path : `/en${path}`);
  });

  it('still translates static pages and training detail pages', () => {
    expect(useTranslatedPath('fr')('/offres', 'en')).toBe('/en/offers');
    expect(useTranslatedPath('en')('/trainings/cloud-native', 'fr')).toBe('/formations/cloud-native');
  });
});
