import type {
  Application,
  Assignment,
  Dependency,
  LandscapeDocument,
  Team,
} from '../domain/model';

export type GraphArrangement = 'as-is' | 'to-be';

export interface GraphProjectionInput {
  teams: Team[];
  applications: Application[];
  dependencies: Dependency[];
  assignments: Assignment[];
}

export function graphProjectionInput(
  document: LandscapeDocument,
  arrangement: GraphArrangement,
): GraphProjectionInput {
  const selectedArrangement =
    arrangement === 'to-be' && document.toBe ? document.toBe : document.asIs;
  return {
    teams:
      arrangement === 'to-be' && document.toBe
        ? document.toBe.teams
        : document.landscape.teams,
    applications: document.landscape.applications,
    dependencies: document.landscape.dependencies,
    assignments: selectedArrangement.assignments,
  };
}
