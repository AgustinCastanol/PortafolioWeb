import { describe, expect, it } from 'vitest';
import projects from './projects.json';
import experience from './experience.json';
import openSource from './open-source.json';

describe('content integrity', () => {
  const projectIds = new Set(projects.map((p) => p.id));

  it('has unique project ids', () => {
    expect(projectIds.size).toBe(projects.length);
  });

  it('only links experience entries to existing projects', () => {
    const dangling = experience
      .map((e) => e.project)
      .filter((id): id is string => Boolean(id) && !projectIds.has(id as string));
    expect(dangling).toEqual([]);
  });

  it('gives every project a unique display order', () => {
    const orders = projects.map((p) => p.order);
    expect(new Set(orders).size).toBe(orders.length);
  });

  it('showcases the Colecciones WMS migration and the Plan a Plan comparator', () => {
    const byId = new Map(projects.map((p) => [p.id, p]));
    expect(byId.get('colecciones')?.links?.demo).toBe('https://colecciones.lanacion.com.ar/');
    expect(byId.get('planaplan')?.links?.demo).toBe('https://planaplan.ar/');
  });

  it('lists gentle-ai under open source with its merged pull request, not on the island', () => {
    expect(projectIds.has('gentle-ai')).toBe(false);
    const gentleAi = openSource.find((entry) => entry.id === 'gentle-ai');
    expect(gentleAi?.contributions).toContainEqual(
      expect.objectContaining({
        status: 'merged',
        url: 'https://github.com/Gentleman-Programming/gentle-ai/pull/2347',
      })
    );
  });
});
