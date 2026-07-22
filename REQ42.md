# Conwaze — req42 Requirements Baseline

**Status:** Approved baseline
**Version:** 1.14
**Date:** 2026-07-22
**Language:** English
**Requirements owner:** Product Owner after initial baseline handoff
**Initial user and acceptance authority:** Solution Architect (project sponsor)

This document organizes the current product knowledge using the twelve req42 artifact areas. It is a living requirements baseline rather than a frozen specification.

**Current increment:** Increment 5 - graph focus and filtering accepted and complete as release `0.5.0`; see [INCREMENT-05.md](INCREMENT-05.md) and [PR #8](https://github.com/porygon-zero/conwaze-app/pull/8). The PR is open and mergeable, with manual merge retained by the primary user; the increment is not yet merged or deployed.

## 1. Business Goals

### 1.1 Product vision

Conwaze is a decision-support web application for visualizing the relationship between a software landscape and its team ownership. It helps a solution architect reason about current and possible future team structures, identify communication-heavy organizational boundaries, and discover candidate domains or subdomains as unnamed clusters of closely related applications.

Conwaze does not make organizational decisions automatically. Its generated structures are evidence and exploration aids that a human interprets and may later label as domains or subdomains.

### 1.2 Business goals

| ID | Goal | Success indication |
|---|---|---|
| BG-01 | Make application dependencies understandable as an interactive directed graph. | A user can inspect applications, ownership, direction, protocol, frequency, and dependency details. |
| BG-02 | Expose the relationship between architecture and team ownership. | A user can aggregate applications into team nodes and see directional cross-team communication. |
| BG-03 | Support reasoning about alternative ownership structures. | A user can request a constrained number of proposed teams and compare AS-IS with TO-BE. |
| BG-04 | Reduce cross-team dependencies in proposed structures. | The optimizer reports a proposal, its cost, and the absolute and percentage improvement over AS-IS. |
| BG-05 | Reveal potential domain boundaries. | The optimizer produces neutral, unnamed clusters that a solution architect can interpret afterward. |
| BG-06 | Make early experimentation private and easy to run. | The complete application runs locally, offline, through Docker Compose. |

### 1.3 First-iteration outcome

The first iteration is a single-user tool for its solution-architect sponsor. If useful, it may later be extended for other solution architects in the company and eventually for a broader audience.

## 2. Stakeholders

| Stakeholder | Interest | Responsibility / influence |
|---|---|---|
| Solution architect / sponsor | Understand landscapes, team boundaries, and possible domains. | Primary user, requirements owner, design reviewer, and acceptance authority. |
| Other company solution architects | Reuse the analysis approach on other landscapes. | Future users; not required in the first iteration. |
| Engineering and organizational leaders | Use evidence in team-design discussions. | Potential indirect/future consumers of analysis results. |
| Project maintainer | Build, test, run, and later host Conwaze. | Solely owns maintenance direction; needs reproducible, containerized workflows and maintainable architecture. |

No accounts, roles, authentication, or authorization are required in the first iteration.

### 2.1 Project governance and licensing

Conwaze is a personal project maintained solely by porygon-zero. Its source is
shared under the MIT License so others may use, study, modify, redistribute, or
fork it. Public availability is not an invitation to collaborative maintenance:
external contributions are not accepted, and no support, feature-review,
release, or compatibility commitment is implied.

## 3. Scope

### 3.1 In scope

- Maintain one non-persisted software landscape per browser session; backend validation and optimization requests may contain complete landscape snapshots.
- Create and edit teams, applications, and directed dependencies through forms and tables.
- Import and export the complete working state as versioned, human-readable JSON.
- Visualize application dependencies as an interactive directed graph.
- Aggregate applications and dependencies into a directed team graph.
- Switch independently between AS-IS / TO-BE and Applications / Teams, producing four graph views.
- Filter by owning team and dependency protocol, search nodes, and inspect hover summaries.
- Generate a fast preliminary team proposal subject to exact team-count and team-size constraints.
- Continue with exact optimization in the background until optimality is proven or the user cancels it.
- Compare AS-IS and TO-BE cross-team dependency costs.
- Run the current self-hosted deployment with Docker Compose as the only required host-side tool; preserve a path to a separately approved hosted deployment.
- Include automated unit, integration, and Firefox end-to-end tests.
- Include a fictional importable example of approximately 10–20 applications.

### 3.2 Out of scope for the first iteration

- Multiple users, accounts, authentication, authorization, and collaboration.
- Server-side persistence or a catalogue of saved landscapes.
- Multiple simultaneous TO-BE scenarios.
- Manual editing of a TO-BE proposal.
- Naming discovered domains or subdomains in the application.
- Structurizr integration, CSV exchange, or other external adapters.
- Source-code scanning or automatic dependency discovery.
- Direct graph editing or persistent manual node positioning.
- Using frequency, protocol, complexity, business value, team size, or skills as optimization weights.
- Chrome, Edge, Safari, or mobile-browser support.
- Formal accessibility compliance certification.
- Hosted production deployment in the first iteration.

### 3.3 System context

```mermaid
flowchart LR
    User["Solution architect"] -->|"Create, edit, explore, optimize"| Conwaze["Conwaze in local Docker environment"]
    JSON["Versioned JSON file"] -->|"Atomic import"| Conwaze
    Conwaze -->|"Complete export"| JSON
    Conwaze -.->|"Future adapter"| Structurizr["Structurizr and other architecture tools"]
```

The current Compose deployment uses only local services and sends no telemetry, analytics, crash reports, or remote logs. Import validation sends complete landscape candidates to the Conwaze backend. A future hosted deployment therefore transmits those candidates, and later optimization snapshots, to the hosting environment and requires a new security/privacy approval.

## 4. Product Backlog

Backlog priorities use **Must**, **Should**, and **Future**. All Must items belong to the first usable iteration.

### 4.1 Epics and features

| ID | Epic / feature | Priority |
|---|---|---|
| E-01 | Landscape modelling and validation | Must |
| E-02 | JSON import and export | Must |
| E-03 | Interactive application visualization | Must |
| E-04 | Aggregated team visualization | Must |
| E-05 | TO-BE clustering and exact optimization | Must |
| E-06 | AS-IS / TO-BE comparison | Must |
| E-07 | Containerized development, testing, and runtime | Must |
| E-08 | Example landscape and user documentation | Must |
| E-09 | Structurizr and external-tool adapters | Future |
| E-10 | Multi-user hosted product | Future |
| E-11 | Richer optimization inputs | Future |
| E-12 | Large-landscape Data search, sorting, and scalable table navigation | Future |
| E-13 | Persistent and nonvisual graph inspection for keyboard and assistive-technology users | Future |

### 4.2 User stories and acceptance criteria

#### US-01 — Manage teams

As a solution architect, I want to create, rename, and delete teams so that the current ownership model is represented.

Acceptance criteria:

- Team names are unique and non-empty.
- A team initially contains only its name and owned applications.
- A team that owns applications cannot be deleted until its applications are reassigned or deleted.
- Manual creation is presented as a freely navigable Teams → Applications → Dependencies workflow; the current step retains the complete overview table and edit/delete actions.
- The Teams step explains that teams own applications without redundant decorative terminology.

#### US-02 — Manage applications

As a solution architect, I want to manage applications so that the landscape can be described manually.

Acceptance criteria:

- An application has a unique, non-empty name that serves as its identifier.
- An application has an optional multi-line description.
- Every application belongs to exactly one team at all times.
- Renaming an application updates every reference consistently.
- Deletion requires confirmation and removes all incoming and outgoing dependencies.
- The Applications step explains ownership, shows prerequisite guidance when no team exists, and clearly distinguishes add from edit mode.

#### US-03 — Manage dependencies

As a solution architect, I want to record directed dependencies so that architectural communication is represented accurately.

Acceptance criteria:

- A dependency points from the application that knows about/depends on another application to the known/depended-on application.
- A dependency has an internal identifier, a required non-unique short name, source, target, protocol, and optional description.
- An application cannot depend on itself.
- Multiple dependencies with identical endpoints and protocol are allowed because they may represent different endpoints, queues, or use cases.
- Protocol is selected from the fixed catalogue in section 8.
- Frequency is optional. If present, it contains a positive decimal value and one of: per second, minute, hour, day, week, or month.
- Normalization uses seven days per week and 30 days per month.
- The Dependencies step explains source-to-target direction, shows prerequisite guidance until two applications exist, and clearly distinguishes add from edit mode.
- Contextual help for ownership, direction, protocol, and frequency is available by pointer hover and keyboard focus.

#### US-04 — Import a landscape

As a solution architect, I want to import a JSON file so that I can resume or exchange an analysis.

Acceptance criteria:

- The schema is documented and explicitly versioned.
- Import validates the complete file before changing current state.
- Import into a non-empty session asks for confirmation before opening the file chooser and warns that unexported in-memory work will be replaced; cancellation preserves the current landscape.
- If any validation fails, the entire import is rejected, the existing state is preserved, and all detectable validation errors are listed clearly.
- A valid file restores applications, teams, dependencies, AS-IS, TO-BE, clustering parameters, and optimization status.
- A successful import notification disappears automatically after five seconds; import errors remain until dismissed or corrected.

#### US-05 — Export a landscape

As a solution architect, I want to export the complete analysis so that the stateless application does not lose my work.

Acceptance criteria:

- One human-readable JSON file contains the complete, unfiltered landscape, both arrangements, clustering parameters, and optimization status.
- Presentation filters never remove data from export.
- Export reports only that the browser download started and does not claim that the file was saved.
- The export notification disappears automatically after five seconds.

#### US-06 — Understand stateless data handling

As a user of a stateless application, I want clear and truthful data-handling guidance so that I can decide when to export.

Acceptance criteria:

- Home states that Conwaze does not persist landscapes, that complete import candidates are sent to the local Docker backend and do not leave the computer in the supplied setup, and that JSON export is required to revisit work later.
- Conwaze does not track whether the current document has been exported, show clean/dirty status, or install a close/refresh warning.
- Conwaze does not claim to know whether a browser download was saved.
- A visible **Unload landscape** action asks for confirmation, atomically clears the current session, and returns Home without claiming that the discarded work was exported.

#### US-07 — Explore the application graph

As a solution architect, I want an interactive application graph so that I can understand directed dependencies.

Acceptance criteria:

- The graph supports zooming and panning.
- Layout is automatic and deterministic; unchanged data and settings produce the same layout.
- Users do not manually position nodes.
- Application nodes are colored by the selected AS-IS or TO-BE team and have a visible legend.
- Application nodes are equal-size circles. Long labels use an ellipsis and the complete name remains available on hover.
- Directed edges have arrowheads.
- Dependency routes avoid unrelated application nodes whenever possible; the supplied example must have no such intersection and dense landscapes use deterministic best effort.
- Hovering a dependency emphasizes it and fades all other dependency edges until hover ends.
- Hovering an application emphasizes it, its directly connected applications, and all of its inbound and outbound dependencies while dimming the rest of the graph until hover ends.
- Clicking an application or team node pins its hover-style one-hop emphasis and fits that neighborhood with bounded zoom. Repeated clicks alternate between fitting the node and its neighborhood; clicking another node transfers focus, while clicking a non-node clears pinned emphasis without changing Find state.
- For `A -> B`, an edge uses B's team color near A and A's team color near B (a reversed endpoint-color gradient).
- Protocol is shown through filters and hover details, not edge color.
- Application hover shows name, selected-arrangement team, description, inbound count, and outbound count.
- Dependency hover shows name, source, target, protocol, description, and frequency.
- Home, Data, and Graph are separate top-level views; all remain directly accessible.
- A new empty session opens Home. A valid imported session opens Graph automatically.
- Home explains the Describe → Visualize → Explore journey and labels Explore as coming soon rather than currently available.
- Home offers primary **Create a landscape** and secondary **Import landscape** actions. When the current session already contains a landscape, the create action becomes **Open current Graph**.
- **Import landscape** and **Export landscape** remain visible in the header on Home, Data, and Graph. JSON remains identified in format guidance. Home also retains its onboarding import action.
- Empty Graph explains that teams, applications, and directed dependencies create the visualization, and offers **Create a landscape** and **Import landscape** actions matching Home; creation opens Data at Teams.
- Empty Graph fits between the header and footer without requiring vertical scrolling at the supported desktop viewport.
- Successful import opens Graph automatically, while manual modelling does not force a view change.
- The graph initially fits its contents and maximizes available viewport space.
- A successfully imported landscape with at least 200 dependency records initially opens at Teams; smaller imports and manually modelled landscapes initially open at Applications. Both perspectives remain immediately available.
- Empty-canvas drag and middle-button drag pan; mouse-wheel scrolling zooms at the pointer.
- Conwaze does not intercept Firefox's `Cmd/Ctrl +`, `Cmd/Ctrl -`, or `Cmd/Ctrl 0` page-zoom shortcuts.
- Overlay controls and the team legend can be hidden explicitly and restored through a small visible control.
- At 200% zoom in the supported desktop Firefox environment, the shell, forms, notices, and graph controls reflow without page-level horizontal scrolling; wide data tables may scroll within their own container.
- Interactive controls expose a consistent visible keyboard-focus indicator.

#### US-08 — Explore the aggregated team graph

As a solution architect, I want applications and dependencies aggregated by team so that organizational coupling becomes visible.

Acceptance criteria:

- Team-node area/size is proportional to its application count, with a readable minimum size.
- Team nodes are circular, show the team name and correctly pluralized application count, and use bounded diameters while preserving area proportionality.
- Teams with zero applications remain visible at the minimum size and show `0 apps`.
- Only cross-team dependencies are shown; internal dependencies produce no self-loop.
- Directed dependencies in opposite directions remain separate aggregated edges.
- Aggregated-edge thickness is proportional to the number of underlying recorded dependencies in that direction.
- Aggregated edges use the same reversed endpoint-color gradient as application edges.
- Team hover shows team name, application count, application names, cross-team inbound count, and cross-team outbound count.
- Team hover also shows the count of internal dependency records omitted from the aggregated edges.
- Hovering a team emphasizes it, directly connected teams, and all inbound/outbound aggregated edges while dimming the rest of the graph.
- Aggregated-edge hover shows source team, target team, dependency count, and protocol breakdown.
- Aggregated edges have no persistent count label in this increment; exact counts remain available on hover.
- Hover summaries are sufficient; no click-through detail panel is required.

#### US-09 — Switch graph perspectives

As a solution architect, I want independent arrangement and aggregation switches so that I can inspect four consistent graph views.

Acceptance criteria:

- One control switches AS-IS / TO-BE.
- One control switches Applications / Teams.
- The Applications / Teams control sits beside the arrangement badge in graph controls; Applications is the default.
- One graph is visible at a time.
- Switching graph level automatically fits the new graph.
- TO-BE views are unavailable until a proposal exists.

#### US-10 — Filter and search

As a solution architect, I want to reduce graph noise and find nodes quickly.

Acceptance criteria:

- Multiple teams can be selected in the team filter.
- Nonmatching applications and all incident edges are hidden.
- Multiple protocols can be selected in the protocol filter.
- Protocol filtering shows the subgraph induced by matching dependencies: nonmatching edges and applications with no matching incident dependency are hidden, and team nodes/aggregated edges are recalculated from visible dependencies.
- User-facing protocol labels lead with the protocol style, including **REST (HTTP)**, **GraphQL (HTTP)**, and **SOAP (HTTP)**; the versioned JSON values remain unchanged for compatibility.
- Searching for an application or team highlights and centers the selected match without hiding the remaining graph.

#### US-10A — Navigate Data lists

As a solution architect, I want predictable ordering and quick prefix filtering so that large manually maintained landscapes remain manageable.

Acceptance criteria:

- Team, application, and dependency tables are ordered alphabetically by name; duplicate dependency names use stable ID order.
- Owning-team and dependency-endpoint selectors are ordered alphabetically.
- Each table has a case-insensitive name-prefix filter that ignores surrounding whitespace.
- Filtering changes only visible table rows; landscape totals, graph projections, import/export, and canonical state remain unchanged.
- A filtered empty state distinguishes no matches from an empty landscape.
- Owning-team, source-application, and target-application choices are searchable comboboxes: typing narrows the alphabetical options by case-insensitive prefix, Arrow keys move through matches, Enter selects, and Escape closes without committing.
- Application name, owning team, and description form fields share one desktop row.
- Dependency frequency is one optional value-per-time-unit group rather than two visually independent fields.
- Contextual help appears beside the field label or group that it explains.
- The Data hero summary is the single repeated count overview; step tabs and editor headings do not duplicate team, application, or dependency totals.

#### US-11 — Validate clustering constraints

As a solution architect, I want to enter the exact number of proposed teams plus inclusive minimum and maximum applications per team.

Acceptance criteria:

- Inputs are positive integers.
- The requested team count is exact.
- Infeasible combinations are detected before optimization and explained clearly.
- Each generated team uses a neutral label such as `Proposed Team 1`.

#### US-12 — Obtain a preliminary proposal

As a solution architect, I want a quick proposal so that exploration is not blocked by exact optimization.

Acceptance criteria:

- A preliminary result is targeted within five seconds for the benchmark in QR-02.
- It respects the exact team count and inclusive minimum/maximum size constraints.
- It is visibly marked as preliminary/not proven optimal.
- Preliminary results may vary between runs.

#### US-13 — Obtain an exact proposal

As a solution architect, I want exact optimization so that I can obtain a provably optimal distribution when computation completes.

Acceptance criteria:

- Exact optimization starts after the preliminary result and continues asynchronously.
- It reports elapsed time and current best-known cross-team cost.
- It has no automatic time limit.
- The user can cancel it and retain the best-known proposal, marked as cancelled/not proven optimal.
- The user can continue switching views, filtering, searching, zooming, and panning while it runs.
- Landscape editing is disabled while it runs.
- Completion distinguishes a proven-optimal result clearly.
- Identical inputs and parameters produce the same exact assignment, including when several optima exist.

#### US-14 — Apply the optimization objective

As a solution architect, I want proposals to minimize organizational coupling and then favor balance.

Acceptance criteria:

- Primary objective: minimize the number of directed recorded dependencies whose endpoints belong to different proposed teams.
- Every dependency contributes one unit regardless of protocol or frequency.
- Parallel dependencies count separately.
- Reciprocal cross-team dependencies count twice, once per direction.
- Secondary objective among equal primary costs: minimize variance in proposed team application counts.
- Final tie-break: deterministic alphabetical ordering based on application names.
- TO-BE is always separate from AS-IS and is read-only.
- Only one TO-BE proposal is retained.
- Any edit to teams, applications, dependencies, or AS-IS ownership invalidates and removes TO-BE.

#### US-15 — Compare AS-IS and TO-BE

As a solution architect, I want summary metrics and team membership lists so that I can assess the proposal.

Acceptance criteria:

- Show AS-IS and TO-BE cross-team dependency counts.
- Show absolute and percentage reduction.
- List every proposed team, its application count, and its member applications.

#### US-16 — Run and test without host development tools

As the maintainer or a person working from a fork, I want containerized workflows so that setup is reproducible.

Acceptance criteria:

- Docker and Docker Compose are the only required host-side tools.
- Development, dependency installation, build, tests, and runtime execute in containers.
- Runtime works fully offline after images and dependencies are available locally.
- Automated tests include unit, integration, and latest-Firefox end-to-end coverage of principal workflows.

## 5. Supporting Models

### 5.1 Domain model

```mermaid
classDiagram
    class Landscape {
      schemaVersion
      asIs
      toBe
    }
    class Team {
      unique name
    }
    class Application {
      unique name
      optional description
    }
    class Dependency {
      internal id
      non-unique name
      optional description
      protocol
      optional frequency
    }
    class Frequency {
      positive value
      time unit
    }
    class Arrangement {
      AS-IS or TO-BE
      application-to-team assignments
    }
    class OptimizationRun {
      requested team count
      minimum team size
      maximum team size
      status
      best cost
      elapsed time
    }

    Landscape "1" o-- "2..200" Application
    Landscape "1" o-- "2..20" Team
    Landscape "1" o-- "0..*" Dependency
    Landscape "1" o-- "1" Arrangement : AS-IS
    Landscape "1" o-- "0..1" Arrangement : TO-BE
    Landscape "1" o-- "0..1" OptimizationRun
    Dependency "0..*" --> "1" Application : source
    Dependency "0..*" --> "1" Application : target
    Dependency "1" o-- "0..1" Frequency
    Arrangement "1" --> "1..*" Team
    Arrangement "1" --> "2..200" Application
```

### 5.2 Optimization model

Given applications `V`, directed dependency records `E`, exact proposed team count `k`, inclusive lower size `L`, and inclusive upper size `U`, find an assignment `team(v)` such that:

- Exactly `k` non-empty proposed teams exist.
- For every proposed team `t`, `L <= |t| <= U`.
- The primary cost `sum(1 for (u,v) in E if team(u) != team(v))` is minimal.
- Among primary optima, variance of team sizes is minimal.
- Remaining ties are resolved deterministically by application-name ordering.

Protocol and frequency do not influence the first-iteration objective.

### 5.3 State lifecycle

```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> ASISReady: manual entry or valid import
    ASISReady --> Preliminary: start optimization
    Preliminary --> ExactRunning: preliminary available
    ExactRunning --> ProvenOptimal: proof completed
    ExactRunning --> BestKnown: user cancels
    Preliminary --> ASISReady: landscape edit invalidates TO-BE
    ProvenOptimal --> ASISReady: landscape edit invalidates TO-BE
    BestKnown --> ASISReady: landscape edit invalidates TO-BE
```

## 6. Quality Requirements

| ID | Quality | Measurable requirement |
|---|---|---|
| QR-01 | Interactive performance | For a realistic landscape of 200 applications and up to 2,000 directed dependencies, the application graph becomes interactive within two seconds on a reasonably modern development computer. |
| QR-02 | Preliminary optimization | For the QR-01 benchmark, a feasible preliminary proposal appears within five seconds when valid clustering constraints are supplied. |
| QR-03 | Exactness | A result marked proven optimal must minimize the stated lexicographic objectives and include a valid proof-of-optimality outcome from the solver. |
| QR-04 | Responsiveness | Graph exploration remains responsive while exact optimization runs asynchronously. |
| QR-05 | Determinism | Graph layout and proven-optimal assignment are reproducible for identical inputs and settings. |
| QR-06 | Portability | Development, test, build, and runtime operate through Docker Compose without host language runtimes or package managers. |
| QR-07 | Deployment portability | The current self-hosted deployment requires no external runtime service or remotely hosted asset; hosted deployment remains a separately gated option. |
| QR-08 | Data-handling transparency | User guidance identifies backend landscape transfer and non-persistence accurately; no telemetry, analytics, remote crash reporting, or remote logging is present. |
| QR-09 | Data integrity | Import is atomic, referential integrity is enforced, and AS-IS always assigns every application to exactly one team. |
| QR-10 | Usability | Invalid inputs and infeasible optimization parameters produce actionable English messages. |
| QR-11 | Browser compatibility | The latest desktop Firefox is the supported first-iteration browser. |
| QR-12 | Testability | Unit, integration, and Firefox end-to-end tests run within containers and cover the principal workflows. |
| QR-13 | Extensibility | Import/export and external architecture-tool integration are separated behind adapter boundaries so Structurizr and other formats can be added without changing the core domain model. |
| QR-14 | Local security | The host-exposed service binds to loopback; runtime containers use non-root users, read-only filesystems, dropped capabilities, and `no-new-privileges`; imported requests are bounded; browser resources are restricted by security headers; no secret or known blocking vulnerability may pass the increment gate. |

The fully connected theoretical case of 200 applications communicating with every other application over every catalogue entry must be valid in the data model, but is excluded from the two-second visualization and five-second preliminary-optimization targets. The UI may require filtering or aggregation safeguards for such a case.

No formal accessibility conformance target applies in the first iteration.

## 7. Constraints

| ID | Constraint |
|---|---|
| C-01 | Product name is Conwaze. |
| C-02 | The first iteration is a single-user, stateless web application. |
| C-03 | One current landscape and at most one TO-BE proposal exist in a session. |
| C-04 | Docker and Docker Compose are the only required host tools. |
| C-05 | The current self-hosted deployment operates offline after local images/dependencies are available; this does not constrain a future hosted deployment. |
| C-06 | No authentication, authorization, database persistence, or remote service is required for the current self-hosted deployment; public hosting requires a new approved security architecture. |
| C-07 | JSON is the only first-iteration exchange format. |
| C-08 | All UI, messages, examples, schema documentation, and project documentation are in English. |
| C-09 | Supported scale is 2–200 applications and 2–20 teams. |
| C-10 | Exact combinatorial optimization may take unbounded time; the product must communicate status honestly and permit cancellation. |
| C-11 | No implementation language, UI framework, graph library, or solver is mandated before solution architecture. |

## 8. Domain Terminology

| Term | Meaning |
|---|---|
| Application | A uniquely named software system or deployable/application-level element represented as a graph node. |
| Dependency | A named directed relationship from a source application that knows about or depends on a target application. |
| Protocol | A fixed-catalogue communication mechanism associated with a dependency. |
| Frequency | Optional positive communication rate expressed as value per time unit. |
| Team | A uniquely named owner of applications in an arrangement. |
| AS-IS | The user-provided current application-to-team assignment. |
| TO-BE | A separate, read-only optimizer-generated application-to-neutral-team assignment. |
| Cross-team dependency | A dependency whose source and target applications belong to different teams in the selected arrangement. |
| Aggregated edge | A directed team-to-team edge representing all visible application dependencies in that direction. |
| Preliminary proposal | A fast feasible assignment without proof of optimality. |
| Best-known proposal | The strongest feasible assignment retained when exact calculation is still running or has been cancelled. |
| Proven-optimal proposal | An exact assignment for which no better result exists under the defined objective order. |
| Candidate domain/subdomain | A human interpretation of an unnamed proposed cluster; Conwaze does not name it automatically. |

### 8.1 Fixed protocol catalogue

1. HTTP/REST
2. GraphQL/HTTP
3. gRPC
4. SOAP/HTTP
5. WebSocket
6. AMQP
7. Kafka
8. MQTT
9. Database
10. File transfer
11. SMTP/email
12. Other/unknown

## 9. Assets

No pre-existing code, datasets, sketches, branding, or mandatory technical standards exist.

Assets to create in the first iteration:

- This req42 requirements baseline.
- An arc42 solution design after requirements approval.
- A documented versioned JSON Schema and representative valid/invalid examples.
- A fictional microservices demonstration landscape with approximately 10–20 applications and several teams.
- Dockerized source, development, build, runtime, and testing setup.
- User and contributor documentation.
- Automated test suites and test reports.

## 10. Team Structure

Product governance is incremental, with explicit review gates and feedback loops:

| Role | Responsibility | Gate |
|---|---|---|
| Requirements engineer | Conduct the initial discovery interview, produce the first req42 baseline, and hand it over to the Product Owner. This role does not participate in routine increments after handoff. | Stakeholder approves the initial requirements baseline and ownership transfers to the Product Owner. |
| Solution architect | Produce and maintain an arc42 design guided by pragmatic domain-driven design: ubiquitous language, explicit domain boundaries, domain-owned invariants, and isolation from technical adapters. | Stakeholder approves solution design. |
| Product Owner | Apply Scrum product-management practices; own and continuously maintain the living req42 document after initial handoff; communicate the Product Goal; order and refine the Product Backlog; propose small, independently valuable and testable Sprint increments with a clear Sprint Goal; define acceptance criteria; and maximize learning through frequent customer feedback and user acceptance with the sponsor. | The Product Goal, Product Backlog, req42 baseline, and current increment remain aligned and traceable; sponsor approves each increment plan and accepts or rejects each completed increment. |
| UX designer | Discover usability needs through one-question-at-a-time interviews, low-cost mock-ups/prototypes, and observation of user acceptance tests; turn findings into testable UX requirements and backlog proposals. | Sponsor reviews material interaction choices; approved UX acceptance criteria enter an increment through the Product Owner. |
| Software developer | Implement only the approved increment using clean-code principles, domain-first project structure, pragmatic hexagonal architecture, and established language/framework conventions and best practices; maintain approachable README and contributor documentation; raise architectural contradictions, impractical decisions, or newly discovered constraints. | Increment implementation satisfies behavior, architecture boundaries, documentation, tests, idiomatic-code checks, and agreed clean-code quality checks, or an architecture feedback item is resolved. |
| Solution architect (feedback loop) | Evaluate developer feedback and revise the design or architecture decisions when justified. | Material design changes are reviewed by the sponsor before development resumes. |
| Testing engineer | Independently design and execute risk-based automated tests, investigate failures, report reproducible evidence, and protect the quality gate without weakening tests to obtain a pass. | All tests required by the increment pass with no unexplained flakiness, required skips, or known blocking defects. |
| Security & Privacy Engineer | Maintain threat and privacy analysis; review data handling, secrets, dependencies, containers, logging, and deployment exposure; define and verify proportionate security acceptance criteria. | No unexplained material security/privacy risk, detected secret, unresolved blocking vulnerability, or unapproved sensitive-data handling crosses the security gate. |
| Software developer (defect loop) | Correct defects found during testing. | Testing engineer re-verifies the affected increment. |
| Sponsor / user acceptance tester | Exercise the agreed user-test scenarios and provide acceptance feedback. | Increment is accepted, returned to the Product Owner for backlog refinement, or returned to development for correction. |
| Deployment responsibility | Package and deploy the verified application. | Local Docker delivery first; hosted target agreed later. |

The sponsor remains the acceptance authority at requirements, architecture, increment-plan, user-acceptance, and deployment gates. The Product Owner coordinates these gates but does not approve on the sponsor's behalf.

After the initial baseline is approved, req42 is a living product document rather than a requirements-phase artifact. The Product Owner updates it during backlog refinement and after approved UX findings, architecture decisions, implementation discoveries, security/privacy findings, testing evidence, and user-acceptance feedback. Changes remain versioned and traceable in the approval record. Material changes still require sponsor approval; clarifications and non-material refinements are recorded by the Product Owner without reviving the Requirements Engineer role.

### 10.2 Product Owner Scrum working profile

The Product Owner works empirically using Scrum values and practices: transparency about scope and evidence, inspection through working software and tests, and adaptation from customer feedback. They maintain one ordered Product Backlog and a clear Product Goal, then propose a small Sprint Goal and coherent increment rather than a large speculative phase.

The Product Owner:

- prefers the smallest increment that delivers observable customer value or retires a material product risk;
- keeps increments independently testable, reviewable, and potentially releasable;
- involves the sponsor frequently and treats working-software feedback as stronger evidence than assumption;
- orders backlog items by value, risk, learning, and dependency rather than treating all requests as equally urgent;
- protects the active Sprint Goal from silent scope growth while allowing backlog refinement to continue;
- makes acceptance criteria and the Definition of Done transparent before development;
- uses the user acceptance session as the Sprint Review for the sponsor-facing product increment;
- records feedback, outcomes, and changed assumptions in req42 and the Product Backlog;
- facilitates a short retrospective after increment handoff so process improvements enter the next loop;
- does not equate velocity, output volume, or story-point completion with customer value.

### 10.1 Testing engineer working profile

The testing engineer is curious, methodical, constructively skeptical, and evidence-driven. They think in risks, boundaries, failure modes, invariants, and realistic user journeys rather than merely confirming the happy path. They remain independent from implementation assumptions, but collaborate respectfully: defect reports are concise, reproducible, prioritized by impact, and include enough evidence for development to act.

Their work ethic is characterized by:

- protecting users and product truth rather than protecting a passing build;
- treating flaky, environment-sensitive, or intermittently failing checks as problems to investigate, not noise to rerun away;
- distinguishing application defects, architecture issues, test defects, and infrastructure failures honestly;
- testing observable behavior at the cheapest reliable level while preserving end-to-end coverage of critical journeys;
- maintaining deterministic fixtures, isolated tests, readable failure output, and a proportionate regression suite;
- never deleting, weakening, skipping, or rewriting a valid test solely to make the gate pass;
- returning defects to development and independently verifying both the correction and relevant regression surface;
- communicating uncertainty and residual risk explicitly.

## 11. Roadmap

### R1 — Requirements baseline

- Complete stakeholder interview.
- Review and approve this req42 document.
- Transfer ongoing req42 ownership from the Requirements Engineer to the Product Owner.

### R2 — Solution architecture

- Produce an arc42 design.
- Select graph rendering, deterministic layout, optimization, concurrency, and container technologies.
- Define JSON schema and deployment topology.
- Review and approve the design before implementation.

### R3 — Product increment planning

- Product Owner maintains one ordered Product Backlog aligned to the Product Goal and derives a small Sprint-sized increment from it.
- Each increment states a Sprint Goal describing its coherent customer or learning outcome.
- Each increment has scope, acceptance criteria, automated-test expectations, and planned user-test scenarios.
- Each increment identifies affected domain concepts/boundaries and its clean-code quality expectations.
- Sponsor approves the first increment before implementation begins and approves subsequent increments before they start.

### R4 — Increment delivery loop

Every increment follows this mandatory agile delivery sequence:

Each increment begins with a documentation impact map covering req42/backlog, arc42/ADRs, increment evidence, README, user/contributor/API/schema/example guidance, security/privacy records, and deployment/runbooks. Every artifact must be updated with the behavior it describes or explicitly reviewed unchanged with a reason. Documentation drift or unverified critical instructions fails the Definition of Done.

1. Product Owner proposes a small Sprint Goal and increment from the ordered Product Backlog; the sponsor approves its value, scope, acceptance criteria, automated-test expectations, and user-test scenarios.
2. UX designer explores the increment with the sponsor using one question at a time and, where useful, mock-ups or prototypes; the Product Owner incorporates approved findings into the increment criteria.
3. Solution architect reviews affected domain and architectural concerns; the Security & Privacy Engineer reviews affected threats, data, secrets, dependencies, and deployment exposure. Their approved criteria join the increment Definition of Done.
4. Software developer implements the approved increment using clean code, domain-first package/file naming, pragmatic hexagonal boundaries, idiomatic language/framework practices, secure implementation practices, and maintained technical documentation.
5. If implementation reveals an architectural, requirements, usability, security, privacy, testability, or deployment problem, it returns to the responsible role. The Product Owner keeps req42 current; the architect or developer keeps arc42 current; material revisions return to the sponsor for approval.
6. Testing engineer independently adds/reviews and runs the required unit, integration, and Firefox end-to-end tests. The Security & Privacy Engineer performs the proportionate security/privacy review and automated checks.
7. Any functional, quality, security, or privacy defect fails its gate and returns the increment to the software developer or responsible design role.
8. After corrections, affected roles repeat their checks and required regression suites. Steps 5–8 repeat until the automated and security/privacy gates pass with no known blocking defects, unexplained material risks, or required failing/skipped tests.
9. Product Owner arranges the agreed user acceptance test with the sponsor only after those gates pass. The UX designer observes or follows up one question at a time, using findings to propose clarified requirements and backlog improvements.
10. User acceptance acts as the sponsor-facing Sprint Review. Feedback either accepts the increment or returns it to the appropriate role; the Product Owner updates req42 and orders new learning in the Product Backlog. A returned increment repeats all affected gates before user retest.
11. The Product Owner reconciles the living req42 document; the solution architect or developer reconciles arc42; deployment responsibility verifies any changed runtime/release concerns.
12. After sponsor acceptance, the complete increment is committed on its feature branch, pushed to GitHub, and a pull request is created with scope, UX/architecture/security decisions, documentation changes, test evidence, residual risks, and acceptance result.
13. After pull-request creation, the team holds a concise retrospective and records actionable process improvements. Only then may the Product Owner propose the next Sprint-sized increment.

Backlog refinement may occur continuously, but implementation scope cannot silently expand during an active increment. New non-blocking feedback is prioritized for a later increment.

### R5 — Local deployment

- Deliver and verify the offline Docker Compose deployment.

### Potential later roadmap

- Structurizr import/export, then other architecture-tool adapters.
- CSV or additional exchange formats.
- Multiple saved landscapes and multiple TO-BE scenarios.
- Multi-user access, authentication, authorization, persistence, and collaboration.
- Hosted deployment (for example, a suitable Hostinger or comparable service selected at that time).
- Application complexity and business value attributes.
- Team size, skills, fixed ownership, must-link/cannot-link constraints, and weighted optimization.
- Frequency- and protocol-sensitive optimization.
- Domain/subdomain naming and annotation.
- Additional desktop browsers and accessibility targets.
- Direct graph editing and richer analysis/reporting.

## 12. Risks and Assumptions

### 12.1 Risks

| ID | Risk | Impact | Planned response |
|---|---|---|---|
| R-01 | Exact constrained graph partitioning is computationally hard and may not finish practically at the upper scale. | A proven optimum may take hours, days, or longer. | Produce a preliminary solution, run exact work asynchronously, expose status, retain best-known result, allow cancellation, and never claim optimality without proof. |
| R-02 | Dense graphs become visually unreadable before reaching the theoretical maximum. | Graph insight and browser performance degrade. | Deterministic layout, zoom/pan, search, team/protocol filters, aggregation, and performance testing on the realistic benchmark. |
| R-03 | Reversed edge gradients are unconventional and may be misunderstood. | Users may misread direction or ownership. | Always use arrowheads and visible legends; validate the design with the sponsor. |
| R-04 | Stateless operation can cause work loss. | A session can be lost on refresh or close. | Dirty-state tracking, explicit warnings, and easy complete JSON export. |
| R-05 | Human-edited JSON may contain inconsistent references or unsupported versions. | Import could corrupt working state. | Versioned schema, domain validation, atomic replacement, and comprehensive error reporting. |
| R-06 | Neutral cluster numbering can change if tie-breaking is underspecified. | Exact results may appear unstable. | Specify deterministic alphabetical tie-breaking and deterministic proposed-team labelling in architecture. |
| R-07 | Browser graph/layout behavior could undermine determinism. | Screens differ between runs. | Select and configure a deterministic layout engine and test reproducibility in Firefox. |
| R-08 | A fixed protocol catalogue will eventually be incomplete. | Some dependencies lose specificity. | Include Other/unknown initially and isolate the catalogue for future evolution. |

### 12.2 Assumptions

| ID | Assumption |
|---|---|
| A-01 | The first user can provide application, team, and dependency information manually or through JSON. |
| A-02 | Application names can serve safely as unique identifiers within one landscape. |
| A-03 | Every application has exactly one owner in AS-IS and TO-BE. |
| A-04 | Counting every recorded directed dependency equally is useful enough for the first clustering experiment. |
| A-05 | An average of 5–10 dependencies per application is representative; the performance benchmark therefore uses at most 2,000 edges for 200 applications. |
| A-06 | A reasonably modern development computer is available for performance acceptance; its exact reference specification will be recorded during architecture/testing. |
| A-07 | Docker images and dependencies may be obtained during setup/build; offline operation applies once they are locally available. |
| A-08 | One TO-BE scenario is sufficient for the first iteration. |
| A-09 | Latest desktop Firefox is sufficient for first-iteration delivery. |

## Approval Record

| Version | Reviewer | Decision | Date | Notes |
|---|---|---|---|---|
| 0.1 | Solution architect / sponsor | Pending | — | Initial baseline derived from requirements interview. |
| 0.2 | Solution architect / sponsor | Pending | — | Added Product Owner increment planning, user acceptance, and developer-to-architect feedback loops. |
| 0.3 | Solution architect / sponsor | Approved | 2026-07-20 | Approved baseline; pragmatic DDD is mandatory for architecture and clean-code principles for implementation. |
| 0.4 | Solution architect / sponsor | Approved | 2026-07-20 | Clarified the mandatory agile develop-test-fix-quality-gate-user-acceptance lifecycle for every increment. |
| 0.5 | Sponsor | Approved | 2026-07-20 | Added UX design, idiomatic development and README duties, testing-engineer working profile, continuous arc42 maintenance, and the per-increment GitHub pull-request gate. |
| 0.6 | Sponsor | Approved | 2026-07-20 | Required domain-first project organization and pragmatic hexagonal architecture for implementation. |
| 0.7 | Sponsor | Approved | 2026-07-20 | Made req42 a Product Owner-owned living document after initial Requirements Engineer handoff and placed all ongoing roles, including security/privacy, in every increment loop. |
| 0.8 | Sponsor | Approved | 2026-07-20 | Established Scrum product ownership with a Product Goal, one ordered backlog, small Sprint Goals, frequent customer feedback, Sprint Review-style acceptance, and retrospectives. |
| 0.9 | Product Owner / sponsor | Accepted increment reconciliation | 2026-07-20 | Recorded Increment 1 acceptance and made the implemented local-security controls and security gate explicit as QR-14. |
| 1.0 | Product Owner / sponsor | Approved increment | 2026-07-20 | Approved Increment 2 AS-IS graph scope and one-question-at-a-time UX decisions. |
| 1.1 | Product Owner / sponsor | Approved design revisions | 2026-07-20 | Approved Dagre after ELK failed, then approved the deterministic dense fallback after Dagre failed the two-second gate. |
| 1.2 | Product Owner / sponsor | Approved UAT correction | 2026-07-20 | Required equal circular application nodes, Data/Graph naming, obstacle-aware routes, and edge-hover focus; accepted bounded best effort for dense landscapes. |
| 1.3 | Product Owner | Refined from sponsor UAT | 2026-07-20 | Added guided Data creation, explicit empty-Graph onboarding, contextual help, visible edit mode, and useful empty states; deferred large-table and persistent/nonvisual graph exploration. |
| 1.4 | Product Owner | Refined from sponsor UAT | 2026-07-20 | Added permanent Home onboarding and explicit stateless guidance; removed unverifiable export-state tracking and made success notifications transient. |
| 1.5 | Product Owner | Refined from sponsor UAT | 2026-07-20 | Added application-neighborhood hover focus covering inbound and outbound dependencies and connected applications. |
| 1.6 | Product Owner / maintainer | Governance clarification | 2026-07-20 | Recorded MIT licensing under porygon-zero and the boundary that Conwaze is personally maintained and not accepting external contributions. |
| 1.7 | Product Owner / sponsor | Increment 3 discovery | 2026-07-21 | Refined AS-IS team visualization: circular area-scaled nodes including empty teams, labels with counts, internal-count hover, neighborhood focus, automatic fit, and deferred edge labels. |
| 1.8 | Product Owner | Increment 3 implementation reconciliation | 2026-07-21 | Confirmed the approved team projection in the product, including wrapped full-name/count labels, aggregation and hover metrics, empty teams, deterministic switching, and unchanged data contract. |
| 1.9 | Product Owner / sponsor | Increment 3 UAT correction | 2026-07-21 | Added semantic release identity, truthful backend-transfer guidance, alphabetical prefix-filterable Data lists, wheel zoom and middle-button pan, restored Firefox page-zoom shortcuts, and revised brand copy. |
| 2.0 | Product Owner / sponsor | Increment 3 accepted | 2026-07-21 | Closed Increment 3 after team-graph validation, sponsor UX corrections, perspective caching, and the isolated two-second dense graph gate passed. |
