import { describe, expect, it } from 'vitest';
import projects from './projects.json';
import { isOrderedPeriod, landmarkSchema, yearMonth } from './schemas';

describe('content schema', () => {
  it('rejects months outside 01-12', () => {
    expect(yearMonth.safeParse('2023-13').success).toBe(false);
    expect(yearMonth.safeParse('2023-00').success).toBe(false);
    expect(yearMonth.safeParse('2023-07').success).toBe(true);
  });

  it('rejects an unknown landmark and accepts every committed one', () => {
    expect(landmarkSchema.safeParse('castle').success).toBe(false);
    for (const project of projects) {
      expect(landmarkSchema.safeParse(project.landmark).success).toBe(true);
    }
  });

  it('rejects periods that end before they start', () => {
    expect(isOrderedPeriod('2023-07', '2020-01')).toBe(false);
    expect(isOrderedPeriod('2023-07', '2023-07')).toBe(true);
    expect(isOrderedPeriod('2023-07', null)).toBe(true);
    expect(isOrderedPeriod('2023-07', undefined)).toBe(true);
  });
});
