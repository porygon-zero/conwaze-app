import type { ElementDefinition } from 'cytoscape';
import type { LandscapeDocument } from '../domain/model';
import { parallelRouteOffset } from './edgeRouting';
import { APPLICATION_NODE_DIAMETER } from './graphGeometry';

const TEAM_COLORS = [
  '#2563eb',
  '#dc2626',
  '#059669',
  '#7c3aed',
  '#d97706',
  '#0891b2',
  '#db2777',
  '#4f46e5',
  '#65a30d',
  '#c2410c',
  '#0f766e',
  '#9333ea',
  '#be123c',
  '#0369a1',
  '#15803d',
  '#a16207',
  '#6d28d9',
  '#b91c1c',
  '#047857',
  '#4338ca',
] as const;

export interface TeamLegendItem {
  name: string;
  color: string;
}

export interface ApplicationNodeData {
  id: string;
  label: string;
  team: string;
  description: string;
  inbound: number;
  outbound: number;
  color: string;
  diameter: number;
}

export interface DependencyEdgeData {
  id: string;
  label: string;
  source: string;
  target: string;
  protocol: string;
  description: string;
  frequency: string;
  sourceColor: string;
  targetColor: string;
  parallelIndex: number;
  routeWeights?: number[];
  routeDistances?: number[];
}

export interface ApplicationGraphProjection {
  elements: ElementDefinition[];
  legend: TeamLegendItem[];
}

export function teamLegend(document: LandscapeDocument): TeamLegendItem[] {
  return [...document.landscape.teams]
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((team, index) => ({
      name: team.name,
      color: TEAM_COLORS[index % TEAM_COLORS.length],
    }));
}

export function projectApplicationGraph(
  document: LandscapeDocument,
): ApplicationGraphProjection {
  const legend = teamLegend(document);
  const colorByTeam = new Map(legend.map((item) => [item.name, item.color]));
  const dependencies = [...document.landscape.dependencies].sort(
    (left, right) => left.id.localeCompare(right.id),
  );
  const teamByApplication = new Map(
    document.asIs.assignments.map((assignment) => [
      assignment.application,
      assignment.team,
    ]),
  );
  const inboundByApplication = new Map<string, number>();
  const outboundByApplication = new Map<string, number>();
  for (const dependency of dependencies) {
    inboundByApplication.set(
      dependency.target,
      (inboundByApplication.get(dependency.target) ?? 0) + 1,
    );
    outboundByApplication.set(
      dependency.source,
      (outboundByApplication.get(dependency.source) ?? 0) + 1,
    );
  }
  const parallelCounts = new Map<string, number>();

  const nodes: ElementDefinition[] = [...document.landscape.applications]
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((application) => {
      const team = teamByApplication.get(application.name) ?? '';
      const data: ApplicationNodeData = {
        id: application.name,
        label: application.name,
        team,
        description: application.description ?? '',
        inbound: inboundByApplication.get(application.name) ?? 0,
        outbound: outboundByApplication.get(application.name) ?? 0,
        color: colorByTeam.get(team) ?? '#64748b',
        diameter: APPLICATION_NODE_DIAMETER,
      };
      return { group: 'nodes', data };
    });

  const edges: ElementDefinition[] = dependencies.map((dependency) => {
    const parallelKey = `${dependency.source}\u0000${dependency.target}`;
    const parallelIndex = parallelCounts.get(parallelKey) ?? 0;
    parallelCounts.set(parallelKey, parallelIndex + 1);
    const sourceTeam = teamByApplication.get(dependency.source) ?? '';
    const targetTeam = teamByApplication.get(dependency.target) ?? '';
    const data: DependencyEdgeData = {
      id: dependency.id,
      label: dependency.name,
      source: dependency.source,
      target: dependency.target,
      protocol: dependency.protocol,
      description: dependency.description ?? '',
      frequency: dependency.frequency
        ? `${dependency.frequency.value} per ${dependency.frequency.unit}`
        : '',
      // Deliberately reversed: target color at source, source color at arrowhead.
      sourceColor: colorByTeam.get(targetTeam) ?? '#64748b',
      targetColor: colorByTeam.get(sourceTeam) ?? '#64748b',
      parallelIndex,
      routeWeights: [0.5],
      routeDistances: [parallelRouteOffset(parallelIndex)],
    };
    return { group: 'edges', data };
  });

  return { elements: [...nodes, ...edges], legend };
}
