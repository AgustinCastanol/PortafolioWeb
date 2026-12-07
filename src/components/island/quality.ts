export interface DeviceHints {
  devicePixelRatio: number;
  /** navigator.hardwareConcurrency, when the browser exposes it. */
  cores?: number;
  /** navigator.deviceMemory (GB), Chromium only. */
  memoryGb?: number;
}

export interface Quality {
  pixelRatio: number;
  shadows: boolean;
  antialias: boolean;
}

const MAX_PIXEL_RATIO = 1.75;
const MIN_SAMPLES = 30;
/** ~45fps. Above this median frame time the scene drops to its low tier. */
const SLOW_FRAME_MS = 22;

const isLowEnd = ({ cores, memoryGb }: DeviceHints): boolean =>
  (cores !== undefined && cores <= 2) || (memoryGb !== undefined && memoryGb <= 2);

/** Initial render quality from cheap hardware hints; refined at runtime by `shouldDowngrade`. */
export const pickQuality = (hints: DeviceHints): Quality => {
  if (isLowEnd(hints)) return { pixelRatio: 1, shadows: false, antialias: false };
  const pixelRatio = Math.min(hints.devicePixelRatio, MAX_PIXEL_RATIO);
  // MSAA is only worth its cost when pixels are big enough to see jaggies.
  return { pixelRatio, shadows: true, antialias: hints.devicePixelRatio < 1.5 };
};

/** Median-based so one-off spikes (shader compilation, GC) never trigger a downgrade. */
export const shouldDowngrade = (frameTimesMs: readonly number[]): boolean => {
  if (frameTimesMs.length < MIN_SAMPLES) return false;
  const sorted = [...frameTimesMs].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  return median > SLOW_FRAME_MS;
};
