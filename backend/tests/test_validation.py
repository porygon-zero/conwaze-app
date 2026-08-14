from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path
from time import sleep

from fastapi.testclient import TestClient

from conwaze.api import app

client = TestClient(app)


def valid_document() -> dict:
    return {
        "schemaVersion": 1,
        "landscape": {
            "teams": [{"name": "Orders"}, {"name": "Payments"}],
            "applications": [{"name": "Order API"}, {"name": "Payment API"}],
            "dependencies": [
                {
                    "id": "dependency-1",
                    "name": "Charge order",
                    "source": "Order API",
                    "target": "Payment API",
                    "protocol": "HTTP/REST",
                    "frequency": {"value": 3.5, "unit": "second"},
                }
            ],
        },
        "asIs": {
            "assignments": [
                {"application": "Order API", "team": "Orders"},
                {"application": "Payment API", "team": "Payments"},
            ]
        },
        "toBe": None,
        "optimization": None,
    }


def test_health() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "version": "0.5.0"}


def test_valid_landscape_is_returned() -> None:
    document = valid_document()
    response = client.post("/api/v1/landscapes/validate", json=document)
    assert response.status_code == 200
    assert response.json() == {"valid": True, "landscape": document}


def test_accumulates_domain_errors() -> None:
    document = valid_document()
    document["landscape"]["applications"].append({"name": "Order API"})
    document["landscape"]["dependencies"][0]["target"] = "Order API"
    document["asIs"]["assignments"][1]["team"] = "Missing"
    response = client.post("/api/v1/landscapes/validate", json=document)
    assert response.status_code == 422
    codes = {error["code"] for error in response.json()["errors"]}
    assert {"duplicate_application", "self_dependency", "unknown_assignment_team"} <= codes


def test_rejects_missing_and_duplicate_assignments() -> None:
    document = valid_document()
    document["asIs"]["assignments"] = [
        {"application": "Order API", "team": "Orders"},
        {"application": "Order API", "team": "Payments"},
    ]
    response = client.post("/api/v1/landscapes/validate", json=document)
    codes = {error["code"] for error in response.json()["errors"]}
    assert "duplicate_assignment" in codes
    assert "missing_assignment" in codes


def test_rejects_unknown_schema_version_and_preserves_multiple_schema_errors() -> None:
    document = deepcopy(valid_document())
    document["schemaVersion"] = 2
    document["landscape"]["dependencies"][0]["protocol"] = "Carrier pigeon"
    response = client.post("/api/v1/landscapes/validate", json=document)
    assert response.status_code == 422
    errors = response.json()["errors"]
    assert len(errors) >= 2
    assert all(error["code"] == "schema_error" for error in errors)


def test_generates_a_verified_preliminary_proposal() -> None:
    document = json.loads(
        Path("/app/examples/preliminary-hand-checkable.json").read_text(encoding="utf-8")
    )

    response = client.post(
        "/api/v1/optimization-jobs",
        json={
            "landscape": document,
            "constraints": {
                "teamCount": 2,
                "minimumTeamSize": 2,
                "maximumTeamSize": 2,
            },
        },
    )

    assert response.status_code == 202
    job_response = client.get(f"/api/v1/optimization-jobs/{response.json()['jobId']}")
    for _ in range(100):
        if job_response.json()["state"] != "running":
            break
        sleep(0.05)
        job_response = client.get(f"/api/v1/optimization-jobs/{response.json()['jobId']}")
    assert job_response.status_code == 200
    assert job_response.json()["state"] == "preliminary"
    proposal = job_response.json()["proposal"]
    assert proposal["status"] == "preliminary"
    assert proposal["landscapeFingerprint"]
    assert proposal["proposalRevision"]
    assert proposal["algorithm"] == {"name": "conwaze-preliminary", "version": "1"}
    assert proposal["schemaVersion"] == 1
    assert proposal["constraints"] == {
        "teamCount": 2,
        "minimumTeamSize": 2,
        "maximumTeamSize": 2,
    }
    assert proposal["teams"] == [
        {"name": "Proposed Team 1"},
        {"name": "Proposed Team 2"},
    ]
    assert {item["application"] for item in proposal["assignments"]} == {
        "Catalog API",
        "Order API",
        "Payment API",
        "Shipping API",
    }
    assert sorted(
        sum(item["team"] == team["name"] for item in proposal["assignments"])
        for team in proposal["teams"]
    ) == [2, 2]
    team_by_application = {item["application"]: item["team"] for item in proposal["assignments"]}
    expected_cut = sum(
        team_by_application[item["source"]] != team_by_application[item["target"]]
        for item in document["landscape"]["dependencies"]
    )
    assert proposal["objective"]["crossTeamDependencyCount"] == expected_cut
    assert proposal["objective"]["teamSizeSquaredSum"] == 8
