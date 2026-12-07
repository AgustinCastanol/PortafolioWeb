import { describe, expect, it } from 'vitest';
import projects from './projects.json';
import experience from './experience.json';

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
});
