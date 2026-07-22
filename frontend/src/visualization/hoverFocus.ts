import type { Core, NodeSingular } from 'cytoscape';

export type PinnedZoomMode = 'neighborhood' | 'node';

export function nextPinnedZoomMode(
  pinnedNodeId: string | null,
  selectedNodeId: string,
  currentMode: PinnedZoomMode,
): PinnedZoomMode {
  if (pinnedNodeId !== selectedNodeId) return 'neighborhood';
  return currentMode === 'neighborhood' ? 'node' : 'neighborhood';
}

export function focusGraphNeighborhood(
  graph: Core,
  application: NodeSingular,
  container?: HTMLElement,
) {
  const dependencies = application.connectedEdges();
  const neighboringApplications = dependencies.connectedNodes();

  graph.elements().addClass('graph-muted');
  application.removeClass('graph-muted').addClass('node-focused');
  neighboringApplications.removeClass('graph-muted');
  dependencies.removeClass('graph-muted').addClass('route-neighborhood');

  container?.setAttribute('data-focused-node', application.id());
  container?.setAttribute(
    'data-focused-node-dependencies',
    String(dependencies.length),
  );
}

export function clearGraphNeighborhoodFocus(
  graph: Core,
  container?: HTMLElement,
) {
  graph.elements().removeClass('graph-muted');
  graph.nodes().removeClass('node-focused');
  graph.edges().removeClass('route-neighborhood');
  container?.removeAttribute('data-focused-node');
  container?.removeAttribute('data-focused-node-dependencies');
}

export const focusApplicationNeighborhood = focusGraphNeighborhood;
export const clearApplicationNeighborhoodFocus = clearGraphNeighborhoodFocus;
