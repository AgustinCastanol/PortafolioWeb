import type { Matrix4 } from 'three';
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OrthographicCamera,
  PCFShadowMap,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Landmark } from '../../lib/landmarks';
import { THEME_EVENT, currentTheme, type Theme } from '../../scripts/theme';
import { landmarkSlots, seededRandom, type Slot } from './layout';
import {
  COLORS,
  MODELS,
  cloud,
  plazaTree,
  type AnimatedGroup,
  type ColorKey,
  type Part,
} from './models';
import { pickQuality, shouldDowngrade } from './quality';
import { latestIntersection } from './visibility';

export interface Pin {
  id: string;
  title: string;
  landmark: Landmark;
  href: string;
}

interface Options {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  pins: Pin[];
  reducedMotion: boolean;
}

const ISLAND_RADIUS = 4.4;
const VIEW_HEIGHT = 7.4;
const CAMERA_PITCH = 0.6;
const CAMERA_DISTANCE = 24;
const CAMERA_TARGET = new Vector3(0, -0.75, 0);
const LANDMARK_SCALE = 1.25;
const HOVER_SCALE = LANDMARK_SCALE * 1.14;
const DRAG_THRESHOLD_PX = 6;

const LIGHTING: Record<
  Theme,
  {
    sky: string;
    ground: string;
    hemi: number;
    sun: string;
    sunIntensity: number;
    glow: number;
    clouds: number;
  }
> = {
  day: {
    sky: '#fff0d6',
    ground: '#8a6a48',
    hemi: 2.1,
    sun: '#fff4e0',
    sunIntensity: 2.6,
    glow: 0,
    clouds: 0.95,
  },
  night: {
    sky: '#8a96e6',
    ground: '#2a2450',
    hemi: 1.7,
    sun: '#b8c8ff',
    sunIntensity: 1.5,
    glow: 3.5,
    clouds: 0.35,
  },
};

/* ---------------------------------------------------------------- helpers */

const materials = new Map<ColorKey, MeshLambertMaterial>();

const material = (key: ColorKey): MeshLambertMaterial => {
  let mat = materials.get(key);
  if (!mat) {
    mat = new MeshLambertMaterial({ color: COLORS[key], flatShading: true });
    if (key === 'window') mat.emissive = new Color('#ffb347');
    if (key === 'cloud') mat.transparent = true;
    materials.set(key, mat);
  }
  return mat;
};

/** One mesh per colour: a whole landmark costs a handful of draw calls. */
const mergeByColor = (parts: Part[], shadows: boolean): Group => {
  const byColor = new Map<ColorKey, BufferGeometry[]>();
  for (const { geometry, color } of parts) {
    const list = byColor.get(color) ?? [];
    list.push(geometry);
    byColor.set(color, list);
  }
  const group = new Group();
  for (const [color, geometries] of byColor) {
    const merged = mergeGeometries(geometries, false);
    for (const geometry of geometries) geometry.dispose();
    const mesh = new Mesh(merged, material(color));
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    group.add(mesh);
  }
  return group;
};

/** Deterministic per-position noise, so duplicated seam vertices move together. */
const noise = (x: number, y: number, z: number): number => {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
};

/** Jitters vertices strictly between `minY` and `maxY`, leaving the joining rings intact. */
const roughen = (
  geometry: BufferGeometry,
  amount: number,
  minY: number,
  maxY: number
): BufferGeometry => {
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    if (y <= minY || y >= maxY) continue;
    const k = 1 + (noise(x, y, z) - 0.5) * amount;
    position.setXYZ(i, x * k, y + (noise(z, x, y) - 0.5) * amount, z * k);
  }
  return geometry;
};

const instanced = (
  geometry: BufferGeometry,
  color: ColorKey,
  matrices: Matrix4[],
  shadows: boolean
): InstancedMesh => {
  const mesh = new InstancedMesh(geometry, material(color), matrices.length);
  matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = shadows;
  mesh.receiveShadow = shadows;
  return mesh;
};

/* ---------------------------------------------------------------- world */

const buildIsland = (slots: Slot[], shadows: boolean): Group => {
  const island = new Group();

  // Grass slab (top at y = 0), a rough dirt band and a rocky tip; the rings where
  // the pieces meet are left untouched so there are no cracks.
  const top = new CylinderGeometry(ISLAND_RADIUS, ISLAND_RADIUS * 0.97, 0.5, 14, 1).translate(
    0,
    -0.25,
    0
  );
  const dirt = roughen(
    new CylinderGeometry(ISLAND_RADIUS * 0.97, 2.5, 1.7, 14, 2).translate(0, -1.35, 0),
    0.18,
    -2.19,
    -0.51
  );
  const tip = roughen(
    new ConeGeometry(2.5, 2.0, 14, 2).rotateX(Math.PI).translate(0, -3.2, 0),
    0.22,
    -Infinity,
    -2.21
  );
  island.add(
    mergeByColor(
      [
        { geometry: top.toNonIndexed(), color: 'grass' },
        { geometry: dirt.toNonIndexed(), color: 'dirt' },
        { geometry: tip.toNonIndexed(), color: 'dirtDark' },
        ...plazaTree(),
      ],
      shadows
    )
  );

  const rand = seededRandom(2024);
  const dummy = new Object3D();
  const matrix = (x: number, y: number, z: number, scale: number, rotY = 0) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  };
  const clearOfLandmarks = (x: number, z: number, gap: number) =>
    slots.every((s) => Math.hypot(s.x - x, s.z - z) > gap);

  // Pines around the rim, never on top of a landmark.
  const pines: Array<[number, number, number]> = [];
  for (let i = 0; i < 80 && pines.length < 13; i++) {
    const angle = rand() * Math.PI * 2;
    const r = 3.55 + rand() * 0.6;
    const x = Math.sin(angle) * r;
    const z = Math.cos(angle) * r;
    if (
      clearOfLandmarks(x, z, 1.3) &&
      pines.every(([px, pz]) => Math.hypot(px - x, pz - z) > 0.6)
    ) {
      pines.push([x, z, 0.6 + rand() * 0.35]);
    }
  }
  island.add(
    instanced(
      new CylinderGeometry(0.05, 0.07, 0.3, 5).translate(0, 0.15, 0),
      'woodDark',
      pines.map(([x, z, s]) => matrix(x, 0, z, s)),
      shadows
    ),
    instanced(
      new ConeGeometry(0.32, 0.6, 6).translate(0, 0.55, 0),
      'pine',
      pines.map(([x, z, s]) => matrix(x, 0, z, s, rand())),
      shadows
    ),
    instanced(
      new ConeGeometry(0.24, 0.45, 6).translate(0, 0.88, 0),
      'leaf',
      pines.map(([x, z, s]) => matrix(x, 0, z, s, rand())),
      shadows
    )
  );

  // Stepping-stone paths from the plaza to every landmark.
  const stones: Matrix4[] = [];
  for (const slot of slots) {
    const length = Math.hypot(slot.x, slot.z);
    for (let d = 0.85; d < length - 0.7; d += 0.36) {
      const t = d / length;
      stones.push(
        matrix(
          slot.x * t + (rand() - 0.5) * 0.08,
          0.005,
          slot.z * t,
          0.8 + rand() * 0.4,
          rand() * 3
        )
      );
    }
  }
  island.add(instanced(new CylinderGeometry(0.13, 0.14, 0.04, 6), 'stone', stones, shadows));

  // Rocks hugging the rim.
  const rocks: Matrix4[] = [];
  for (let i = 0; i < 14; i++) {
    const angle = rand() * Math.PI * 2;
    const r = ISLAND_RADIUS - 0.15 - rand() * 0.35;
    if (clearOfLandmarks(Math.sin(angle) * r, Math.cos(angle) * r, 0.9)) {
      rocks.push(
        matrix(Math.sin(angle) * r, 0.05, Math.cos(angle) * r, 0.6 + rand() * 0.9, rand() * 6)
      );
    }
  }
  island.add(instanced(new IcosahedronGeometry(0.16, 0), 'rock', rocks, shadows));

  return island;
};

/* ---------------------------------------------------------------- scene */

interface LandmarkState {
  pin: Pin;
  group: Group;
  height: number;
  scale: number;
  target: number;
}

interface AnimatedState {
  kind: AnimatedGroup['kind'];
  object: Group;
  baseY: number;
  phase: number;
}

export const createIsland = ({ root, canvas, pins, reducedMotion }: Options): void => {
  const quality = pickQuality({
    devicePixelRatio: window.devicePixelRatio || 1,
    cores: navigator.hardwareConcurrency,
    memoryGb: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
  });

  const renderer = new WebGLRenderer({
    canvas,
    antialias: quality.antialias,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(quality.pixelRatio);
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = PCFShadowMap;
  // The light never moves relative to the island, so the shadow map is baked once
  // and only refreshed while a landmark is scaling.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

  const hemi = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.position.set(-6, 11, 5);
  sun.castShadow = quality.shadows;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(hemi, sun);

  const slots = landmarkSlots(pins.length, ISLAND_RADIUS);
  scene.add(buildIsland(slots, quality.shadows));

  /* Landmarks */
  const hitMaterial = new MeshBasicMaterial({ visible: false });
  const landmarks: LandmarkState[] = [];
  const animated: AnimatedState[] = [];
  const hitTargets: Mesh[] = [];

  pins.forEach((pin, index) => {
    const slot = slots[index];
    const build = MODELS[pin.landmark];
    if (!slot || !build) return;
    const model = build();
    const group = new Group();
    group.position.set(slot.x, 0, slot.z);
    group.rotation.y = slot.rotation;
    group.scale.setScalar(LANDMARK_SCALE);
    group.add(mergeByColor(model.parts, quality.shadows));

    for (const anim of model.animated) {
      const object = mergeByColor(anim.parts, false);
      object.position.set(...anim.pivot);
      group.add(object);
      animated.push({ kind: anim.kind, object, baseY: anim.pivot[1], phase: index });
    }

    const hit = new Mesh(new BoxGeometry(1.5, model.height + 0.3, 1.5), hitMaterial);
    hit.position.y = (model.height + 0.3) / 2;
    hit.userData.index = landmarks.length;
    group.add(hit);
    hitTargets.push(hit);

    scene.add(group);
    landmarks.push({
      pin,
      group,
      height: model.height,
      scale: LANDMARK_SCALE,
      target: LANDMARK_SCALE,
    });
  });

  /* Clouds */
  const clouds = Array.from({ length: 4 }, (_, i) => {
    const object = mergeByColor(cloud(), false);
    const angle = (i / 4) * Math.PI * 2 + 0.6;
    const radius = 4.6 + (i % 2) * 0.7;
    object.position.set(Math.sin(angle) * radius, 2.1 + (i % 3) * 0.35, Math.cos(angle) * radius);
    object.scale.setScalar(0.55 + (i % 2) * 0.2);
    scene.add(object);
    return { object, angle, radius, speed: 0.025 + i * 0.006 };
  });

  /* Theme lighting with a short cross-fade */
  const lightFrom = {
    sky: new Color(),
    ground: new Color(),
    sun: new Color(),
    hemi: 0,
    sunI: 0,
    glow: 0,
    clouds: 0,
  };
  const lightTo = { ...lightFrom, sky: new Color(), ground: new Color(), sun: new Color() };
  let lightProgress = 1;

  const snapshotLights = (target: typeof lightFrom) => {
    target.sky.copy(hemi.color);
    target.ground.copy(hemi.groundColor);
    target.sun.copy(sun.color);
    target.hemi = hemi.intensity;
    target.sunI = sun.intensity;
    target.glow = material('window').emissiveIntensity;
    target.clouds = material('cloud').opacity;
  };

  const setLights = (t: number) => {
    const lerp = (a: number, b: number) => a + (b - a) * t;
    hemi.color.lerpColors(lightFrom.sky, lightTo.sky, t);
    hemi.groundColor.lerpColors(lightFrom.ground, lightTo.ground, t);
    sun.color.lerpColors(lightFrom.sun, lightTo.sun, t);
    hemi.intensity = lerp(lightFrom.hemi, lightTo.hemi);
    sun.intensity = lerp(lightFrom.sunI, lightTo.sunI);
    material('window').emissiveIntensity = lerp(lightFrom.glow, lightTo.glow);
    material('cloud').opacity = lerp(lightFrom.clouds, lightTo.clouds);
  };

  const applyTheme = (theme: Theme, animate: boolean) => {
    const next = LIGHTING[theme];
    snapshotLights(lightFrom);
    lightTo.sky.set(next.sky);
    lightTo.ground.set(next.ground);
    lightTo.sun.set(next.sun);
    lightTo.hemi = next.hemi;
    lightTo.sunI = next.sunIntensity;
    lightTo.glow = next.glow;
    lightTo.clouds = next.clouds;
    lightProgress = animate && !reducedMotion ? 0 : 1;
    setLights(lightProgress);
    wake();
  };

  /* Camera */
  let yaw = Math.PI / 4;
  let yawVelocity = 0;
  let bob = 0;

  const updateCamera = () => {
    const horizontal = Math.cos(CAMERA_PITCH) * CAMERA_DISTANCE;
    camera.position.set(
      CAMERA_TARGET.x + Math.sin(yaw) * horizontal,
      CAMERA_TARGET.y + Math.sin(CAMERA_PITCH) * CAMERA_DISTANCE + bob,
      CAMERA_TARGET.z + Math.cos(yaw) * horizontal
    );
    camera.lookAt(CAMERA_TARGET.x, CAMERA_TARGET.y + bob, CAMERA_TARGET.z);
  };

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    // Keep the whole island in frame on tall (mobile) canvases too.
    const halfH = Math.max(VIEW_HEIGHT / 2, (ISLAND_RADIUS * 1.45) / aspect);
    const halfW = halfH * aspect;
    Object.assign(camera, { left: -halfW, right: halfW, top: halfH, bottom: -halfH });
    camera.updateProjectionMatrix();
    wake();
  };

  /* Hover, legend and tooltip */
  const tooltip = root.querySelector<HTMLElement>('[data-island-tooltip]');
  const legendLinks = [...root.querySelectorAll<HTMLAnchorElement>('[data-pin]')];
  let hovered: number | null = null;

  const setHovered = (index: number | null) => {
    if (index === hovered) return;
    if (hovered !== null) {
      const previous = landmarks[hovered];
      if (previous) previous.target = LANDMARK_SCALE;
    }
    hovered = index;
    const current = index === null ? undefined : landmarks[index];
    if (current) current.target = HOVER_SCALE;
    canvas.style.cursor = current ? 'pointer' : '';
    for (const link of legendLinks) {
      link.toggleAttribute('data-active', link.dataset.pin === current?.pin.id);
    }
    if (tooltip) {
      tooltip.hidden = !current;
      tooltip.textContent = current?.pin.title ?? '';
    }
    wake();
  };

  const anchor = new Vector3();
  const placeTooltip = () => {
    const current = hovered === null ? undefined : landmarks[hovered];
    if (!tooltip || !current) return;
    anchor.set(0, current.height + 0.25, 0);
    current.group.localToWorld(anchor).project(camera);
    tooltip.style.left = `${((anchor.x + 1) / 2) * width}px`;
    tooltip.style.top = `${((1 - anchor.y) / 2) * height}px`;
  };

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const pick = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
    const [hit] = raycaster.intersectObjects(hitTargets, false);
    setHovered(hit ? (hit.object.userData.index as number) : null);
  };

  /* Pointer: drag to orbit, click to visit */
  let dragging = false;
  let dragDistance = 0;
  let lastX = 0;
  let lastInteraction = 0;

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    dragDistance = 0;
    lastX = event.clientX;
    yawVelocity = 0;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragging) {
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      dragDistance += Math.abs(dx);
      yaw -= dx * 0.009;
      yawVelocity = reducedMotion ? 0 : -dx * 0.45;
      lastInteraction = performance.now();
      wake();
    }
    if (event.pointerType === 'mouse') pick(event);
  });

  canvas.addEventListener('pointerup', (event) => {
    dragging = false;
    if (dragDistance > DRAG_THRESHOLD_PX) return;
    pick(event);
    const current = hovered === null ? undefined : landmarks[hovered];
    if (current) window.location.assign(current.pin.href);
  });

  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });

  canvas.addEventListener('pointerleave', () => {
    if (!dragging) setHovered(null);
  });

  legendLinks.forEach((link) => {
    const index = landmarks.findIndex((l) => l.pin.id === link.dataset.pin);
    const enter = () => setHovered(index);
    const leave = () => setHovered(null);
    link.addEventListener('pointerenter', enter);
    link.addEventListener('focus', enter);
    link.addEventListener('pointerleave', leave);
    link.addEventListener('blur', leave);
  });

  /* Loop: runs only while visible; with reduced motion only until things settle */
  let running = false;
  let inView = true;
  let last = 0;
  let elapsed = 0;
  let frameSamples: number[] = [];
  let qualityChecked = !quality.shadows && quality.pixelRatio === 1;

  const downgrade = () => {
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = false;
    sun.castShadow = false;
    for (const mat of materials.values()) mat.needsUpdate = true;
    resize();
  };

  const tick = (now: number) => {
    const rawDelta = last ? now - last : 16;
    const dt = Math.min(rawDelta / 1000, 0.05);
    last = now;
    elapsed += dt;

    if (!qualityChecked && !reducedMotion) {
      frameSamples.push(rawDelta);
      if (frameSamples.length >= 60) {
        if (shouldDowngrade(frameSamples)) downgrade();
        qualityChecked = true;
        frameSamples = [];
      }
    }

    let settling = false;

    if (!reducedMotion) {
      bob = Math.sin(elapsed * 0.9) * 0.12;
      if (!dragging && now - lastInteraction > 2500 && hovered === null) yaw += dt * 0.06;
      yaw += yawVelocity * dt;
      yawVelocity *= Math.exp(-4 * dt);
      for (const c of clouds) {
        c.angle += c.speed * dt;
        c.object.position.x = Math.sin(c.angle) * c.radius;
        c.object.position.z = Math.cos(c.angle) * c.radius;
      }
      for (const a of animated) {
        if (a.kind === 'spin') a.object.rotation.z += dt * 1.6;
        else a.object.position.y = a.baseY + Math.abs(Math.sin(elapsed * 3 + a.phase)) * 0.08;
      }
    }

    for (const l of landmarks) {
      const delta = l.target - l.scale;
      if (Math.abs(delta) > 0.001) {
        l.scale += delta * (1 - Math.exp(-14 * dt));
        l.group.scale.setScalar(l.scale);
        renderer.shadowMap.needsUpdate = true;
        settling = true;
      }
    }

    if (lightProgress < 1) {
      lightProgress = Math.min(1, lightProgress + dt / 0.7);
      setLights(lightProgress);
      settling = true;
    }

    updateCamera();
    placeTooltip();
    renderer.render(scene, camera);

    if (!root.hasAttribute('data-ready')) root.setAttribute('data-ready', '');
    if (reducedMotion && !settling) stop();
  };

  const start = () => {
    if (running) return;
    running = true;
    last = 0;
    renderer.setAnimationLoop(tick);
  };

  const stop = () => {
    running = false;
    renderer.setAnimationLoop(null);
  };

  /** Ensures at least one frame renders after a change, without a perpetual loop. */
  function wake() {
    if (inView && !document.hidden) start();
  }

  const syncRunning = () => {
    if (inView && !document.hidden) start();
    else stop();
  };

  new IntersectionObserver((entries) => {
    inView = latestIntersection(entries);
    syncRunning();
  }).observe(canvas);
  document.addEventListener('visibilitychange', syncRunning);
  new ResizeObserver(resize).observe(canvas);

  document.addEventListener(THEME_EVENT, (event) => {
    applyTheme((event as CustomEvent<Theme>).detail, true);
  });

  canvas.addEventListener('webglcontextlost', () => {
    stop();
    root.removeAttribute('data-ready');
  });

  applyTheme(currentTheme(), false);
  resize();
  updateCamera();
  start();
};
