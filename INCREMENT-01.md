# Conwaze — Increment 1 Plan

**Status:** Complete; sponsor accepted and GitHub PR #1 open
**Version:** 0.7
**Owner:** Product Owner
**Date:** 2026-07-20
**Working title:** Landscape foundation and JSON round trip

**Sprint Goal:** Establish a usable, portable landscape model and prove the Docker-only delivery path so the sponsor can validate the core domain before graph or optimization work begins.

## 1. Increment Goal

Deliver the smallest executable Conwaze slice that proves the containerized development/runtime approach and lets the user build, validate, import, and export the architectural facts needed by all later visualization and optimization work.

At the end of this increment, the user can start Conwaze through Docker Compose in Firefox, create a valid AS-IS landscape through tables/forms, export it, clear/replace the session, and re-import the same landscape without loss.

## 2. User Value

- Establish real landscape data before graph and clustering complexity is introduced.
- Validate Conwaze's ubiquitous language and core invariants through a usable interface.
- Produce stable JSON files that will serve as fixtures for graph and optimizer increments.
- Verify that no host Node.js or Python installation is required.

## 3. Included Scope

### 3.1 Walking skeleton

- Production-like Docker Compose setup with a same-origin web container and API container.
- Containerized development, formatting, linting, type checking, unit tests, integration tests, and Firefox E2E tests.
- English SPA shell with product name, current dirty/clean state, and clear empty-state guidance.
- Local-only runtime with no external assets, telemetry, or remote services.
- Health endpoint and container health checks.

### 3.2 Landscape Modelling context

- Create, rename, and delete teams in a table/form interface.
- Create, edit, rename, and delete applications.
- Require each application to belong to exactly one team.
- Optional multi-line application description.
- Create, edit, and delete directed dependencies.
- Dependency fields: internal ID, required non-unique name, source, target, fixed protocol, optional description, and optional positive frequency/value unit.
- Support multiple dependencies with the same source, target, and protocol.
- Reject application self-dependencies.
- Confirm application deletion and cascade incoming/outgoing dependency deletion.
- Block deletion of a team that still owns applications.
- Display teams, applications, and dependencies in readable tables.

### 3.3 JSON contract and exchange

- Checked-in JSON Schema Draft 2020-12 for Conwaze landscape version 1.
- Human-readable format documentation.
- Atomic JSON import with accumulated schema/domain errors and field paths.
- Complete pretty-printed JSON export, independent of current table filters/sorting.
- One fictional microservices example with approximately 10–20 applications and several teams.
- Import/export dirty-baseline tracking.
- Browser/in-app warning before unexported changes are discarded, within Firefox platform limits.

### 3.4 Domain completeness retained for later increments

The v1 schema may contain an optional TO-BE and optimization metadata so the exchange contract will not need an immediate breaking change. Increment 1 does not generate, edit, or visualize TO-BE. Imported TO-BE content must still satisfy its structural/domain invariants or the import is rejected.

## 4. Explicitly Not Included

- Application or team graph rendering.
- Cytoscape/ELK integration or the graph performance spike.
- Team/protocol graph filters, search, hover summaries, zoom, or pan.
- Preliminary or exact optimization.
- OR-Tools integration or the solver spike.
- AS-IS/TO-BE visual switching and comparison metrics.
- Persistence, authentication, multiple landscapes, or hosted deployment.
- Structurizr or CSV integration.

## 5. Acceptance Criteria

### AC-01 — Docker-only startup

Given Docker and Docker Compose on a clean host, when the documented startup command is run, then Conwaze becomes healthy at `http://127.0.0.1:8080` without host Node.js or Python.

### AC-02 — Team rules

- Team names are non-empty and unique.
- Rename updates ownership display consistently.
- A team owning applications cannot be deleted and an actionable message is shown.

### AC-03 — Application rules

- Application names are non-empty, unique identifiers.
- Every application always has exactly one team.
- Description is optional and multi-line.
- Rename updates every dependency endpoint consistently.
- Confirmed deletion removes all incident dependencies atomically.

### AC-04 — Dependency rules

- Direction is shown explicitly as source to target.
- Source and target must reference existing different applications.
- Name is required but need not be unique.
- Protocol must be one of the approved twelve values.
- Multiple otherwise-identical dependencies are permitted and receive different internal IDs.
- Optional frequency is decimal and greater than zero, with second/minute/hour/day/week/month units.

### AC-05 — Atomic valid import

Given the supplied example JSON, when it is imported, then all teams, applications, dependencies, AS-IS ownership, descriptions, protocols, and frequencies appear correctly and current state is replaced only after validation succeeds.

### AC-06 — Atomic invalid import

Given a JSON file with multiple independent schema and domain errors, when import is attempted, then current state remains unchanged and all detectable errors are shown with actionable field paths.

### AC-07 — Lossless round trip

Given a landscape containing every supported optional/parallel-dependency case, when it is exported and re-imported, then its semantic canonical representation is identical.

### AC-08 — Stateless loss warning

Given unexported changes, when the user attempts an in-app replacement import or browser refresh/close, then Conwaze requests confirmation wherever Firefox permits. After successful import or export, the state is marked clean.

### AC-09 — Offline privacy

With external network access unavailable after images are present locally, the complete increment works and the browser makes no external runtime requests.

### AC-10 — Quality gates

All agreed formatting, lint, strict type, unit, integration, architecture-boundary, and Firefox E2E checks pass inside containers with no known failing or skipped acceptance-path test.

## 6. Automated Test Expectations

### Domain unit and property tests

- Unique team/application names.
- Exactly-one application ownership.
- Rename reference consistency.
- Application-deletion cascade.
- Occupied-team deletion block.
- No dependency self-reference.
- Parallel dependencies with distinct IDs.
- Protocol catalogue validation.
- Frequency validation and normalization constants.
- Domain command atomicity and TO-BE invalidation behavior where applicable.

### Contract and API integration tests

- JSON Schema accepts every documented valid form and rejects invalid types/limits/enums.
- Shared valid and invalid fixtures produce consistent browser/API outcomes.
- Validation accumulates independent errors.
- Unknown schema version is rejected.
- Import candidate never mutates browser state before authoritative success.
- Health endpoint and same-origin gateway routing.

### Frontend tests

- Table/form CRUD and validation messages.
- Confirmation and blocked-delete flows.
- Dirty/clean state transitions.
- Export excludes presentation state.
- Error list paths link or focus the relevant input where practical.

### Firefox E2E tests

1. Start empty, create teams/apps/dependencies, export, reload, re-import, and verify values.
2. Import the supplied example and edit it successfully.
3. Attempt an invalid multi-error import and verify atomic preservation.
4. Verify occupied-team deletion block and confirmed application cascade.
5. Verify dirty warning for an in-app destructive replacement and the standard browser warning where automation supports it reliably.

## 7. Clean-Code and DDD Expectations

- Implement the Landscape Modelling bounded context without React, FastAPI, filesystem, or HTTP dependencies.
- Use the approved ubiquitous language in modules, types, commands, errors, UI labels, and tests.
- Model AS-IS ownership and dependency direction explicitly; do not encode invariants only in UI controls.
- Keep JSON and HTTP translation in adapters around the domain.
- Use pure functions/immutable values for validation, canonicalization, normalization, and export comparison.
- Keep UI components focused on presentation and command dispatch rather than domain rules.
- Require formatting, lint, strict typing, focused tests, and architecture-boundary checks before developer handoff.
- Record any justified rule exception in increment notes.

## 8. Architecture Feedback Triggers

The developer must return to the solution architect before continuing affected work if evidence shows that:

- The proposed browser/API validation split cannot preserve atomicity or one contract.
- The v1 JSON shape cannot represent AS-IS and future TO-BE without an immediate breaking change.
- Browser-owned state conflicts materially with dirty tracking or the required import size.
- Same-origin two-container deployment prevents offline or Docker-only operation.
- The DDD boundaries introduce circular dependencies or require domain rules to live in adapters.
- A selected implementation technology cannot meet Firefox, license, offline, or container constraints.

## 9. User Acceptance Test Arrangement

The Product Owner will ask the sponsor to perform this test after automated checks pass:

1. Start Conwaze using only the documented Docker Compose command.
2. Confirm the empty-state guidance is understandable.
3. Create two teams and three applications, including an application description.
4. Create HTTP/REST and AMQP dependencies, including optional frequency and two parallel dependencies.
5. Attempt invalid self-dependency and occupied-team deletion operations and assess the messages.
6. Rename an application and verify dependency endpoints remain correct.
7. Export the landscape and inspect whether the JSON is understandable.
8. Import the supplied fictional example and assess whether tables/forms make its contents understandable.
9. Attempt the supplied invalid file and verify that the example remains unchanged while all errors are understandable.
10. Re-import the personal export and verify the original landscape is restored.
11. Make another edit and assess the data-loss warning.

The sponsor records one of:

- **Accepted** — increment closes.
- **Accepted with backlog feedback** — increment closes and non-blocking improvements enter prioritization.
- **Rejected** — blocking defects return to development and automated/user tests repeat.

## 10. Deliverables

- Dockerized working application and development/test environment.
- Versioned JSON Schema and format documentation.
- Landscape Modelling domain implementation and adapters.
- Table/form UI for teams, applications, and dependencies.
- Valid fictional example plus invalid test examples.
- Automated test suites and passing containerized test report.
- User/contributor startup documentation.
- Increment notes containing architecture feedback and clean-code exceptions, if any.

## 11. Exit and Next Planning

Increment 1 uses the mandatory delivery loop:

1. Developer implements and completes developer-side clean-code/automated checks.
2. Testing engineer independently runs and extends the required automated suite.
3. Any defect returns to development; testing repeats after correction until the quality gate passes.
4. Product Owner arranges the documented sponsor user test as the product-facing Sprint Review only after the quality gate passes.
5. UX designer observes the user test and asks focused follow-up questions one at a time; approved non-blocking findings enter backlog refinement.
6. Security & Privacy Engineer completes the proportionate security/privacy gate and records any residual risk before user acceptance.
7. Any user-acceptance defect returns to the responsible role and must pass all affected gates again before user retest.
8. After sponsor acceptance, the Product Owner reconciles living req42, and the solution architect or developer reconciles README, arc42, and related documentation with the implementation.
9. The accepted increment is committed, pushed to GitHub, and submitted as a pull request with UX, architecture, security, test, and acceptance evidence.
10. The team records a concise retrospective after pull-request creation.
11. Increment 1 exits only after sponsor acceptance, pull-request creation, and retrospective capture.

Only then may the Product Owner propose Increment 2. The expected candidate is the application graph and deterministic layout spike, but its exact scope will be agreed using Increment 1 feedback rather than pre-approved now.

## Approval Record

| Version | Reviewer | Decision | Date | Notes |
|---|---|---|---|---|
| 0.1 | Solution architect / sponsor | Pending | — | Initial Product Owner proposal. |
| 0.2 | Solution architect / sponsor | Pending | — | Added the mandatory independent test, defect correction, quality gate, user acceptance, and next-increment sequence. |
| 0.2 | Sponsor | Approved | 2026-07-20 | Approved with “go”; development authorized. |
| 0.3 | Sponsor | Approved | 2026-07-20 | Added UX discovery/UAT participation, living documentation, and GitHub pull-request handoff to the increment exit gate. |
| 0.4 | Sponsor | Approved | 2026-07-20 | Added Product Owner ownership of living req42 and continuous cross-functional participation, including the security/privacy gate. |
| 0.5 | Sponsor | Approved | 2026-07-20 | Added the Scrum Product Owner profile, Sprint Goal, sponsor-facing Sprint Review, empirical feedback handling, and retrospective exit activity. |
| 0.6 | Sponsor | Accepted | 2026-07-20 | User test passed. Subsequent non-functional hardening introduced no user-visible behavior change and passed the complete regression suite. |
| 0.7 | Product Owner | Complete | 2026-07-20 | Security/regression gates passed, documentation reconciled, branches pushed, PR #1 opened, and retrospective actions recorded. |

## Execution Record

- Developer implementation completed on 2026-07-20.
- Independent Firefox testing found and returned two production defects: CSP-incompatible browser validation code generation and dependency ID generation that assumed a secure context. Both were corrected by development and fully retested.
- Frontend: formatting, lint, strict type checking, build, and 8 unit/component tests pass in containers.
- Backend: formatting, lint, strict type checking, and 5 API/domain tests pass in containers. One upstream Starlette TestClient deprecation warning is non-blocking.
- Production Firefox E2E: 5 acceptance-path tests pass in containers with no skips.
- Security/privacy gate: secret review found no credentials; npm audits report zero known vulnerabilities; Python dependency consistency passes; browser injection and data-flow review found no unsafe rendering, persistence, telemetry, or remote data transfer.
- Hardening added digest-pinned images, non-root/read-only containers with all capabilities dropped and `no-new-privileges`, an explicit 1 MiB request limit/body timeout, and stricter browser security headers. The complete automated suite passed afterward.
- Residual risk: dedicated Python and container-image CVE scanners were unavailable locally. Add them with severity/exception policy when CI is introduced and before hosted deployment.
- Production `api` and `web` containers are healthy. Sponsor user acceptance passed and [GitHub PR #1](https://github.com/porygon-zero/conwaze-app/pull/1) contains the accepted increment and evidence.

## Sprint Review Result

- **Decision:** Accepted by sponsor on 2026-07-20.
- **Customer feedback:** User test passed; no blocking or backlog feedback was reported in the acceptance statement.
- **Post-review assurance:** The Security & Privacy Engineer role was introduced after the original automated gate. Its review produced non-functional hardening only; all developer, test, Firefox E2E, and deployment health checks passed again, so sponsor acceptance remains valid.

## Retrospective

### Keep

- One-question-at-a-time discovery and explicit sponsor gates kept product intent clear.
- Independent production Firefox tests found CSP and secure-context defects that unit tests did not expose.
- The developer–tester correction loop remained evidence-driven and reran the complete regression suite.
- Living req42, arc42, README, and increment records made decisions and residual risk reviewable in the pull request.

### Improve

- Define security/privacy criteria and available scanning tools during Sprint planning rather than adding assurance after the Sprint Review.
- Establish the GitHub repository, base branch, remote, and authentication before the increment handoff.
- Include the Firefox E2E service and security commands in contributor guidance from the start.

### Actions for the next increment

- Product Owner includes explicit security/privacy acceptance criteria and documentation impact in every increment proposal.
- Deployment responsibility verifies repository/remote/authentication readiness during increment kickoff.
- Add Python and container-image CVE scanning when CI is introduced; agree severity, exception owner, and expiry policy first.
- Preserve production-runtime E2E coverage for browser security policy and environment-sensitive APIs.
