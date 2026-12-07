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
] as const;

export type Landmark = (typeof LANDMARKS)[number];
