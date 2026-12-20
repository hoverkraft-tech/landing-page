import { readFileSync } from 'node:fs';
import path from 'node:path';
import { convertToTsx, DiagnosticSeverity } from '@astrojs/astro2tsx';
import { API } from 'typescript/sync';

// The Astro content mapper forwards errors only. CI also fails on compiler warnings.
const api = new API({ runExternalCode: true });
try {
  const { fileNames } = api.parseConfigFile('tsconfig.json');
  for (const filename of fileNames) {
    if (!filename.endsWith('.astro')) continue;
    const source = readFileSync(filename, 'utf8');
    const { diagnostics } = convertToTsx(source, { filename });
    for (const { severity, position, message } of diagnostics) {
      if (severity !== DiagnosticSeverity.Warning) continue;
      const lines = source.slice(0, position.start).split(/\r\n?|\n/);
      const location = `${path.relative(process.cwd(), filename)}:${lines.length}:${lines.at(-1).length + 1}`;
      console.warn(`${location} - warning astro: ${message}`);
      process.exitCode = 1;
    }
  }
} finally {
  api.close();
}
