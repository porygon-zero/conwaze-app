from __future__ import annotations

from concurrent.futures import Future, ProcessPoolExecutor
from multiprocessing import get_context
from threading import Lock
from typing import Annotated, Any
from uuid import uuid4

from fastapi import Body, FastAPI
from fastapi.responses import JSONResponse

from conwaze.contracts import validate_document
from conwaze.preliminary import generate_preliminary_proposal, validate_constraints

app = FastAPI(title="Conwaze API", version="0.5.0", docs_url=None, redoc_url=None)
JOBS: dict[str, dict[str, Any]] = {}
JOBS_LOCK = Lock()
WORKERS = ProcessPoolExecutor(max_workers=1, mp_context=get_context("spawn"))


def error_response(code: str, message: str, status_code: int = 422) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={"code": code, "message": message})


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
        return error_response("invalid_request", "A request object is required.")
    document = payload.get("landscape")
    constraints = payload.get("constraints")
    if not isinstance(document, dict):
        return error_response("invalid_landscape", "A landscape object is required.")
    issues = validate_document(document)
    if issues:
        return JSONResponse(
            status_code=422,
            content={
                "code": "invalid_landscape",
                "message": "The landscape is invalid.",
                "details": [issue.as_dict() for issue in issues],
            },
        )
    if not isinstance(constraints, dict) or any(
        type(constraints.get(field)) is not int
        for field in ("teamCount", "minimumTeamSize", "maximumTeamSize")
    ):
        return error_response(
            "invalid_constraints", "Positive integer proposal constraints are required."
        )
    try:
        validate_constraints(len(document["landscape"]["applications"]), constraints)
    except ValueError as error:
        return error_response("infeasible_constraints", str(error))
    job_id = str(uuid4())
    with JOBS_LOCK:
        JOBS[job_id] = {"jobId": job_id, "state": "running"}
    future = WORKERS.submit(generate_preliminary_proposal, document, constraints)

    def retain_result(completed: Future[dict[str, Any]]) -> None:
        try:
            snapshot = {
                "jobId": job_id,
                "state": "preliminary",
                "proposal": completed.result(),
            }
        except Exception:
            snapshot = {
                "jobId": job_id,
                "state": "failed",
                "error": {"code": "optimization_failed", "message": "Optimization failed."},
            }
        with JOBS_LOCK:
            JOBS[job_id] = snapshot

    future.add_done_callback(retain_result)
    return JSONResponse(status_code=202, content={"jobId": job_id, "state": "running"})


@app.get("/api/v1/optimization-jobs/{job_id}")
def optimization_job(job_id: str) -> JSONResponse:
    with JOBS_LOCK:
        job = JOBS.get(job_id)
    if job is None:
        return error_response("job_not_found", "The optimization job was not found.", 404)
    return JSONResponse(status_code=200, content=job)
