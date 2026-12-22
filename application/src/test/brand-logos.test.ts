import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

describe('Imported brand logos', () => {
  // The download pack ships these originals unchanged, including XML CDATA in their styles.
  it.each(['icon', 'project', 'text-dark', 'text-light'])('loads logo-%s.svg as an SVG', async (name) => {
    const file = join(import.meta.dirname, '../assets/images/brand/logo', `logo-${name}.svg`);

    const { format, width, height } = await sharp(file).metadata();

    expect(format).toBe('svg');
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });
});
