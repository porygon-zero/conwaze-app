# Conwaze — Increment 2 Plan

**Status:** Accepted and complete
**Version:** 1.1
**Owner:** Product Owner
**Date:** 2026-07-20
**Working title:** AS-IS application graph foundation

**Lifecycle state:** COMPLETE
**Change class:** Standard — a user-facing visualization capability with new worker, rendering, dependency, performance, and interaction risks.

## Sprint Goal

Enable solution architects to explore an imported or manually modelled AS-IS landscape as a spacious, deterministic, interactive application dependency graph.

## Included Scope

- Permanent Home plus separate Data and Graph top-level views; Graph remains available for an empty landscape.
- Home explains Conwaze, its three-stage journey, and stateless data handling; Create and Import have equal prominence.
- Successful JSON import opens Graph automatically; manual edits do not change the active view.
- Import/export success notifications disappear after five seconds; errors persist until dismissed or corrected.
- No saved/dirty state or close warning is shown because Conwaze cannot verify browser download completion.
- Maximum practical graph viewport with compact overlay controls and team legend.
- Deterministic automatic application layout with fixed nodes and no manual positioning.
- Equal-size circular application nodes colored by AS-IS owning team, with ellipsized labels and a visible deterministic legend.
- Directed, parallel-capable, obstacle-aware dependency routes with arrowheads and reversed endpoint-color gradients.
- Dependency hover emphasizes the selected edge and fades all other edges.
- Application hover emphasizes its inbound/outbound neighborhood and dims unrelated nodes and edges.
- Application and dependency hover tooltips containing the complete US-07 summaries.
- Initial automatic fit plus zoom, pan, fit, control hiding, and control restoration.
- Empty-canvas drag pans; wheel pans; `Cmd/Ctrl + wheel` and pinch zoom.
- `Cmd/Ctrl +`, `Cmd/Ctrl -`, and `Cmd/Ctrl 0` zoom in, zoom out, and fit while Graph is active.
- Firefox architecture spike covering gradients, arrowheads, parallel edges, determinism, and 200-node/2,000-edge performance.
- Freely navigable Teams → Applications → Dependencies Data workflow with one focused editor/overview visible at a time.
- Concise section descriptions, keyboard-focusable help for non-obvious concepts, explicit add/edit mode, and useful prerequisite/empty states.
- Empty Graph explains how a graph is created and offers both Create landscape and Import JSON actions.

## Explicit Exclusions

- Aggregated team graph, TO-BE views, and optimization.
- Search and team/protocol filters.
- Graph-based editing or manual node positioning.
- Data-table search, sorting, pagination, or virtualization.
- Pinned Graph details, keyboard graph traversal, and a nonvisual dependency alternative.
- Built-in example-landscape loading.

## Acceptance Criteria

1. Home, Data, and Graph are independent top-level views; a new session opens Home and a valid import opens Graph.
2. Empty Graph provides actionable create/import guidance without disabling navigation.
3. Identical canonical input and layout settings produce identical coordinates.
4. A 200-application/2,000-dependency fixture becomes interactive within two seconds on the recorded reference machine.
5. Every application node is an equal-size circle using its deterministic owning-team color; long names are ellipsized and complete on hover.
6. For `A -> B`, the edge is B's team color near A and A's team color at B's arrowhead.
7. Arrowheads preserve direction and parallel dependencies remain separately hoverable.
8. Application hover shows name, AS-IS team, description, inbound count, and outbound count.
9. Dependency hover shows name, source, target, protocol, description, and optional frequency.
10. Graph controls, mouse/trackpad gestures, and approved keyboard shortcuts work in Firefox.
11. Hiding controls also hides the legend and leaves a small Show controls action.
12. The graph introduces no persistence, telemetry, external runtime requests, or sensitive-data transmission.
13. In the supplied example no dependency route intersects an unrelated application node; denser graphs use deterministic best-effort obstacle avoidance.
14. Hovering a dependency emphasizes it and fades other dependencies until hover ends.
15. Hovering an application emphasizes it, directly connected applications, and all inbound/outbound dependencies while dimming the rest of the graph.
16. Data presents Teams, Applications, and Dependencies as freely navigable steps; each step retains its complete overview and CRUD actions.
17. Non-obvious ownership, direction, protocol, and frequency concepts have concise help available on hover and keyboard focus; redundant eyebrow jargon is absent.
18. Add and edit modes are explicit, with Save/Cancel actions during editing and useful empty/prerequisite guidance.
19. Empty Graph explains the three required landscape concepts and provides working Create landscape and Import JSON actions.
20. Home explains the product and stateless limitation, remains reachable, and offers equally prominent create/import actions.
21. Export reports only that download started; import/export success notices disappear after five seconds, while errors persist.

## Verification and User Test

- Pure projection, color, parallel-edge, and deterministic-input unit tests.
- Graph component interaction and keyboard tests.
- Firefox E2E tests for import routing, empty state, hover, pan/zoom/fit, and hide/show controls.
- Deterministic rerun and 200/2,000 performance benchmark in the production container.
- Regression of all Increment 1 unit, API, contract, and E2E tests.
- Security/privacy review of graph-generated labels/tooltips, dependencies, workers, CSP, and external requests.

The sponsor user test imports the example, validates visual direction/ownership, circular nodes, clear routes, and hover focus, exercises every navigation method, hides/restores controls, returns to Data, and checks empty and dense graph behavior.

## Documentation Impact Map

| Artifact | Increment 2 disposition |
|---|---|
| req42 and Product Backlog | **Updated:** v1.3 records guided Data requirements and orders large-table and persistent/nonvisual Graph improvements for later. Re-acceptance remains pending. |
| arc42 and ADRs | **Updated:** v1.3 records guided presentation state, accessible help, and projection-time dense routing controls. |
| Increment record | **Updated:** approvals, spike evidence, gates, UAT, map, and residual risks are current. PR/retrospective remain pending acceptance. |
| README | **Updated:** current graph capability and later exclusions are accurate. |
| User guide | **Updated and visually checked:** navigation, routing, semantics, gestures, shortcuts, hover, and controls match production. |
| Contributor guide | **Updated:** visualization modules, 500-edge boundary, benchmark, and documentation duties are current. Commands were executed. |
| Security/privacy notes | **Updated:** worker/CSP, text rendering, dependency and external-transfer scope plus final evidence are recorded. |
| JSON schema/format and fixtures | **Reviewed unchanged:** graph state is derived presentation only; the contract is unchanged and fixtures passed regression. |
| Deployment/runtime | **Updated/verified:** same-origin worker CSP, production worker asset, `.dockerignore`, loopback exposure, and immutable container controls pass. |

All rows must be updated or recorded as reviewed unchanged with a reason before the increment can pass its Definition of Done.

## Approval Record

| Version | Reviewer | Decision | Date | Notes |
|---|---|---|---|---|
| 0.1 | Sponsor | Approved | 2026-07-20 | Approved after one-question-at-a-time UX discovery and mock-up refinement. |
| 0.2 | Sponsor | Approved | 2026-07-20 | Approved replacing ELK with Dagre after ELK exceeded 15 seconds on the dense spike. |
| 0.3 | Sponsor | Approved | 2026-07-20 | Approved the hybrid dense fallback after Dagre completed the benchmark in about 7.5 seconds but failed the two-second gate. |
| 0.4 | Sponsor | Rejected in UAT | 2026-07-20 | Requested equal circular application nodes, Data/Graph navigation, routes that avoid unrelated nodes, and dependency-hover focus. |
| 0.5 | Sponsor | Approved correction | 2026-07-20 | Confirmed the supplied example must have no route through an unrelated node; dense cases are deterministic best effort. |
| 0.6 | Sponsor | Rejected in UAT | 2026-07-20 | Empty Graph guidance and the Data-entry view were not intuitive enough; requested explicit creation guidance, help affordances, clearer hierarchy, and removal of redundant jargon. |
| 0.7 | Sponsor | Rejected in UAT | 2026-07-20 | Export status made an unverifiable saved-state claim, success notices persisted too long, and first use lacked a product-level landing page. |
| 0.8 | Sponsor | Approved correction design | 2026-07-20 | Chose permanent Home, graph-after-import behavior, no export tracking, five-second success notices, persistent errors, equal create/import emphasis, and explicit stateless guidance. Firefox accessibility testing then exposed and removed a duplicate header Import action on Home. |
| 0.9 | Sponsor | UAT correction requested | 2026-07-20 | Requested application-node hover focus equivalent to dependency focus, retaining the complete inbound/outbound neighborhood while dimming unrelated graph elements. |
| 1.1 | Sponsor | Accepted | 2026-07-20 | Accepted Increment 2 after visually confirming the permanent Home experience, stateless/export behavior, graph UX corrections, and application-neighborhood hover focus. |

## Course-correction record

The sponsor's visual UAT invalidated the prior node-shape, navigation-label, and basic-bezier routing assumptions. Data/Graph separation, import routing, projection semantics, layout, color rules, tooltips, controls, and viewport interactions remain valid and were preserved. The increment returned from ACCEPTANCE to IMPLEMENT, the requirements and architecture were revised, and focused tests were written before the correction. All affected functional, performance, security/privacy, documentation, and Firefox gates must pass again before revised acceptance.

The first corrected production benchmark then took 3.2 seconds because full obstacle scanning is quadratic in nodes and edges. Developer feedback returned the issue to architecture: full collision avoidance is now bounded to 500 edges, while denser graphs use deterministic parallel offsets under the sponsor-approved best-effort rule. The unchanged two-second gate remains mandatory.

The revised visual UAT preserved the accepted graph geometry, routing, navigation, and hover work but rejected first-use guidance and Data-view information architecture. Observed facts: the empty Graph only gives a short sentence and return button; Data presents all three resources simultaneously; redundant eyebrow labels such as “Landscape modelling” compete with clear section titles; dependencies are unavailable until prerequisites exist, but the intended sequence is conveyed mainly as disabled-state text. UX is returning to discovery before any further implementation. Existing domain behavior, exchange contract, graph design, and passing technical evidence remain valid.

The next sponsor review preserved the guided Data and empty-Graph correction but rejected the header's “Safe to close” / “Not exported” model: a stateless web application cannot verify that a browser saved its download. The increment returned to implementation. The PO replaced export tracking with truthful event notifications and added a permanent Home view explaining product purpose, entry paths, and ephemeral data handling.

## Architecture Spike Record

- ELK worker: ordinary graph integration was viable, but the 200/2,000 Firefox benchmark did not finish within 15 seconds; rejected for Increment 2.
- Dagre `network-simplex` and `longest-path`: deterministic and reliable, but dense end-to-end readiness remained about 7.5 seconds; retained only for ordinary graphs.
- Approved hybrid: Dagre at up to 500 dependency records; above that threshold use deterministic linear-time SCC condensation, dependency layers, and stable grids for cyclic components.
- The final hybrid production Firefox benchmark passes the unchanged two-second assertion and reproduces the same layout fingerprint on re-import.

## Risk-to-Evidence and Gate Record

| Risk / failure mode | Evidence | Outcome | Residual risk |
|---|---|---|---|
| Incorrect projection, direction, counts, colors, routes, or parallel records | Projection, geometry, routing, dense-layout, and guided-workflow tests within the 20-test Vitest suite | Passed | Canvas pixels still require sponsor visual interpretation. |
| Non-deterministic or slow layout | Production Firefox 200-app/2,000-edge test, repeated fingerprint, two-second assertion on an Apple M1 MacBook Air (8 cores, 8 GB) through Docker Desktop | Passed | Performance varies by host; threshold changes require re-benchmarking. |
| Broken navigation and interactions | Seven production Firefox journeys covering wheel pan, modified-wheel zoom, drag, shortcuts, fit, overlays, empty state, and import routing | Passed | Physical trackpad pinch uses Firefox's modified-wheel path and remains in sponsor UAT. |
| Regressed modelling/import contract | 20 frontend tests, 5 backend tests, and all eight Firefox journeys | Passed | One upstream Starlette TestClient deprecation warning remains. |
| Worker/CSP or injection failure | Same-origin worker execution, headers, escaped text review, unsafe-API scan, and visual hover check | Passed (self-verified) | No untrusted HTML execution path found. |
| Vulnerability or leaked secret | Two npm audits: zero vulnerabilities; `pip check`: consistent; credential scan: none | Passed (self-verified) | Dedicated Python/container CVE scanners remain unavailable locally. |
| Runtime hardening regression | Effective Compose config and production headers verify loopback, read-only design, dropped capabilities, `no-new-privileges`, CSP and privacy headers | Passed (self-verified) | Hosted exposure remains out of scope. |

The Testing Engineer and Security & Privacy Engineer lenses were performed by the same Codex actor and are therefore **self-verified**, not organizationally independent. No required test is failing or skipped.

The revised visual gate confirmed equal circles, ellipsized labels, obstacle-free routes in the supplied example, edge-hover focus/fading, and zero browser-console errors. The corrected dense production benchmark again passed the unchanged two-second assertion. Frontend format, lint, typecheck, build, 18 tests and audit; backend format, lint, typecheck, 5 tests and dependency consistency; seven Firefox journeys and the Playwright audit all passed.

The UX correction raised the frontend suite to 20 passing tests and Firefox to eight passing journeys. Visual inspection confirmed the focused Data hierarchy, preserved overview/CRUD tables, explicit empty Graph actions, complete keyboard-focus help without clipping, and zero console errors. The dense gate exposed resource-sensitive post-layout edge mutation; moving deterministic dense route controls into projection removed 2,000 renderer lookups. The complete Firefox suite and two further cold benchmark runs then passed the unchanged two-second assertion.

The Home/export correction raised the frontend suite to 23 passing tests and Firefox to nine passing journeys. Formatting, lint, strict type checking, and the production build pass. Visual inspection confirmed a clear permanent Home hierarchy, equally prominent create/import actions, no duplicate header actions, explicit stateless guidance, and no saved/dirty claim. The isolated dense benchmark still passes its unchanged two-second assertion.

The application-neighborhood correction raised the frontend suite to 24 passing tests. All eight non-performance Firefox journeys passed. The dense assertion measured 2.287 seconds when appended to that full run, then passed twice unchanged in isolated runs as required by the contributor procedure; no layout-path code changed. Production visual inspection confirmed Catalog API retained its inbound Web Store and outbound Inventory dependencies and both neighboring nodes while unrelated graph elements dimmed, cleared focus on pointer exit, and produced no browser warnings or errors.

Performance evidence is valid only when the Firefox gate runs without concurrent build/test workloads on the reference host. A deliberately overlapping final gate measured 7.1 seconds while the frontend build/test container saturated shared resources; this is classified as invalid test-environment evidence rather than an accepted pass or product failure. The contributor procedure now requires isolated execution.

## Sponsor User Acceptance Test

1. Open `http://127.0.0.1:8080` in Firefox; confirm Home explains Conwaze and stateless storage, and Create/Import are equally prominent.
2. Visit Data and Graph, return to Home, then import `examples/fictional-microservices.json`; confirm Graph opens automatically and uses nearly the full viewport.
3. Confirm application labels and team colors are understandable and match the legend.
4. Follow several arrowheads and inspect the reversed gradient: target-team color near the source and source-team color at the arrowhead.
5. Hover an application and confirm its inbound/outbound dependencies and connected applications remain highlighted while the rest dims; then hover a dependency, including a parallel dependency, and assess the summaries.
6. Pan by dragging empty space and scrolling; zoom with pinch or `Cmd/Ctrl + wheel`, buttons, and shortcuts; fit with the button and `Cmd/Ctrl 0`.
7. Confirm nodes are equal circles, long labels retain full hover text, no route crosses an unrelated node in the example, and edge hover fades other routes.
8. Hide controls and legend, restore them, then return to Data and confirm the imported tables remain intact.
9. Export and confirm Conwaze reports only that download started; confirm the success notice disappears after five seconds and no saved/dirty claim is shown.
10. Record **Accepted**, **Accepted with backlog feedback**, or **Rejected** with the blocking observation.

## Retrospective

- Frequent sponsor review exposed graph semantics and onboarding issues before merge; keep visual UAT inside each increment rather than treating it as a final demonstration.
- Browser download completion is not observable enough to support a truthful saved/dirty model in this stateless slice; future persistence must introduce an explicit storage contract instead of reviving heuristics.
- Dense performance evidence is meaningful only in an isolated run on the documented reference environment; continue separating functional regression runs from the benchmark.
- Renderer-only interaction behavior became simpler to verify after extracting neighborhood focus from the React component; use the same pattern for future Cytoscape interactions where it improves testability.
