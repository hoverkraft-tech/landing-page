import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { collectFiles } from '../../scripts/generate-downloadable-assets/fs-utils.mjs';
import { logosDir } from '../../scripts/generate-downloadable-assets/paths.mjs';

const logos = await collectFiles(logosDir);
const svgLogos = logos.filter(({ relativePath }) => relativePath.endsWith('.svg'));

describe('Imported brand logos', () => {
  it.each(svgLogos)('loads $relativePath as an SVG', async ({ absolutePath }) => {
    const { format, width, height } = await sharp(absolutePath).metadata();

    expect(format).toBe('svg');
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });
});
