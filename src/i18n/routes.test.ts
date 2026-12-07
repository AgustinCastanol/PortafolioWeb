import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const pagesDir = fileURLToPath(new URL('../pages/', import.meta.url));
// Pages that are intentionally single-language.
const SHARED = new Set(['404.astro']);

const listPages = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.astro'));

it('mirrors every default-locale page under /es', () => {
  const pages = listPages(pagesDir);
  const english = pages.filter((p) => !p.startsWith('es/') && !SHARED.has(p));
  const spanish = new Set(pages.filter((p) => p.startsWith('es/')).map((p) => p.slice(3)));
  expect(english.filter((p) => !spanish.has(p))).toEqual([]);
});
