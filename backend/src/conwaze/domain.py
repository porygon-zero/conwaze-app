from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class ValidationIssue:
    code: str
    path: str
    message: str

    def as_dict(self) -> dict[str, str]:
        return {"code": self.code, "path": self.path, "message": self.message}


def _duplicates(values: list[str]) -> set[str]:
    seen: set[str] = set()
    duplicates: set[str] = set()
    for value in values:
        if value in seen:
            duplicates.add(value)
        seen.add(value)
    return duplicates


def validate_landscape(document: dict[str, Any]) -> list[ValidationIssue]:
    """Validate cross-field Landscape Modelling invariants after schema validation."""
    issues: list[ValidationIssue] = []
    landscape = document["landscape"]
    teams = [item["name"] for item in landscape["teams"]]
    applications = [item["name"] for item in landscape["applications"]]

    for duplicate in sorted(_duplicates(teams)):
        issues.append(
            ValidationIssue(
                "duplicate_team", "/landscape/teams", f"Team name '{duplicate}' is not unique."
            )
        )
    for duplicate in sorted(_duplicates(applications)):
        issues.append(
            ValidationIssue(
                "duplicate_application",
                "/landscape/applications",
                f"Application name '{duplicate}' is not unique.",
            )
        )

    team_names = set(teams)
    application_names = set(applications)
    dependency_ids: list[str] = []
    for index, dependency in enumerate(landscape["dependencies"]):
        dependency_ids.append(dependency["id"])
        source = dependency["source"]
        target = dependency["target"]
        if source not in application_names:
            issues.append(
                ValidationIssue(
                    "unknown_source",
                    f"/landscape/dependencies/{index}/source",
                    f"Unknown source application '{source}'.",
                )
            )
        if target not in application_names:
            issues.append(
                ValidationIssue(
                    "unknown_target",
                    f"/landscape/dependencies/{index}/target",
                    f"Unknown target application '{target}'.",
                )
            )
        if source == target:
            issues.append(
                ValidationIssue(
                    "self_dependency",
                    f"/landscape/dependencies/{index}/target",
                    "An application cannot depend on itself.",
                )
            )
    for duplicate in sorted(_duplicates(dependency_ids)):
        issues.append(
            ValidationIssue(
                "duplicate_dependency_id",
                "/landscape/dependencies",
                f"Dependency ID '{duplicate}' is not unique.",
            )
        )

    issues.extend(_validate_arrangement(document["asIs"], application_names, team_names, "/asIs"))
    to_be = document.get("toBe")
    if to_be is not None:
        proposed_team_names = {team["name"] for team in to_be["teams"]}
        if len(proposed_team_names) != len(to_be["teams"]):
            issues.append(
                ValidationIssue(
                    "duplicate_proposed_team", "/toBe/teams", "Proposed team names must be unique."
                )
            )
        issues.extend(_validate_arrangement(to_be, application_names, proposed_team_names, "/toBe"))

    optimization = document.get("optimization")
    if optimization is not None:
        if to_be is None:
            issues.append(
                ValidationIssue(
                    "optimization_without_to_be",
                    "/optimization",
                    "Optimization metadata requires a TO-BE arrangement.",
                )
            )
        if optimization["minimumTeamSize"] > optimization["maximumTeamSize"]:
            issues.append(
                ValidationIssue(
                    "invalid_team_size_range",
                    "/optimization/minimumTeamSize",
                    "Minimum team size cannot exceed maximum team size.",
                )
            )
    return issues


def _validate_arrangement(
    arrangement: dict[str, Any],
    application_names: set[str],
    team_names: set[str],
    path: str,
) -> list[ValidationIssue]:
    issues: list[ValidationIssue] = []
    assigned: list[str] = []
    for index, assignment in enumerate(arrangement["assignments"]):
        application = assignment["application"]
        team = assignment["team"]
        assigned.append(application)
        if application not in application_names:
            issues.append(
                ValidationIssue(
                    "unknown_assignment_application",
                    f"{path}/assignments/{index}/application",
                    f"Unknown application '{application}'.",
                )
            )
        if team not in team_names:
            issues.append(
                ValidationIssue(
                    "unknown_assignment_team",
                    f"{path}/assignments/{index}/team",
                    f"Unknown team '{team}'.",
                )
            )
    for duplicate in sorted(_duplicates(assigned)):
        issues.append(
            ValidationIssue(
                "duplicate_assignment",
                f"{path}/assignments",
                f"Application '{duplicate}' is assigned more than once.",
            )
        )
    missing = sorted(application_names - set(assigned))
    for application in missing:
        issues.append(
            ValidationIssue(
                "missing_assignment",
                f"{path}/assignments",
                f"Application '{application}' must be assigned exactly once.",
            )
        )
    return issues
