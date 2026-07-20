# Conwaze contributor guide

Docker and Docker Compose are the only host prerequisites.

## Development

```shell
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

The development frontend is available at `http://127.0.0.1:5173`; the production-like gateway remains at port 8080.

## Developer checks

```shell
docker compose --profile test build frontend-test backend-test
docker compose --profile test run --rm frontend-test npm run format:check
docker compose --profile test run --rm frontend-test npm run lint
docker compose --profile test run --rm frontend-test npm run typecheck
docker compose --profile test run --rm frontend-test npm test
docker compose --profile test run --rm backend-test ruff format --check --no-cache /app/backend/src /app/backend/tests
docker compose --profile test run --rm backend-test ruff check --no-cache /app/backend/src /app/backend/tests
docker compose --profile test run --rm backend-test mypy /app/backend/src
docker compose --profile test run --rm backend-test pytest /app/backend/tests
docker compose --profile test run --rm --build e2e-test
```

Domain modules must not depend on React, FastAPI, HTTP, filesystems, Cytoscape, ELK, or solvers. Use Conwaze terms from the req42/arc42 glossaries and update those glossaries with new domain concepts.

## Engineering conventions

- Follow idiomatic TypeScript, React, Python, and FastAPI conventions and the checked-in formatter, linter, and strict type configurations.
- Prefer clear domain language, small cohesive units, explicit boundaries, immutable domain transformations, secure defaults, and pinned dependencies.
- Organize code by bounded context/domain capability first and by technical role second. Keep each context's domain, application use cases, ports, and adapters together; avoid global `services`, `controllers`, `models`, or `utils` dumping grounds.
- Follow hexagonal dependency direction: domain code is framework-free, application logic declares ports, adapters implement them, and composition roots perform wiring. Add abstractions only for real boundaries or testing seams.
- Update `README.md`, user guidance, contributor commands, JSON documentation, and examples whenever behavior or workflows change.
- Update `ARC42.md` or the relevant ADR whenever implementation changes, clarifies, or invalidates an architectural decision. Architecture documentation drift fails the increment Definition of Done.
- Do not weaken a valid test to obtain a green build. Diagnose whether a failure belongs to product code, test code, infrastructure, or architecture and record the evidence.

## Increment handoff

After the automated gate and sponsor acceptance pass, reconcile documentation, create a cohesive feature-branch commit, push it to GitHub, and open a pull request. The pull request records increment scope, important UX and architecture decisions, verification commands/results, known residual risks, and user-acceptance outcome.

## Security checks

Run dependency audits in the locked test images, inspect the repository for credential/private-key patterns, and verify the effective Compose configuration and runtime headers. See [security.md](security.md) for the current threat model, controls, completed gate, and residual risks. Add Python and container-image CVE scanners when CI is introduced; never commit real landscape data or secrets as fixtures.
