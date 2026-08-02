FROM python:3.12-slim@sha256:57cd7c3a7a273101a6485ba99423ee568157882804b1124b4dd04266317710de AS base
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY backend/pyproject.toml /app/backend/pyproject.toml
COPY backend/src /app/backend/src
RUN pip install --no-cache-dir /app/backend
COPY schemas /app/schemas
RUN useradd --create-home --uid 10001 conwaze
USER conwaze
ENV PYTHONPATH=/app/backend/src CONWAZE_SCHEMA_PATH=/app/schemas/conwaze-landscape-v1.schema.json
EXPOSE 8000
CMD ["uvicorn", "conwaze.api:app", "--host", "0.0.0.0", "--port", "8000"]

FROM base AS test
USER root
RUN pip install --no-cache-dir '/app/backend[dev]'
COPY backend/tests /app/backend/tests
COPY examples /app/examples
USER conwaze
CMD ["pytest", "/app/backend/tests"]
