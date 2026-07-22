import cytoscape from 'cytoscape';
import { describe, expect, it } from 'vitest';
import {
  clearApplicationNeighborhoodFocus,
  focusApplicationNeighborhood,
  nextPinnedZoomMode,
} from './hoverFocus';

describe('application neighborhood hover focus', () => {
  it('keeps the hovered one-hop neighborhood visible and dims the rest', () => {
    const graph = cytoscape({
      headless: true,
      elements: [
        { data: { id: 'a' } },
        { data: { id: 'b' } },
        { data: { id: 'c' } },
        { data: { id: 'd' } },
        { data: { id: 'inbound', source: 'b', target: 'a' } },
        { data: { id: 'outbound', source: 'a', target: 'c' } },
        { data: { id: 'unrelated', source: 'c', target: 'd' } },
      ],
    });
    const container = document.createElement('div');

    focusApplicationNeighborhood(graph, graph.getElementById('a'), container);

    expect(graph.getElementById('a').hasClass('node-focused')).toBe(true);
    expect(graph.getElementById('b').hasClass('graph-muted')).toBe(false);
    expect(graph.getElementById('c').hasClass('graph-muted')).toBe(false);
    expect(graph.getElementById('d').hasClass('graph-muted')).toBe(true);
    expect(graph.getElementById('inbound').hasClass('route-neighborhood')).toBe(
      true,
    );
    expect(
      graph.getElementById('outbound').hasClass('route-neighborhood'),
    ).toBe(true);
    expect(graph.getElementById('unrelated').hasClass('graph-muted')).toBe(
      true,
    );
    expect(container.dataset.focusedNode).toBe('a');
    expect(container.dataset.focusedNodeDependencies).toBe('2');

    clearApplicationNeighborhoodFocus(graph, container);
    expect(
      graph.elements('.graph-muted, .node-focused, .route-neighborhood'),
    ).toHaveLength(0);
    expect(container.dataset.focusedNode).toBeUndefined();
  });
});

describe('pinned node zoom cycle', () => {
  it('starts each node at its neighborhood and alternates repeated clicks', () => {
    expect(nextPinnedZoomMode(null, 'a', 'node')).toBe('neighborhood');
    expect(nextPinnedZoomMode('a', 'a', 'neighborhood')).toBe('node');
    expect(nextPinnedZoomMode('a', 'a', 'node')).toBe('neighborhood');
    expect(nextPinnedZoomMode('a', 'b', 'node')).toBe('neighborhood');
  });
});
