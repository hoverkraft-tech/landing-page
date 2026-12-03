/// <reference types="vitest/config" />

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import { defineConfig, mergeConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const reportDirectory = process.env.CI_REPORTS_DIR || '.reports';

import { getViteConfig } from 'astro/config';

const astroViteConfig = getViteConfig(
  {
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
        'astrowind:config': path.resolve(__dirname, './src/test/stubs/astrowind-config.ts'),
      },
    },
  },
  {
    // Keep component/unit tests minimal and deterministic.
    // We don't want site integrations (sitemap, compress, etc.) running in unit tests.
    // Keep the React integration so TSX components still get the expected transform.
    configFile: false,
    integrations: [react()],
  }
);

export default defineConfig(async (env) =>
  mergeConfig(await astroViteConfig(env), {
    test: {
      include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
      exclude: ['src/test/maturity-print-*.test.ts'],
      environment: 'node',
      reporters: env.mode === 'ci' ? ['default', 'json'] : ['default'],
      outputFile: { json: path.join(reportDirectory, 'results.json') },
      coverage: {
        enabled: env.mode === 'ci' && process.env.CI_TEST_COVERAGE !== 'false',
        provider: 'v8',
        reporter: ['text'],
        reportsDirectory: path.join(reportDirectory, 'coverage'),
        reportOnFailure: true,
        include: [
          'src/utils/permalinks.ts',
          'src/utils/utils.ts',
          'src/components/common/ContactEmailLink.astro',
          'src/components/common/SiteLink.astro',
        ],
        thresholds: {
          lines: 85,
          statements: 85,
          functions: 85,
          branches: 85,
        },
      },
    },
  })
);
