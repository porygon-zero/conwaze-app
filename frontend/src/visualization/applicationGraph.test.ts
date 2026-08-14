import { describe, expect, it } from 'vitest';
import type { LandscapeDocument } from '../domain/model';
import { graphProjectionInput } from './arrangementProjection';
import {
  projectApplicationGraph,
  teamLegend,
  type ApplicationNodeData,
  type DependencyEdgeData,
} from './applicationGraph';

const landscape: LandscapeDocument = {
  schemaVersion: 1,
  landscape: {
    teams: [{ name: 'Blue team' }, { name: 'Red team' }],
    applications: [
      { name: 'A', description: 'Origin' },
      { name: 'B', description: 'Target' },
    ],
    dependencies: [
      {
        id: 'dependency-2',
        name: 'Second queue',
        source: 'A',
        target: 'B',
        protocol: 'AMQP',
      },
      {
        id: 'dependency-1',
        name: 'Submit',
        source: 'A',
        target: 'B',
        protocol: 'HTTP/REST',
        description: 'Payment request',
        frequency: { value: 25, unit: 'minute' },
      },
    ],
  },
  asIs: {
    assignments: [
      { application: 'A', team: 'Blue team' },
      { application: 'B', team: 'Red team' },
    ],
  },
  toBe: null,
  optimization: null,
};
const projectionInput = graphProjectionInput(landscape, 'as-is');

describe('AS-IS application graph projection', () => {
  it('is deterministic for unordered input', () => {
    const first = projectApplicationGraph(projectionInput);
    const second = projectApplicationGraph(
      graphProjectionInput(
        {
          ...landscape,
          landscape: {
            ...landscape.landscape,
            teams: [...landscape.landscape.teams].reverse(),
            applications: [...landscape.landscape.applications].reverse(),
            dependencies: [...landscape.landscape.dependencies].reverse(),
          },
        },
        'as-is',
      ),
    );
    expect(second).toEqual(first);
  });

  it('uses the target color at the source and source color at the arrowhead', () => {
    const projection = projectApplicationGraph(projectionInput);
    const colors = new Map(
      teamLegend(projectionInput).map((team) => [team.name, team.color]),
    );
    const edge = projection.elements.find(
      (element) =>
        element.group === 'edges' && element.data.id === 'dependency-1',
    )?.data as unknown as DependencyEdgeData;
    expect(edge.sourceColor).toBe(colors.get('Red team'));
    expect(edge.targetColor).toBe(colors.get('Blue team'));
    expect(edge.frequency).toBe('25 per minute');
  });

  it('retains parallel dependencies and calculates hover counts', () => {
    const projection = projectApplicationGraph(projectionInput);
    const edges = projection.elements.filter(
      (element) => element.group === 'edges',
    );
    const nodeA = projection.elements.find(
      (element) => element.group === 'nodes' && element.data.id === 'A',
    )?.data as unknown as ApplicationNodeData;
    const nodeB = projection.elements.find(
      (element) => element.group === 'nodes' && element.data.id === 'B',
    )?.data as unknown as ApplicationNodeData;
    expect(edges).toHaveLength(2);
    expect(edges.map((edge) => edge.data.parallelIndex)).toEqual([0, 1]);
    expect(edges.map((edge) => edge.data.routeWeights)).toEqual([[0.5], [0.5]]);
    expect(edges.map((edge) => edge.data.routeDistances)).toEqual([[0], [18]]);
    expect(nodeA).toMatchObject({ team: 'Blue team', inbound: 0, outbound: 2 });
    expect(nodeB).toMatchObject({ team: 'Red team', inbound: 2, outbound: 0 });
  });

  it('filters teams and protocols without changing the canonical document', () => {
    const protocolFiltered = projectApplicationGraph(projectionInput, {
      teams: [],
      protocols: ['AMQP'],
    });
    expect(
      protocolFiltered.elements
        .filter((element) => element.group === 'nodes')
        .map((element) => element.data.id),
    ).toEqual(['A', 'B']);
    expect(
      protocolFiltered.elements
        .filter((element) => element.group === 'edges')
        .map((element) => element.data.id),
    ).toEqual(['dependency-2']);

    const teamFiltered = projectApplicationGraph(projectionInput, {
      teams: ['Blue team'],
      protocols: [],
    });
    expect(teamFiltered.elements.map((element) => element.data.id)).toEqual([
      'A',
    ]);
    expect(landscape.landscape.dependencies).toHaveLength(2);
  });

  it('removes applications disconnected by a protocol filter', () => {
    const projection = projectApplicationGraph(
      graphProjectionInput(
        {
          ...landscape,
          landscape: {
            ...landscape.landscape,
            applications: [
              ...landscape.landscape.applications,
              { name: 'Disconnected' },
            ],
          },
          asIs: {
            assignments: [
              ...landscape.asIs.assignments,
              { application: 'Disconnected', team: 'Blue team' },
            ],
          },
        },
        'as-is',
      ),
      { teams: [], protocols: ['AMQP'] },
    );

    expect(
      projection.elements
        .filter((element) => element.group === 'nodes')
        .map((element) => element.data.id),
    ).toEqual(['A', 'B']);
  });
});
