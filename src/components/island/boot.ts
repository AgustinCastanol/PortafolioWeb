import type { Pin } from './scene';

/**
 * Lazy entry point for the 3D island. It never imports three.js itself: the scene
 * module (and three) is fetched only once the island is near the viewport and the
 * main thread is idle. Without WebGL 2, with Save-Data, or on failure, the static
 * SVG poster simply stays in place.
 */
const whenIdle = (callback: () => void): void => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 2500 });
  else setTimeout(callback, 300);
};

export const bootIsland = (root: HTMLElement): void => {
  const canvas = root.querySelector<HTMLCanvasElement>('[data-island-canvas]');
  const loading = root.querySelector<HTMLElement>('[data-island-loading]');
  const hint = root.querySelector<HTMLElement>('[data-island-hint]');
  if (!canvas || typeof WebGL2RenderingContext === 'undefined') return;

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;

  const pins = JSON.parse(root.dataset.pins ?? '[]') as Pin[];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const start = async () => {
    if (loading) loading.hidden = false;
    try {
      const { createIsland } = await import('./scene');
      createIsland({ root, canvas, pins, reducedMotion });
      if (hint) hint.hidden = false;
    } catch (error) {
      console.warn('3D island unavailable; keeping the static poster.', error);
    } finally {
      if (loading) loading.hidden = true;
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      whenIdle(() => void start());
    },
    { rootMargin: '200px' }
  );
  observer.observe(root);
};
