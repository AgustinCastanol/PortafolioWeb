import { describe, expect, it } from 'vitest';
import { latestIntersection } from './visibility';

describe('latestIntersection', () => {
  it('trusts the newest entry when a batch holds a stale and a fresh state', () => {
    expect(latestIntersection([{ isIntersecting: false }, { isIntersecting: true }])).toBe(true);
    expect(latestIntersection([{ isIntersecting: true }, { isIntersecting: false }])).toBe(false);
  });

  it('treats an empty batch as not visible', () => {
    expect(latestIntersection([])).toBe(false);
  });
});
