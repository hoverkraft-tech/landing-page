import configBuilder, { type Config } from '../../vendor/integration/utils/configBuilder';
import { routes } from '../i18n/routes';

export const createSitemapFilter = (config: Config) => {
  const { SITE, I18N, APP_BLOG } = configBuilder(config);
  const base = (SITE.base ?? '/').replace(/^\/+|\/+$/g, '');
  const defaultRoutes = routes[I18N.language as keyof typeof routes] as Record<string, string> | undefined;

  return (page: string): boolean => {
    let pathname = new URL(page).pathname.replace(/^\/+|\/+$/g, '');
    if (base && pathname.startsWith(`${base}/`)) pathname = pathname.slice(base.length + 1);

    // Keep the existing alias pages accessible, but submit only their canonical URLs.
    if (defaultRoutes?.[pathname] && defaultRoutes[pathname] !== pathname) return false;

    const segments = pathname.split('/');
    if (segments[0] in routes) segments.shift();
    const [section, ...rest] = segments;

    if (section === APP_BLOG.tag.pathname) return APP_BLOG.tag.robots.index;
    if (section === APP_BLOG.category.pathname) return APP_BLOG.category.robots.index;
    if (section === APP_BLOG.list.pathname && (rest.length === 0 || (rest.length === 1 && /^\d+$/.test(rest[0])))) {
      return APP_BLOG.list.robots.index && rest.length === 0;
    }

    return true;
  };
};
