# Conwaze - Increment 5 Experiment Record

**Status:** Closed without product changes
**Version:** 1.0
**Owner:** Product Owner
**Date:** 2026-07-21
**Working title:** Graph arrangement exploration

**Lifecycle state:** CLOSED - rejected experiment
**Change class:** Standard - the exploration changed graph placement, routing, loading behavior, dependencies, performance characteristics, and visual interpretation.
**Authorization source:** The primary user requested a more compact and readable arrangement for the complex example, then directed the product to return completely to the accepted Increment 4 graph behavior after reviewing the alternatives.

## Outcome

No Increment 5 graph changes are retained. The product code, dependencies, tests, documentation, and runtime behavior have been restored to the accepted pre-Increment-5 implementation.

The exploration did not identify a replacement that was consistently better across compact, complex, team, application, and 200-application/2,000-dependency graphs. Individual configurations improved one quality while regressing another, and repeated parameter tuning without sufficiently early visual comparison produced avoidable churn.

## Approaches Rejected

1. **Smaller Dagre spacing:** Reduced configured gaps but did not address the large routing layers created for highly cyclic graphs. The complex application graph remained much larger than needed.
2. **Tight SCC grid:** Produced compact bounds and good performance, but imposed an artificial grid, placed nodes too close together, and made routes visually poor.
3. **Basic CoSE with Bezier edges:** Produced a compact organic arrangement, but default settings allowed node overlap. Stronger repulsion prevented overlap but gave inconsistent spacing across fixtures.
4. **One CoSE configuration for every graph:** Avoided size-based behavior but could make sparse graphs too loose, team graphs too tight, or dense graphs visually congested. The 200/2,000 application switch could also exceed the accepted timing gate.
5. **Invisible same-team affinity edges:** Improved application-team proximity in some layouts, but the first implementation inherited visible edge gradient styles and caused a Firefox crash when synthetic edges lacked endpoint colors.
6. **fCoSE with team affinity:** Improved team cohesion and produced useful compact bounds, but did not by itself prevent dependency routes from crossing unrelated nodes.
7. **Rounded A* obstacle routing:** Eliminated measured edge/node intersections on the supplied compact and complex fixtures, but increased implementation complexity, produced busy perimeter routes in dense graphs, and made performance sensitive near the two-second gate.
8. **fCoSE draft quality:** Improved some timing and compactness characteristics but weakened team cohesion and reintroduced route intersections.

## Evidence And Learnings

- Layout and routing are separate design problems. A placement algorithm that avoids node overlap does not ensure edges avoid unrelated nodes or remain visually interpretable.
- Highly cyclic landscapes are a poor fit for rank-based directed layouts because routing ranks can dominate the graph bounds.
- Force layouts need an explicit non-overlap guarantee for variable-size nodes; advisory repulsion settings are insufficient.
- Synthetic layout constraints must be isolated from production rendering styles and semantic graph data. Styling synthetic edges as dependencies caused the observed white-screen Firefox failure.
- Dense edge/node-intersection metrics are necessary but not sufficient. A mathematically clear route can still create an unreadable perimeter or tangled route field.
- Team cohesion can be measured by comparing average same-team and cross-team distance, but a favorable average does not prove that the complete graph is easy to interpret.
- The useful comparison harness collected screenshots plus bounds, overlap count, edge/node intersection count, and cohesion metrics for both supplied fixtures. Future graph-layout work should begin with an equivalent harness before production integration.
- Visual comparison must happen before broad implementation and full regression runs. The correct sequence is: representative fixture harness, screenshot review with the primary user, bounded implementation, then full quality gates.
- The accepted two-second 200-application/2,000-dependency gate remains a material constraint. A visually stronger algorithm that narrowly or inconsistently misses it is not automatically an improvement.
- Do not tune a threshold or special path around one supplied fixture merely to make that fixture look better. Any future policy must have a coherent product rationale across graph shapes and sizes.

## Future Re-entry Criteria

Graph arrangement should be reconsidered only with:

1. A fast visual comparison harness covering compact, sparse, cyclic, complex, team, application, and 200/2,000 benchmark graphs.
2. Explicit acceptance measures for bounds, node overlap, edge/node intersections, team cohesion, route legibility, loading behavior, determinism, and performance.
3. Primary-user selection from side-by-side screenshots or an interactive prototype before production integration.
4. A decision on the acceptable trade-off between directional structure, organic clustering, route avoidance, visual density, and calculation time.
5. A permanent Firefox regression that imports the complex fixture, switches perspectives, captures uncaught exceptions, and verifies the loading lifecycle before any replacement is accepted.

## Documentation Impact

- Product implementation and existing guides: restored unchanged to Increment 4 behavior.
- This record: retained as the sole Increment 5 deliverable so rejected approaches and failure modes are not repeated.
- Architecture and requirements: unchanged because no new arrangement was accepted.
