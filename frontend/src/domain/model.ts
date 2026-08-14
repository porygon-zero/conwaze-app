export const PROTOCOLS = [
  'HTTP/REST',
  'GraphQL/HTTP',
  'gRPC',
  'SOAP/HTTP',
  'WebSocket',
  'AMQP',
  'Kafka',
  'MQTT',
  'Database',
  'File transfer',
  'SMTP/email',
  'Other/unknown',
] as const;

export const FREQUENCY_UNITS = [
  'second',
  'minute',
  'hour',
  'day',
  'week',
  'month',
] as const;

export function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10).join('')}`;
}

export type Protocol = (typeof PROTOCOLS)[number];
export type FrequencyUnit = (typeof FREQUENCY_UNITS)[number];

export interface Team {
  name: string;
}

export interface Application {
  name: string;
  description?: string;
}

export interface Frequency {
  value: number;
  unit: FrequencyUnit;
}

export interface Dependency {
  id: string;
  name: string;
  source: string;
  target: string;
  protocol: Protocol;
  description?: string;
  frequency?: Frequency;
}

export interface Assignment {
  application: string;
  team: string;
}

export interface Arrangement {
  assignments: Assignment[];
}

export interface ProposedArrangement extends Arrangement {
  teams: Team[];
}

export interface OptimizationMetadata {
  teamCount: number;
  minimumTeamSize: number;
  maximumTeamSize: number;
  status: 'preliminary' | 'best-known' | 'cancelled' | 'optimal';
  crossTeamDependencyCount?: number;
  proposalRevision?: string;
  landscapeFingerprint?: string;
  createdAt?: string;
  algorithm?: { name: string; version: string };
  schemaVersion?: 1;
  teamSizeSquaredSum?: number;
  assignmentVector?: number[];
}

export interface ProposalConstraints {
  teamCount: number;
  minimumTeamSize: number;
  maximumTeamSize: number;
}

export interface PreliminaryProposal {
  proposalRevision: string;
  landscapeFingerprint: string;
  createdAt: string;
  algorithm: { name: string; version: string };
  schemaVersion: 1;
  constraints: ProposalConstraints;
  status: 'preliminary';
  teams: Team[];
  assignments: Assignment[];
  objective: {
    crossTeamDependencyCount: number;
    teamSizeSquaredSum: number;
    assignmentVector: number[];
  };
}

export interface LandscapeDocument {
  schemaVersion: 1;
  landscape: {
    teams: Team[];
    applications: Application[];
    dependencies: Dependency[];
  };
  asIs: Arrangement;
  toBe: ProposedArrangement | null;
  optimization: OptimizationMetadata | null;
}

export function emptyLandscape(): LandscapeDocument {
  return {
    schemaVersion: 1,
    landscape: { teams: [], applications: [], dependencies: [] },
    asIs: { assignments: [] },
    toBe: null,
    optimization: null,
  };
}

export function canonicalize(document: LandscapeDocument): LandscapeDocument {
  return {
    ...document,
    landscape: {
      teams: [...document.landscape.teams].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
      applications: [...document.landscape.applications].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
      dependencies: [...document.landscape.dependencies].sort((a, b) =>
        a.id.localeCompare(b.id),
      ),
    },
    asIs: {
      assignments: [...document.asIs.assignments].sort((a, b) =>
        a.application.localeCompare(b.application),
      ),
    },
  };
}

export function semanticFingerprint(document: LandscapeDocument): string {
  return JSON.stringify(canonicalize(document));
}

export function teamFor(
  document: LandscapeDocument,
  application: string,
): string {
  return (
    document.asIs.assignments.find((item) => item.application === application)
      ?.team ?? ''
  );
}
