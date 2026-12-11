import {
  BoxGeometry,
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
} from 'three';
import type { Landmark } from '../../lib/landmarks';

/** Flat colours shared by every model. Each key becomes one shared material. */
export const COLORS = {
  grass: '#6dbb45',
  grassDark: '#4f9a35',
  dirt: '#b97a45',
  dirtDark: '#8e5a31',
  rock: '#9c8f84',
  stone: '#e2d6c1',
  wood: '#a86a36',
  woodDark: '#6e4423',
  cream: '#fff1db',
  white: '#f7f3ea',
  roof: '#c4493c',
  wine: '#7a2e4f',
  brick: '#cf7340',
  slate: '#5d6b7a',
  dome: '#8fc3e8',
  leaf: '#4c9a32',
  leafLight: '#7cc24c',
  pine: '#2f7a3a',
  fruit: '#e2533d',
  water: '#59b2d6',
  gold: '#f2c14e',
  bird: '#3f97c9',
  beak: '#f2a33a',
  mail: '#d9473f',
  window: '#3b4a6b',
  kiosk: '#2f7d57',
  cloud: '#ffffff',
} as const;

export type ColorKey = keyof typeof COLORS;

export interface Part {
  geometry: BufferGeometry;
  color: ColorKey;
}

export interface AnimatedGroup {
  kind: 'spin' | 'bob';
  /** Pivot in landmark space; the group's parts are modelled around the origin. */
  pivot: readonly [number, number, number];
  parts: Part[];
}

export interface Model {
  parts: Part[];
  animated: AnimatedGroup[];
  /** Approximate height, used to anchor the tooltip above the landmark. */
  height: number;
}

type Rotation = readonly [number, number, number];

const place = (
  geometry: BufferGeometry,
  color: ColorKey,
  x: number,
  y: number,
  z: number,
  [rx, ry, rz]: Rotation = [0, 0, 0]
): Part => {
  if (rx) geometry.rotateX(rx);
  if (ry) geometry.rotateY(ry);
  if (rz) geometry.rotateZ(rz);
  geometry.translate(x, y, z);
  // Merging needs a uniform layout; non-indexed also gives crisp flat shading.
  return { geometry: geometry.index ? geometry.toNonIndexed() : geometry, color };
};

export const box = (
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: ColorKey,
  rotation?: Rotation
): Part => place(new BoxGeometry(w, h, d), color, x, y, z, rotation);

export const cylinder = (
  radiusTop: number,
  radiusBottom: number,
  h: number,
  segments: number,
  x: number,
  y: number,
  z: number,
  color: ColorKey,
  rotation?: Rotation
): Part =>
  place(new CylinderGeometry(radiusTop, radiusBottom, h, segments), color, x, y, z, rotation);

export const cone = (
  r: number,
  h: number,
  segments: number,
  x: number,
  y: number,
  z: number,
  color: ColorKey,
  rotation?: Rotation
): Part => place(new ConeGeometry(r, h, segments), color, x, y, z, rotation);

export const ball = (r: number, x: number, y: number, z: number, color: ColorKey): Part =>
  place(new IcosahedronGeometry(r, 0), color, x, y, z);

/** Hip roof whose base (with a small overhang) covers a `w` × `d` footprint. */
const roof = (
  w: number,
  d: number,
  h: number,
  x: number,
  y: number,
  z: number,
  color: ColorKey
) => {
  const geometry = new ConeGeometry(Math.SQRT1_2 * 1.18, h, 4).rotateY(Math.PI / 4).scale(w, 1, d);
  return place(geometry, color, x, y + h / 2, z);
};

const house = (
  w: number,
  d: number,
  h: number,
  roofH: number,
  wall: ColorKey,
  roofColor: ColorKey,
  x = 0,
  z = 0
): Part[] => [
  box(w, h, d, x, h / 2, z, wall),
  roof(w, d, roofH, x, h, z, roofColor),
  box(0.18, 0.32, 0.03, x, 0.16, z + d / 2 + 0.01, 'woodDark'),
  box(0.16, 0.16, 0.03, x - w * 0.3, h * 0.6, z + d / 2 + 0.01, 'window'),
  box(0.16, 0.16, 0.03, x + w * 0.3, h * 0.6, z + d / 2 + 0.01, 'window'),
];

const fruitTree = (x: number, z: number, scale = 1): Part[] => [
  cylinder(0.05 * scale, 0.07 * scale, 0.45 * scale, 5, x, 0.22 * scale, z, 'woodDark'),
  ball(0.32 * scale, x, 0.62 * scale, z, 'leaf'),
  ball(0.06 * scale, x + 0.2 * scale, 0.66 * scale, z + 0.18 * scale, 'fruit'),
  ball(0.06 * scale, x - 0.22 * scale, 0.58 * scale, z + 0.1 * scale, 'fruit'),
  ball(0.06 * scale, x + 0.05 * scale, 0.8 * scale, z + 0.24 * scale, 'fruit'),
];

const vineyard = (): Model => {
  const vines = [-0.35, 0.05, 0.45].flatMap((x) =>
    [0.1, 0.5].flatMap((z) => [
      box(0.03, 0.32, 0.03, x, 0.16, z, 'woodDark'),
      ball(0.13, x, 0.34, z, 'leafLight'),
      ball(0.045, x + 0.08, 0.27, z + 0.08, 'wine'),
    ])
  );
  return {
    parts: [
      ...house(0.8, 0.55, 0.5, 0.4, 'cream', 'wine', 0, -0.45),
      ...vines,
      cylinder(0.13, 0.13, 0.28, 8, 0.62, 0.14, -0.2, 'wood'),
      cylinder(0.135, 0.135, 0.04, 8, 0.62, 0.22, -0.2, 'woodDark'),
    ],
    animated: [],
    height: 1.0,
  };
};

const warehouse = (): Model => ({
  parts: [
    box(1.2, 0.55, 0.75, 0, 0.275, -0.15, 'brick'),
    roof(1.2, 0.75, 0.3, 0, 0.55, -0.15, 'slate'),
    box(0.4, 0.38, 0.03, 0, 0.19, 0.235, 'slate'),
    box(0.25, 0.22, 0.25, -0.55, 0.11, 0.45, 'wood'),
    box(0.2, 0.18, 0.2, -0.3, 0.09, 0.55, 'wood'),
    box(0.2, 0.18, 0.2, -0.52, 0.31, 0.45, 'wood', [0, 0.4, 0]),
  ],
  animated: [],
  height: 0.95,
});

const townhall = (): Model => {
  const columns = [-0.36, -0.12, 0.12, 0.36].map((x) =>
    cylinder(0.05, 0.05, 0.42, 6, x, 0.25, 0.32, 'white')
  );
  return {
    parts: [
      box(1.05, 0.06, 0.85, 0, 0.03, 0, 'stone'),
      box(0.95, 0.5, 0.55, 0, 0.29, -0.05, 'white'),
      ...columns,
      box(1.0, 0.07, 0.25, 0, 0.5, 0.3, 'stone'),
      roof(0.95, 0.75, 0.22, 0, 0.54, 0, 'stone'),
      cylinder(0.2, 0.22, 0.14, 8, 0, 0.82, -0.05, 'white'),
      cone(0.24, 0.24, 8, 0, 1.01, -0.05, 'dome'),
      box(0.03, 0.6, 0.03, 0.62, 0.3, 0.3, 'slate'),
      box(0.26, 0.06, 0.02, 0.76, 0.56, 0.3, 'dome'),
      box(0.26, 0.06, 0.02, 0.76, 0.5, 0.3, 'white'),
      box(0.26, 0.06, 0.02, 0.76, 0.44, 0.3, 'dome'),
    ],
    animated: [],
    height: 1.25,
  };
};

const orchard = (): Model => ({
  parts: [
    ...fruitTree(-0.4, -0.25, 1.1),
    ...fruitTree(0.35, -0.35),
    ...fruitTree(0.05, 0.35, 0.85),
    box(0.3, 0.14, 0.2, 0.5, 0.07, 0.35, 'wood'),
    ball(0.06, 0.45, 0.17, 0.35, 'fruit'),
    ball(0.06, 0.56, 0.17, 0.33, 'fruit'),
  ],
  animated: [],
  height: 1.05,
});

const windmill = (): Model => ({
  parts: [
    cylinder(0.22, 0.38, 1.2, 6, 0, 0.6, 0, 'cream'),
    cone(0.3, 0.3, 6, 0, 1.35, 0, 'roof'),
    box(0.16, 0.26, 0.03, 0, 0.13, 0.33, 'woodDark'),
    box(0.12, 0.12, 0.03, 0, 0.75, 0.28, 'window'),
    box(0.03, 0.4, 0.03, 0.45, 0.2, 0.2, 'slate'),
    box(0.16, 0.12, 0.1, 0.45, 0.45, 0.2, 'slate'),
    ball(0.035, 0.45, 0.53, 0.2, 'gold'),
  ],
  animated: [
    {
      kind: 'spin',
      pivot: [0, 1.05, 0.32],
      parts: [
        box(0.08, 0.08, 0.1, 0, 0, 0, 'woodDark'),
        ...[0, 1, 2, 3].map((i) => {
          const blade = box(0.12, 0.62, 0.02, 0, 0.36, 0.04, 'white');
          blade.geometry.rotateZ((i * Math.PI) / 2);
          return blade;
        }),
      ],
    },
  ],
  height: 1.6,
});

const birdhouse = (): Model => ({
  parts: [
    box(0.06, 0.8, 0.06, 0, 0.4, 0, 'wood'),
    box(0.36, 0.32, 0.32, 0, 0.96, 0, 'bird'),
    roof(0.36, 0.32, 0.2, 0, 1.12, 0, 'roof'),
    cylinder(0.06, 0.06, 0.02, 8, 0, 0.98, 0.165, 'woodDark', [Math.PI / 2, 0, 0]),
    box(0.02, 0.02, 0.14, 0, 0.88, 0.22, 'woodDark'),
    ...fruitTree(-0.45, -0.25, 0.7),
  ],
  animated: [
    {
      kind: 'bob',
      pivot: [0.3, 0.05, 0.35],
      parts: [
        ball(0.11, 0, 0.12, 0, 'bird'),
        ball(0.07, 0, 0.24, 0.06, 'bird'),
        cone(0.035, 0.09, 4, 0, 0.23, 0.15, 'beak', [Math.PI / 2, 0, 0]),
        box(0.05, 0.03, 0.12, 0, 0.13, -0.12, 'bird'),
      ],
    },
  ],
  height: 1.35,
});

const mailbox = (): Model => ({
  parts: [
    box(0.06, 0.5, 0.06, -0.2, 0.25, 0.1, 'wood'),
    box(0.22, 0.2, 0.36, -0.2, 0.58, 0.1, 'mail'),
    cylinder(0.11, 0.11, 0.36, 8, -0.2, 0.68, 0.1, 'mail', [Math.PI / 2, 0, 0]),
    box(0.03, 0.18, 0.03, -0.06, 0.7, 0.02, 'gold'),
    box(0.1, 0.06, 0.02, -0.02, 0.77, 0.02, 'gold'),
    box(0.05, 0.9, 0.05, 0.35, 0.45, -0.2, 'woodDark'),
    box(0.5, 0.13, 0.03, 0.5, 0.75, -0.18, 'wood', [0, -0.2, 0]),
    box(0.45, 0.13, 0.03, 0.22, 0.55, -0.18, 'wood', [0, 0.3, 0]),
    box(0.2, 0.02, 0.14, 0.05, 0.01, 0.45, 'white'),
    box(0.2, 0.02, 0.14, 0.08, 0.03, 0.43, 'cream', [0, 0.3, 0]),
  ],
  animated: [],
  height: 1.05,
});

/** A Buenos Aires street kiosk, where LA NACION's collections were sold. */
const newsstand = (): Model => {
  const covers: ColorKey[] = ['roof', 'dome', 'gold', 'wine', 'leafLight'];
  const rack = covers.map((color, i) =>
    box(0.13, 0.17, 0.02, -0.36 + i * 0.18, 0.24, 0.24, color, [-0.35, 0, 0])
  );
  const books: ColorKey[] = ['mail', 'cream', 'bird'];
  const stack = books.map((color, i) =>
    box(0.24, 0.06, 0.17, 0.6, 0.03 + i * 0.06, 0.42, color, [0, i * 0.25, 0])
  );
  return {
    parts: [
      box(0.9, 0.62, 0.5, 0, 0.31, -0.12, 'kiosk'),
      box(1.1, 0.07, 0.76, 0, 0.66, -0.04, 'kiosk'),
      box(0.72, 0.15, 0.04, 0, 0.78, 0.2, 'cream'),
      box(0.6, 0.04, 0.045, 0, 0.78, 0.205, 'mail'),
      box(0.56, 0.22, 0.03, 0, 0.47, 0.14, 'window'),
      box(0.9, 0.04, 0.2, 0, 0.32, 0.24, 'woodDark'),
      ...rack,
      ...stack,
      cylinder(0.12, 0.12, 0.02, 10, -0.6, 0.15, 0.4, 'slate', [0.3, 0, 0.2]),
      box(0.16, 0.16, 0.12, -0.6, 0.08, 0.32, 'wood'),
    ],
    animated: [],
    height: 0.95,
  };
};

/** Market stall with wine, cheese and coffee, weighed on a scale: a comparator. */
const market = (): Model => {
  const awning = [0, 1, 2, 3, 4].map((i) =>
    box(0.22, 0.04, 0.66, -0.44 + i * 0.22, 0.92, 0.08, i % 2 ? 'white' : 'roof', [0.35, 0, 0])
  );
  return {
    parts: [
      box(0.95, 0.4, 0.42, 0, 0.2, 0.05, 'wood'),
      box(1.02, 0.05, 0.48, 0, 0.42, 0.05, 'woodDark'),
      box(0.05, 0.95, 0.05, -0.47, 0.475, -0.17, 'woodDark'),
      box(0.05, 0.95, 0.05, 0.47, 0.475, -0.17, 'woodDark'),
      ...awning,
      cylinder(0.05, 0.05, 0.2, 6, -0.3, 0.545, 0.05, 'wine'),
      cylinder(0.02, 0.02, 0.09, 6, -0.3, 0.69, 0.05, 'wine'),
      cylinder(0.13, 0.13, 0.1, 3, 0, 0.495, 0.1, 'gold'),
      ball(0.12, 0.3, 0.54, 0.05, 'dirt'),
      box(0.04, 0.5, 0.04, 0.66, 0.25, 0.38, 'slate'),
      box(0.38, 0.03, 0.03, 0.66, 0.5, 0.38, 'slate'),
      cylinder(0.08, 0.06, 0.03, 8, 0.49, 0.4, 0.38, 'gold'),
      cylinder(0.08, 0.06, 0.03, 8, 0.83, 0.44, 0.38, 'gold'),
      box(0.26, 0.16, 0.2, -0.62, 0.08, 0.4, 'wood'),
      cylinder(0.035, 0.035, 0.12, 6, -0.68, 0.2, 0.4, 'wine'),
      cylinder(0.035, 0.035, 0.12, 6, -0.56, 0.2, 0.4, 'wine'),
    ],
    animated: [],
    height: 1.1,
  };
};

export const MODELS: Record<Landmark, () => Model> = {
  vineyard,
  warehouse,
  townhall,
  orchard,
  windmill,
  birdhouse,
  mailbox,
  newsstand,
  market,
};

/** The big tree in the plaza at the centre of the island. */
export const plazaTree = (): Part[] => [
  cylinder(0.55, 0.6, 0.06, 10, 0, 0.03, 0, 'stone'),
  cylinder(0.1, 0.16, 0.8, 6, 0, 0.4, 0, 'woodDark'),
  ball(0.5, 0, 1.0, 0, 'leaf'),
  ball(0.36, 0.3, 1.25, 0.1, 'leafLight'),
  ball(0.32, -0.28, 1.2, -0.12, 'leaf'),
];

/** Three overlapping blobs make one cloud. */
export const cloud = (): Part[] => [
  place(new IcosahedronGeometry(0.45, 0).scale(1.4, 0.7, 1), 'cloud', 0, 0, 0),
  place(new IcosahedronGeometry(0.35, 0).scale(1.3, 0.7, 1), 'cloud', 0.55, -0.05, 0.1),
  place(new IcosahedronGeometry(0.3, 0).scale(1.3, 0.7, 1), 'cloud', -0.5, -0.08, -0.05),
];
