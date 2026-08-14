from __future__ import annotations

import hashlib
import json
import random
from datetime import UTC, datetime
from typing import Any
from uuid import uuid4


def validate_constraints(application_count: int, constraints: dict[str, int]) -> None:
    team_count = constraints["teamCount"]
    minimum = constraints["minimumTeamSize"]
    maximum = constraints["maximumTeamSize"]
    if team_count < 1 or minimum < 1 or maximum < minimum:
        raise ValueError("Constraints must be positive and minimum cannot exceed maximum.")
    if not team_count * minimum <= application_count <= team_count * maximum:
        raise ValueError(
            "The requested team count and size bounds cannot contain every application."
        )


def strongly_connected_groups(
    applications: list[str], dependencies: list[dict[str, Any]]
) -> list[list[str]]:
    adjacency: dict[str, list[str]] = {application: [] for application in applications}
    for dependency in dependencies:
        adjacency[dependency["source"]].append(dependency["target"])
    index = 0
    indices: dict[str, int] = {}
    lowlinks: dict[str, int] = {}
    stack: list[str] = []
    on_stack: set[str] = set()
    groups: list[list[str]] = []

    def visit(application: str) -> None:
        nonlocal index
        indices[application] = lowlinks[application] = index
        index += 1
        stack.append(application)
        on_stack.add(application)
        for target in adjacency[application]:
            if target not in indices:
                visit(target)
                lowlinks[application] = min(lowlinks[application], lowlinks[target])
            elif target in on_stack:
                lowlinks[application] = min(lowlinks[application], indices[target])
        if lowlinks[application] == indices[application]:
            group: list[str] = []
            while True:
                member = stack.pop()
                on_stack.remove(member)
                group.append(member)
                if member == application:
                    break
            groups.append(sorted(group))

    for application in applications:
        if application not in indices:
            visit(application)
    return groups


def score_assignment(
    applications: list[str],
    dependencies: list[dict[str, Any]],
    team_names: list[str],
    sizes: list[int],
    team_by_application: dict[str, str],
) -> tuple[int, int, list[int]]:
    cut = sum(
        team_by_application[item["source"]] != team_by_application[item["target"]]
        for item in dependencies
    )
    vector = [team_names.index(team_by_application[name]) for name in applications]
    return cut, sum(size * size for size in sizes), vector


def generate_preliminary_proposal(
    document: dict[str, Any], constraints: dict[str, int]
) -> dict[str, Any]:
    applications = sorted(item["name"] for item in document["landscape"]["applications"])
    team_count = constraints["teamCount"]
    minimum = constraints["minimumTeamSize"]
    maximum = constraints["maximumTeamSize"]
    validate_constraints(len(applications), constraints)

    sizes = [minimum] * team_count
    remaining = len(applications) - sum(sizes)
    while remaining:
        for index in range(team_count):
            if remaining == 0:
                break
            if sizes[index] < maximum:
                sizes[index] += 1
                remaining -= 1

    team_names = [f"Proposed Team {index + 1}" for index in range(team_count)]
    candidates: list[tuple[tuple[int, int, list[int]], list[dict[str, str]]]] = []
    generator = random.SystemRandom()
    groups = strongly_connected_groups(applications, document["landscape"]["dependencies"])
    for _ in range(16):
        shuffled_groups = generator.sample(groups, len(groups))
        shuffled = [
            application
            for group in shuffled_groups
            for application in generator.sample(group, len(group))
        ]
        candidate: list[dict[str, str]] = []
        offset = 0
        for team, size in zip(team_names, sizes, strict=True):
            candidate.extend(
                {"application": application, "team": team}
                for application in shuffled[offset : offset + size]
            )
            offset += size
        team_by_application = {item["application"]: item["team"] for item in candidate}
        score = score_assignment(
            applications,
            document["landscape"]["dependencies"],
            team_names,
            sizes,
            team_by_application,
        )
        for _ in range(min(256, max(32, len(applications) * 4))):
            left = generator.choice(applications)
            right = generator.choice(applications)
            if left == right or team_by_application[left] == team_by_application[right]:
                continue
            team_by_application[left], team_by_application[right] = (
                team_by_application[right],
                team_by_application[left],
            )
            changed_score = score_assignment(
                applications,
                document["landscape"]["dependencies"],
                team_names,
                sizes,
                team_by_application,
            )
            if changed_score < score:
                score = changed_score
            else:
                team_by_application[left], team_by_application[right] = (
                    team_by_application[right],
                    team_by_application[left],
                )
        candidate = [
            {"application": application, "team": team_by_application[application]}
            for application in applications
        ]
        candidates.append((score, candidate))
    score, assignments = min(candidates, key=lambda item: item[0])
    canonical_snapshot = {
        "schemaVersion": document["schemaVersion"],
        "landscape": document["landscape"],
        "asIs": document["asIs"],
    }
    fingerprint = hashlib.sha256(
        json.dumps(canonical_snapshot, sort_keys=True, separators=(",", ":")).encode()
    ).hexdigest()

    return {
        "proposalRevision": str(uuid4()),
        "landscapeFingerprint": fingerprint,
        "createdAt": datetime.now(UTC).isoformat(),
        "algorithm": {"name": "conwaze-preliminary", "version": "1"},
        "schemaVersion": document["schemaVersion"],
        "constraints": constraints,
        "status": "preliminary",
        "teams": [{"name": name} for name in team_names],
        "assignments": assignments,
        "objective": {
            "crossTeamDependencyCount": score[0],
            "teamSizeSquaredSum": score[1],
            "assignmentVector": score[2],
        },
    }
