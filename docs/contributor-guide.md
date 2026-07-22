# Conwaze maintainer development guide

This is the maintainer's development guide, not an invitation to collaborate.
Conwaze is personally maintained and does not accept external contributions;
see the repository [contribution policy](../CONTRIBUTING.md). The instructions
remain public so people using or forking the MIT-licensed code can reproduce
the development workflow.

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

Domain modules must not depend on React, FastAPI, HTTP, filesystems, Cytoscape, Dagre, dense-layout adapters, or solvers. Use Conwaze terms from the req42/arc42 glossaries and update those glossaries with new domain concepts.

The visualization adapter lives under `frontend/src/visualization`. `applicationGraph.ts` and `teamGraph.ts` are pure filter-aware AS-IS projections; the latter aggregates each ordered cross-team pair and retains internal records as team metrics. Team filters remove nonselected nodes and incident records, while protocol filters induce the matching dependency subgraph and remove disconnected applications/teams. `GraphView.tsx` owns ephemeral filters, exact visible-name search, the shared Cytoscape interaction, and perspective lifecycle; its layout cache key must include every projection-changing filter. Graph search reuses `SearchableChooser` with upward list placement and immediate focus on canonical selection. `SearchableChooser` portals its clean option list to `document.body` and positions it from the input's viewport rectangle so Data and Graph overflow containers cannot clip it. The permanent team-filter checkboxes own the color key, so do not add a separate legend. `protocolLabels.ts` maps stable JSON enum values to user-facing labels without changing the exchange contract. `hoverFocus.ts` applies and clears renderer-only neighborhood classes, `layoutWorker.ts` isolates dimension-aware ordinary-graph layout work, and `edgeRouting.ts` derives deterministic segment controls from final positions with per-node clearance. `graphGeometry.ts` is the source for application-node dimensions; `teamGraphGeometry.ts` owns area-proportional team diameters and bounded aggregate-edge widths. Graphs with at most 500 projected edges use pinned worker-side Dagre and full obstacle-route scanning. Denser graphs compute the deterministic linear-time SCC/layer/grid fallback before Cytoscape initialization so the renderer starts once at final positions; changing either 500-edge boundary or algorithm requires the isolated, trace-free 200-application/2,000-dependency Firefox benchmark and arc42 reconciliation.

Home/Data/Graph navigation and the Data workflow are presentation state in `App.tsx`: all three editors retain canonical document state while only the selected Teams, Applications, or Dependencies editor is mounted. A new empty session opens Home. Import into a non-empty session confirms replacement before file selection; valid import replaces the in-memory document and opens Graph. Imports with at least 200 dependency records enter at Teams, while smaller imports and manual workflows enter at Applications; changing this product threshold requires UX review and compact/complex Firefox coverage. `useLandscapeSession` deliberately has no dirty/export baseline or unload interception. Use transient five-second messages only for successful events and persistent messages for errors. `HelpTip.tsx` supplies pointer-hover and keyboard-focus help without interpreting HTML. Dense graph projections carry deterministic parallel-route controls before Cytoscape initialization; do not reintroduce per-edge renderer mutations after dense layout without repeating the performance gate.

`styles.css` owns the Conway Navigator presentation foundation and supported-desktop zoom reflow. Preserve the original dependency-route/boundary language, restrained non-data palette, consistent action hierarchy and focus ring, and internal table overflow at an effective `640 × 360` CSS viewport. This is desktop 200% zoom resilience, not a mobile-browser support claim. Graph-object keyboard traversal and persistent/nonvisual details remain deferred.

`SearchableChooser.tsx` owns the shared team/application relationship-choice behavior: alphabetical case-insensitive prefix matching, ARIA combobox/listbox semantics, Arrow/Enter/Escape keyboard interaction, exact canonical values, and invalid-free-text cleanup. Keep small fixed catalogues such as protocol and frequency unit as native selects. Unload is an explicit confirmed session reset, not browser unload interception or export-state tracking.

Run the 200-application/2,000-dependency Firefox performance gate in isolation. Do not execute builds, audits, or other CPU-intensive containers concurrently; shared-host contention invalidates comparison with the recorded reference-machine threshold.

## Engineering conventions

- Follow idiomatic TypeScript, React, Python, and FastAPI conventions and the checked-in formatter, linter, and strict type configurations.
- Prefer clear domain language, small cohesive units, explicit boundaries, immutable domain transformations, secure defaults, and pinned dependencies.
- Organize code by bounded context/domain capability first and by technical role second. Keep each context's domain, application use cases, ports, and adapters together; avoid global `services`, `controllers`, `models`, or `utils` dumping grounds.
- Follow hexagonal dependency direction: domain code is framework-free, application logic declares ports, adapters implement them, and composition roots perform wiring. Add abstractions only for real boundaries or testing seams.
- Maintain the increment's documentation impact map. Update `REQ42.md`, `ARC42.md`/ADRs, increment evidence, `README.md`, user/contributor guidance, security/deployment notes, schemas, format documentation, and examples when affected; explicitly record reviewed-unchanged artifacts and why.
- Update `ARC42.md` or the relevant ADR whenever implementation changes, clarifies, or invalidates an architectural decision. Architecture documentation drift fails the increment Definition of Done.
- Do not weaken a valid test to obtain a green build. Diagnose whether a failure belongs to product code, test code, infrastructure, or architecture and record the evidence.

## Increment handoff

After the automated gate and sponsor acceptance pass, reconcile documentation, create a cohesive feature-branch commit, push it to GitHub, and open a pull request. The pull request records increment scope, important UX and architecture decisions, verification commands/results, known residual risks, and user-acceptance outcome.

## Security checks

Run dependency audits in the locked test images, inspect the repository for credential/private-key patterns, and verify the effective Compose configuration and runtime headers. See [security.md](security.md) for the current threat model, controls, completed gate, and residual risks. Add Python and container-image CVE scanners when CI is introduced; never commit real landscape data or secrets as fixtures.
