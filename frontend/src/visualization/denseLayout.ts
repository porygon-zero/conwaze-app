import { APPLICATION_NODE_DIAMETER } from './graphGeometry';

export interface LayoutEdge {
  id: string;
  source: string;
  target: string;
}

interface Component {
  id: number;
  nodes: string[];
  rank: number;
}

const NODE_WIDTH = APPLICATION_NODE_DIAMETER;
const NODE_HEIGHT = APPLICATION_NODE_DIAMETER;
const HORIZONTAL_GAP = 70;
const VERTICAL_GAP = 36;

/**
 * Linear-time deterministic fallback for dense graphs. Strongly connected
 * applications share a layer; the condensed acyclic graph determines layer
 * order. Large cyclic components use a stable compact grid.
 */
export function denseDependencyLayout(
  nodeIds: string[],
  edges: LayoutEdge[],
): Record<string, { x: number; y: number }> {
  const nodes = [...nodeIds].sort((left, right) => left.localeCompare(right));
  const nodeSet = new Set(nodes);
  const adjacency = new Map(nodes.map((node) => [node, [] as string[]]));
  for (const edge of edges) {
    if (nodeSet.has(edge.source) && nodeSet.has(edge.target)) {
      adjacency.get(edge.source)!.push(edge.target);
    }
  }
  for (const targets of adjacency.values()) targets.sort();

  const components = stronglyConnectedComponents(nodes, adjacency).map(
    (componentNodes, id): Component => ({ id, nodes: componentNodes, rank: 0 }),
  );
  const componentByNode = new Map<string, number>();
  for (const component of components) {
    for (const node of component.nodes) componentByNode.set(node, component.id);
  }

  const componentEdges = new Map<number, Set<number>>(
    components.map((component) => [component.id, new Set<number>()]),
  );
  const indegree = new Map(components.map((component) => [component.id, 0]));
  for (const edge of edges) {
    const source = componentByNode.get(edge.source);
    const target = componentByNode.get(edge.target);
    if (source === undefined || target === undefined || source === target)
      continue;
    const targets = componentEdges.get(source)!;
    if (!targets.has(target)) {
      targets.add(target);
      indegree.set(target, indegree.get(target)! + 1);
    }
  }

  const byId = new Map(
    components.map((component) => [component.id, component]),
  );
  const ready = components
    .filter((component) => indegree.get(component.id) === 0)
    .sort(compareComponents);
  while (ready.length > 0) {
    const component = ready.shift()!;
    const targets = [...componentEdges.get(component.id)!].sort((left, right) =>
      compareComponents(byId.get(left)!, byId.get(right)!),
    );
    for (const targetId of targets) {
      const target = byId.get(targetId)!;
      target.rank = Math.max(target.rank, component.rank + 1);
      indegree.set(targetId, indegree.get(targetId)! - 1);
      if (indegree.get(targetId) === 0) {
        ready.push(target);
        ready.sort(compareComponents);
      }
    }
  }

  const ranks = new Map<number, Component[]>();
  for (const component of components) {
    const rank = ranks.get(component.rank) ?? [];
    rank.push(component);
    rank.sort(compareComponents);
    ranks.set(component.rank, rank);
  }

  const positions: Record<string, { x: number; y: number }> = {};
  let rankOffsetX = 40;
  for (const rank of [...ranks.keys()].sort((left, right) => left - right)) {
    const rankComponents = ranks.get(rank)!;
    let offsetY = 40;
    let rankWidth = NODE_WIDTH;
    for (const component of rankComponents) {
      const columns = Math.max(1, Math.ceil(Math.sqrt(component.nodes.length)));
      const rows = Math.ceil(component.nodes.length / columns);
      rankWidth = Math.max(
        rankWidth,
        columns * NODE_WIDTH + (columns - 1) * HORIZONTAL_GAP,
      );
      component.nodes.forEach((node, index) => {
        positions[node] = {
          x: rankOffsetX + (index % columns) * (NODE_WIDTH + HORIZONTAL_GAP),
          y:
            offsetY +
            Math.floor(index / columns) * (NODE_HEIGHT + VERTICAL_GAP),
        };
      });
      offsetY += rows * NODE_HEIGHT + Math.max(0, rows - 1) * VERTICAL_GAP + 70;
    }
    rankOffsetX += rankWidth + 110;
  }
  return positions;
}

function stronglyConnectedComponents(
  nodes: string[],
  adjacency: Map<string, string[]>,
): string[][] {
  let nextIndex = 0;
  const indexByNode = new Map<string, number>();
  const lowLink = new Map<string, number>();
  const stack: string[] = [];
  const onStack = new Set<string>();
  const components: string[][] = [];

  const visit = (node: string) => {
    indexByNode.set(node, nextIndex);
    lowLink.set(node, nextIndex);
    nextIndex += 1;
    stack.push(node);
    onStack.add(node);
    for (const target of adjacency.get(node) ?? []) {
      if (!indexByNode.has(target)) {
        visit(target);
        lowLink.set(node, Math.min(lowLink.get(node)!, lowLink.get(target)!));
      } else if (onStack.has(target)) {
        lowLink.set(
          node,
          Math.min(lowLink.get(node)!, indexByNode.get(target)!),
        );
      }
    }
    if (lowLink.get(node) !== indexByNode.get(node)) return;
    const component: string[] = [];
    while (stack.length > 0) {
      const member = stack.pop()!;
      onStack.delete(member);
      component.push(member);
      if (member === node) break;
    }
    components.push(component.sort((left, right) => left.localeCompare(right)));
  };

  for (const node of nodes) if (!indexByNode.has(node)) visit(node);
  return components.sort((left, right) => left[0].localeCompare(right[0]));
}

function compareComponents(left: Component, right: Component): number {
  return left.nodes[0].localeCompare(right.nodes[0]);
}
