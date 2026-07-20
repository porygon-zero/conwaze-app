import { describe, expect, it } from 'vitest';
import { planEdgeRoutes, routeIntersectsUnrelatedNode } from './edgeRouting';

const positions = {
  A: { x: 0, y: 0 },
  Obstacle: { x: 150, y: 0 },
  B: { x: 300, y: 0 },
};

describe('application dependency edge routing', () => {
  it('routes a dependency around an unrelated circular node', () => {
    const [route] = planEdgeRoutes(positions, [
      { id: 'A-to-B', source: 'A', target: 'B', parallelIndex: 0 },
    ]);

    expect(route.distances.length).toBeGreaterThan(0);
    expect(routeIntersectsUnrelatedNode(route, positions, 'A', 'B')).toBe(
      false,
    );
  });

  it('is deterministic and separates parallel dependencies', () => {
    const edges = [
      { id: 'one', source: 'A', target: 'B', parallelIndex: 0 },
      { id: 'two', source: 'A', target: 'B', parallelIndex: 1 },
    ];
    const first = planEdgeRoutes(positions, edges);
    expect(planEdgeRoutes(positions, [...edges].reverse())).toEqual(first);
    expect(first[0].distances).not.toEqual(first[1].distances);
  });

  it('uses bounded deterministic best-effort routes for dense graphs', () => {
    const denseEdges = Array.from({ length: 501 }, (_, index) => ({
      id: `edge-${String(index).padStart(3, '0')}`,
      source: 'A',
      target: 'B',
      parallelIndex: index,
    }));
    const routes = planEdgeRoutes(positions, denseEdges);
    expect(routes).toHaveLength(501);
    expect(routes.every((route) => route.points.length === 3)).toBe(true);
    expect(planEdgeRoutes(positions, [...denseEdges].reverse())).toEqual(
      routes,
    );
  });
});
