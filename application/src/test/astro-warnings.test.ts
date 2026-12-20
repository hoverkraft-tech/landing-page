import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, it } from 'vitest';

it('fails CI with the original Astro warning location even after a CRLF and a surrogate pair', () => {
  const cwd = mkdtempSync(path.join(tmpdir(), 'astro-warning-'));
  try {
    const config = { extends: path.resolve('tsconfig.json'), include: ['*.astro'] };
    writeFileSync(path.join(cwd, 'tsconfig.json'), JSON.stringify(config));
    writeFileSync(path.join(cwd, 'Page.astro'), '<p>Text</p>\r\n\u{1F4A1} <!-- open');

    const result = spawnSync(process.execPath, [path.resolve('scripts/check-astro-warnings.mjs')], {
      cwd,
      encoding: 'utf8',
      timeout: 5000,
    });

    expect(result.stderr).toContain('Page.astro:2:4 - warning astro: Unterminated comment');
    expect(result.status).toBe(1);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
