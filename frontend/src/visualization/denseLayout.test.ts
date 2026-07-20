import { describe, expect, it } from 'vitest';
import { denseDependencyLayout, type LayoutEdge } from './denseLayout';

describe('dense dependency layout', () => {
  it('is deterministic and gives every application a distinct position', () => {
    const nodes = ['D', 'A', 'C', 'B'];
    const edges: LayoutEdge[] = [
      { id: '3', source: 'C', target: 'A' },
      { id: '1', source: 'A', target: 'B' },
      { id: '4', source: 'D', target: 'C' },
      { id: '2', source: 'B', target: 'A' },
    ];
    const first = denseDependencyLayout(nodes, edges);
    const second = denseDependencyLayout(
      [...nodes].reverse(),
      [...edges].reverse(),
    );
    expect(second).toEqual(first);
    expect(
      new Set(Object.values(first).map(({ x, y }) => `${x}:${y}`)).size,
    ).toBe(nodes.length);
  });

  it('places downstream acyclic components in later horizontal layers', () => {
    const positions = denseDependencyLayout(
      ['A', 'B', 'C'],
      [
        { id: '1', source: 'A', target: 'B' },
        { id: '2', source: 'B', target: 'C' },
      ],
    );
    expect(positions.A.x).toBeLessThan(positions.B.x);
    expect(positions.B.x).toBeLessThan(positions.C.x);
  });
});
