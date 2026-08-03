import type { LandscapeDocument, ProposalConstraints } from './model';

export function defaultProposalConstraints(
  document: LandscapeDocument,
): ProposalConstraints {
  const applicationCount = document.landscape.applications.length;
  if (applicationCount === 0)
    return { teamCount: 0, minimumTeamSize: 1, maximumTeamSize: 1 };
  if (document.landscape.teams.length === 0)
    return {
      teamCount: Math.min(2, applicationCount),
      minimumTeamSize: 1,
      maximumTeamSize: applicationCount,
    };

  const teamCount = Math.min(document.landscape.teams.length, applicationCount);
  const sizes = document.landscape.teams.map(
    (team) =>
      document.asIs.assignments.filter(
        (assignment) => assignment.team === team.name,
      ).length,
  );
  return {
    teamCount,
    minimumTeamSize: Math.max(1, Math.min(...sizes)),
    maximumTeamSize: Math.max(
      Math.max(...sizes),
      Math.ceil(applicationCount / teamCount),
    ),
  };
}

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
