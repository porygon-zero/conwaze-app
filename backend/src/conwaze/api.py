from __future__ import annotations

from typing import Annotated, Any

from fastapi import Body, FastAPI
from fastapi.responses import JSONResponse

from conwaze.contracts import validate_document
from conwaze.preliminary import generate_preliminary_proposal

app = FastAPI(title="Conwaze API", version="0.5.0", docs_url=None, redoc_url=None)


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "healthy", "version": "0.5.0"}


@app.post("/api/v1/landscapes/validate")
def validate_landscape_candidate(document: Annotated[Any, Body()]) -> JSONResponse:
    issues = validate_document(document)
    if issues:
        return JSONResponse(
            status_code=422,
            content={"valid": False, "errors": [issue.as_dict() for issue in issues]},
        )
    return JSONResponse(status_code=200, content={"valid": True, "landscape": document})


@app.post("/api/v1/optimization-jobs")
def start_optimization_job(payload: Annotated[Any, Body()]) -> JSONResponse:
    if not isinstance(payload, dict):
        return JSONResponse(status_code=422, content={"error": "A request object is required."})
    document = payload.get("landscape")
    constraints = payload.get("constraints")
    if not isinstance(document, dict):
        return JSONResponse(status_code=422, content={"error": "A landscape object is required."})
    issues = validate_document(document)
    if issues:
        return JSONResponse(
            status_code=422,
            content={"errors": [issue.as_dict() for issue in issues]},
        )
    if not isinstance(constraints, dict) or any(
        not isinstance(constraints.get(field), int)
        for field in ("teamCount", "minimumTeamSize", "maximumTeamSize")
    ):
        return JSONResponse(
            status_code=422,
            content={"error": "Positive integer proposal constraints are required."},
        )
    try:
        proposal = generate_preliminary_proposal(document, constraints)
    except ValueError as error:
        return JSONResponse(status_code=422, content={"error": str(error)})
    return JSONResponse(status_code=200, content={"proposal": proposal})
