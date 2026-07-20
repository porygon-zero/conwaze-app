from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator  # type: ignore[import-untyped]

from conwaze.domain import ValidationIssue, validate_landscape

DEFAULT_SCHEMA_PATH = Path(__file__).parents[3] / "schemas" / "conwaze-landscape-v1.schema.json"


def schema_path() -> Path:
    return Path(os.environ.get("CONWAZE_SCHEMA_PATH", DEFAULT_SCHEMA_PATH))


def load_schema() -> dict[str, Any]:
    return json.loads(schema_path().read_text(encoding="utf-8"))


def validate_document(document: Any) -> list[ValidationIssue]:
    validator = Draft202012Validator(load_schema())
    schema_issues = [
        ValidationIssue(
            code="schema_error",
            path="/" + "/".join(str(part) for part in error.absolute_path),
            message=error.message,
        )
        for error in sorted(
            validator.iter_errors(document), key=lambda item: list(item.absolute_path)
        )
    ]
    if schema_issues or not isinstance(document, dict):
        return schema_issues
    return validate_landscape(document)
