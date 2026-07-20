# Conwaze

Conwaze models a software landscape and its directed dependencies so solution architects can explore how application communication relates to team ownership. Later increments add interactive graphs and constrained team-structure proposals.

## Quick start

Docker and Docker Compose are the only host prerequisites.

```shell
docker compose up --build -d
```

Open `http://127.0.0.1:8080` in the latest desktop Firefox. Conwaze is currently stateless, so export the landscape before closing when the UI says **Not exported**.

Stop the application with:

```shell
docker compose down
```

## Current capabilities

- Model teams, applications, ownership, and directed dependencies.
- Capture protocol, description, and optional communication frequency.
- Atomically import and export the versioned Conwaze JSON format.
- Run locally and offline in hardened Docker containers.

Interactive graph visualization and team optimization are planned for later sponsor-approved increments.

## Documentation

- [Requirements](REQ42.md)
- [Solution architecture](ARC42.md)
- [Current increment and acceptance test](INCREMENT-01.md)
- [User guide](docs/user-guide.md)
- [Contributor guide](docs/contributor-guide.md)
- [JSON format](docs/json-format.md)
- [Security and privacy](docs/security.md)

## Verification

All development and test tools run in containers. See the [contributor guide](docs/contributor-guide.md) for formatting, linting, strict type checking, unit/API tests, and Firefox end-to-end tests.
