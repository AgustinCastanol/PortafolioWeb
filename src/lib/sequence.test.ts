import { describe, expect, it } from 'vitest';
import { withNext } from './sequence';

describe('withNext', () => {
  it('pairs every item with the following one and wraps around at the end', () => {
    expect(withNext(['a', 'b', 'c'])).toEqual([
      { item: 'a', next: 'b' },
      { item: 'b', next: 'c' },
      { item: 'c', next: 'a' },
    ]);
  });

  it('pairs a single item with itself and returns nothing for an empty list', () => {
    expect(withNext(['solo'])).toEqual([{ item: 'solo', next: 'solo' }]);
    expect(withNext([])).toEqual([]);
  });
});
