from __future__ import annotations

from typing import Annotated, Any

from fastapi import Body, FastAPI
from fastapi.responses import JSONResponse

from conwaze.contracts import validate_document

app = FastAPI(title="Conwaze API", version="0.1.0", docs_url=None, redoc_url=None)


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "healthy", "version": "0.1.0"}


@app.post("/api/v1/landscapes/validate")
def validate_landscape_candidate(document: Annotated[Any, Body()]) -> JSONResponse:
    issues = validate_document(document)
    if issues:
        return JSONResponse(
            status_code=422,
            content={"valid": False, "errors": [issue.as_dict() for issue in issues]},
        )
    return JSONResponse(status_code=200, content={"valid": True, "landscape": document})
