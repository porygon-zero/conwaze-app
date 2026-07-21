# Conwaze — Increment 4 Plan

**Status:** Accepted and complete
**Version:** 1.1
**Owner:** Product Owner
**Date:** 2026-07-21
**Working title:** Product experience and brand refinement

**Lifecycle state:** DONE
**Change class:** Standard — a product-wide UX and brand correction changes user-facing behavior, visual identity, accessibility, regression coverage, and product documentation across several workflows.
**Authorization source:** The sponsor directed Increment 4 to review and improve user experience and branding on 2026-07-21. The Product Owner selects the delivery scope after the UX Designer presents findings and proposals to the Product Owner and primary user.
**Implementation readiness:** Ready. The UX Designer completed the current-product review, the primary user supplied direction, and the Product Owner selected the bounded delivery scope below on 2026-07-21.

## Increment Goal

Make Conwaze a more coherent, usable, accessible, and distinctive product by reviewing the complete current experience and implementing the highest-value UX and brand corrections before adding TO-BE and optimization workflows.

## Value Hypothesis and Outcome Signal

A deliberate review and correction cycle now should prevent existing usability and identity inconsistencies from being amplified by the more complex proposal workflow. The UX review supplies evidence and options rather than deciding scope. The increment succeeds when the Product Owner selects a coherent improvement slice informed by the primary user's feedback, the team implements and verifies it, and the primary user accepts the corrected product.

## Decision Flow

1. The UX Designer reviews the current running product and records evidence-backed UX, accessibility, and branding findings.
2. The UX Designer proposes improvements and alternatives to the Product Owner and primary user, including user consequence, expected value, rough size, risks, and relevant trade-offs.
3. The primary user provides feedback on needs, priorities, and brand fit. This feedback is evidence for product decisions, not an automatic commitment to every proposal.
4. The Product Owner decides the bounded Increment 4 delivery scope and updates this plan with included findings, exclusions, acceptance criteria, and user-test scenarios.
5. UX design and implementation proceed collaboratively within that approved scope.
6. The implemented product passes the required quality, accessibility, security/privacy, and regression gates before primary-user acceptance.

Scope selection is a required lifecycle gate inside Increment 4. Discovery may proceed now; production implementation may not.

The gate passed on 2026-07-21 through the Product Owner decision below. Production implementation may proceed within the selected scope only.

## Included Scope

- Review the complete supported desktop Firefox journey: first visit, manual modelling, import, export, unload, application graph, team graph, and return navigation.
- Inspect representative empty, loading, success, validation-error, destructive-confirmation, dense-data, and dense-graph states.
- Assess information architecture, hierarchy, terminology, discoverability, interaction consistency, feedback, error recovery, perceived performance, and trust around stateless data handling.
- Assess keyboard operation, focus visibility/order, text and control contrast, zoom resilience, tooltip access, and reliance on color, shape, hover, or pointer precision. This is a practical accessibility review, not certification.
- Review product positioning and the current name, mark, slogan, color, typography, spacing, iconography, visual voice, and written tone for distinctiveness, coherence, credibility, and fit for solution architects.
- Review consistency across Home, Data, Graph, overlays, forms, tables, notifications, empty states, documentation entry points, and release identity.
- Run one primary-user walkthrough using both supplied example landscapes and ask neutral follow-up questions; distinguish user evidence from expert review findings.
- Record each finding with observed evidence, affected journey, user consequence, severity, recommendation, and rough implementation size.
- Propose a concise brand foundation covering audience, product promise, three to five brand attributes, voice principles, visual direction, and explicit anti-goals.
- Present prioritized findings, improvement options, and the proposed brand foundation to the Product Owner and primary user.
- After Product Owner scope selection, replace this provisional scope with the chosen findings, concrete acceptance criteria, implementation plan, verification, and explicit exclusions.
- Implement and verify only the Product Owner-selected UX and branding improvements.
- Re-review the implemented product against the selected findings and reconcile all affected documentation.
- Order findings not selected by the Product Owner for later consideration without making them Increment 4 completion criteria.

## Explicit Exclusions

- TO-BE views, optimization, graph filtering/search, persistence, hosting, or new product capabilities.
- Reopening accepted domain rules or architecture without review evidence showing a user-facing problem.
- Formal WCAG conformance certification, broad browser/mobile support, or testing with assistive-technology users.
- Claiming feedback from target users other than the participating primary user.
- A comprehensive design system, marketing site, campaign, competitor study, or trademark/legal clearance.
- Selecting a final redesign solely from aesthetic preference without journey and brand evidence.
- Automatically implementing every review finding regardless of severity, coherence, value, effort, or Product Owner decision.

## Review Method

1. Establish the current product promise, primary audience, supported environment, and critical journeys from the requirements and running product.
2. Capture a baseline of representative screens and states at the supported desktop viewport and at 200% browser zoom.
3. Perform a requirements-led journey review and a heuristic review, recording observations before proposing solutions.
4. Perform a practical accessibility pass with keyboard-only navigation, automated checks where useful, contrast inspection, and zoom/reflow inspection.
5. Audit the verbal and visual identity against the approved product vision and intended audience.
6. Observe the primary user completing the core journey with the compact and complex example landscapes; record behavior and direct comments separately from interpretation.
7. Consolidate duplicates, identify cross-product root causes, and prioritize findings by user consequence rather than visual novelty.
8. Present the findings, alternatives, and proposed brand foundation to the Product Owner and primary user.
9. The Product Owner selects and records the smallest coherent improvement scope after considering the review and user feedback.
10. Confirm the scoped plan contains observable acceptance criteria and user-test scenarios; only then mark implementation readiness `ready`.
11. Implement the selected set, with focused tests for behavior changes and ongoing UX Designer review.
12. Inspect the corrected workflows in the production build, repeat affected accessibility checks and regression gates, and correct incomplete or inconsistent results.
13. Conduct primary-user acceptance against the running corrected product; retain unselected non-blocking findings in the ordered backlog.

Severity definitions:

- **Critical:** prevents completion, creates a material data-loss/trust risk, or makes a core result materially misleading.
- **High:** causes repeated failure, substantial confusion, or exclusion in a core journey.
- **Medium:** adds avoidable effort or weakens comprehension, consistency, or confidence.
- **Low:** localized polish with limited effect on task success.

## Acceptance Criteria

1. Every included journey and representative state has an initial and post-implementation outcome: reviewed with evidence, not reproducible, or not reviewed with a reason.
2. Findings separate observed facts, sponsor comments, reviewer interpretation, and proposed solutions.
3. Every finding identifies its journey, user consequence, severity, supporting evidence, recommendation, and rough implementation size.
4. The review identifies cross-product root causes and does not inflate the backlog with duplicate screen-level symptoms.
5. The accessibility pass records keyboard, focus, zoom, contrast, non-color semantics, and hover-only-content results without claiming certification.
6. The branding review covers positioning, name/mark/slogan, color, typography, visual language, and voice across the running product and key documentation entry points.
7. The proposed brand foundation states the primary audience, product promise, three to five attributes, voice principles, visual direction, and anti-goals.
8. The UX Designer presents findings and proposals to both the Product Owner and primary user before scope selection.
9. The Product Owner records the selected findings, explicit exclusions, concrete acceptance criteria, and user-test scenarios before implementation begins.
10. Implementation remains within the selected scope; new findings return to the Product Owner for prioritization rather than silently expanding the increment.
11. Each selected improvement is implemented consistently across affected screens and states and verified against its scoped acceptance criteria.
12. Corrected controls, journeys, and states retain keyboard operation, visible focus, readable contrast, truthful feedback, and usable 200% browser zoom within the supported desktop environment.
13. Existing modelling, import/export, unload, application graph, team graph, deterministic layout, and performance behavior pass regression.
14. No public data contract, persisted data, deployment topology, or runtime security boundary changes unless the Product Owner explicitly adds such work during scope selection with appropriate risk review.
15. The primary user accepts the corrected production product, not only review artifacts or mock-ups.

## Risk-to-Evidence Plan

| Risk / failure mode | Required evidence |
|---|---|
| Review reflects reviewer taste rather than user outcomes | Journey evidence, stated heuristic or brand principle, user consequence, and primary-user walkthrough observations |
| Review misses states outside the happy path | State inventory covering empty, loading, success, error, confirmation, dense-data, and dense-graph cases |
| Branding becomes generic or decorative | Audience/product-promise traceability, explicit attributes and anti-goals, and examples applied across representative screens |
| Primary-user preference is misrepresented as broader user research | Evidence labels that identify primary-user feedback, expert self-review, automated output, and untested assumptions |
| Accessibility assurance is overstated | Exact tools and manual checks recorded; certification and representative assistive-technology research remain explicit exclusions |
| Findings create an unbounded redesign | Severity, rough size, one ordered backlog, and a Product Owner-selected coherent correction scope |
| Corrections become inconsistent screen-level patches | Product Owner-selected brand direction, cross-product root-cause grouping, shared styling where justified, and post-implementation journey review |
| UX work regresses accepted product behavior | Focused tests for corrections plus complete frontend, backend, and Firefox regression gates |

## Evidence and Review Gates

- Run the production Compose application in the latest desktop Firefox using the compact and complex supplied landscapes.
- Preserve annotated screen/state evidence for material findings, excluding imported data that should not be published.
- Record automated accessibility output separately from manual keyboard, zoom, contrast, and interaction observations.
- Label the UX and brand review **self-reviewed** when performed by the delivery actor and never claim independent or representative-user assurance.
- Write focused tests before behavior-changing corrections where practical, then run frontend formatting, lint, strict typing, unit tests, and production build.
- Run backend formatting, lint, typing, tests, and dependency consistency when shared contracts or integration behavior could be affected; otherwise record why backend gates are unchanged.
- Run complete production Firefox regression plus focused journeys for approved UX, accessibility, and brand corrections.
- Re-run the isolated dense-graph performance gate if graph rendering, layout, styles, viewport behavior, fonts, overlays, or interaction timing changes.
- Repeat security/privacy checks for changed copy, dependencies, rendering paths, links, assets, CSP, or data-handling guidance.
- Obtain primary-user acceptance of the corrected running product before closing Increment 4.

## Deliverables

- Completed journey and state inventory.
- Prioritized UX and accessibility findings with evidence.
- Current-brand audit and proposed concise brand foundation.
- Product Owner decision record defining selected scope, exclusions, criteria, and user tests.
- Implemented and tested UX and brand correction set selected by the Product Owner.
- Ordered backlog of explicitly deferred findings with rough implementation sizes.
- Reconciled product, user, architecture, and security documentation affected by the corrections.
- Primary-user acceptance record and short retrospective.

The review evidence and deliverables may be consolidated into this increment record unless their size makes a separate linked artifact easier to maintain.

## Documentation Impact Map

| Artifact | Planned disposition |
|---|---|
| req42 and Product Backlog | **Updated:** selected experience requirements, dense-entry threshold, zoom resilience, action language, and deferred graph accessibility are current. |
| arc42 and ADRs | **Updated:** dense-entry/layout policy and supported-desktop zoom constraints are current; no new ADR was required. |
| Increment record | **Current:** scope, method, evidence, findings, brand foundation, Product Owner decisions, primary-user feedback, acceptance, and retrospective live here. |
| README | **Updated:** first-impression positioning and Increment 4 documentation link are current. |
| User guide | **Updated:** terminology, safe replacement, entry perspective, zoom behavior, and residual accessibility limitation are current. |
| Maintainer guide | **Updated:** import policy, density threshold, presentation foundation, and zoom checks are documented. |
| Security/privacy notes | **Updated:** changed confirmation/presentation surface and final self-verified gate are recorded. |
| JSON schema/format and examples | **Reviewed unchanged:** use both examples as review inputs; no contract change is planned. |
| Deployment/runtime | **Reviewed unchanged and verified:** topology is unchanged; corrected production images rebuilt healthy with expected headers and hardening. |
| License/contribution policy | **Reviewed unchanged:** presentation changes do not alter governance or licensing. |

## Product And User Reviews

Initial UX review with the Product Owner and primary user:

1. Review evidence from the current journeys and representative states.
2. Walk through the current product without coaching where additional evidence is needed.
3. Discuss what Conwaze should feel like, what it must not resemble, and which current elements feel credible or inconsistent.
4. Compare proposed improvements, alternatives, expected value, rough size, and trade-offs.
5. Record primary-user feedback separately from UX Designer recommendations.
6. Have the Product Owner select the bounded delivery scope and update this plan before implementation.

Acceptance review after implementation:

1. Repeat the scoped critical journeys in the corrected production product.
2. Assess each selected acceptance criterion plus overall consistency, usability, accessibility, and brand fit.
3. Record **Accepted**, **Accepted with backlog feedback**, or **Rejected** with the blocking observation.

## UX Designer Review — Current Product

**Review status:** Complete, pending Product Owner and primary-user review

**Revision reviewed:** `78f085b` plus no production-code changes

**Evidence type:** Self-reviewed expert inspection, source review, production Firefox screenshots, and existing automated journeys. This is not independent assurance or representative-user research.

**Environment:** Production Compose application, Playwright Firefox desktop viewport (`1280 × 720`), compact and complex supplied landscapes, and an effective `640px` CSS viewport used to inspect 200% zoom behavior.
**Baseline result:** All 11 existing production Firefox journeys passed. The findings below concern experience quality, accessibility, trust, and brand coherence rather than basic workflow failure.

### Journey and state inventory

| Area / state | Outcome |
|---|---|
| New-session Home and first actions | Reviewed with screenshot, keyboard trail, and source evidence |
| Empty Data workflow and prerequisites | Reviewed with screenshot and existing Firefox journey |
| Compact manual modelling | Reviewed through passing Firefox journey and source inspection |
| Valid compact/complex import and loading feedback | Reviewed through passing Firefox journeys and complex-graph screenshot |
| Invalid import and atomic preservation | Reviewed through passing Firefox journey and source inspection |
| Import over an existing in-memory landscape | Reviewed through passing Firefox journey and source inspection |
| Export and unload | Reviewed through passing Firefox journeys and source inspection |
| Application and team graphs | Reviewed through passing Firefox journeys, complex-graph screenshot, and source inspection |
| Keyboard focus and help | Reviewed with keyboard trail, source inspection, and existing component coverage |
| Effective 200% zoom | Reviewed at a `640px` CSS viewport; horizontal overflow reproduced |
| Broad browser/mobile support and assistive-technology user testing | Not reviewed; explicitly outside the current supported environment |

### Prioritized findings

#### UX-01 — Home presents an unavailable capability as current

- **Type / severity / size:** Trust and positioning defect / High / Small.
- **Observed evidence:** Home presents **Restructure** alongside the two available stages and states “Compare the current organization with optimized team boundaries.” TO-BE and optimization remain explicitly deferred in requirements and are not available in the running product.
- **User consequence:** A first-time user can reasonably expect a workflow the product cannot complete, weakening trust before they import commercially sensitive landscape information.
- **UX Designer recommendation:** Present the current product promise honestly. Either show two current stages and a clearly labelled future outcome, or reframe the third stage as an explicit preview such as **Coming next**, without an action affordance.
- **Trade-off:** Honest status is less ambitious on first impression but improves credibility and creates a clearer release narrative.

#### UX-02 — Import can silently replace in-memory work

- **Type / severity / size:** Error prevention / High / Small to medium.
- **Observed evidence:** When any landscape data exists, selecting a valid import atomically replaces it after validation without first warning that current in-memory work will be discarded. The header does expose a separate confirmed unload action, so destructive-action treatment is inconsistent.
- **User consequence:** A user can lose unexported modelling work through a routine header action. Atomic validation prevents partial import but not accidental replacement.
- **UX Designer recommendation:** When a landscape exists, confirm replacement before opening the file chooser or before applying a successfully validated candidate. State that current unexported work will be lost and offer **Cancel** and **Replace landscape**. Keep empty-session import direct.
- **Trade-off:** Adds one step only for the risky case. Confirmation before choosing a file is simpler; confirmation after validation can identify the selected file but makes the user wait before deciding.

#### UX-03 — The dense application graph opens without a usable interpretation path

- **Type / severity / size:** Core insight and progressive disclosure / High / Medium.
- **Observed evidence:** The supplied 50-application/300-dependency example fits all content at once, producing very small nodes and a dominant route field. Exact details require precise pointer hover; controls provide level switching, zoom, and fit but no orientation or suggested first action. The team graph is substantially more legible but is not recommended when density is high.
- **User consequence:** The product technically renders the graph but does not help the solution architect extract an initial insight. Dense first impressions can read as visual noise rather than decision support.
- **UX Designer recommendation:** For a dense application graph, add a concise non-blocking density cue that recommends starting with **Teams** and explains click-to-focus. Consider opening imported dense landscapes in Teams only if user testing supports changing the default; do not hide or discard application data.
- **Trade-off:** Guidance preserves the accepted Applications default but adds overlay content. Automatically selecting Teams gives a clearer first view but changes established behavior and may surprise users expecting applications.

#### UX-04 — Practical 200% zoom use is blocked by the fixed desktop canvas

- **Type / severity / size:** Accessibility and zoom resilience / High / Medium to large.
- **Observed evidence:** `body { min-width: 1080px; }` forces a `1080px` document inside an effective `640px` CSS viewport, creating `440px` horizontal overflow. The header clips the destructive action in the captured state, and content requires two-dimensional navigation. No responsive breakpoints exist.
- **User consequence:** A low-vision user relying on browser zoom cannot operate the supported desktop interface without extensive horizontal scrolling and may miss header actions.
- **UX Designer recommendation:** Make the application shell reflow at narrow effective widths: wrap or simplify header actions, allow main content to use the viewport width, stack Data hero/form layouts, and preserve horizontal scrolling only inside genuinely tabular content. Keep mobile-browser support out of scope; this is desktop zoom resilience.
- **Trade-off:** This is broader than a cosmetic correction and touches every view. A header-only patch is cheaper but does not resolve Data forms, tables, and graph controls comprehensively.

#### UX-05 — Graph details and graph objects are pointer-only

- **Type / severity / size:** Accessibility and input-method equivalence / Medium now, potentially High for affected users / Large.
- **Observed evidence:** Cytoscape nodes and edges respond to mouseover, mouseout, and tap. The canvas has no keyboard traversal or nonvisual object list, and tooltip content exists only while pointer-hovered. Requirements already identify persistent and nonvisual graph inspection as future work.
- **User consequence:** Keyboard-only and assistive-technology users cannot inspect the core graph data, while pointer users can lose detail when moving away from a small target.
- **UX Designer recommendation:** Introduce a persistent details region populated by click/selection as the first improvement; separately design keyboard graph traversal or a synchronized nonvisual dependency list. Do not claim accessibility equivalence from a details panel alone.
- **Trade-off:** A persistent panel improves all users and reduces hover fragility but does not solve keyboard selection. Full equivalence is a substantial product capability and may not fit this refinement increment.

#### UX-06 — Global keyboard focus relies on browser defaults and is inconsistent with the visual system

- **Type / severity / size:** Accessibility and interaction consistency / Medium / Small.
- **Observed evidence:** General buttons have no explicit `:focus-visible` treatment. Firefox supplies a thin default outline; the selected Home tab's shadow visually competes with it. Help buttons and the footer link have bespoke focus behavior, producing inconsistent focus communication.
- **User consequence:** Keyboard users receive a weak, inconsistent indicator of current position, especially among segmented controls and similarly styled actions.
- **UX Designer recommendation:** Define one high-contrast focus-ring token and apply it to all interactive elements without removing native fallback. Verify it on primary, secondary, text, danger, navigation, form, help, and graph controls.
- **Trade-off:** Minimal implementation cost; the visual ring must remain distinct on white, pale blue, and dark graph surfaces.

#### UX-07 — Brand identity is coherent but generic and duplicated rather than distinctive

- **Type / severity / size:** Brand differentiation and hierarchy / Medium / Medium.
- **Observed evidence:** The product consistently uses a blue network mark, Inter/system typography, pale neutral panels, rounded cards, and blue buttons. The same full mark/name/slogan lockup appears in both the persistent header and Home hero. The visual language resembles a general admin SaaS product more than an architecture decision workspace; the graph itself has more distinctive map/network character than the surrounding UI.
- **User consequence:** Conwaze appears competent but not memorable, and the duplicated lockup consumes prime Home hierarchy without adding meaning. The brand does not yet communicate analytical rigor, system boundaries, or exploration strongly.
- **UX Designer recommendation:** Choose a deliberate brand direction before restyling. Retain the name and network-boundary concept, reduce duplicate lockups, and let the product's graph/map language inform typography, line work, color accents, and content voice.
- **Trade-off:** A restrained evolution preserves familiarity and implementation speed. A stronger visual departure is more distinctive but increases design, contrast, regression, and documentation work.

#### UX-08 — Primary actions and terminology do not consistently communicate hierarchy

- **Type / severity / size:** Action hierarchy and content design / Medium / Small to medium.
- **Observed evidence:** Home gives **Create a landscape** and **Import JSON** identical primary styling, while the header gives Export primary styling and Import secondary styling. “JSON” describes the format rather than the user goal. The Data completion action uses title-case **View Graph**, unlike surrounding sentence-case labels.
- **User consequence:** Users must interpret visual priority from context rather than a stable action model, and technical format terminology is prominent in first-use choices.
- **UX Designer recommendation:** Establish action semantics: one primary task action per context, secondary alternatives, quiet utilities, and clearly separated destructive actions. Prefer goal-led labels such as **Import landscape** and **Export landscape**, with JSON clarified in supporting text or file-dialog constraints.
- **Trade-off:** Goal-led labels are clearer to new users but less explicit for users looking specifically for the JSON interchange format; supporting copy can preserve both.

### Current brand audit

**Strengths**

- The name is short, ownable in the product, and not tied to one implementation capability.
- The three-node mark relates to directed relationships and boundaries without relying on a literal building or org-chart metaphor.
- The current palette feels calm and professional, allowing multicolored graph data to remain prominent.
- Voice is generally direct, plain, and appropriately cautious around stateless data handling.

**Weaknesses**

- The slogan “Navigate software and team boundaries” is directionally relevant but broad and slightly abstract.
- The Home promise mixes present visualization with future optimization.
- Generic cards, soft shadows, rounded pills, and default sans-serif typography do not create a recognizable architecture-tool identity.
- Brand lockup duplication weakens hierarchy, while tiny slogan/footer typography reduces legibility and confidence.
- The product voice alternates between user goals (**Build your landscape**) and implementation language (**Import JSON**) without a clear content principle.

### Proposed brand foundation

- **Primary audience:** Solution architects examining how application communication and ownership interact.
- **Product promise:** Visually map application and team dependencies so architects can navigate Conway's Law and reason about cohesion, coupling, and organizational boundaries.
- **Attributes:** Analytical, lucid, trustworthy, exploratory, restrained.
- **Voice:** Use precise domain language; lead with the user's decision or task; explain direction and data handling plainly; distinguish current facts from future possibilities; avoid hype and organizational prescriptions.
- **Visual principle:** The interface is a navigation system for software and organizational structure, not a generic dashboard. Use routes, junctions, boundaries, levels, and focus as functional visual language; combine that cartographic orientation with architectural precision. Keep surrounding surfaces restrained so dependency data remains the most colorful element.
- **Anti-goals:** Futuristic AI aesthetic, playful consumer branding, neon cyber styling, decorative gradients, excessive rounded cards, claims that Conwaze makes organizational decisions, or imitation of Waze's logo, palette, characters, maps, or other visual trade dress.

### Brand direction options

#### A — Conway Navigator (revised UX Designer recommendation)

- Make navigation through Conway's Law the organizing concept: routes represent dependencies, junctions represent applications or teams, and boundaries represent ownership and coupling.
- Evolve the current blue toward a deeper navigation/cartographic ink with one warm signal accent; reserve team colors for landscape data.
- Use a precise technical heading face with a highly legible sans-serif UI face, preferably self-hosted or system-safe.
- Replace generic card repetition with map-like rules, route/boundary cues, and clearer sectional hierarchy without copying consumer-navigation interfaces.
- Keep and refine the current connected-node mark as an original expression of dependencies; remove the duplicated Home lockup and let the mark act as a compact signature.
- Best fit for the name story and product purpose, with moderate implementation risk.

#### B — Architecture Workbench

- Preserve the current palette and typography while tightening spacing, hierarchy, focus states, actions, and copy.
- Reduce shadows and card decoration; emphasize practical density and tool-like precision.
- Lowest implementation and regression cost, but only modestly improves distinctiveness.

#### C — Systems Signal

- Adopt a darker, higher-contrast technical palette with bright signal accents and stronger graph-inspired motion/line work.
- Most distinctive, but higher contrast-validation cost and greater risk of a cyber/observability aesthetic that conflicts with the restrained advisory role.

### UX Designer proposed decision order

1. Confirm or revise the brand foundation and select a direction.
2. Decide whether Increment 4 must include full desktop 200% zoom reflow or treat it as a separately sized accessibility capability.
3. Decide the dense-graph response: guidance while retaining Applications default, or Teams as the default for dense imports.
4. Decide whether persistent graph details are included without claiming full keyboard/nonvisual equivalence.
5. The Product Owner then selects the coherent implementation scope, acceptance criteria, and explicit exclusions from UX-01 through UX-08.

### Primary-user feedback

| Date | Topic | Evidence |
|---|---|---|
| 2026-07-21 | Product and brand meaning | The primary user explained that **Conwaze** combines Conway's Law with the navigation app Waze. Its purpose is to visually show application and team dependencies and help architects reason about Conway's Law, cohesion, and coupling in software systems. The UX Designer used this to refine the recommended direction from generic cartography to **Conway Navigator**; this does not authorize copying Waze's identity or settle implementation scope. |
| 2026-07-21 | Brand direction | The primary user confirmed that **Conway Navigator** captures the intended identity and asked the review to continue. Product Owner scope selection remains pending. |
| 2026-07-21 | Desktop zoom resilience | The primary user requested full supported-desktop 200% zoom reflow across the header, main layouts, forms, tables, and graph controls rather than a partial header correction or deferral. Product Owner scope selection remains pending. |
| 2026-07-21 | Dense graph entry | The primary user preferred opening dense imported landscapes at the Teams perspective so the first view is a legible organizational overview; Applications must remain available. The Product Owner must define the density rule and preserve the ordinary/manual default if this enters scope. |
| 2026-07-21 | Persistent graph details | The primary user chose to defer a click-persistent graph details panel. Existing hover summaries remain; full keyboard/nonvisual graph inspection also remains deferred and must not be claimed as addressed. |
| 2026-07-21 | Implemented visual review | The primary user accepted the functional and flow changes but rejected the initial green, squarer Conway Navigator styling and active-selection underline as older, corporate, and less appealing than the original product. The correction retains every UX fix while restoring the blue palette, rounded surfaces, light elevation, and raised active treatment. Future boundary exploration uses **Coming soon** rather than **Planned**. |
| 2026-07-21 | Home journey labels | The primary user preferred the concise **Describe → Visualize → Explore** sequence. Supporting copy retains the detail about dependencies, ownership, cohesion, and coupling, while **Explore** remains clearly marked **Coming soon**. |

## Product Owner Scope Decision

**Decision:** Approved for implementation on 2026-07-21.

The selected scope is one coherent refinement of product trust, navigation, accessibility, and identity:

- **UX-01:** Replace the unavailable current-state **Restructure** promise with an honest future-stage treatment that cannot be mistaken for a delivered workflow.
- **UX-02:** Require explicit confirmation before a valid import can replace a non-empty in-memory landscape; empty-session import remains direct.
- **UX-03:** After importing a landscape with at least 200 dependency records, open Graph at Teams. Imported landscapes below that threshold and manually modelled landscapes retain Applications as the initial perspective. Applications remains immediately available in all cases.
- **UX-04:** Support practical 200% desktop zoom reflow across Home, Data, Graph, header actions, forms, tables, notices, and graph controls without page-level horizontal scrolling. Tables may scroll internally when their data columns require it.
- **UX-06:** Apply one visible, high-contrast focus treatment to all interactive controls across light and graph surfaces.
- **UX-07:** Apply the approved **Conway Navigator** direction through an original refined mark treatment, stronger navigation/boundary visual language, clearer typography and hierarchy, reduced generic card decoration, and removal of the duplicated Home lockup. Do not imitate Waze visual trade dress.
- **UX-08:** Establish consistent action hierarchy and goal-led **Import landscape** / **Export landscape** labels while retaining JSON format guidance where relevant.

Explicitly deferred:

- **UX-05:** Persistent graph details, keyboard graph traversal, and a synchronized nonvisual graph representation.
- Mobile-browser support, broad browser support, formal accessibility certification, TO-BE, optimization, graph filtering/search, persistence, and hosted deployment.
- A comprehensive design system, external font service, marketing site, new logo family, animation system, or Waze-derived visual assets.

### Scoped acceptance criteria

1. Home distinguishes the available **Map dependencies** journey from future team-boundary exploration and makes no claim that optimization or comparison is currently available.
2. Import from an empty session opens the file chooser directly. Import while a landscape exists asks whether to replace current in-memory work before file selection; cancellation preserves the current landscape and does not open the chooser.
3. Importing `complex-enterprise-landscape.json` opens Graph at Teams because it has 300 dependencies; importing `fictional-microservices.json` opens at Applications. The user can switch perspective immediately in either case.
4. At the supported desktop viewport and an effective 200% zoom viewport of `640 × 360` CSS pixels, Home, Data, and Graph have no page-level horizontal overflow; global navigation/actions remain reachable; Data forms reflow; tables contain their own overflow; graph controls remain operable.
5. Every keyboard-focusable link, button, form control, tab, combobox, and graph control has a clearly visible focus indicator that is not conveyed by color alone and is not clipped.
6. The running product consistently reflects the **Conway Navigator** foundation: precise task-led copy, route/boundary visual cues, restrained non-data color, clear hierarchy, and no duplicated Home lockup or Waze imitation.
7. Import/export actions use goal-led labels consistently. JSON remains identified in file guidance, documentation, and format-specific explanatory text.
8. Primary, secondary, utility, and destructive actions have consistent visual hierarchy across Home, header, Data, notices, and empty Graph.
9. Existing modelling, atomic validation, export, unload, graph projection, deterministic layout, hover, node focus, zoom/pan, and performance behavior pass regression.
10. Persistent graph details and keyboard/nonvisual graph traversal remain unchanged and are documented as residual accessibility limitations.

### Scoped user test

1. On Home, explain what Conwaze can do now and what is presented as future without reading project documentation.
2. Start an import in an empty session, then create a team and attempt another import; verify the replacement risk and cancellation are clear.
3. Import the compact example and confirm Applications opens; import the complex example over it and confirm replacement plus Teams-first orientation.
4. Switch between Teams and Applications, inspect controls and hover details, and confirm the graph remains understandable and operable.
5. At 200% Firefox zoom, navigate Home, every Data step, and Graph using keyboard and pointer; confirm no global action or form field becomes unreachable and focus remains visible.
6. Assess whether the product feels like an original navigation tool for Conway's Law, cohesion, and coupling rather than a generic dashboard or imitation consumer map.
7. Record **Accepted**, **Accepted with backlog feedback**, or **Rejected** with the blocking observation.

## Approval Record

| Version | Reviewer | Decision | Date | Notes |
|---|---|---|---|---|
| 0.1 | Sponsor | Superseded draft | 2026-07-21 | Initial review-only draft was rejected because an increment must deliver product improvements rather than only review artifacts. |
| 0.2 | Sponsor | Superseded workflow | 2026-07-21 | Confirmed Increment 4 must deliver UX and branding improvements, but incorrectly assigned correction-scope approval to the sponsor before the UX review. |
| 0.3 | Sponsor | Discovery workflow approved; delivery scope pending | 2026-07-21 | UX Designer reviews and proposes to the Product Owner and primary user; the Product Owner then decides and records Increment 4 implementation scope. |
| 0.4 | Product Owner | Approved for implementation | 2026-07-21 | Selected UX-01, UX-02, UX-03, UX-04, UX-06, UX-07, and UX-08 after primary-user review; deferred UX-05 and recorded concrete criteria and user tests. |
| 1.0 | Primary user / Product Owner | Accepted; Git handoff pending | 2026-07-21 | Accepted the corrected blue rounded presentation, Describe → Visualize → Explore journey, Coming soon treatment, safe replacement, dense Teams entry, focus treatment, and 200% zoom reflow after complete verification. |
| 1.1 | Product Owner | Accepted and complete | 2026-07-21 | Increment commit `7f5a68f` was pushed and merged to `master` through [PR #5](https://github.com/porygon-zero/conwaze-app/pull/5) as merge commit `b3a47b1`. |

## Implementation And Verification Evidence

- Behavior changes were test-led. The rebuilt focused suite failed on old action labels, unavailable Home claims, and missing replacement confirmation before the implementation made those assertions pass.
- Import into a non-empty session now confirms replacement before file selection. Successful imports explicitly remount Graph at Applications below 200 dependency records and Teams at or above 200; direct manual Graph entry remains Applications.
- Conway Navigator presentation preserves the product's blue, rounded, light visual character while adding clearer hierarchy, consistent action semantics and focus treatment, and responsive shell/form/control layouts without external assets or Waze-derived trade dress. An initial green, squarer treatment with active underlines was rejected in primary-user review and replaced without reverting functional UX work.
- The production build, Prettier, ESLint, strict TypeScript, and 36 frontend tests across 10 files pass. The build retains the existing non-blocking large-chunk warning.
- Twelve production Firefox journeys pass, including safe replacement, compact Applications entry, complex 300-dependency Teams entry, existing modelling/graph interactions, visible keyboard focus, and no page-level overflow at an effective `640 × 360` CSS viewport.
- The first isolated 200/2,000 run exposed a 2.461-second Teams-first regression because the small aggregated projection used ordinary Dagre. Layout policy now considers source dependency density, preserving the deterministic linear path for both projections. The corrected isolated first-interactive two-second gate and repeated Teams/Applications fingerprints pass. The perspective switch is verified for readiness and determinism but has no separate two-second requirement.
- Backend Ruff formatting/lint, strict mypy, five pytest cases, and `pip check` pass. The existing Starlette/httpx deprecation warning remains unchanged.
- Frontend and Playwright audits report zero vulnerabilities. Credential/private-key and unsafe-rendering checks found no matches. Effective Compose hardening and production CSP/privacy headers remain unchanged and pass inspection.
- Security/privacy, req42, arc42, README, user guidance, and maintainer guidance are reconciled. JSON schema/format, examples, backend/API contract, deployment topology, and licensing/governance were reviewed unchanged.
- Verification is self-performed, not independent. Persistent graph details, keyboard graph traversal, and a synchronized nonvisual graph representation remain explicit residual accessibility limitations.

## Retrospective

- UX review must precede Product Owner scope selection; review artifacts alone are not an increment, while implementing before that gate confuses recommendation with authority.
- Brand meaning came from the primary user's Conway's Law plus navigation framing, but the first visual interpretation over-rotated into green, square, cartographic styling. Preserve validated product character and test direction with the user before broad cosmetic application.
- Functional UX corrections and visual styling should remain separable enough that rejected aesthetics can be corrected without losing safe import, responsive, focus, and dense-entry behavior.
- Longer goal-led action labels exposed a standard-width header collision that functional assertions missed. Retain explicit header non-overlap and effective-zoom overflow checks.
- Dense Teams-first entry changed which projection owns the first-interactive performance gate. Fitness tests must follow the real user journey while preserving deterministic access to both perspectives.

## Handoff Status

Increment commit `7f5a68f` was pushed and merged to `master` through [PR #5](https://github.com/porygon-zero/conwaze-app/pull/5) as merge commit `b3a47b1`. Hosted CI was **not run** because no workflow file is tracked on `master`; the pre-existing local `.github/` directory was not part of Increment 4. The complete documented local gates and primary-user acceptance are the available evidence. Increment 4 is DONE.
