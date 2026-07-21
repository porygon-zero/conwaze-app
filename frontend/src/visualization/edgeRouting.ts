import { APPLICATION_NODE_RADIUS } from './graphGeometry';

export interface Point {
  x: number;
  y: number;
}

export interface RoutableEdge {
  id: string;
  source: string;
  target: string;
  parallelIndex: number;
}

export interface EdgeRoute extends RoutableEdge {
  weights: number[];
  distances: number[];
  points: Point[];
}

const CLEARANCE = APPLICATION_NODE_RADIUS + 10;
const PARALLEL_SPACING = 18;
const FULL_OBSTACLE_ROUTING_EDGE_LIMIT = 500;

export function planEdgeRoutes(
  positions: Record<string, Point>,
  edges: RoutableEdge[],
  radiusByNode: Record<string, number> = {},
): EdgeRoute[] {
  const avoidObstacles = edges.length <= FULL_OBSTACLE_ROUTING_EDGE_LIMIT;
  return [...edges]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((edge) => planRoute(positions, edge, avoidObstacles, radiusByNode));
}

function planRoute(
  positions: Record<string, Point>,
  edge: RoutableEdge,
  avoidObstacles: boolean,
  radiusByNode: Record<string, number>,
): EdgeRoute {
  const source = positions[edge.source];
  const target = positions[edge.target];
  if (!source || !target || edge.source === edge.target) {
    return { ...edge, weights: [], distances: [], points: [] };
  }

  const parallelOffset = parallelRouteOffset(edge.parallelIndex);
  if (!avoidObstacles) {
    return {
      ...edge,
      weights: [0.5],
      distances: [parallelOffset],
      points: [
        source,
        controlPoint(source, target, 0.5, parallelOffset),
        target,
      ],
    };
  }
  const largestClearance = Math.max(
    CLEARANCE,
    ...Object.values(radiusByNode).map((radius) => radius + 10),
  );
  const candidates = [
    parallelOffset,
    ...Array.from({ length: 24 }, (_, index) => {
      const distance =
        largestClearance + Math.floor(index / 2) * largestClearance;
      return (index % 2 === 0 ? 1 : -1) * distance + parallelOffset;
    }),
  ];
  for (const distance of candidates) {
    const control = controlPoint(source, target, 0.5, distance);
    const route: EdgeRoute = {
      ...edge,
      weights: [0.5],
      distances: [distance],
      points: [source, control, target],
    };
    if (
      !routeIntersectsUnrelatedNode(
        route,
        positions,
        edge.source,
        edge.target,
        radiusByNode,
      )
    ) {
      return route;
    }
  }

  const fallbackDistance = candidates[candidates.length - 1];
  return {
    ...edge,
    weights: [0.5],
    distances: [fallbackDistance],
    points: [
      source,
      controlPoint(source, target, 0.5, fallbackDistance),
      target,
    ],
  };
}

export function routeIntersectsUnrelatedNode(
  route: EdgeRoute,
  positions: Record<string, Point>,
  sourceId = route.source,
  targetId = route.target,
  radiusByNode: Record<string, number> = {},
): boolean {
  if (route.points.length < 2) return false;
  return Object.entries(positions).some(([id, center]) => {
    if (id === sourceId || id === targetId) return false;
    return route.points
      .slice(1)
      .some((point, index) =>
        segmentIntersectsCircle(
          route.points[index],
          point,
          center,
          (radiusByNode[id] ?? APPLICATION_NODE_RADIUS) + 10,
        ),
      );
  });
}

export function parallelRouteOffset(index: number): number {
  if (index === 0) return 0;
  const magnitude = Math.ceil(index / 2) * PARALLEL_SPACING;
  return index % 2 === 1 ? magnitude : -magnitude;
}

function controlPoint(
  source: Point,
  target: Point,
  weight: number,
  distance: number,
): Point {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const length = Math.hypot(dx, dy) || 1;
  return {
    x: source.x + dx * weight - (dy / length) * distance,
    y: source.y + dy * weight + (dx / length) * distance,
  };
}

function segmentIntersectsCircle(
  start: Point,
  end: Point,
  center: Point,
  radius: number,
): boolean {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const projection =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            ((center.x - start.x) * dx + (center.y - start.y) * dy) /
              lengthSquared,
          ),
        );
  const closestX = start.x + projection * dx;
  const closestY = start.y + projection * dy;
  return Math.hypot(center.x - closestX, center.y - closestY) < radius;
}
