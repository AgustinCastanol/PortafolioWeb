import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SITE_URL } from '../astro.config.mjs';

it('points robots.txt at the generated sitemap index on the production domain', () => {
  const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap-index.xml`);
});
