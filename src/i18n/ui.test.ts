import { describe, expect, it } from 'vitest';
import { localizePath, localeFromPath, ui, useTranslations } from './ui';

describe('ui dictionary', () => {
  it('defines every English key in Spanish with non-empty text', () => {
    const missing = Object.keys(ui.en).filter(
      (key) => !(ui.es as Record<string, string>)[key]?.trim()
    );
    expect(missing).toEqual([]);
  });

  it('translates keys for the requested locale', () => {
    expect(useTranslations('en')('nav.projects')).toBe('Projects');
    expect(useTranslations('es')('nav.projects')).toBe('Proyectos');
  });
});

describe('localizePath', () => {
  it('keeps default-locale paths unprefixed and prefixes Spanish ones', () => {
    expect(localizePath('/', 'en')).toBe('/');
    expect(localizePath('/', 'es')).toBe('/es/');
    expect(localizePath('/projects/ave/', 'en')).toBe('/projects/ave/');
    expect(localizePath('/projects/ave/', 'es')).toBe('/es/projects/ave/');
  });

  it('keeps hash fragments', () => {
    expect(localizePath('/#contact', 'es')).toBe('/es/#contact');
  });
});

describe('localeFromPath', () => {
  it('detects the locale from the first path segment', () => {
    expect(localeFromPath('/es/projects/ave/')).toBe('es');
    expect(localeFromPath('/es')).toBe('es');
    expect(localeFromPath('/projects/ave/')).toBe('en');
    expect(localeFromPath('/essays/')).toBe('en');
  });
});

describe('switching locale on an existing path', () => {
  it('swaps the prefix instead of nesting it', () => {
    expect(localizePath('/es/projects/ave/', 'en')).toBe('/projects/ave/');
    expect(localizePath('/es/projects/ave/', 'es')).toBe('/es/projects/ave/');
  });
});
