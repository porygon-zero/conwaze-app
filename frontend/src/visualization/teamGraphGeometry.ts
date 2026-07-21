export const MIN_TEAM_NODE_DIAMETER = 100;
export const MAX_TEAM_NODE_DIAMETER = 220;

export function teamNodeDiameter(applicationCount: number): number {
  const proportionalDiameter =
    MIN_TEAM_NODE_DIAMETER * Math.sqrt(Math.max(1, applicationCount));
  return Math.min(MAX_TEAM_NODE_DIAMETER, proportionalDiameter);
}

export function aggregatedEdgeWidth(dependencyCount: number): number {
  const width = 3 + 2 * Math.sqrt(Math.max(0, dependencyCount - 1));
  return Math.min(14, width);
}
