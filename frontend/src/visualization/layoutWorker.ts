/// <reference lib="webworker" />
import { graphlib, layout } from '@dagrejs/dagre';
import { denseDependencyLayout } from './denseLayout';
import { APPLICATION_NODE_DIAMETER } from './graphGeometry';

interface LayoutRequest {
  token: number;
  nodes: Array<{ id: string; width: number; height: number }>;
  edges: Array<{ id: string; source: string; target: string }>;
}

self.onmessage = (event: MessageEvent<LayoutRequest>) => {
  const { token, nodes, edges } = event.data;
  const nodeIds = nodes.map((node) => node.id);
  try {
    if (edges.length > 500) {
      self.postMessage({
        token,
        positions: denseDependencyLayout(nodeIds, edges),
      });
      return;
    }
    const graph = new graphlib.Graph({ multigraph: true });
    graph.setGraph({
      rankdir: 'LR',
      nodesep: 45,
      ranksep: 90,
      edgesep: 20,
      marginx: 20,
      marginy: 20,
      ranker: 'longest-path',
    });
    graph.setDefaultEdgeLabel(() => ({}));
    for (const node of nodes)
      graph.setNode(node.id, {
        width: node.width || APPLICATION_NODE_DIAMETER,
        height: node.height || APPLICATION_NODE_DIAMETER,
      });
    for (const edge of edges) {
      graph.setEdge(edge.source, edge.target, {}, edge.id);
    }
    layout(graph);
    const positions = Object.fromEntries(
      nodes.map(({ id }) => {
        const laidOutNode = graph.node(id) as { x: number; y: number };
        return [id, { x: laidOutNode.x, y: laidOutNode.y }];
      }),
    );
    self.postMessage({ token, positions });
  } catch (error) {
    self.postMessage({
      token,
      error: error instanceof Error ? error.message : 'Layout failed.',
    });
  }
};

export {};
