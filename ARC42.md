# Conwaze — arc42 Solution Design

**Status:** Approved baseline
**Version:** 1.9
**Date:** 2026-07-22
**Requirements baseline:** [REQ42.md](REQ42.md), version 1.13
**Architecture owner:** Solution Architect

This document follows the twelve-section arc42 structure. It proposes a design; it does not authorize implementation until the stakeholder approves it.

**Current implementation scope:** Increment 5 adds filter-aware AS-IS application/team projections, visible-name graph search, and persistent click focus to the accepted Increment 4 product. TO-BE remains unavailable. The graph spike validated Cytoscape rendering and a deterministic hybrid worker layout after ELK and unbounded Dagre both failed the two-second dense benchmark; see ADR-003 and AR-05.

## 1. Introduction and Goals

### 1.1 Requirements overview

Conwaze is a single-user, stateless web application that lets a solution architect model and visualize a directed application landscape and its team ownership. It provides application- and team-level graphs for AS-IS and TO-BE arrangements, then proposes a constrained redistribution of applications that minimizes directed cross-team dependencies.

The first iteration must:

- Run locally and fully offline through Docker Compose.
- Keep the canonical landscape in browser memory and preserve it through JSON import/export.
- Render four deterministic interactive graph views.
- Produce a feasible preliminary TO-BE quickly.
- Continue exact optimization asynchronously, distinguish best-known from proven-optimal results, and support cancellation.
- Remain usable during exact optimization.
- Support 2–200 applications, 2–20 teams, and a realistic benchmark of 2,000 directed dependencies.

The detailed functional baseline is maintained in [REQ42.md](REQ42.md).

### 1.2 Architecture quality goals

| Priority | Quality goal | Concrete architectural consequence |
|---|---|---|
| 1 | Honest optimization correctness | A proposal is marked optimal only when the exact solver returns `OPTIMAL`; preliminary, running, cancelled, feasible, infeasible, and failed states remain distinct. |
| 2 | Interactive responsiveness | Graph layout runs in a Web Worker and exact optimization in a backend worker process, keeping the Firefox UI responsive. |
| 3 | Reproducibility | Canonical sorting, fixed layout configuration/seed, exact-solver single-worker mode, symmetry breaking, and explicit lexicographic tie resolution make final views and exact assignments repeatable. |
| 4 | Local privacy and portability | All runtime components are local containers, listen on loopback by default, use no external services, and emit no telemetry. |
| 5 | Extensibility | Domain-driven boundaries keep core landscape and optimization logic isolated from JSON, HTTP, UI, solver, and future Structurizr adapters. |

### 1.3 Stakeholders

| Stakeholder | Architectural expectation |
|---|---|
| Solution architect / sponsor | Clear graphs, trustworthy proposals, explainable metrics, simple local operation, and design review authority. |
| Product Owner | A clear Product Goal, one ordered Product Backlog, small sponsor-approved Sprint Goals, explicit acceptance criteria, and rapid learning through frequent customer review. |
| UX designer | Early usability discovery through interviews and mock-ups, observable UX criteria, and structured learning from user acceptance. |
| Security & Privacy Engineer | Explicit threat/privacy ownership, secrets and dependency controls, secure delivery criteria, and documented residual risk. |
| Future solution architects | Portable exchange format and a path to other architecture-tool adapters. |
| Developers | Typed boundaries, containerized development, fast feedback, modular code, deterministic test fixtures, and a formal route for architectural feedback. |
| Testers | Observable job states, independently testable domain logic, small-instance exact oracles, and containerized Firefox automation. |
| Future operators | Immutable images, health checks, configuration through environment variables, and a path from local Compose to hosted containers. |

## 2. Architecture Constraints

| ID | Constraint | Design response |
|---|---|---|
| AC-01 | Docker and Docker Compose are the only host prerequisites. | Development, lint, build, unit/integration tests, E2E tests, and runtime are Compose services/profiles. |
| AC-02 | Runtime must work offline. | All JavaScript, fonts, schemas, images, and solver libraries are bundled in local images; no CDN usage. |
| AC-03 | First iteration is stateless and single-user. | No database or account system; browser owns the landscape, backend retains only ephemeral optimization jobs. |
| AC-04 | Latest desktop Firefox only. | Build targets modern Firefox; Playwright Firefox is the E2E reference. |
| AC-05 | JSON is the only exchange format. | A versioned JSON Schema is the external data contract. |
| AC-06 | Exact optimization has no time limit. | A cancellable worker process streams progress until proof, failure, or cancellation. |
| AC-07 | Landscape data stays local. | Bind to `127.0.0.1` by default; no analytics, telemetry, remote logging, or external calls. |
| AC-08 | No technology was pre-mandated. | Technologies below are chosen for fit and may be revised only through an architecture decision update. |
| AC-09 | English-only first iteration. | UI, errors, code-level API messages, schema, examples, and docs are English. |
| AC-10 | Implementation proceeds in sponsor-approved increments. | The Product Owner proposes scope and acceptance tests; development starts only after approval. |
| AC-11 | Implementation may reveal invalid architectural assumptions. | Developers raise architecture feedback; the solution architect records the resolution and seeks sponsor review for material changes. |
| AC-12 | Architecture is guided by domain-driven design. | Ubiquitous language, bounded contexts, aggregates/invariants, domain services, and ports/adapters shape decomposition and decisions. |
| AC-13 | Implementation is guided by clean-code principles. | Increment acceptance includes readable naming, focused units, explicit dependencies, low duplication, automated tests, and successful quality checks. |

## 3. Context and Scope

### 3.1 Business context

```mermaid
flowchart LR
    Architect["Solution architect"] -->|"models, explores, filters, searches, optimizes"| Conwaze["Conwaze"]
    Input["Conwaze JSON v1"] -->|"atomic import"| Conwaze
    Conwaze -->|"complete export"| Output["Conwaze JSON v1"]
    Conwaze -.->|"future adapter boundary"| External["Structurizr / other architecture tools"]
```

| External party | Input to Conwaze | Output from Conwaze |
|---|---|---|
| Solution architect | Manual model edits, filters, searches, view and optimization commands | Graphs, validation feedback, proposals, progress, comparison metrics, exported JSON |
| Local filesystem through browser | User-selected JSON file | User-downloaded JSON file |
| Future architecture tool | Format-specific landscape representation | Format-specific landscape representation |

Browser security mediates file selection and download. Conwaze never scans arbitrary host files.

### 3.2 Technical context

```mermaid
flowchart LR
    Firefox["Latest Firefox\nReact SPA"] -->|"HTTPS/HTTP on loopback\nJSON REST + SSE"| Gateway["Nginx gateway"]
    Gateway -->|"static assets"| Static["Bundled SPA"]
    Gateway -->|"/api/v1/*"| API["FastAPI optimization API"]
    API -->|"validated job snapshot"| Worker["Ephemeral Python worker process"]
    Worker -->|"progress/result queue"| API
    Firefox -->|"user-mediated read/write"| JSON["Local JSON file"]
```

The public local origin is `http://127.0.0.1:8080` by default. One origin avoids CORS complexity. Nginx serves immutable SPA assets and reverse-proxies the API and SSE stream.

### 3.3 External interfaces

#### JSON file interface

- Canonical contract: `schemas/conwaze-landscape-v1.schema.json` using JSON Schema Draft 2020-12.
- Top-level `schemaVersion` starts at `1`.
- Unknown major versions are rejected.
- Import is schema-valid and domain-valid before browser state replacement.
- Export is UTF-8, pretty-printed, complete, and unfiltered.
- The schema, examples, and migration policy are part of the repository.

#### HTTP API v1

| Method and path | Purpose | Main outcomes |
|---|---|---|
| `GET /api/v1/health` | Container health/readiness | Build/version and healthy status |
| `POST /api/v1/landscapes/validate` | Authoritative schema and domain validation | Normalized snapshot or complete structured error list |
| `POST /api/v1/optimization-jobs` | Validate snapshot/parameters and start preliminary then exact work | `202` with ephemeral job ID |
| `GET /api/v1/optimization-jobs/{id}` | Current job snapshot and latest proposal | `queued`, `preliminary`, `exact-running`, `optimal`, `cancelled`, `infeasible`, `failed` |
| `GET /api/v1/optimization-jobs/{id}/events` | Stream progress as Server-Sent Events | Ordered status, incumbent, elapsed-time, and terminal events |
| `POST /api/v1/optimization-jobs/{id}/cancel` | Request cooperative cancellation | Idempotent cancellation acknowledgement |
| `DELETE /api/v1/optimization-jobs/{id}` | Release completed/cancelled ephemeral job state | Idempotent cleanup |

All request and response bodies use versioned JSON. API errors use a stable structure containing `code`, `message`, and zero or more field paths/details. Only one active optimization job is allowed in the first iteration.

## 4. Solution Strategy

### 4.1 Technology and decomposition

| Concern | Proposed solution | Rationale |
|---|---|---|
| Browser application | React + TypeScript, built with Vite | Component model and typed state suit a rich interactive SPA; Vite supplies a small modern build pipeline. |
| Browser state | A single typed store with immutable update actions and derived selectors | Makes AS-IS canonical, TO-BE read-only, and graph projections testable without implying persistence. |
| Graph renderer | Cytoscape.js | Supports directed/parallel edges, zoom/pan, neighborhood and route hover focus, arrowheads, and line gradients. |
| Deterministic layout | Dagre for ordinary graphs plus a linear-time SCC/layer/grid fallback above 500 edges, both in a Web Worker; positions passed through Cytoscape `preset` layout | Preserves directed layout quality for normal landscapes while meeting the two-second dense benchmark deterministically. |
| Edge routing | Deterministic geometric route planner after layout; Cytoscape segment control points; full collision scans through 500 edges | Keeps ordinary routes outside unrelated equal-size circular application nodes where a candidate route exists; dense graphs retain deterministic parallel offsets without violating the two-second gate. |
| Backend API | Python + FastAPI | Typed JSON endpoints and native SSE support with a compact codebase. |
| Validation | Checked-in JSON Schema plus domain invariants | One explicit exchange contract, usable by browser, API, tests, examples, and future adapters. |
| Preliminary optimizer | Custom constructive balanced partition plus randomized bounded local improvement | Always creates a feasible starting assignment after arithmetic feasibility checks and can honor a strict five-second budget. |
| Exact optimizer | Google OR-Tools CP-SAT | Models the discrete assignment and cut objectives, distinguishes feasible from proven optimal, supports callbacks and cancellation. |
| Job isolation | One Python multiprocessing worker per active job, supervised by API | CPU-heavy solving cannot block HTTP/SSE; process termination is a fallback if cooperative cancellation stalls. |
| Runtime packaging | Multi-stage images, Nginx SPA/gateway container, API container, Docker Compose | Offline, repeatable local deployment with a credible hosted-container path. |
| Automated testing | Vitest, Pytest/Hypothesis, Playwright Firefox | Covers frontend/domain units, backend/solver properties and contracts, and complete browser workflows. |

Technology versions will be pinned in lockfiles and container base-image digests during implementation. The design avoids unbounded `latest` tags.

### 4.2 Optimization strategy

#### Feasibility check

For `n` applications, `k` requested teams, lower bound `L`, and upper bound `U`, reject before starting when any input is outside its domain or when:

```text
k * L > n  or  k * U < n
```

#### Preliminary phase

1. Sort applications for stable input handling.
2. Construct team capacities whose sum is `n`, each within `[L,U]`, with minimum variance.
3. Generate several randomized feasible assignments biased toward keeping strongly connected applications together.
4. Improve each using bounded moves and swaps that never violate team capacities.
5. Track the lexicographically scored best incumbent: cut count, size variance, then application-name assignment vector.
6. Return the best feasible result no later than the five-second budget.

Random seeds intentionally vary, so preliminary assignments may differ between runs.

#### Exact CP-SAT phase

For application `i` and proposed team `t`, Boolean `x[i,t]` indicates assignment. Constraints enforce exactly one team per application and inclusive team sizes. For each dependency record `e=(u,v)` and team `t`, Boolean `same[e,t]` is the conjunction of `x[u,t]` and `x[v,t]`. Then:

```text
cut = number_of_dependency_records - sum(same[e,t] for all e,t)
```

This counts parallel dependencies individually and reciprocal directions twice. Protocol and frequency do not enter the objective.

Optimization is performed lexicographically rather than with unsafe arbitrary weights:

1. Minimize `cut`; retain and stream improving incumbents. Require `OPTIMAL` before fixing its value.
2. With optimal `cut` fixed, minimize `sum(team_size[t]^2)`, which is equivalent to minimizing variance for fixed `n` and `k`.
3. With both optimal values fixed, resolve remaining assignments lexicographically by alphabetically sorted application name, using canonical proposed-team labels and sequential minimization/fixing of team indices.

Canonical label symmetry constraints ensure equivalent permutations of neutral team labels do not expand the search unnecessarily. The preliminary proposal is supplied as a solver hint. Exact mode uses a fixed seed and a single search worker so repeated runs follow a deterministic search path. A result is labelled proven-optimal only after all three phases finish with the required optimal statuses.

If cancelled during any phase, the most recent feasible incumbent is retained as best-known and is never labelled optimal.

### 4.3 Visualization strategy

- The browser derives visible application/team nodes and edges from canonical landscape state, selected arrangement, and filters.
- All node and edge IDs are sorted before projection and layout.
- A dedicated Web Worker receives sorted nodes and edges. Dagre lays out graphs with at most 500 edges; denser graphs use Conwaze's deterministic linear-time SCC condensation, dependency layering, and stable cyclic-component grid.
- Cytoscape receives fixed coordinates through its preset layout, avoiding a second random layout pass.
- Application node color is selected-arrangement team color.
- Application nodes use one shared circular geometry constant so rendering, layout, and collision clearance cannot drift.
- Team colors are derived deterministically from the team identifier using a stable palette/hash; legends always show the mapping.
- Edge fill uses a two-stop linear gradient: target team color at the source end, source team color at the target/arrowhead end.
- Arrowhead geometry—not color—communicates direction.
- A pure post-layout route planner scans deterministic perpendicular lanes, rejects polylines intersecting unrelated node-clearance circles, and separates parallel dependencies by sorted dependency ID. Above 500 edges it skips quadratic collision scans and retains deterministic parallel offsets as best effort.
- Hovering an application edge raises its visual emphasis and fades the remaining edges without changing projection state.
- Aggregated edges remain distinct per direction; width is a clamped monotonic scale of visible underlying dependency count.
- The AS-IS team projection creates a node for every canonical team, including empty teams, then scans dependency records once to count internal records and group cross-team records by ordered source-team/target-team pair. Parallel records count individually and reciprocal directions remain separate.
- Team nodes are circles labelled with team name and application count. Pure geometry derives diameter from application-count-proportional area with explicit readable minimum and bounded maximum clamps.
- Aggregated edges carry exact record count and a protocol-count value object. Protocol summaries use catalogue order; application lists and deterministic graph identifiers use lexicographic order.
- Applications / Teams is ephemeral presentation state beside the arrangement badge. Switching level cancels superseded layout work and fits after the selected deterministic layout becomes ready; it never changes or serializes canonical landscape state.
- Completed positions and ordinary-graph route controls are cached per semantic landscape fingerprint, graph level, and selected team/protocol filters. Returning to an unchanged visible projection initializes directly from that cache; edits, imports, or filter changes produce a different key and recalculate naturally.
- The renderer accepts a discriminated application/team projection while keeping perspective-specific geometry, labels, and summaries explicit. Shared viewport, worker layout, routing, controls, tooltip placement, and temporary focus classes are reused without introducing a speculative generic graph abstraction.
- Hovering a team focuses its one-hop inbound/outbound aggregated neighborhood and dims unrelated elements. Internal records remain absent as self-loops but appear in the team summary.
- Protocol filters induce a dependency subgraph and remove applications/teams with no matching incident record; team filters remove nonselected nodes and incident edges before protocol filtering. User-facing labels may differ from stable versioned protocol values.
- Exact-name search resolves only against visible application/team nodes, then changes viewport/highlight without changing the graph projection.
- Manual Data navigation is ephemeral presentation state: Teams, Applications, and Dependencies are freely selectable steps over the same canonical Landscape aggregate. Switching steps never mutates or filters domain data.
- Data tables and related selectors derive alphabetically sorted presentation views. Each table applies a local case-insensitive name-prefix filter; these views never reorder, filter, or serialize canonical landscape state.
- Relationship choices use one shared ARIA combobox adapter with input focus, prefix-filtered listbox options, active-option keyboard navigation, exact canonical selection, and invalid-free-text cleanup. Protocol and frequency-unit catalogues remain native selects.
- Unload is an explicit confirmed browser-session command that atomically replaces canonical state with an empty Landscape and clears presentation errors before returning Home; it adds no persistence or export-status tracking.
- Unmodified mouse-wheel input zooms the graph at the pointer. Empty-canvas primary drag and explicit middle-button drag pan; Conwaze does not install global handlers for Firefox page-zoom shortcuts.
- Imports with at least 200 canonical dependency records enter Graph at Teams so a dense landscape starts with its organizational overview; smaller imports and manual sessions enter at Applications. For source landscapes above the existing 500-record dense boundary, both projections use the deterministic linear layout path so Teams-first entry preserves the validation-to-interactive performance fitness function.
- The presentation shell reflows at an effective `640 × 360` CSS viewport for supported-desktop 200% zoom. Global actions, forms, notices, and graph controls remain reachable without page-level horizontal scrolling; only wide data tables retain local overflow.
- Dense projections receive deterministic parallel-route controls before Cytoscape initialization; post-layout obstacle mutation is limited to ordinary graphs to avoid thousands of unnecessary renderer lookups.
- Dense application projections build assignment/count maps in linear passes and enter Cytoscape with final deterministic fallback positions, avoiding an unused worker and a second 2,000-edge render. Ordinary projections retain worker-isolated Dagre and post-layout obstacle routing.
- The two-second browser fitness function measures validated, parsed landscape to first interactive fitted graph in an isolated trace-free Firefox process on the recorded reference host; import transfer/validation has separate contract coverage. Concurrent builds or CPU-intensive containers invalidate the measurement.

### 4.4 Domain-driven design strategy

Conwaze applies domain-driven design pragmatically. The product is not split into distributed microservices merely to mirror domain boundaries; boundaries are first enforced as modules with explicit interfaces.

The initial domain map contains three bounded contexts:

| Bounded context | Core responsibility | Main model elements |
|---|---|---|
| Landscape Modelling | Define the architectural facts being analyzed. | Landscape, Application, Team, Dependency, Protocol, Frequency, AS-IS Arrangement |
| Landscape Visualization | Project architectural facts and an arrangement into interactive application/team views. | Graph Projection, Visible Dependency, Aggregated Edge, Filter, Hover Summary, Layout Request |
| Team Optimization | Produce and evaluate constrained alternative ownership assignments. | Optimization Request, Team-size Constraints, Proposal, Incumbent, Cut Cost, Balance Score, Optimization Status |

Context relationships:

```mermaid
flowchart LR
    LM["Landscape Modelling\nsource model"] -->|"published immutable snapshot"| LV["Landscape Visualization"]
    LM -->|"published immutable snapshot"| TO["Team Optimization"]
    TO -->|"validated TO-BE proposal"| LM
    LM -.->|"future anti-corruption layer"| ST["Structurizr / external formats"]
```

- **Landscape Modelling** owns identity and consistency rules: unique application/team names, exactly-one ownership, valid dependency endpoints, no self-dependency, and TO-BE invalidation.
- **Team Optimization** does not mutate the landscape. It consumes an immutable snapshot and returns a proposal tied to its fingerprint.
- **Landscape Visualization** is a read model. Filters and layouts never change domain facts.
- JSON, HTTP, Cytoscape, Dagre, dense layout, and OR-Tools are adapters or infrastructure concerns and do not define the domain model.
- External formats enter through anti-corruption adapters that translate their terminology into Conwaze's ubiquitous language.
- Terms in REQ42 section 8 and ARC42 section 12 are the initial ubiquitous language. New concepts must update those glossaries before or with implementation.
- Aggregates remain small: Landscape is the consistency boundary for an atomic browser command/import, while optimizer jobs operate on immutable value snapshots rather than holding a live Landscape aggregate.
- Domain rules live in domain modules/services and are invoked by UI/API adapters; they are not duplicated in controllers or components.

## 5. Building Block View

### 5.1 Level 1 — Overall system

```mermaid
flowchart TB
    subgraph Browser["Browser application"]
      UI["UI shell and editors"]
      State["Landscape state and commands"]
      Projection["Graph projection and metrics"]
      Graph["Graph renderer"]
      Layout["Hybrid layout Web Worker"]
      Exchange["JSON import/export adapter"]
      Jobs["Optimization job client"]
    end

    subgraph Backend["Optimization API"]
      HTTP["REST/SSE adapters"]
      Validation["Schema and domain validation"]
      Coordinator["Ephemeral job coordinator"]
      Preliminary["Preliminary optimizer"]
      Exact["Exact CP-SAT optimizer"]
    end

    UI --> State
    Exchange --> State
    State --> Projection
    Projection --> Graph
    Layout --> Graph
    Jobs --> State
    Jobs <-->|"REST + SSE"| HTTP
    HTTP --> Validation
    HTTP --> Coordinator
    Coordinator --> Preliminary
    Coordinator --> Exact
```

| Building block | Responsibility | Interfaces |
|---|---|---|
| Browser application | Own ephemeral session state, Home/Data/Graph navigation, editing, import/export, graph interaction, and proposal display. | DOM/file APIs; REST/SSE API |
| Optimization API | Validate snapshots, coordinate one ephemeral job, stream status, and cancel/clean up. | `/api/v1` JSON and SSE |
| Optimization worker | Compute preliminary and exact assignments without blocking the API. | Validated job payload; multiprocessing event/control queues |
| Gateway | Serve bundled SPA and route same-origin API traffic. | Loopback HTTP port 8080 |

### 5.2 Level 2 — Browser application

| Module | Responsibility | Important rules |
|---|---|---|
| `domain` | TypeScript domain types, protocol catalogue, invariants, cost/aggregation utilities. | No React or transport dependencies. |
| `state` | Canonical AS-IS, optional TO-BE, filters, view state, notifications, and job state. | TO-BE changes only from validated import or optimizer events. Domain edits atomically invalidate TO-BE. |
| `editors` | Table/form CRUD for teams, applications, and dependencies. | Prevent invalid transient commits; confirmations for cascades. |
| `exchange` | File selection, local validation pre-check, API validation, atomic store replacement, pretty export. | Never partially import. Export ignores presentation filters. |
| `graphs/projection` | Produce application or aggregated graph from arrangement and filters; calculate hover summaries/metrics. | Pure deterministic functions. |
| `graphs/layout-worker` | Convert a sorted projection to Dagre or dense SCC/layer/grid positions. | Fixed 500-edge threshold/options; cancel superseded layouts. |
| `graphs/edge-routing` | Convert final positions and sorted dependencies to deterministic segment controls. | Shared node radius; avoid unrelated nodes where possible; bounded best effort. |
| `graphs/view` | Cytoscape lifecycle, styling, zoom/pan, hover, highlighting, and centering. | No domain mutation. |
| `optimization-client` | Start, observe, reconnect/poll, cancel, and clean up a job. | Apply only events matching current job and landscape fingerprint. |
| `ui-shell` | Home/Data/Graph navigation, onboarding, guided Data-step state, contextual help, independent AS-IS/TO-BE and Applications/Teams switches, and notifications. | Data steps preserve one canonical document; TO-BE controls disabled when absent. |

### 5.3 Level 2 — Optimization API and worker

| Module | Responsibility | Important rules |
|---|---|---|
| `api` | FastAPI routes, typed envelopes, status codes, SSE serialization. | Contains no optimization rules. |
| `contracts` | Load JSON Schema, transport DTOs, structured errors, schema-version checks. | Contract is versioned and backward policy explicit. |
| `domain` | Python immutable domain objects and cross-field validation. | Independent of FastAPI and OR-Tools. |
| `jobs` | One-active-job registry, lifecycle state machine, event sequence, cleanup. | Ephemeral only; terminal jobs have bounded TTL. |
| `workers` | Spawn process, pass snapshot/control, receive progress, enforce cancellation fallback. | Worker receives a deep serialized snapshot, never shared mutable browser state. |
| `preliminary` | Feasible capacity construction and time-bounded randomized local search. | Never returns an infeasible assignment. |
| `exact` | CP-SAT model, lexicographic phases, solution callback, proof/status mapping. | Only `OPTIMAL` across all phases becomes proven optimal. |
| `metrics` | Cut count, balance score, assignment canonicalization, and comparison. | Shared by preliminary, exact verification, and API output. |

### 5.4 Repository structure

```text
/
├── ARC42.md
├── REQ42.md
├── compose.yaml
├── compose.dev.yaml
├── frontend/
│   ├── src/{domain,state,editors,exchange,graphs,optimization-client,ui-shell}/
│   ├── tests/
│   ├── Dockerfile
│   └── package lockfile
├── backend/
│   ├── src/conwaze/{api,contracts,domain,jobs,workers,preliminary,exact,metrics}/
│   ├── tests/
│   ├── Dockerfile
│   └── Python lockfile
├── schemas/
│   └── conwaze-landscape-v1.schema.json
├── examples/
│   └── fictional-microservices.json
├── e2e/
│   ├── tests/
│   └── Dockerfile
└── docs/
    ├── json-format.md
    ├── user-guide.md
    └── contributor-guide.md
```

## 6. Runtime View

### 6.1 Atomic JSON import

```mermaid
sequenceDiagram
    actor User
    participant UI as Firefox SPA
    participant API as Validation API
    participant Store as Browser store

    User->>UI: Select JSON file
    UI->>UI: Parse and local schema pre-check
    UI->>API: POST landscape candidate
    API->>API: Schema + domain validation
    alt invalid
        API-->>UI: Complete structured error list
        UI-->>User: Show errors
    else valid
        API-->>UI: Normalized validated snapshot
        UI->>Store: Atomic replace
        Store-->>UI: Set clean baseline and render
    end
```

Local pre-check gives immediate feedback; API validation is authoritative and shares the same checked-in schema. Current state is untouched until a successful response.

### 6.2 Graph projection and layout

```mermaid
sequenceDiagram
    participant Store as Browser store
    participant Projector as Pure graph projector
    participant Worker as Hybrid layout Web Worker
    participant Graph as Cytoscape view

    Store->>Projector: arrangement + level + filters
    Projector-->>Store: sorted nodes, edges, summaries
    Store->>Worker: projection + fixed layout settings
    Worker->>Worker: deterministic Dagre or dense SCC/layer/grid layout
    Worker-->>Graph: positions keyed by node ID
    Graph->>Graph: preset layout and deterministic styles
```

Every layout request receives a monotonically increasing token. Results from superseded requests are ignored.

### 6.3 Preliminary and exact optimization

```mermaid
sequenceDiagram
    actor User
    participant SPA as Firefox SPA
    participant API as Job API
    participant Coord as Job coordinator
    participant Proc as Worker process
    participant Solver as CP-SAT

    User->>SPA: Start optimization(k,L,U)
    SPA->>API: POST snapshot + parameters + fingerprint
    API->>API: Validate feasibility
    API->>Coord: Create ephemeral job
    Coord->>Proc: Spawn with immutable snapshot
    API-->>SPA: 202 job ID
    SPA->>API: Open SSE events
    Proc->>Proc: Construct and improve preliminary
    Proc-->>Coord: Preliminary proposal
    Coord-->>SPA: SSE preliminary
    SPA->>SPA: Enable TO-BE views; keep editing locked
    Proc->>Solver: Exact phase with preliminary hint
    loop improving incumbent / phase transition
        Solver-->>Proc: callback/status
        Proc-->>Coord: progress event
        Coord-->>SPA: SSE progress
    end
    Solver-->>Proc: final phase statuses
    Proc-->>Coord: proven-optimal or terminal result
    Coord-->>SPA: SSE terminal event
    SPA->>SPA: Unlock editing and show status
```

The job includes a deterministic landscape fingerprint. The SPA ignores any event whose fingerprint or job ID is no longer current.

### 6.4 Cancellation

```mermaid
sequenceDiagram
    actor User
    participant SPA
    participant API
    participant Coord as Coordinator
    participant Proc as Worker process
    participant Solver

    User->>SPA: Cancel exact optimization
    SPA->>API: POST cancel
    API->>Coord: Set cancellation flag
    Coord->>Proc: Control message
    Proc->>Solver: StopSearch()
    alt cooperative stop completes
        Proc-->>Coord: cancelled + best incumbent
    else grace period exceeded
        Coord->>Proc: terminate process
        Coord->>Coord: retain last reported incumbent
    end
    Coord-->>SPA: SSE cancelled
```

Cancellation is idempotent. A preliminary or last reported feasible incumbent survives; proof status does not.

### 6.5 Domain edit after TO-BE

One transactional browser-store action applies the valid AS-IS edit, removes TO-BE and its optimization metadata, cancels any superseded layout, and recomputes visible projections. Editing is unavailable during exact work, so no solver race is possible.

### 6.6 Export and notifications

Export serializes canonical unfiltered state, validates it, pretty-prints it, and triggers a browser download. The browser application deliberately keeps no export baseline: it cannot prove that a browser saved a download. Import and export success events use five-second notifications; errors remain dismissible and persistent. Home communicates that all landscape state is ephemeral and that users must export JSON to revisit it.

## 7. Deployment View

### 7.1 Local production-like deployment

```mermaid
flowchart TB
    Host["Developer/user computer\nDocker Compose"]
    Browser["Host Firefox"]

    subgraph Network["conwaze internal Docker network"]
      Web["conwaze-web\nNginx + immutable SPA\nport 8080 -> 80"]
      API["conwaze-api\nFastAPI + Uvicorn\ninternal port 8000"]
      Job["Ephemeral optimization child process"]
      Web --> API
      API --> Job
    end

    Browser -->|"127.0.0.1:8080"| Web
    Host --- Network
```

- Only the web/gateway port is published, bound to `127.0.0.1` by default.
- API is reachable only on the internal Compose network through Nginx.
- Containers run as non-root users with read-only root filesystems where practical and writable temporary mounts only where required.
- No persistent volume is needed.
- Health checks cover Nginx and API readiness.
- Graceful shutdown requests cancellation and terminates child solver processes.
- CPU/memory limits are configurable rather than hard-coded because exact solving may legitimately use substantial resources.

### 7.2 Development deployment

`compose.dev.yaml` overlays the base deployment:

- Frontend Vite dev server with source bind mount and hot reload.
- Backend Uvicorn reload process with source bind mount.
- Optional dedicated lint/test services using the same locked dependencies.
- No host Node.js, Python, OR-Tools, or package manager.

### 7.3 Test deployment

- Frontend unit/lint/type-check container.
- Backend unit/integration/property-test container.
- Production-image smoke-test container.
- Playwright E2E container running bundled Firefox against the Compose web service.
- Performance profile that generates the approved 200-application/2,000-dependency fixture and records layout/preliminary timings on a documented reference machine.

### 7.4 Future hosted deployment

The web and API images remain separable. A future host can run both behind managed TLS. Multi-user hosting is not achieved merely by deploying these images: it requires authentication, tenant isolation, persistent job infrastructure, quotas, CSRF/rate controls, and a revised threat model. Those changes require a new architecture decision.

## 8. Crosscutting Concepts

### 8.1 Canonical domain state

- Browser state is the session source of truth.
- AS-IS contains every application exactly once.
- TO-BE is optional, read-only, and tied to a fingerprint of the AS-IS landscape and optimizer parameters.
- Presentation state—filters, search, zoom, selected view—is excluded from landscape semantics and optimization.
- Team colors are derived, not persisted; this avoids stale color mappings after renaming or import.

### 8.2 Validation

Validation has three layers:

1. JSON syntax and schema shape.
2. Domain invariants: unique team/application names, valid references, exactly-one ownership, no application self-dependency, positive optional frequency, fixed protocol values.
3. Operation rules: cascade confirmations, occupied-team deletion block, TO-BE invalidation, and optimization feasibility.

Errors use stable codes and JSON Pointer-like paths. Import accumulates independent errors rather than failing on the first one.

### 8.3 Schema evolution

- `schemaVersion` is mandatory.
- Version 1 exports exactly the documented v1 format.
- Additive implementation details do not silently change the file contract.
- A future major schema version gets an explicit migration adapter `vN -> current domain`.
- Exported optimization status never claims optimality unless the imported result also passes assignment and cost validation. A v1 import may preserve the status label but the API recalculates all derived metrics.

### 8.4 Determinism

Determinism is enforced at boundaries:

- Normalize Unicode strings and define case-sensitive uniqueness explicitly in the schema documentation.
- Sort applications, teams, dependencies, and adjacency lists before hashing, layout, aggregation, and exact model creation.
- Use SHA-256 over canonical JSON for landscape fingerprints.
- Fix Dagre options and the dense-layout threshold/algorithm and run them against stable dimensions.
- Canonicalize proposed-team labels from the lexicographic assignment.
- Use one CP-SAT search worker, fixed solver seed/settings, and explicit phase-by-phase tie resolution.
- Snapshot-test positions with a documented tolerance only where the layout engine emits floating-point coordinates.

### 8.5 Concurrency and cancellation

- The API event loop never runs solver work.
- Exactly one active job avoids accidental CPU exhaustion in the single-user release.
- Inter-process queues are bounded; progress events coalesce so a slow browser cannot cause unbounded memory growth.
- Every event has job ID, landscape fingerprint, sequence number, event type, and monotonic elapsed time.
- Cancellation is cooperative first, forced after a configurable short grace interval.
- Terminal job metadata has a bounded in-memory TTL and is deleted explicitly when the SPA replaces it.

### 8.6 Graph semantics

- Direction is source-knows-target.
- Reciprocal dependencies are two distinct directed records.
- Parallel dependency records remain separate in application projection and add separately in aggregation/cost.
- Aggregated internal dependencies are omitted, not rendered as self-loops.
- Counts in hover summaries respect current visible filters.
- Edge thickness uses a legend-aware scale and displays the exact count on hover, preventing visual scale from becoming the sole source of truth.

### 8.7 Security and privacy

- Default loopback binding limits exposure.
- The current Compose deployment makes no runtime internet requests and uses no CDNs, cookies, accounts, or telemetry. This is deployment-specific, not a permanent hosted-product guarantee.
- Strict Content Security Policy permits bundled resources only.
- JSON upload has configurable byte/item/depth limits before expensive validation.
- Increment 1 configures a 1 MiB gateway body limit and a short body timeout; schema item/string bounds limit validated landscape structures.
- Text is rendered as text, never injected as HTML.
- API validates all snapshots independently and does not trust browser-calculated costs or statuses.
- Complete import candidates cross the browser/API boundary for validation; optimization snapshots will cross the same boundary. Public hosting therefore creates a materially different privacy and security context that requires a new architecture decision and threat model before deployment.
- Nginx and API add secure headers appropriate to local HTTP operation.
- Dependency and container vulnerability scanning is part of CI when networked CI is later available, but runtime remains offline.

### 8.8 Error handling and observability

- User errors are actionable and field-oriented.
- Unexpected errors expose a correlation ID to the UI but not stack traces.
- Logs are local container stdout/stderr, structured, and exclude landscape payloads, application names, descriptions, and dependency details.
- No remote log sink exists.
- Runtime containers use non-root users, read-only filesystems, dropped Linux capabilities, `no-new-privileges`, bounded temporary filesystems, and digest-pinned base images.
- Solver terminal states and proof statuses are recorded in job status and exportable metadata.

### 8.9 Testing strategy

| Layer | Tools | Focus |
|---|---|---|
| Frontend unit | Vitest + Testing Library | State transitions, TO-BE invalidation, filtering, aggregation, metrics, reversed gradients, Home navigation, notification lifetimes |
| Layout worker | Vitest/browser worker harness | Stable sorted projection, fixed positions across repeated runs, cancellation of stale layout requests |
| Backend unit | Pytest | Domain validation, feasibility, scoring, balance, canonical labels, job state machine |
| Property tests | Hypothesis | Random valid landscapes, assignment invariants, aggregation/cost equivalence, import round trips |
| Exact oracle tests | Pytest + exhaustive enumeration on small graphs | CP-SAT result equals brute-force optimum for cut, balance, and lexical tie-break |
| API integration | Pytest HTTP client | Contract errors, atomic validation, SSE sequence, cancel/cleanup, one-job limit |
| Browser E2E | Playwright Firefox | Home and manual CRUD, JSON import/export, graph views, filtering/search, preliminary/exact status, cancellation, notification behavior |
| Performance | Generated benchmark fixture | Two-second graph target and five-second preliminary target on documented hardware |

Tests run in containers. Randomized tests record their seed on failure. Exact long-running tests use small bounded instances; a separate opt-in benchmark exercises larger cases without pretending a proof will finish quickly.

### 8.10 Dependency and build management

- JavaScript and Python dependencies are locked and reproducibly installed in images.
- Production images contain only runtime artifacts.
- License notices for Cytoscape.js, Dagre, OR-Tools, and other dependencies are generated and shipped.
- Architecture tests prevent frontend imports from backend internals and keep adapter dependencies pointing inward toward domain/application logic.

### 8.11 Increment governance and architecture feedback

Every increment maintains a documentation impact map. Architecture decisions and runtime discoveries are updated in arc42/ADRs when they occur; related req42, increment, README, user/contributor, contract/example, security, and deployment artifacts are reconciled by their owners. Broken links/examples, inaccurate commands, missing decisions, or unexplained documentation omissions fail the Definition of Done.

Delivery uses a repeating, sponsor-controlled increment loop:

```mermaid
flowchart LR
    PO["Product Owner"] -->|"proposed increment, criteria, user tests"| Sponsor["Sponsor"]
    Sponsor -->|"approved increment"| UX["UX designer: questions and mock-ups"]
    UX -->|"validated UX criteria"| Architect["Solution architect"]
    Architect -->|"architecture criteria"| Security["Security & Privacy Engineer"]
    Security -->|"security/privacy criteria"| Dev["Software developer"]
    Dev -->|"completed implementation"| Test["Testing engineer"]
    Test -->|"functional quality evidence"| Security
    Security -->|"passing security/privacy gate"| UAT["Sponsor + UX user acceptance"]
    UAT -->|"accepted"| PR["Commit, push, GitHub PR"]
    PR -->|"increment evidence"| PO
    UAT -->|"feedback"| PO
    Test -->|"defect"| Dev
    Dev -->|"architecture feedback"| Architect["Solution architect"]
    Architect -->|"clarification or non-material correction"| Dev
    Architect -->|"material design revision"| Sponsor
```

- After architecture approval, the Product Owner uses Scrum empirically: maintain the Product Goal and one ordered Product Backlog, then propose the smallest coherent, independently valuable and testable Sprint Goal. Development does not begin until the sponsor approves its value, scope, acceptance criteria, and user-test scenarios.
- The same approval applies to every subsequent increment; approval of the overall architecture is not blanket approval of all implementation work.
- The Requirements Engineer leaves the operating loop after the initial baseline. The Product Owner owns living requirements and updates req42 from approved input produced by every ongoing role.
- Automated tests are part of each increment rather than postponed until the end of the release. The testing engineer independently verifies the developer handoff.
- A failed required test or known blocking defect fails the quality gate and returns the increment to development. The testing engineer re-runs affected tests and the complete required regression suite after every correction cycle.
- The quality gate passes only when all required automated checks pass, no required acceptance-path test is skipped, and no known blocking defect remains.
- The Product Owner arranges user acceptance with the sponsor only after the quality gate passes and records feedback in the backlog.
- Sponsor user acceptance serves as the product-facing Sprint Review: working software is inspected, assumptions are adapted, and feedback is ordered in the Product Backlog rather than silently inserted into the active increment. A concise retrospective after handoff identifies process improvements for the next loop.
- The UX designer uses focused, one-question-at-a-time interviews and low-cost mock-ups before implementation when an interaction decision is uncertain. During or after user acceptance, they elicit usability feedback without leading the sponsor and translate observations into measurable requirements or backlog proposals; they do not silently expand active scope.
- The Security & Privacy Engineer participates in every increment proportionately: update the threat/privacy assessment, classify data, review secret and log exposure, inspect dependencies/containers/configuration, define automated checks, and record residual risk. Security is shared across roles, but this role owns the security/privacy assurance gate.
- A developer must raise an architecture feedback item when the approved design is contradictory, infeasible, materially riskier than documented, or invalidated by implementation evidence.
- The solution architect classifies the response as a clarification, non-material design correction, or material architecture change.
- Clarifications and non-material corrections are recorded in this document or an ADR and returned to development. Material changes alter externally visible behavior, quality goals, constraints, major technology, deployment, data contracts, security, or significant scope; they require sponsor approval before affected work resumes.
- Unaffected work within the approved increment may continue when it does not depend on the disputed decision.
- User acceptance can accept the increment, return a defect to development, or create/reprioritize non-blocking backlog work through the Product Owner. A returned defect must pass the automated quality gate again before user retest.
- Before an accepted increment is handed off, the solution architect or developer reconciles this arc42 document and affected ADRs with the implemented architecture. Architecture documentation drift fails the Definition of Done.
- After sponsor acceptance, the developer creates a cohesive feature-branch commit, pushes it to GitHub, and opens a pull request containing scope, relevant UX/architecture/security decisions, documentation changes, automated evidence, residual risks, and the user-acceptance result. The Product Owner may propose the next increment only after that pull request exists. Backlog refinement may continue earlier, but it does not authorize implementation.

### 8.12 Clean-code implementation policy

Clean code is an implementation acceptance concern, not an aesthetic afterthought. The developer applies these rules proportionately:

- Use names from the ubiquitous language and prefer intention-revealing names over abbreviations or technical shorthand.
- Keep functions, components, classes, and modules focused on one coherent responsibility; split code when multiple reasons to change emerge.
- Keep domain logic free of React, FastAPI, Cytoscape, Dagre, OR-Tools, filesystem, and HTTP details unless it belongs to a named adapter.
- Make dependencies explicit through parameters, constructors, or ports; avoid hidden global mutable state.
- Prefer immutable values and pure functions for scoring, aggregation, filtering, validation, and projections.
- Remove meaningful duplication, but do not introduce abstractions before a stable concept is visible.
- Represent domain states explicitly instead of relying on booleans or invalid combinations—for example, use the documented optimization status model.
- Keep error handling close to boundaries and preserve domain-specific error meaning through adapters.
- Write tests around externally observable behavior and domain rules; avoid tests coupled only to private implementation structure.
- Refactor within every increment. Code is not complete while known naming, duplication, complexity, dead-code, formatting, lint, type, or test problems remain.
- Comments explain non-obvious intent, constraints, or trade-offs; they do not restate readable code.
- Review size and complexity thresholds are guardrails, not targets. Any justified exception is recorded near the code or in the increment notes.
- Follow the official and broadly accepted conventions of each language and framework: strict TypeScript and React conventions, Python typing and PEP 8-compatible style, framework lifecycle/error-handling practices, secure defaults, pinned dependencies, and repository-local tool configuration. Deviations require a recorded reason.
- Keep the root README task-oriented and current: purpose, prerequisites, quick start, test commands, architecture/documentation links, and known limitations. Keep user and maintainer development guides synchronized with behavior and automation.

### 8.13 Domain-first project structure and hexagonal boundaries

- Organize source primarily by bounded context or domain capability. Within a context, group the domain model, use cases/application services, ports, and adapters that belong together.
- Name folders and files with the ubiquitous language—for example, `landscape_modelling`, `visualization`, and `team_optimization`—instead of building top-level dumping grounds such as `controllers`, `services`, `models`, `helpers`, or `utils`.
- Dependencies point inward: domain code depends on no UI, database, HTTP, framework, graph, solver, or filesystem implementation; application use cases depend on domain concepts and declared ports; adapters implement those ports.
- Keep driving adapters such as HTTP routes and UI command handlers distinct from driven adapters such as JSON exchange, solver integration, persistence, or external architecture-tool integration.
- Composition roots wire concrete adapters to ports. Avoid service locators and hidden global dependencies.
- Apply hexagonal structure proportionately. Do not create an interface, port, repository, or factory unless there is a real boundary, replaceable dependency, testing seam, or domain reason.
- Architecture-boundary tests and code review enforce dependency direction and prevent technical frameworks from leaking into the domain.
- When an increment introduces or moves a bounded context, port, adapter, or composition root, update the building-block and code-mapping sections of this document.

Automated gates include formatting, linting, strict TypeScript checking, Python static/type checks selected during implementation, unit/integration tests, and architecture-boundary tests. Passing tools is necessary but does not replace human review for clarity.

## 9. Architecture Decisions

### ADR-001 — Browser-owned state with an ephemeral optimization backend

**Decision:** Keep the landscape in browser memory; use a backend only for validation and CPU-intensive optimization jobs.

**Rationale:** Meets stateless requirements, minimizes server complexity, keeps editing responsive, and preserves a path to future persistence without forcing it now.

**Consequences:** Refresh loses state unless exported; Home makes this limitation explicit, while the application avoids unverifiable saved/dirty claims. Optimization job recovery across backend restart is not provided.

### ADR-002 — Separate SPA and Python optimization API

**Decision:** Use React/TypeScript for interaction and Python/FastAPI for optimization.

**Rationale:** The browser ecosystem is strongest for interactive graph UI; Python has first-class OR-Tools support and concise modelling/testing.

**Consequences:** Two language toolchains and duplicated domain representations exist, mitigated by the canonical JSON Schema and cross-language contract fixtures.

### ADR-003 — Cytoscape.js with off-thread hybrid deterministic layout

**Decision:** Render with Cytoscape.js. In a dedicated Web Worker use pinned Dagre for projections containing at most 500 dependency records and a Conwaze-owned linear-time SCC/layer/grid layout for denser projections. Feed fixed coordinates to Cytoscape's preset layout.

**Rationale:** Cytoscape supports the required interaction and gradient styling. The Firefox spike showed ELK did not finish the 200/2,000 benchmark within 15 seconds and Dagre took about 7.5 seconds on that dense input. The approved hybrid completed under the unchanged two-second assertion while retaining Dagre's higher-quality directed layout for ordinary landscapes. Sorted input, fixed options, deterministic SCC traversal, and preset rendering preserve reproducibility; off-thread execution protects responsiveness.

**Consequences:** The 500-edge threshold is an architectural constant and must be benchmarked before change. Dense layouts prioritize timely, stable exploration over crossing minimization. Both layout paths require deterministic regression coverage.

**Consequences:** A short implementation spike must verify reversed gradients, parallel-edge routing, Firefox rendering, and two-second layout performance before broad UI work.

### ADR-004 — CP-SAT exact optimization with explicit lexicographic phases

**Decision:** Model the exact constrained partition in OR-Tools CP-SAT and solve cut, balance, and alphabetical tie-break in separate fixed phases.

**Rationale:** CP-SAT represents discrete assignment directly and returns explicit `FEASIBLE`, `INFEASIBLE`, and `OPTIMAL` statuses. Separate phases avoid fragile weighted-objective constants.

**Consequences:** Exact runtime can be extremely long. Single-worker deterministic mode may be slower than parallel solving. This is accepted in favor of the stated proof and reproducibility requirements.

### ADR-005 — Custom fast heuristic before exact work

**Decision:** Use a constructive feasible assignment plus randomized local moves/swaps under a fixed five-second budget.

**Rationale:** Feasibility is simple to construct once arithmetic checks pass, while exact CP-SAT cannot guarantee an early feasible result for every large input. The heuristic also supplies a useful exact-solver hint.

**Consequences:** Preliminary quality and assignment vary. The UI must label it honestly and tests focus on feasibility, budget, and cost correctness—not a fixed assignment.

### ADR-006 — Server-Sent Events for progress; REST for commands

**Decision:** Stream one-way progress over SSE and use REST for start/status/cancel/cleanup.

**Rationale:** Progress is server-to-browser only; SSE is simpler than a bidirectional WebSocket and is natively supported by browsers and FastAPI.

**Consequences:** Reconnection uses event sequence/status polling; binary transport and client-to-server streaming are unnecessary.

### ADR-007 — Versioned JSON Schema as the exchange contract

**Decision:** Check in a JSON Schema used by browser, backend, docs, examples, and contract tests.

**Rationale:** The format must be human-editable, atomic, documented, and extensible toward external adapters.

**Consequences:** Cross-field domain validation still requires code. Schema changes require explicit compatibility review.

### ADR-008 — Nginx same-origin gateway

**Decision:** Serve SPA assets and proxy `/api` from one loopback origin.

**Rationale:** Simplifies local startup, avoids CORS configuration, supports immutable asset caching, and resembles a future hosted deployment.

**Consequences:** One additional small runtime container and configuration file.

### ADR-009 — Sponsor-approved increments with bidirectional architecture feedback

**Decision:** Insert a Product Owner planning and acceptance role between architecture approval and implementation, and permit developers to return implementation evidence to the solution architect.

**Rationale:** Small approved increments reduce delivery risk and create frequent opportunities for user validation. Architecture is a maintained hypothesis: implementation can reveal constraints or contradictions that design review did not expose.

**Consequences:** Implementation is not a purely linear handoff. Increment planning and material design changes introduce explicit approval gates, while automated tests and user acceptance occur during every increment.

### ADR-010 — Pragmatic DDD architecture and clean-code implementation

**Decision:** Use domain-driven design to shape architecture and ubiquitous language, and require clean-code principles during implementation and review.

**Rationale:** Conwaze contains nontrivial domain rules around directed dependencies, arrangements, aggregation, and optimization status. Keeping those concepts explicit and independent from libraries improves correctness and future integration. Clean-code discipline keeps those boundaries understandable as increments accumulate.

**Consequences:** Domain terminology and boundaries must be maintained deliberately. Adapters may contain translation code rather than leaking external models inward. Developers must reserve time for refactoring and quality checks in every increment. DDD does not justify premature microservices, repositories, factories, or abstractions that the domain does not need.

### ADR-011 — UX discovery, living architecture documentation, and PR-based increment handoff

**Decision:** Add a UX designer to each increment, keep arc42 synchronized as part of the Definition of Done, and close every sponsor-accepted increment through a feature-branch GitHub pull request.

**Rationale:** Early mock-ups make interaction mistakes cheaper to correct; observed user tests improve requirements incrementally. Living architecture documentation prevents implementation knowledge from becoming tribal, while a pull request provides one reviewable package of code, decisions, documentation, tests, and acceptance evidence.

**Consequences:** UX findings do not bypass Product Owner scope control. Either the solution architect or developer must update this document when architecture changes. An increment is not ready for the next planning cycle until sponsor acceptance is recorded and its GitHub pull request exists.

### ADR-012 — Domain-first code organization with pragmatic hexagonal architecture

**Decision:** Structure the repository around bounded contexts and domain capabilities, with ports and adapters inside the owning context. Technical type is a secondary organization criterion, not the repository's primary structure.

**Rationale:** The code should communicate the business problem and preserve domain boundaries as visualization, optimization, and integrations grow. Hexagonal dependency direction isolates domain rules from React, FastAPI, graph libraries, solvers, file formats, and future hosted infrastructure.

**Consequences:** File and folder names use the ubiquitous language. Framework entry points remain thin adapters, composition is explicit, and architecture tests guard inward dependencies. The team applies the pattern pragmatically and avoids empty abstractions where no boundary exists.

### ADR-013 — Product Owner-owned living requirements and continuous cross-functional loop

**Decision:** The Requirements Engineer produces only the initial req42 baseline. After sponsor approval, the Product Owner owns req42 as a living, versioned product document. Architecture, UX, development, testing, security/privacy, user acceptance, and relevant deployment responsibilities participate in every increment and feed approved learning back into requirements.

**Rationale:** Requirements evolve through evidence rather than a single up-front phase. One continuing owner prevents document drift, while cross-functional participation exposes usability, feasibility, quality, security, privacy, and operability concerns before increment closure.

**Consequences:** The Product Owner must reconcile req42 before increment handoff. Material requirement changes remain sponsor-controlled. The Requirements Engineer is not repeatedly reintroduced for routine refinement, and no specialist role may silently alter active scope outside Product Owner governance.

### ADR-014 — Scrum product ownership and small empirical increments

**Decision:** The Product Owner manages Conwaze through a clear Product Goal, one ordered Product Backlog, small Sprint Goals, transparent Definitions of Done, sponsor-facing Sprint Reviews, and short retrospectives.

**Rationale:** Small independently valuable increments shorten feedback cycles and reduce the cost of incorrect product assumptions. Working software, automated evidence, and direct sponsor feedback provide the empirical basis for adapting requirements and backlog order.

**Consequences:** Active scope is protected from silent growth. Feedback may refine the backlog at any time but enters implementation only through an approved increment or an explicitly approved Sprint Goal change. Progress is judged by customer value, validated learning, and usable increments rather than velocity or output volume.

## 10. Quality Requirements

### 10.1 Quality tree

```mermaid
mindmap
  root((Conwaze quality))
    Correctness
      Honest proof status
      Valid assignments
      Atomic import
    Performance
      2s graph benchmark
      5s preliminary proposal
      Responsive during exact solve
    Reproducibility
      Deterministic layout
      Deterministic exact result
    Privacy
      Local-only data
      No telemetry
    Portability
      Docker-only host setup
      Offline runtime
    Maintainability
      Adapter boundaries
      Typed contracts
      Layered tests
```

### 10.2 Quality scenarios

| ID | Scenario | Acceptance response |
|---|---|---|
| QS-01 | Given 200 applications and 2,000 directed dependencies on the documented reference computer, the user opens the application graph. | Sorted projection, worker layout, and Cytoscape rendering make the graph interactive within two seconds. |
| QS-02 | Given the QS-01 landscape and feasible `k,L,U`, the user starts optimization. | A valid preliminary assignment is visible within five seconds and is marked not proven optimal. |
| QS-03 | Exact optimization runs for an extended period while the user filters, searches, pans, zooms, and switches views. | Interactions remain usable because solving is isolated in another process and progress events are coalesced. |
| QS-04 | The user cancels exact work after an incumbent was reported. | Work stops cooperatively or by process fallback, editing unlocks, and the retained proposal is marked cancelled/best-known. |
| QS-05 | CP-SAT returns a feasible result without completing proof. | Conwaze never labels the assignment optimal. |
| QS-06 | Identical input and parameters are solved exactly twice. | Both completed exact runs yield identical canonical proposed-team membership. |
| QS-07 | Identical landscape/view/filter settings are rendered twice. | Node positions and deterministic edge offsets match within documented coordinate tolerance. |
| QS-08 | A JSON file contains several schema and reference errors. | Import changes no state and reports every independently detectable error with a field path. |
| QS-09 | The user refreshes after editing without export. | Firefox displays a data-loss warning where the platform permits it. |
| QS-10 | Network access is unavailable after images are built. | Conwaze starts and all features operate without external requests. |
| QS-11 | A future developer adds a Structurizr adapter. | They translate between Structurizr and core landscape DTOs without modifying graph or optimization domain logic. |
| QS-12 | A malformed/oversized JSON file is submitted. | Size/depth/schema limits reject it without corrupting state or exhausting the API process. |

## 11. Risks and Technical Debt

| ID | Risk / deliberate debt | Probability | Impact | Mitigation / validation |
|---|---|---:|---:|---|
| AR-01 | Exact graph partitioning may be impractical at 200 applications. | High | High | Honest status, heuristic first, incumbent streaming, cancellation, solver hint, symmetry breaking, and an early solver benchmark spike. |
| AR-02 | Deterministic single-worker CP-SAT is slower than parallel search. | High | Medium | Accept trade-off for exact reproducibility; benchmark and document it. A later optional fast-exact nondeterministic mode would require a requirements change. |
| AR-03 | Sequential alphabetical tie resolution may require many additional solves after the main optimum. | Medium | Medium | Reuse fixed model constraints/hints, canonical symmetry, measure separately, and show a `finalizing deterministic result` phase. |
| AR-04 | Cytoscape gradient behavior with arrowheads and parallel curves may not exactly match the reversed-color concept. | Medium | High | Build a focused rendering spike and stakeholder screenshot review before full graph implementation. |
| AR-05 | Directed layout engines exceed two seconds on dense realistic landscapes. Spike-confirmed and mitigated in Increment 2. | Medium | High | Pinned Dagre for ordinary graphs; approved linear-time dense fallback above 500 edges; deterministic 200/2,000 Firefox gate on every relevant change. |
| AR-06 | Dense graphs remain unreadable even if technically rendered. | High | Medium | Filters, aggregation, search, exact hover counts, clamped width/size scales, and explicit theoretical-case exclusion from performance target. |
| AR-07 | Browser/server validation implementations drift. | Medium | High | Canonical schema, shared valid/invalid fixture corpus, generated schema tests, and backend authority. |
| AR-08 | Users may close a stateless session without exporting it. | High | Low | Explain the limitation prominently on permanent Home; do not imply that Conwaze can verify browser file saving. |
| AR-09 | Multiprocessing behavior and forced cancellation vary by host OS/container runtime. | Medium | Medium | Linux containers standardize runtime; integration-test cooperative and forced paths. |
| AR-10 | No persistence means backend restart loses the exact job and browser refresh loses the landscape. | Accepted | Medium | This is intentional first-iteration debt; export and warnings are required. |
| AR-11 | No authentication is unsafe if loopback binding is changed casually. | Medium | High | Default and document loopback-only exposure; hosted deployment requires a new security architecture. |
| AR-12 | Team colors may collide or become hard to distinguish at 20 teams. | Medium | Medium | Curated palette plus deterministic variation, mandatory legends/labels, and exact hover text; formal accessibility remains out of scope. |
| AR-13 | Approval gates could produce oversized increments or unnecessary delay. | Medium | Medium | Product Owner proposes small independently testable slices, records decisions concisely, and escalates only material architecture changes to sponsor review. |
| AR-14 | DDD or clean-code language could be applied ceremonially and over-engineer a small local product. | Medium | Medium | Prefer modular boundaries and plain domain objects; introduce patterns only when they protect an identified invariant, boundary, or variation point. |

### 11.1 Mandatory architecture spikes before feature implementation

1. **Graph spike:** Firefox rendering of 200 nodes/2,000 parallel-capable directed edges, reversed gradients, arrowheads, worker layout, deterministic rerun, and interaction. Increment 2 rejected ELK and dense Dagre timing, then validated the sponsor-approved hybrid fallback under the two-second assertion.
2. **Solver spike:** Representative and adversarial graphs for heuristic timing, exact model size, incumbent callbacks, cancellation, deterministic rerun, and lexicographic phase behavior.
3. **Contract spike:** JSON Schema validation in TypeScript and Python using one fixture corpus, including accumulated domain errors.

If a spike invalidates a major decision, update this document and return it for design review before continuing.

## 12. Glossary

| Term | Meaning in this design |
|---|---|
| Application graph | Directed graph with one node per application and one edge per recorded dependency. |
| Aggregated team graph | Directed graph derived from an arrangement; team nodes replace applications and visible cross-team dependencies are counted per direction. |
| Arrangement | Complete mapping of every application to exactly one team. |
| AS-IS | User-editable current arrangement. |
| TO-BE | Separate read-only optimizer-generated arrangement. |
| Cut / cut count | Number of directed dependency records crossing team boundaries. |
| Incumbent | Best feasible assignment reported so far during optimization. |
| Preliminary | Time-bounded heuristic result with no proof of optimality. |
| Proven optimal | Result for which all three lexicographic phases completed with solver proof. |
| Balance score | Sum of squared team sizes; minimizing it minimizes variance for fixed application/team counts. |
| Canonical team labels | Neutral proposed-team numbering derived consistently to eliminate label permutation ambiguity. |
| Landscape fingerprint | SHA-256 of canonical semantic landscape JSON used to reject stale job events/results. |
| Projection | Pure derivation of visible graph nodes, edges, styles, metrics, and summaries from canonical state and filters. |
| SSE | Server-Sent Events, the one-way HTTP event stream used for optimization progress. |
| SPA | Single-page browser application. |
| CP-SAT | OR-Tools constraint-programming solver over integer/Boolean models. |
| Dagre | Directed graph layout engine used for ordinary application graphs. |
| Dense layout | Deterministic SCC condensation, dependency layering, and stable grid fallback used above 500 visible dependency records. |

## Review Record

| Version | Reviewer | Decision | Date | Notes |
|---|---|---|---|---|
| 0.1 | Solution architect / sponsor | Pending | — | Initial solution proposal based on REQ42.md v0.1. |
| 0.2 | Solution architect / sponsor | Pending | — | Added Product Owner increment governance, per-increment user acceptance, and developer-to-architect feedback. |
| 0.3 | Solution architect / sponsor | Approved | 2026-07-20 | Approved baseline with pragmatic DDD bounded contexts and clean-code implementation policy. |
| 0.4 | Solution architect / sponsor | Approved | 2026-07-20 | Made the per-increment automated quality gate, defect loop, user acceptance, and next-increment gate explicit. |
| 0.5 | Sponsor | Approved | 2026-07-20 | Added UX discovery and UAT learning, idiomatic development/documentation duties, living arc42 ownership, and GitHub PR handoff per accepted increment. |
| 0.6 | Sponsor | Approved | 2026-07-20 | Required domain-first code organization with pragmatic hexagonal ports, adapters, composition roots, and dependency-direction checks. |
| 0.7 | Sponsor | Approved | 2026-07-20 | Established Product Owner ownership of living req42 after initial handoff and continuous participation by all ongoing roles, including security/privacy. |
| 0.8 | Sponsor | Approved | 2026-07-20 | Established Scrum product ownership, small Sprint Goals, sponsor-facing Sprint Reviews, empirical backlog adaptation, and retrospectives. |
| 0.9 | Solution architect | Accepted implementation reconciliation | 2026-07-20 | Recorded Increment 1 gateway/container/image hardening and the completed security/privacy gate; no material change to the approved topology or product behavior. |
| 1.0 | Sponsor | Approved increment architecture | 2026-07-20 | Authorized Increment 2's Cytoscape application graph and mandatory layout/rendering spike. |
| 1.1 | Sponsor / solution architect | Approved evidence-driven revision | 2026-07-20 | Replaced ELK after its dense spike exceeded 15 seconds; retained Dagre for ordinary graphs and added the approved deterministic dense fallback after Dagre measured about 7.5 seconds. |
| 1.2 | Sponsor / solution architect | Approved UAT correction | 2026-07-20 | Added shared circular geometry and post-layout obstacle routing; bounded full collision scans at 500 edges after the first correction measured 3.2 seconds on the dense gate. |
| 1.3 | Product Owner / solution architect | Reconciled UX correction | 2026-07-20 | Added ephemeral guided Data-step state and accessible help; moved dense route controls into projection after repeated renderer mutation caused benchmark flakiness. |
| 1.4 | Product Owner / solution architect | Reconciled sponsor feedback | 2026-07-20 | Added permanent onboarding and event-based notifications; removed export baselines and unload interception because browser download completion is unverifiable. |
| 1.5 | Product Owner / solution architect | Reconciled sponsor feedback | 2026-07-20 | Added renderer-local application-neighborhood focus classes without changing the graph projection or domain model. |
| 1.6 | Product Owner / solution architect | Increment 3 design | 2026-07-21 | Defined the deterministic one-pass AS-IS team projection, area-based node geometry, ordered aggregation/protocol summaries, renderer reuse boundary, and perspective-switch lifecycle. |
| 1.7 | Solution architect / developer | Increment 3 implementation reconciliation | 2026-07-21 | Confirmed separate pure projections over a shared renderer, dimension-aware worker layout, per-node route clearance, deterministic team IDs/metrics, and unchanged backend/deployment boundaries. |
| 1.8 | Product Owner / solution architect | Increment 3 UAT correction | 2026-07-21 | Added presentation-only Data sorting/filtering, map-like viewport gestures, semantic build-version display, and truthful backend-boundary wording without changing canonical data, API, schema, or deployment topology. |

## Reference Documentation

- [arc42 template overview](https://arc42.org/overview)
- [Cytoscape.js documentation](https://js.cytoscape.org/)
- [Dagre project documentation](https://github.com/dagrejs/dagre)
- [Google OR-Tools CP-SAT documentation](https://developers.google.com/optimization/cp/cp_solver)
- [FastAPI Server-Sent Events documentation](https://fastapi.tiangolo.com/tutorial/server-sent-events/)
- [Vite documentation](https://vite.dev/guide/)
