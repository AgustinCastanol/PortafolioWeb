import { describe, expect, it } from 'vitest';
import { landmarkSlots, seededRandom } from './layout';

describe('seededRandom', () => {
  it('is deterministic for a seed and stays in [0, 1)', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    const values = Array.from({ length: 50 }, () => a());
    expect(values).toEqual(Array.from({ length: 50 }, () => b()));
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
  });
});

describe('landmarkSlots', () => {
  const RADIUS = 4.2;

  it('returns one slot per landmark inside the island', () => {
    const slots = landmarkSlots(7, RADIUS);
    expect(slots).toHaveLength(7);
    for (const { x, z } of slots) expect(Math.hypot(x, z)).toBeLessThanOrEqual(RADIUS);
  });

  it.each([7, 9])('keeps %i landmarks apart so they never overlap', (count) => {
    const slots = landmarkSlots(count, RADIUS);
    for (const [i, a] of slots.entries()) {
      for (const b of slots.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(1.6);
      }
    }
  });

  it('faces every landmark towards the centre of the island', () => {
    for (const { x, z, rotation } of landmarkSlots(5, RADIUS)) {
      expect(rotation).toBeCloseTo(Math.atan2(x, z) + Math.PI, 5);
    }
  });
});
