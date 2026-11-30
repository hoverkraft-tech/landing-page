import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import type { AstroIntegration, AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';
import compress from 'astro-compress';
import icon from 'astro-icon';
import { injectCommonData } from './src/loaders/inject-common-data';

import { lazyImagesRehypePlugin, readingTimeRemarkPlugin, responsiveTablesRehypePlugin } from './src/utils/frontmatter';
import { createSitemapFilter } from './src/utils/sitemap';
import astrowind from './vendor/integration';
import type { Config } from './vendor/integration/utils/configBuilder';
import loadConfig from './vendor/integration/utils/loadConfig';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const themeConfig = (await loadConfig(path.join(__dirname, 'src/config.yaml'))) as Config;

const hasExternalScripts = true;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

type AstroVitePlugins = NonNullable<NonNullable<AstroUserConfig['vite']>['plugins']>;

// Astro and Tailwind currently resolve Vite through different type identities.
// The plugin is valid at runtime, so we narrow the bridge to this one field.
const vitePlugins = [tailwindcss()] as unknown as AstroVitePlugins;

process.env.ASTRO_TELEMETRY_DISABLED = '1';

export default defineConfig({
  output: 'static',

  redirects: {
    '/cas-d-usage': '/platform-builder',
    '/use-cases': '/platform-builder',
    '/en/use-cases': '/en/platform-builder',
  },

  integrations: [
    sitemap({ filter: createSitemapFilter(themeConfig) }),
    mdx(),
    react(),
    icon({
      include: {
        tabler: ['*'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
      },
    }),

    ...whenExternalScripts(() =>
      partytown({
        config: { forward: ['dataLayer.push'] },
      })
    ),

    compress({
      CSS: true,
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),

    astrowind({
      config: './src/config.yaml',
    }),
  ],

  image: {
    domains: ['cdn.pixabay.com'],
  },

  markdown: {
    processor: unified({
      remarkPlugins: [injectCommonData, readingTimeRemarkPlugin],
      rehypePlugins: [responsiveTablesRehypePlugin, lazyImagesRehypePlugin],
    }),
  },

  vite: {
    plugins: vitePlugins,
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },
});
