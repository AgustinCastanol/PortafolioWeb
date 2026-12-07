import { describe, expect, it } from 'vitest';
import { byStartDesc, formatPeriod } from './dates';

describe('formatPeriod', () => {
  it('formats a closed range with abbreviated months per locale', () => {
    expect(formatPeriod('2021-07', '2022-08', 'en')).toBe('Jul 2021 — Aug 2022');
    expect(formatPeriod('2021-07', '2022-08', 'es')).toBe('jul 2021 — ago 2022');
  });

  it('uses the localized "present" label for open ranges', () => {
    expect(formatPeriod('2023-07', null, 'en')).toBe('Jul 2023 — Present');
    expect(formatPeriod('2023-07', null, 'es')).toBe('jul 2023 — Actualidad');
  });
});

describe('byStartDesc', () => {
  it('orders entries from the most recent start date', () => {
    const items = [{ start: '2021-07' }, { start: '2023-07' }, { start: '2022-11' }];
    expect([...items].sort(byStartDesc).map((i) => i.start)).toEqual([
      '2023-07',
      '2022-11',
      '2021-07',
    ]);
  });
});
