import { describe, expect, it } from 'vitest';
import { pickQuality, shouldDowngrade } from './quality';

describe('pickQuality', () => {
  it('caps the pixel ratio and keeps shadows on capable devices', () => {
    expect(pickQuality({ devicePixelRatio: 3, cores: 8, memoryGb: 8 })).toEqual({
      pixelRatio: 1.75,
      shadows: true,
      antialias: false,
    });
  });

  it('enables antialiasing only on low-density screens', () => {
    expect(pickQuality({ devicePixelRatio: 1, cores: 8, memoryGb: 8 })).toEqual({
      pixelRatio: 1,
      shadows: true,
      antialias: true,
    });
  });

  it('starts low-end devices at 1x without shadows', () => {
    expect(pickQuality({ devicePixelRatio: 2, cores: 2, memoryGb: 2 })).toEqual({
      pixelRatio: 1,
      shadows: false,
      antialias: false,
    });
  });

  it('treats unknown hardware hints as capable', () => {
    expect(pickQuality({ devicePixelRatio: 2 }).shadows).toBe(true);
  });
});

describe('shouldDowngrade', () => {
  it('waits for enough samples before deciding', () => {
    expect(shouldDowngrade(Array(10).fill(40))).toBe(false);
  });

  it('downgrades when the median frame is slower than ~45fps', () => {
    expect(shouldDowngrade(Array(30).fill(26))).toBe(true);
  });

  it('ignores a few long frames (e.g. first-frame shader compilation)', () => {
    expect(shouldDowngrade([...Array(27).fill(16), 120, 90, 200])).toBe(false);
  });
});
