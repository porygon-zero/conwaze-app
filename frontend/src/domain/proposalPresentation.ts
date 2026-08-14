import type { Assignment, LandscapeDocument, Team } from './model';

export interface ProposalComparison {
  asIsCrossTeamDependencyCount: number;
  toBeCrossTeamDependencyCount: number;
  change: number;
  signedChange: string;
  changeDescription: string;
}

export interface ProposalMembership {
  team: string;
  applications: string[];
}

export function proposalComparison(
  asIsCrossTeamDependencyCount: number,
  toBeCrossTeamDependencyCount: number,
): ProposalComparison {
  const change = toBeCrossTeamDependencyCount - asIsCrossTeamDependencyCount;
  if (change === 0) {
    return {
      asIsCrossTeamDependencyCount,
      toBeCrossTeamDependencyCount,
      change,
      signedChange: '0',
      changeDescription: `No cross-team dependency change (${asIsCrossTeamDependencyCount === 0 ? 'percentage change: Not applicable' : '0% change'})`,
    };
  }
  const magnitude = Math.abs(change);
  const direction = change < 0 ? 'fewer' : 'more';
  const percentage =
    asIsCrossTeamDependencyCount === 0
      ? 'percentage change: Not applicable'
      : `${Math.abs((change / asIsCrossTeamDependencyCount) * 100)}% ${change < 0 ? 'reduction' : 'increase'}`;

  return {
    asIsCrossTeamDependencyCount,
    toBeCrossTeamDependencyCount,
    change,
    signedChange: change < 0 ? `−${magnitude}` : `+${magnitude}`,
    changeDescription: `${magnitude} ${direction} cross-team dependencies (${percentage})`,
  };
}

export function proposalMemberships(
  teams: Team[],
  assignments: Assignment[],
): ProposalMembership[] {
  return [...teams]
    .sort((left, right) => left.name.localeCompare(right.name))
    .map(({ name: team }) => ({
      team,
      applications: assignments
        .filter((assignment) => assignment.team === team)
        .map((assignment) => assignment.application)
        .sort((left, right) => left.localeCompare(right)),
    }));
}

export function crossTeamDependencyCount(
  document: LandscapeDocument,
  assignments: Assignment[],
): number {
  const teamByApplication = new Map(
    assignments.map(({ application, team }) => [application, team]),
  );
  return document.landscape.dependencies.filter(
    ({ source, target }) =>
      teamByApplication.get(source) !== teamByApplication.get(target),
  ).length;
}
