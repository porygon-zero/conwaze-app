import type { ProposalConstraints } from './model';

export function proposalConstraintsAreFeasible(
  applicationCount: number,
  constraints: ProposalConstraints,
): boolean {
  return (
    Object.values(constraints).every(Number.isInteger) &&
    constraints.teamCount > 0 &&
    constraints.minimumTeamSize > 0 &&
    constraints.maximumTeamSize >= constraints.minimumTeamSize &&
    constraints.teamCount * constraints.minimumTeamSize <= applicationCount &&
    constraints.teamCount * constraints.maximumTeamSize >= applicationCount
  );
}
