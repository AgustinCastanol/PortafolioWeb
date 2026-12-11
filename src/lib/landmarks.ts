/**
 * Landmark kinds rendered on the 3D island. Each project picks one, so the
 * scene stays content-driven: adding a project adds a building to the island.
 */
export const LANDMARKS = [
  'vineyard',
  'warehouse',
  'townhall',
  'windmill',
  'birdhouse',
  'mailbox',
  'orchard',
  'newsstand',
  'market',
] as const;

export type Landmark = (typeof LANDMARKS)[number];

/** Accent colour per landmark, shared by the island legend and case-study pages. */
export const LANDMARK_ACCENT: Record<Landmark, string> = {
  vineyard: '#8e3b6b',
  warehouse: '#c96b3c',
  townhall: '#6c8fd1',
  orchard: '#e2533d',
  windmill: '#f2f0e6',
  birdhouse: '#4fa3c7',
  mailbox: '#f2a33a',
  newsstand: '#2f8a5f',
  market: '#c23a54',
};
