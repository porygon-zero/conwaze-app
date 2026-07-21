# Conwaze — Increment 3 Plan

**Status:** Accepted and complete
**Version:** 1.0
**Owner:** Product Owner
**Date:** 2026-07-21
**Working title:** AS-IS team coupling graph

**Lifecycle state:** DONE
**Change class:** Standard — a new user-facing graph projection, interaction mode, derived metrics, responsive geometry, and performance/regression surface.
**Authorization source:** Sponsor approved the AS-IS team-graph scope and the UX decisions recorded below on 2026-07-21. Implementation begins only after approval of this consolidated plan and architecture design.
**Implementation readiness:** Ready. The sponsor approved the consolidated requirements, UX, and architecture design on 2026-07-21; no unresolved behavior-defining decision remains.

## Sprint Goal

Enable a solution architect to collapse an AS-IS application landscape into teams and immediately see directional organizational coupling, relative ownership size, internal communication, and the applications behind each team.

## Value Hypothesis and Outcome Signal

The team projection should reveal organizational communication patterns that are difficult to infer from the application graph alone. The increment succeeds when the sponsor can use the example landscape to identify large teams, compare directional cross-team coupling, distinguish internal from external communication, and return to the application graph without losing context.

## Included Scope

- Add an **Applications / Teams** segmented switch beside the existing **AS-IS** badge in graph controls.
- Keep Applications as the default perspective.
- Automatically fit the selected graph whenever the perspective changes.
- Render every AS-IS team, including teams with zero applications.
- Render circular team nodes labelled with team name and application count.
- Scale team-node area proportionally to application count, subject to readable minimum and bounded maximum diameters.
- Aggregate every visible cross-team dependency by ordered source-team/target-team pair.
- Omit internal dependencies from edges and self-loops while retaining their count in team summaries.
- Preserve opposite directions as separate aggregated edges.
- Scale edge width monotonically with the number of underlying dependency records; do not show persistent edge-count labels.
- Use the same reversed endpoint-color gradient and arrowhead semantics as the application graph.
- Team hover shows name, application count, alphabetically ordered application names, cross-team inbound/outbound dependency counts, and internal dependency count.
- Aggregated-edge hover shows source team, target team, dependency count, and protocol breakdown ordered by protocol catalogue order.
- Team hover emphasizes the hovered team, directly connected teams, and all inbound/outbound aggregated edges while dimming the rest.
- Aggregated-edge hover emphasizes that edge and fades other aggregated edges.
- Preserve deterministic layout, zoom, pan, fit, hide/show controls, legend, shortcuts, and tooltip behavior.
- Show the semantic product version rather than the delivery-increment number.
- Replace browser-only/local privacy claims with accurate non-persistence and backend-validation guidance.
- Sort Data tables and selectors alphabetically and add case-insensitive name-prefix filters to each table.
- Make the mouse wheel zoom at the pointer, add middle-button drag panning, and restore Firefox ownership of page-zoom keyboard shortcuts.
- Replace the header slogan with **Navigate software and team boundaries**.

## Explicit Exclusions

- TO-BE arrangements, proposal controls, and optimization.
- Team or protocol filters and graph search; Data-table prefix filtering is included.
- Persistent labels on aggregated edges.
- Frequency-weighted aggregation or optimization.
- Click-through or pinned detail panels.
- Manual graph positioning or graph-based editing.
- Changes to JSON schema, import/export format, API, backend, or deployment topology.

## UX Design

The switch remains inside Graph because it changes graph perspective rather than application navigation:

```text
┌──────────────────────────────────────────────────────────────┐
│ Graph canvas                                                 │
│                                                              │
│       ◯ Commerce · 3 apps ─━━━━▶ ◯ Platform · 2 apps         │
│                ╲                                             │
│                 ━━━▶ ◯ Fulfilment · 4 apps                   │
│                                                              │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ AS-IS  [ Applications | Teams ]  −  +  Fit  Hide controls│ │
│ │ ● Commerce ● Customer Experience ● Fulfilment ● Platform │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

Interaction decisions approved by the sponsor:

- Applications is selected when Graph first opens.
- Switching perspective replaces one graph with the other and automatically fits it.
- Team nodes are circles whose area—not diameter—is proportional to application count.
- Empty teams remain visible at the readable minimum size and show `0 apps`.
- Team nodes show the full team name and `n apps` on deliberate wrapped lines; the application list remains in hover.
- Aggregated edge volume is communicated through thickness; persistent count labels are deferred.
- Team-neighborhood focus mirrors application-neighborhood focus.
- Internal dependency count remains discoverable in team hover although internal edges are omitted.

Accessibility/usability criteria:

- The segmented switch exposes selected state programmatically and remains keyboard operable.
- Node labels retain readable contrast and wrap the complete team name; complete text also remains in hover.
- Tooltip content does not rely on color or thickness alone to communicate exact values.
- Singular/plural labels use `1 app` and `n apps` correctly.

## Domain and Architecture Design

The change remains inside the **Landscape Visualization** bounded context. Canonical Landscape and AS-IS Arrangement data remain unchanged.

1. A pure `teamGraph` projection groups AS-IS assignments by team and creates one node for every canonical team.
2. It scans dependency records once, counts internal records per owning team, and groups cross-team records by ordered `(sourceTeam, targetTeam)` key.
3. Each aggregated edge carries total dependency count plus a protocol-count value object. Parallel application dependencies count individually; reciprocal directions use different keys.
4. Pure geometry functions calculate circular diameter from proportional area with explicit minimum/maximum clamps. Edge width uses a clamped monotonic function of dependency count.
5. The current renderer receives a discriminated application/team projection. Shared viewport, layout-worker, routing, tooltip placement, controls, and temporary hover classes are reused; perspective-specific labels, geometry, and summaries remain explicit rather than hidden behind a generic graph abstraction.
6. Perspective is ephemeral UI state and is excluded from import/export. Switching perspective cancels any superseded layout token and fits only after the new deterministic layout is ready.
7. Team graph node and edge identifiers are derived deterministically from canonical team names and sorted ordered pairs. Protocol summaries follow catalogue order and application names sort lexicographically.

No new port, backend endpoint, persistence mechanism, dependency, network request, or trust boundary is introduced.

## Acceptance Criteria

1. Graph controls expose an accessible Applications / Teams switch beside AS-IS; Applications is the default.
2. Switching to Teams displays exactly one circular node for every AS-IS team and automatically fits the result.
3. Each node label shows team name and correctly pluralized application count.
4. Team-node area is proportional to application count within documented minimum and maximum diameter clamps; a zero-application team remains visible at the minimum.
5. Each ordered pair of teams with one or more cross-team dependency records produces exactly one directed aggregated edge.
6. Internal dependencies produce no self-loop, but their record count appears in the owning team's hover summary.
7. Reciprocal team communication produces two separately routed directed edges.
8. Aggregated-edge width increases monotonically with underlying dependency count and remains within readable clamps.
9. For source team A and target team B, the gradient uses B's color near A and A's color at B's arrowhead.
10. Team hover shows team name, application count, alphabetized application names, cross-team inbound/outbound record counts, and internal record count.
11. Team hover retains the hovered and directly connected team neighborhood while dimming unrelated nodes and edges; mouse-out restores the graph.
12. Aggregated-edge hover shows source, target, exact record count, and protocol breakdown; it focuses that edge until mouse-out.
13. Existing Applications behavior, deterministic layout, gestures, shortcuts, controls, legend, import routing, and Data state remain unchanged.
14. Repeated projection and layout of identical input produces identical IDs, metrics, positions, and route controls.
15. The 200-application/2,000-dependency realistic fixture projects and renders its at-most-20-team graph within the existing isolated two-second graph target on the reference host.
16. Team projection introduces no persistence, external requests, raw HTML rendering, sensitive-data logging, or schema/API changes.

## Risk-to-Evidence Plan

| Risk / failure mode | Required evidence |
|---|---|
| Wrong grouping, direction, reciprocal handling, internal count, or parallel count | Pure projection unit tests with internal, reciprocal, parallel, empty-team, and multi-protocol fixtures |
| Misleading size/width encoding | Geometry unit tests proving area proportionality, monotonicity, and clamps; sponsor visual UAT |
| Application graph regression from shared renderer changes | Existing projection/geometry/routing tests and full Firefox application-graph journeys |
| Non-deterministic output | Reordered-input projection test and repeated Firefox layout fingerprint |
| Hover classes leak between perspectives | Focus-helper unit tests plus pointer/mouse-out Firefox journey on both perspectives |
| Dense or fully connected input degrades interaction | Existing isolated 200/2,000 benchmark plus team-projection timing observation |
| Tooltip content clips, obscures graph, or loses exact semantics | Production Firefox visual review at representative nodes/edges and viewport boundaries |
| Untrusted names/descriptions execute or leave the browser | React-escaping review, unsafe-API scan, browser-console/network inspection |

Testing and security/privacy reviews performed by the same Codex actor will be labelled **self-verified**, not independent.

## Quality and Security Gates

- Frontend formatting, lint, strict typing, production build, and dependency audit.
- New team projection, geometry, aggregation, protocol-summary, and hover-focus tests.
- Complete frontend and backend regression suites.
- Production Firefox journeys for switching, fitting, hover summaries/focus, reciprocal edges, empty teams, and application-graph regression.
- Isolated realistic graph performance gate; no concurrent builds or audits.
- Secret-pattern scan, unsafe rendering/API scan, console/network review, effective Compose hardening, and security-header regression.

Deployment topology is unchanged. Deployment responsibility verifies a production image rebuild, static worker asset delivery, headers, and local Compose smoke test; migration and rollback are not applicable because no stored state or public contract changes.

## Documentation Impact Map

| Artifact | Planned disposition |
|---|---|
| req42 and backlog | **Updated in design:** v1.7 records approved team-node labels, empty teams, internal counts, neighborhood focus, and deferred edge labels. Reconcile after implementation. |
| arc42 and ADRs | **Updated in design:** v1.6 records team projection, geometry, renderer reuse, deterministic IDs, and perspective lifecycle. Reconcile after implementation. |
| Increment record | **Current:** scope, decisions, design, risks, gates, UAT, approval, and later evidence live here. |
| README | **Updated:** team graph is a current capability; future-scope wording now starts at filtering/TO-BE/optimization. |
| User guide | **Updated:** documents the perspective switch, aggregation semantics, geometry, hover, and internal counts. |
| Maintainer development guide | **Updated:** documents both pure projections, shared renderer, dimension-aware layout/routing, and geometry ownership. |
| Security/privacy notes | **Updated:** records renderer-only aggregation data flow and the self-verified Increment 3 assurance gate. |
| JSON schema/format and fixtures | **Reviewed unchanged in design:** perspective and aggregation are derived presentation state; repeat contract/example regression. |
| Deployment/runtime | **Reviewed unchanged in design:** no service/configuration change; rebuild and smoke-test the production image. |
| License/contribution policy | **Reviewed unchanged:** no licensing or maintenance-governance change. |

## Implementation and Verification Evidence

- TDD projection and geometry coverage proves empty teams, ordered-direction aggregation, internal/parallel/reciprocal counts, protocol order, deterministic reordered input, proportional area, and bounded monotonic widths. The final frontend suite has 29 passing tests across 9 files.
- The shared renderer uses projected node dimensions in Dagre and per-node radii for obstacle clearance. Perspective changes supersede the previous worker token, lay out deterministically, and fit after readiness.
- Ten production Firefox journeys pass, including 4-team/7-aggregate projection checks, repeated team-layout fingerprints, the empty-team case, application regression, controls/gestures, and the isolated 200-application/2,000-dependency two-second gate.
- Production build, Prettier, ESLint, strict TypeScript, backend Ruff/mypy/pytest, and Firefox end-to-end gates pass. Backend regression remains 5 passing tests; its existing Starlette/httpx deprecation warning is non-blocking and unchanged.
- Self-verified UX inspection in production Firefox found and corrected a stale Increment 2 footer and an ellipsized long team label. The final view shows wrapped full team names, proportional nodes, directional edges, and the approved hover summary/focus behavior.
- Sponsor UAT found inconsistent Home/empty-Graph entry actions. The correction standardizes the copy, equal visual priority, width, and spacing for **Create a landscape** and **Import JSON**, with unit and Firefox journey coverage.
- Sponsor requested a richer UAT dataset. `complex-enterprise-landscape.json` adds 10 teams sized 1–9, 50 applications, and 300 directed dependencies with a 0–29 application-degree range; an end-to-end journey verifies both 50/300 application projection and 10/58 team projection.
- Sponsor testing with larger landscapes confirmed that the team graph was useful and returned five corrective findings: semantic release identity, truthful backend data-flow wording, scalable Data-list navigation, map-like graph gestures without browser-shortcut interception, and revised brand copy. The increment returned from VALIDATE to IMPLEMENT on 2026-07-21; prior verification evidence remains historical and affected gates must be repeated.
- Product versioning starts at `0.3.0` for Increment 3. Each subsequent accepted increment advances the SemVer minor component while patch releases remain available for corrections within an increment. The footer links **Created by porygon-zero** to the maintainer's GitHub profile.
- Further sponsor UX feedback adds a confirmed in-app unload action; persistent Home header Import/Export actions; a no-scroll empty Graph viewport; one-row application fields; grouped value-per-unit frequency; field-local contextual help; and keyboard-accessible prefix-searchable relationship comboboxes. These remain browser presentation/session changes with no schema, API, persistence, or deployment impact.
- Final hierarchy feedback restores vertical centering in the no-scroll empty Graph, replaces the Home eyebrow with the Conwaze logo/name/slogan lockup, gives Target its own direction help, keeps entity-level ownership help beside the Teams heading, and removes duplicate totals from Data tabs and editor headings while retaining the top summary.
- Node click now animates and centers the one-hop application or team neighborhood so the selected node and its dependencies become the viewport focus without changing canonical data or persistent layout positions.
- Production Firefox reproduction of the complex graph confirmed that dense hover highlights visually bled against the translucent blurred navigation layer. The header is now an opaque isolated stacking surface so canvas routes and clipped boundary nodes cannot appear through it.
- Application and team layout results now cache final positions and route controls by semantic landscape fingerprint plus graph level. Switching back to an unchanged perspective restores it immediately without another arrangement phase; changed landscape data naturally uses a different cache key.
- Correction verification is self-verified: the production build, Prettier, ESLint, strict TypeScript, 31 frontend tests across 9 files, and 5 backend tests pass. Firefox verifies semantic/product copy, the 50-application alphabetical prefix-filter workflow, wheel zoom, middle-button pan, and the existing application/team interactions. The full Firefox run passed 9 journeys before a fixture-name assertion correction; focused reruns of that corrected journey and graph interactions pass.
- Profiling separated backend validation, projection, Cytoscape initialization, layout, and final rendering. Dense projection now uses linear assignment/count maps, the backend caches its schema validator, and dense Cytoscape initialization receives final deterministic positions directly rather than starting an unused worker and rendering twice. Ordinary graphs retain worker-isolated Dagre and obstacle routing. The performance fitness function now measures the QR-01 concern precisely—from parsed authoritative validation response to first fitted interactive graph—in an isolated Firefox spec with tracing disabled; import validation remains covered separately. Three consecutive isolated 200-application/2,000-dependency runs pass the unchanged two-second target.
- Self-verified security checks report zero frontend and Playwright npm vulnerabilities, no broken Python requirements, no credential/private-key pattern matches, unchanged loopback/private-network/read-only/capability-drop hardening, and the expected CSP and browser security headers.
- JSON schema/format, fixtures, backend/API contract, deployment topology, and licensing/governance were reviewed unchanged because the perspective is derived presentation state.

## Sponsor User Acceptance Test

1. Import `examples/fictional-microservices.json` and confirm Graph opens in Applications.
2. Switch to Teams; confirm automatic fit and assess whether node sizes communicate relative ownership.
3. Confirm every team label includes its application count and inspect an empty team if present in a small manually created case.
4. Follow several arrowheads and reciprocal team edges; confirm direction and reversed gradients remain understandable.
5. Compare thin and thick edges, then hover them to verify exact dependency counts and protocol breakdowns.
6. Hover a team; confirm its application list, inbound/outbound/internal counts, and neighborhood focus are useful.
7. Move the pointer away and confirm the complete graph returns.
8. Switch repeatedly between Applications and Teams; confirm fit, controls, gestures, shortcuts, legend, and Data state remain coherent.
9. Record **Accepted**, **Accepted with backlog feedback**, or **Rejected** with the blocking observation.

## Approval Record

| Version | Reviewer | Decision | Date | Notes |
|---|---|---|---|---|
| 0.1 | Sponsor | Pending consolidated design approval | 2026-07-21 | Scope and individual UX decisions approved one at a time; consolidated increment plan and architecture await review. |
| 0.2 | Sponsor | Approved for implementation | 2026-07-21 | Approved the consolidated Increment 3 requirements, UX design, architecture, risk plan, gates, and user acceptance test. |
| 0.3 | Product Owner / delivery loop | Ready for sponsor acceptance | 2026-07-21 | Implementation, automated gates, security review, documentation reconciliation, and production Firefox UX review passed; sponsor UAT remains. |
| 0.4 | Sponsor / Product Owner | Feedback returned to implementation | 2026-07-21 | Larger-landscape testing confirmed value and requested semantic version display, corrected data-handling claims, alphabetical prefix-filterable Data lists, revised graph gestures, and new brand copy. |
| 1.0 | Sponsor | Accepted and complete | 2026-07-21 | Sponsor approved closing Increment 3 after UX corrections, dense performance resolution, loading-state correction, node focus, perspective caching, complete automated gates, and final Firefox verification. |
