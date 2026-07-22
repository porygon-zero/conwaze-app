# Conwaze - Increment 5 Plan And Evidence

**Status:** Accepted and complete; manual merge pending
**Version:** 1.1
**Release:** 0.5.0
**Owner:** Product Owner
**Date:** 2026-07-22
**Working title:** Focus the graph

**Lifecycle state:** DONE - accepted work is in [PR #8](https://github.com/porygon-zero/conwaze-app/pull/8), awaiting the primary user's manual merge
**Change class:** Standard - graph filtering changes visible projections, aggregation, layout inputs, interactions, accessibility, performance, and documentation.
**Authorization source:** The primary user selected graph filter/search as the next increment after merged Increment 4 on 2026-07-22.
**Implementation readiness:** Ready and implemented. The scope is the existing US-10 contract.

## Goal And Value

Help solution architects reduce graph noise and navigate directly to a known application or team without changing their landscape. Success means the primary user can use the compact and complex examples to isolate selected teams or protocols, clear those filters, and focus an exact named node in both perspectives.

## Included Scope

- Multi-select team filtering that hides nonmatching application/team nodes and incident edges.
- Multi-select protocol filtering that shows matching dependency subgraphs and recalculates team aggregation from visible records.
- Exact-name application/team search that marks and centers a visible match without hiding context.
- Session-only controls, responsive presentation, projection unit tests, and Firefox workflow coverage.

## Excluded Scope

- TO-BE, optimization, saved filters, fuzzy/ranked search, persistent details, keyboard canvas traversal, nonvisual graph representation, layout replacement, and Data-list changes.

## Acceptance Criteria

1. With no selected values, all teams and protocols are included.
2. Selecting teams hides applications owned by other teams and all incident dependencies; the team graph shows only selected teams.
3. Selecting protocols hides nonmatching edges and disconnected applications/teams, then recomputes team edges, counts, widths, and protocol summaries.
4. Team and protocol filters combine by intersection and **Reset filters** restores the complete projection.
5. Exact-name search in Applications or Teams highlights and centers a visible node; no match gives truthful feedback and does not alter the projection.
6. Filter/search state is presentation-only and cannot alter import, export, or canonical state.
7. Controls remain keyboard operable, visibly focused, pointer operable above the Cytoscape canvas, and usable at the supported 200% desktop zoom viewport.
8. Existing projection, deterministic layout, hover/focus, perspective switching, zoom/pan, import/export, and performance behavior pass regression.
9. Find is visibly labelled, filters use one structured panel with clear group names and selection counts, and changing filters removes stale search highlighting.
10. The UI shows REST (HTTP), GraphQL (HTTP), and SOAP (HTTP), while JSON values remain unchanged.
11. Graph search reuses the Data workflow's prefix-searchable keyboard/pointer combobox and opens its options upward.
12. Filters remain visible without a disclosure step; team checkboxes carry team colors and replace the separate legend.
13. **Clear find** exits node focus and refits the current subgraph; **Reset filters** restores the complete graph.
14. Searchable option lists escape panel clipping and present names as one clean list without button-like boxes in Graph and Data.
15. Arrangement uses an Applications/Teams-style AS-IS/TO-BE segmented control; TO-BE is disabled with adjacent coming-soon help, while Hide controls is a quiet top-right panel action.
16. Node click pins hover-style neighborhood emphasis; repeated same-node clicks alternate node/neighborhood zoom, another node takes focus, and non-node click restores ordinary hover independently of Find.

## Risk-To-Evidence

| Risk | Evidence |
|---|---|
| Hidden nodes leave invalid incident edges | Pure application-projection tests and Firefox node/edge counts |
| Protocol filtering reports stale team totals | Pure team-projection aggregation tests |
| Filtering mutates exported data | Pure projections accept but do not modify the canonical document; existing export regression |
| Search removes context or targets hidden nodes | Firefox exact-name focus over the current visible projection |
| Overlay is inaccessible behind the canvas | Firefox pointer workflow; this test found and drove the stacking correction |
| New controls regress dense performance | Existing isolated 200/2,000 Firefox fitness gate |
| Protocol filtering leaves visual noise | Unit fixture with an unrelated application and Firefox filtered node/edge counts |

## Documentation Impact

- Requirements: updated to reconcile protocol-subgraph, click-focus, current-increment, and release behavior.
- Architecture: reconciled to clarify filter-sensitive layout caching and exact visible-name search.
- README and user guide: updated for current filter/search capability and operation.
- Security/privacy: reviewed unchanged; filters and query are ephemeral local React state, introduce no dependency, storage, network, logging, raw HTML, or data contract.
- JSON format, examples, backend/API, deployment topology, license, and contribution policy: reviewed unchanged.

## Verification Status

- Production build, Prettier, ESLint, strict TypeScript, and 42 frontend tests across 10 files pass in rebuilt containers. The existing non-blocking large-chunk warning remains.
- Fourteen production Firefox journeys pass, including exact-name focus, combined team/protocol filtering, clearing filters, compact and complex examples, 200% zoom, and the isolated 200-application/2,000-dependency two-second fitness gate.
- The focused Firefox journey found that an absolutely positioned filter menu could appear over Cytoscape while the canvas intercepted pointer input. Rendering expanded options in the control flow corrected the real usability defect.
- The first full regression found that an empty search live region collided with import status queries and would create an unnecessary assistive announcement region. The live region now mounts only when feedback exists; all 14 journeys then pass.
- Security/privacy is self-reviewed: no dependency, schema, backend, storage, network, raw HTML, logging, secret, or deployment boundary changed. User-entered search text remains escaped React text and local component state.
- UX and persona challenge are self-reviewed against the solution-architect mission, not representative-user evidence. Controls preserve graph context, state active filter counts, expose native keyboard-operable inputs, and remain usable in the existing 200% zoom journey. Persistent/nonvisual graph inspection remains excluded.
- Primary-user review accepted search centering and subgraph filtering, rejected disconnected applications under protocol filtering, and found the original disclosures unintuitive, unconventional, and inconsistent. The correction uses visible labels, permanent structured filters, group/selection summaries, matching dependency subgraphs, and presentation-only protocol labels; later iterative review accepted the corrected result.
- After correction, all 14 production Firefox journeys pass again, including the focused interaction, compact/complex regression, supported 200% desktop zoom, and isolated 200/2,000 two-second gate.
- A second primary-user review preferred the established Data searchable-selector interaction, permanent filters, and a combined team filter/color key. The next correction reuses `SearchableChooser` with upward options, removes the filter disclosure and separate legend, and leaves filtering semantics unchanged.
- Follow-up feedback identified no clear exit from a found node. The correction adds explicit **Clear find** and **Reset filters** recovery actions with distinct scopes.
- After the second UX correction, all 14 production Firefox journeys pass again, including upward prefix search, clear-find recovery, the permanent color-key filters, reset-filter recovery, supported 200% zoom, and the isolated performance gate.
- Further visual review found the upward list clipped by the graph panel and rejected boxed option rows in both Graph and Data. The shared chooser now portals viewport-positioned options above all clipping containers and uses a borderless name-list treatment.
- All 40 frontend tests and 14 production Firefox journeys pass after the shared chooser correction, including explicit upward-list geometry and borderless-option checks.
- Further navigation feedback moves **Hide controls** out of the navigation row and replaces the AS-IS badge with a consistent arrangement switch that honestly previews unavailable TO-BE.
- The TO-BE help affordance uses the unmodified shared Data `HelpTip` styling and behavior.
- Primary-user clarification establishes independent Find and click focus. Click focus retains dimming after mouseout, alternates its zoom scope on repeated same-node clicks, transfers to a newly clicked node, and clears on non-node click.
- All 14 production Firefox journeys pass after the click-focus change, including pinned mouseout behavior, repeated-click node zoom, empty-canvas clearing, and the dense performance gate.
- Primary-user acceptance: accepted the final graph search, filtering, control presentation, dropdown treatment, and independent pinned click-focus behavior through iterative running-product review; requested a merge-ready pull request.
- Release identity: frontend, backend, and E2E manifests plus npm lockfile roots and assertions are synchronized at `0.5.0`.
- Repository-hosted automation: not run. No workflow is tracked on `master`; the pre-existing untracked `.github/` working-tree content is unrelated and excluded from this increment. Complete local container gates are required before handoff.
- Final requirements-led review corrected backend health/API release metadata, Data-table protocol labels, internal-only protocol-filter team nodes, baseline document headers, and Reset filters terminology. Affected frontend, backend, and Firefox gates pass after correction.

## Approval And Handoff

- The primary user approved Increment 5 on 2026-07-22 after reviewing the final running product.
- Accepted implementation commit `fe6810b` was pushed to `codex/increment-05-graph-focus` and opened as [PR #8](https://github.com/porygon-zero/conwaze-app/pull/8) against `master`.
- GitHub reports the PR clean and mergeable. No hosted checks are reported because `master` has no tracked workflow; the complete local container evidence above applies to the accepted revision.
- Increment delivery is complete. The primary user retains manual merge ownership; this record does not claim that PR #8 or release `0.5.0` has been merged or deployed.
