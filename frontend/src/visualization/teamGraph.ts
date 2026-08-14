import type { ElementDefinition } from 'cytoscape';
import { PROTOCOLS, type Protocol } from '../domain/model';
import type { GraphProjectionInput } from './arrangementProjection';
import {
  teamLegend,
  type GraphFilters,
  type TeamLegendItem,
} from './applicationGraph';
import { parallelRouteOffset } from './edgeRouting';
import { aggregatedEdgeWidth, teamNodeDiameter } from './teamGraphGeometry';

export interface ProtocolCount {
  protocol: Protocol;
  count: number;
}

export interface TeamNodeData {
  id: string;
  label: string;
  team: string;
  applications: string[];
  applicationCount: number;
  inbound: number;
  outbound: number;
  internal: number;
  color: string;
  diameter: number;
}

export interface AggregatedTeamEdgeData {
  id: string;
  label: string;
  source: string;
  target: string;
  sourceTeam: string;
  targetTeam: string;
  dependencyCount: number;
  protocols: ProtocolCount[];
  sourceColor: string;
  targetColor: string;
  width: number;
  parallelIndex: number;
  routeWeights: number[];
  routeDistances: number[];
}

export interface TeamGraphProjection {
  elements: ElementDefinition[];
  legend: TeamLegendItem[];
}

interface MutableTeamMetrics {
  applications: string[];
  inbound: number;
  outbound: number;
  internal: number;
}

interface MutableAggregatedEdge {
  sourceTeam: string;
  targetTeam: string;
  dependencyCount: number;
  protocolCounts: Map<Protocol, number>;
}

const teamNodeId = (team: string) => `team:${team}`;
const teamEdgeId = (source: string, target: string) =>
  `team-edge:${JSON.stringify([source, target])}`;
const directedKey = (source: string, target: string) =>
  JSON.stringify([source, target]);

export function projectTeamGraph(
  input: GraphProjectionInput,
  filters: GraphFilters = { teams: [], protocols: [] },
): TeamGraphProjection {
  const completeLegend = teamLegend(input);
  const selectedTeams = new Set(filters.teams);
  const selectedProtocols = new Set(filters.protocols);
  const colorByTeam = new Map(
    completeLegend.map((item) => [item.name, item.color]),
  );
  const teamByApplication = new Map(
    input.assignments.map((assignment) => [
      assignment.application,
      assignment.team,
    ]),
  );
  const dependencies = [...input.dependencies]
    .filter((dependency) => {
      const sourceTeam = teamByApplication.get(dependency.source) ?? '';
      const targetTeam = teamByApplication.get(dependency.target) ?? '';
      return (
        (selectedTeams.size === 0 ||
          (selectedTeams.has(sourceTeam) && selectedTeams.has(targetTeam))) &&
        (selectedProtocols.size === 0 ||
          selectedProtocols.has(dependency.protocol))
      );
    })
    .sort((left, right) => left.id.localeCompare(right.id));
  const protocolTeams = new Set(
    dependencies.flatMap((dependency) => {
      const sourceTeam = teamByApplication.get(dependency.source) ?? '';
      const targetTeam = teamByApplication.get(dependency.target) ?? '';
      return sourceTeam === targetTeam ? [] : [sourceTeam, targetTeam];
    }),
  );
  const legend = completeLegend.filter(
    (item) =>
      (selectedTeams.size === 0 || selectedTeams.has(item.name)) &&
      (selectedProtocols.size === 0 || protocolTeams.has(item.name)),
  );
  const metricsByTeam = new Map<string, MutableTeamMetrics>(
    legend.map((item) => [
      item.name,
      { applications: [], inbound: 0, outbound: 0, internal: 0 },
    ]),
  );

  for (const application of input.applications) {
    const team = teamByApplication.get(application.name) ?? '';
    metricsByTeam.get(team)?.applications.push(application.name);
  }
  for (const metrics of metricsByTeam.values()) {
    metrics.applications.sort((left, right) => left.localeCompare(right));
  }

  const aggregatedByDirection = new Map<string, MutableAggregatedEdge>();
  for (const dependency of dependencies) {
    const sourceTeam = teamByApplication.get(dependency.source) ?? '';
    const targetTeam = teamByApplication.get(dependency.target) ?? '';
    if (sourceTeam === targetTeam) {
      const metrics = metricsByTeam.get(sourceTeam);
      if (metrics) metrics.internal += 1;
      continue;
    }

    const sourceMetrics = metricsByTeam.get(sourceTeam);
    const targetMetrics = metricsByTeam.get(targetTeam);
    if (sourceMetrics) sourceMetrics.outbound += 1;
    if (targetMetrics) targetMetrics.inbound += 1;

    const key = directedKey(sourceTeam, targetTeam);
    const edge = aggregatedByDirection.get(key) ?? {
      sourceTeam,
      targetTeam,
      dependencyCount: 0,
      protocolCounts: new Map<Protocol, number>(),
    };
    edge.dependencyCount += 1;
    edge.protocolCounts.set(
      dependency.protocol,
      (edge.protocolCounts.get(dependency.protocol) ?? 0) + 1,
    );
    aggregatedByDirection.set(key, edge);
  }

  const nodes: ElementDefinition[] = legend.map((item) => {
    const metrics = metricsByTeam.get(item.name) ?? {
      applications: [],
      inbound: 0,
      outbound: 0,
      internal: 0,
    };
    const applicationCount = metrics.applications.length;
    const data: TeamNodeData = {
      id: teamNodeId(item.name),
      label: `${item.name}\n${applicationCount} ${applicationCount === 1 ? 'app' : 'apps'}`,
      team: item.name,
      applications: metrics.applications,
      applicationCount,
      inbound: metrics.inbound,
      outbound: metrics.outbound,
      internal: metrics.internal,
      color: item.color,
      diameter: teamNodeDiameter(applicationCount),
    };
    return { group: 'nodes', data };
  });

  const sortedAggregates = [...aggregatedByDirection.values()].sort(
    (left, right) =>
      left.sourceTeam.localeCompare(right.sourceTeam) ||
      left.targetTeam.localeCompare(right.targetTeam),
  );
  const edges: ElementDefinition[] = sortedAggregates.map((aggregate) => {
    const reciprocal = aggregatedByDirection.has(
      directedKey(aggregate.targetTeam, aggregate.sourceTeam),
    );
    const parallelIndex = reciprocal ? 1 : 0;
    const data: AggregatedTeamEdgeData = {
      id: teamEdgeId(aggregate.sourceTeam, aggregate.targetTeam),
      label: `${aggregate.sourceTeam} → ${aggregate.targetTeam}`,
      source: teamNodeId(aggregate.sourceTeam),
      target: teamNodeId(aggregate.targetTeam),
      sourceTeam: aggregate.sourceTeam,
      targetTeam: aggregate.targetTeam,
      dependencyCount: aggregate.dependencyCount,
      protocols: PROTOCOLS.flatMap((protocol) => {
        const count = aggregate.protocolCounts.get(protocol);
        return count ? [{ protocol, count }] : [];
      }),
      // Deliberately reversed: target color at source, source color at arrowhead.
      sourceColor: colorByTeam.get(aggregate.targetTeam) ?? '#64748b',
      targetColor: colorByTeam.get(aggregate.sourceTeam) ?? '#64748b',
      width: aggregatedEdgeWidth(aggregate.dependencyCount),
      parallelIndex,
      routeWeights: [0.5],
      routeDistances: [parallelRouteOffset(parallelIndex)],
    };
    return { group: 'edges', data };
  });

  return { elements: [...nodes, ...edges], legend };
}
