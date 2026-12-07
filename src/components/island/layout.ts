export interface Slot {
  x: number;
  z: number;
  /** Y rotation (radians) that makes the landmark face the island centre. */
  rotation: number;
}

/** Mulberry32: tiny deterministic PRNG so the island looks the same on every visit. */
export const seededRandom = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Evenly spaced slots on a ring, leaving the centre free for the plaza. */
export const landmarkSlots = (count: number, islandRadius: number): Slot[] => {
  const ring = islandRadius * 0.64;
  const offset = Math.PI / 7;
  return Array.from({ length: count }, (_, i) => {
    const angle = offset + (i / count) * Math.PI * 2;
    const x = Math.sin(angle) * ring;
    const z = Math.cos(angle) * ring;
    return { x, z, rotation: Math.atan2(x, z) + Math.PI };
  });
};
