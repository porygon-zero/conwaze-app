import type { Application, Dependency, LandscapeDocument, Team } from './model';

export class DomainError extends Error {}

function requiredName(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new DomainError(`${label} is required.`);
  return trimmed;
}

function withoutToBe(document: LandscapeDocument): LandscapeDocument {
  return { ...document, toBe: null, optimization: null };
}

export function addTeam(
  document: LandscapeDocument,
  name: string,
): LandscapeDocument {
  const validName = requiredName(name, 'Team name');
  if (document.landscape.teams.some((team) => team.name === validName)) {
    throw new DomainError(`Team '${validName}' already exists.`);
  }
  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      teams: [...document.landscape.teams, { name: validName }],
    },
  });
}

export function renameTeam(
  document: LandscapeDocument,
  oldName: string,
  newName: string,
): LandscapeDocument {
  const validName = requiredName(newName, 'Team name');
  if (
    oldName !== validName &&
    document.landscape.teams.some((team) => team.name === validName)
  ) {
    throw new DomainError(`Team '${validName}' already exists.`);
  }
  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      teams: document.landscape.teams.map((team) =>
        team.name === oldName ? { name: validName } : team,
      ),
    },
    asIs: {
      assignments: document.asIs.assignments.map((item) =>
        item.team === oldName ? { ...item, team: validName } : item,
      ),
    },
  });
}

export function deleteTeam(
  document: LandscapeDocument,
  name: string,
): LandscapeDocument {
  if (document.asIs.assignments.some((item) => item.team === name)) {
    throw new DomainError(
      `Team '${name}' still owns applications. Reassign them before deleting it.`,
    );
  }
  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      teams: document.landscape.teams.filter((team) => team.name !== name),
    },
  });
}

export function saveApplication(
  document: LandscapeDocument,
  previousName: string | null,
  application: Application,
  team: string,
): LandscapeDocument {
  const name = requiredName(application.name, 'Application name');
  if (!document.landscape.teams.some((candidate) => candidate.name === team)) {
    throw new DomainError('Choose an existing owning team.');
  }
  if (
    name !== previousName &&
    document.landscape.applications.some((candidate) => candidate.name === name)
  ) {
    throw new DomainError(`Application '${name}' already exists.`);
  }
  const normalized: Application = { name };
  if (application.description?.trim())
    normalized.description = application.description.trim();

  if (previousName === null) {
    return withoutToBe({
      ...document,
      landscape: {
        ...document.landscape,
        applications: [...document.landscape.applications, normalized],
      },
      asIs: {
        assignments: [
          ...document.asIs.assignments,
          { application: name, team },
        ],
      },
    });
  }

  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      applications: document.landscape.applications.map((candidate) =>
        candidate.name === previousName ? normalized : candidate,
      ),
      dependencies: document.landscape.dependencies.map((dependency) => ({
        ...dependency,
        source: dependency.source === previousName ? name : dependency.source,
        target: dependency.target === previousName ? name : dependency.target,
      })),
    },
    asIs: {
      assignments: document.asIs.assignments.map((item) =>
        item.application === previousName ? { application: name, team } : item,
      ),
    },
  });
}

export function deleteApplication(
  document: LandscapeDocument,
  name: string,
): LandscapeDocument {
  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      applications: document.landscape.applications.filter(
        (application) => application.name !== name,
      ),
      dependencies: document.landscape.dependencies.filter(
        (dependency) =>
          dependency.source !== name && dependency.target !== name,
      ),
    },
    asIs: {
      assignments: document.asIs.assignments.filter(
        (item) => item.application !== name,
      ),
    },
  });
}

export function saveDependency(
  document: LandscapeDocument,
  previousId: string | null,
  dependency: Dependency,
): LandscapeDocument {
  const name = requiredName(dependency.name, 'Dependency name');
  if (dependency.source === dependency.target) {
    throw new DomainError('An application cannot depend on itself.');
  }
  const applicationNames = new Set(
    document.landscape.applications.map((item) => item.name),
  );
  if (
    !applicationNames.has(dependency.source) ||
    !applicationNames.has(dependency.target)
  ) {
    throw new DomainError('Choose existing source and target applications.');
  }
  if (dependency.frequency && !(dependency.frequency.value > 0)) {
    throw new DomainError('Frequency must be greater than zero.');
  }
  const normalized: Dependency = { ...dependency, name };
  if (!dependency.description?.trim()) delete normalized.description;
  if (!dependency.frequency) delete normalized.frequency;
  if (previousId === null) {
    return withoutToBe({
      ...document,
      landscape: {
        ...document.landscape,
        dependencies: [...document.landscape.dependencies, normalized],
      },
    });
  }
  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      dependencies: document.landscape.dependencies.map((candidate) =>
        candidate.id === previousId ? normalized : candidate,
      ),
    },
  });
}

export function deleteDependency(
  document: LandscapeDocument,
  id: string,
): LandscapeDocument {
  return withoutToBe({
    ...document,
    landscape: {
      ...document.landscape,
      dependencies: document.landscape.dependencies.filter(
        (dependency) => dependency.id !== id,
      ),
    },
  });
}

export function ownedApplicationCount(
  document: LandscapeDocument,
  team: Team,
): number {
  return document.asIs.assignments.filter(
    (assignment) => assignment.team === team.name,
  ).length;
}
