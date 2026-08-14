import { describe, expect, it } from 'vitest';
import { PROTOCOLS, type LandscapeDocument } from '../domain/model';
import { graphProjectionInput } from './arrangementProjection';
import {
  projectTeamGraph,
  type AggregatedTeamEdgeData,
  type TeamNodeData,
} from './teamGraph';

const landscape: LandscapeDocument = {
  schemaVersion: 1,
  landscape: {
    teams: [{ name: 'Platform' }, { name: 'Commerce' }, { name: 'Empty' }],
    applications: [
      { name: 'Catalog' },
      { name: 'Checkout' },
      { name: 'Events' },
    ],
    dependencies: [
      {
        id: 'internal',
        name: 'Read catalog',
        source: 'Checkout',
        target: 'Catalog',
        protocol: 'HTTP/REST',
      },
      {
        id: 'outbound-rest',
        name: 'Publish event',
        source: 'Checkout',
        target: 'Events',
        protocol: 'HTTP/REST',
      },
      {
        id: 'outbound-kafka',
        name: 'Publish audit',
        source: 'Catalog',
        target: 'Events',
        protocol: 'Kafka',
      },
      {
        id: 'reciprocal',
        name: 'Invalidate catalog',
        source: 'Events',
        target: 'Catalog',
        protocol: 'AMQP',
      },
    ],
  },
  asIs: {
    assignments: [
      { application: 'Catalog', team: 'Commerce' },
      { application: 'Checkout', team: 'Commerce' },
      { application: 'Events', team: 'Platform' },
    ],
  },
  toBe: null,
  optimization: null,
};
const projectionInput = graphProjectionInput(landscape, 'as-is');

function node(projection: ReturnType<typeof projectTeamGraph>, id: string) {
  return projection.elements.find(
    (element) => element.group === 'nodes' && element.data.id === id,
  )?.data as unknown as TeamNodeData;
}

function edges(projection: ReturnType<typeof projectTeamGraph>) {
  return projection.elements
    .filter((element) => element.group === 'edges')
    .map((element) => element.data as unknown as AggregatedTeamEdgeData);
}

describe('AS-IS team graph projection', () => {
  it('includes empty teams and counts internal and cross-team communication', () => {
    const projection = projectTeamGraph(projectionInput);

    expect(node(projection, 'team:Commerce')).toMatchObject({
      label: 'Commerce\n2 apps',
      applications: ['Catalog', 'Checkout'],
      applicationCount: 2,
      inbound: 1,
      outbound: 2,
      internal: 1,
    });
    expect(node(projection, 'team:Platform')).toMatchObject({
      label: 'Platform\n1 app',
      applications: ['Events'],
      inbound: 2,
      outbound: 1,
      internal: 0,
    });
    expect(node(projection, 'team:Empty')).toMatchObject({
      label: 'Empty\n0 apps',
      applications: [],
      applicationCount: 0,
      inbound: 0,
      outbound: 0,
      internal: 0,
    });
  });

  it('aggregates parallel records by direction and keeps reciprocal directions separate', () => {
    const projectedEdges = edges(projectTeamGraph(projectionInput));

    expect(projectedEdges).toHaveLength(2);
    expect(projectedEdges[0]).toMatchObject({
      source: 'team:Commerce',
      target: 'team:Platform',
      sourceTeam: 'Commerce',
      targetTeam: 'Platform',
      dependencyCount: 2,
      protocols: [
        { protocol: 'HTTP/REST', count: 1 },
        { protocol: 'Kafka', count: 1 },
      ],
    });
    expect(projectedEdges[1]).toMatchObject({
      source: 'team:Platform',
      target: 'team:Commerce',
      dependencyCount: 1,
      protocols: [{ protocol: 'AMQP', count: 1 }],
    });
    expect(projectedEdges.map((edge) => edge.routeDistances)).toEqual([
      [18],
      [18],
    ]);
    expect(projectedEdges[0].protocols.map((item) => item.protocol)).toEqual(
      PROTOCOLS.filter((protocol) => ['HTTP/REST', 'Kafka'].includes(protocol)),
    );
  });

  it('is deterministic for reordered canonical input', () => {
    const first = projectTeamGraph(projectionInput);
    const second = projectTeamGraph(
      graphProjectionInput(
        {
          ...landscape,
          landscape: {
            teams: [...landscape.landscape.teams].reverse(),
            applications: [...landscape.landscape.applications].reverse(),
            dependencies: [...landscape.landscape.dependencies].reverse(),
          },
          asIs: { assignments: [...landscape.asIs.assignments].reverse() },
        },
        'as-is',
      ),
    );

    expect(second).toEqual(first);
  });

  it('recalculates aggregation from the selected protocols and teams', () => {
    const protocolFiltered = projectTeamGraph(projectionInput, {
      teams: [],
      protocols: ['Kafka'],
    });
    expect(edges(protocolFiltered)).toMatchObject([
      {
        sourceTeam: 'Commerce',
        targetTeam: 'Platform',
        dependencyCount: 1,
        protocols: [{ protocol: 'Kafka', count: 1 }],
      },
    ]);
    expect(
      protocolFiltered.elements
        .filter((element) => element.group === 'nodes')
        .map((element) => element.data.team),
    ).toEqual(['Commerce', 'Platform']);

    const teamFiltered = projectTeamGraph(projectionInput, {
      teams: ['Commerce'],
      protocols: [],
    });
    expect(
      teamFiltered.elements
        .filter((element) => element.group === 'nodes')
        .map((element) => element.data.team),
    ).toEqual(['Commerce']);
    expect(edges(teamFiltered)).toEqual([]);
    expect(node(teamFiltered, 'team:Commerce')).toMatchObject({
      inbound: 0,
      outbound: 0,
      internal: 1,
    });
  });

  it('omits teams connected only by matching internal dependencies', () => {
    const projection = projectTeamGraph(projectionInput, {
      teams: ['Commerce'],
      protocols: ['HTTP/REST'],
    });

    expect(projection.elements).toEqual([]);
  });
});
