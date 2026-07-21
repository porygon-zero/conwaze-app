import { describe, expect, it } from 'vitest';
import {
  aggregatedEdgeWidth,
  MAX_TEAM_NODE_DIAMETER,
  MIN_TEAM_NODE_DIAMETER,
  teamNodeDiameter,
} from './teamGraphGeometry';

describe('team graph geometry', () => {
  it('keeps empty teams readable and scales unclamped circle area with app count', () => {
    expect(teamNodeDiameter(0)).toBe(MIN_TEAM_NODE_DIAMETER);
    expect(teamNodeDiameter(1)).toBe(MIN_TEAM_NODE_DIAMETER);
    expect(teamNodeDiameter(4) ** 2).toBeCloseTo(teamNodeDiameter(1) ** 2 * 4);
    expect(teamNodeDiameter(10_000)).toBe(MAX_TEAM_NODE_DIAMETER);
  });

  it('uses a bounded monotonic edge-width scale', () => {
    const widths = [1, 2, 5, 20, 10_000].map(aggregatedEdgeWidth);
    expect(widths).toEqual([...widths].sort((left, right) => left - right));
    expect(widths[0]).toBeGreaterThanOrEqual(3);
    expect(widths.at(-1)).toBeLessThanOrEqual(14);
  });
});
