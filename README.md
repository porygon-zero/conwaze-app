# Conwaze

Conwaze visually maps application and team dependencies so solution architects can navigate Conway's Law and reason about cohesion, coupling, and organizational boundaries. It provides interactive AS-IS application and aggregated team graphs; later increments add constrained team-structure proposals.

## Project status

Conwaze is a personal project maintained solely by **porygon-zero**. The code is
publicly shared for anyone to use, study, modify, and redistribute under the
[MIT License](LICENSE), but the project is not seeking collaborators or
external contributions.

Product releases use semantic versioning aligned with delivery increments:
Increment 3 is `0.3.0`, and each subsequent increment advances the minor
version. Patch versions are reserved for corrections within an increment.

You are welcome to use or fork the code under the license. Please do not open
pull requests or contribution proposals with an expectation that they will be
reviewed or merged. See the [contribution policy](CONTRIBUTING.md) for the
maintenance and support boundaries.

## Quick start

Docker and Docker Compose are the only host prerequisites.

```shell
docker compose up --build -d
```

Open `http://127.0.0.1:8080` in the latest desktop Firefox. Conwaze does not persist landscapes, so export JSON if you want to revisit one. Complete import candidates are sent to the local Docker backend for validation; in this supplied setup they do not leave the computer. Conwaze reports when a download starts but cannot verify where the browser saved it.

For a quick demonstration, import `examples/fictional-microservices.json`. For a richer graph, import `examples/complex-enterprise-landscape.json` (10 uneven teams, 50 applications, and 300 dependencies with both hubs and isolated applications).

Stop the application with:

```shell
docker compose down
```

## Current capabilities

- Start from a permanent Home view that explains the product, creation paths, and stateless data handling.
- Model teams, applications, ownership, and directed dependencies through a guided three-step Data workflow with contextual help and alphabetically sorted, name-prefix-filterable CRUD overviews.
- Capture protocol, description, and optional communication frequency.
- Atomically import and export the versioned Conwaze JSON format.
- Explore a deterministic AS-IS application graph with equal circular applications, obstacle-aware directed gradient routes, dependency and application-neighborhood hover focus, zoom, and pan.
- Switch to a team graph with area-scaled circular team nodes, separately directed aggregated dependencies, protocol/count summaries, internal and cross-team metrics, and matching neighborhood focus.
- Focus either graph by selected teams or protocols, clear filters without changing landscape data, and find an exact application or team name to center it.
- Run the current self-hosted deployment through hardened Docker containers bound to loopback.

TO-BE views and optimization are planned for later sponsor-approved increments.

## Documentation

- [Requirements](REQ42.md)
- [Solution architecture](ARC42.md)
- [Completed Increment 4 UX and brand refinement](INCREMENT-04.md)
- [Completed Increment 5 graph focus and filtering](INCREMENT-05.md)
- [Completed Increment 3 and acceptance evidence](INCREMENT-03.md)
- [Completed Increment 2](INCREMENT-02.md)
- [Completed Increment 1](INCREMENT-01.md)
- [User guide](docs/user-guide.md)
- [Maintainer development guide](docs/contributor-guide.md)
- [JSON format](docs/json-format.md)
- [Security and privacy](docs/security.md)
- [License](LICENSE)
- [Contribution policy](CONTRIBUTING.md)

## Verification

All development and test tools run in containers. See the [maintainer development guide](docs/contributor-guide.md) for formatting, linting, strict type checking, unit/API tests, and Firefox end-to-end tests.
