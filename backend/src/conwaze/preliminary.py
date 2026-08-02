from __future__ import annotations

import hashlib
import json
from datetime import UTC, datetime
from typing import Any
from uuid import uuid4


def generate_preliminary_proposal(
    document: dict[str, Any], constraints: dict[str, int]
) -> dict[str, Any]:
    applications = sorted(item["name"] for item in document["landscape"]["applications"])
    team_count = constraints["teamCount"]
    minimum = constraints["minimumTeamSize"]
    maximum = constraints["maximumTeamSize"]
    if team_count < 1 or minimum < 1 or maximum < minimum:
        raise ValueError("Constraints must be positive and minimum cannot exceed maximum.")
    if not team_count * minimum <= len(applications) <= team_count * maximum:
        raise ValueError(
            "The requested team count and size bounds cannot contain every application."
        )

    sizes = [minimum] * team_count
    remaining = len(applications) - sum(sizes)
    for index in range(team_count):
        added = min(remaining, maximum - sizes[index])
        sizes[index] += added
        remaining -= added

    team_names = [f"Proposed Team {index + 1}" for index in range(team_count)]
    assignments: list[dict[str, str]] = []
    offset = 0
    for team, size in zip(team_names, sizes, strict=True):
        assignments.extend(
            {"application": application, "team": team}
            for application in applications[offset : offset + size]
        )
        offset += size

    team_by_application = {item["application"]: item["team"] for item in assignments}
    cross_team_count = sum(
        team_by_application[item["source"]] != team_by_application[item["target"]]
        for item in document["landscape"]["dependencies"]
    )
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
        "constraints": constraints,
        "status": "preliminary",
        "teams": [{"name": name} for name in team_names],
        "assignments": assignments,
        "objective": {
            "crossTeamDependencyCount": cross_team_count,
            "teamSizeSquaredSum": sum(size * size for size in sizes),
            "assignmentVector": [
                team_names.index(team_by_application[name]) for name in applications
            ],
        },
    }
