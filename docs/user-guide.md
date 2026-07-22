# Conwaze user guide

## Start

```shell
docker compose up --build
```

Open `http://127.0.0.1:8080` in the latest desktop Firefox.

Conwaze opens on **Home** for a new empty session. Home explains the Describe → Visualize → Explore journey and clearly marks Explore as coming soon. It offers primary **Create a landscape** and secondary **Import landscape** actions. **Import landscape** and **Export landscape** remain visible in the header on every view; export is disabled until the landscape is exportable. A successful import opens Graph automatically.

Conwaze does not persist landscapes. Complete import candidates are sent to the local Docker backend for validation; in this supplied setup they do not leave the computer. Export JSON if you want to revisit a landscape later. The application confirms that a download started but does not track export state or claim that the browser saved the file.

## Model a landscape

The **Data** view guides manual creation through three freely accessible steps. Each step retains its complete table and Edit/Delete actions:

1. **Teams:** create the teams that own applications.
2. **Applications:** add applications and choose exactly one owning team for each.
3. **Dependencies:** record directed communication. The source knows about or depends on the target.

Use **Continue** or the step tabs to move between steps. Each table and its related choices are alphabetical. Enter the beginning of a name in the filter above a table to narrow it case-insensitively; surrounding spaces are ignored. In owning-team, source, and target choices, type a prefix to narrow the popup, use Arrow keys to move, Enter to select, or choose a result with the pointer. The top summary is the single count overview. The `?` controls sit beside the field or entity heading they explain and expose the same help on pointer hover or keyboard focus. Application fields share one desktop row, while optional dependency frequency is grouped as a value per time unit. During editing, the editor identifies the selected item and provides Save and Cancel actions.

Deleting an application asks for confirmation and removes all its dependency records. A team cannot be deleted while it owns applications.

**Unload landscape** appears with the import and export actions when the session contains data. It asks for confirmation, discards the complete in-memory landscape, and returns Home. Export first if you may need the work again.

## Import and export

- **Import landscape** accepts the documented JSON format, validates the complete file before replacing the current landscape, and opens Graph after success. When the session already contains data, Conwaze asks for confirmation before opening the file chooser because replacement discards unexported in-memory work. Its success notification disappears after five seconds.
- **Export landscape** starts a JSON download of the complete unfiltered landscape in a human-readable format. Its notification disappears after five seconds and does not claim that the browser completed the save.
- Import errors and other error messages remain until dismissed or corrected.
- Use `examples/fictional-microservices.json` for a compact demonstration. Use `examples/complex-enterprise-landscape.json` to explore 10 uneven teams, 50 applications, 300 dependencies, prominent hubs, lightly connected applications, and an isolated experiment.

## Explore the application graph

Use the top navigation to switch between **Home**, **Data**, and **Graph**. Graph remains available when empty and points back to Data for modelling. Every application is an equal-size circle colored by its AS-IS owning team; long names are ellipsized on the node and complete in the hover summary. The overlay legend identifies team colors.

When Graph is empty, it explains the required teams, applications, and directed dependencies without requiring vertical scrolling. **Create a landscape** and **Import landscape** match Home; creation opens Data at Teams and empty-session import opens the file chooser directly.

An arrow follows the recorded dependency direction from source to target. Its gradient is deliberately reversed: the target team's color appears near the source, while the source team's color appears at the target arrowhead. Routes automatically avoid unrelated application nodes whenever possible. Hover an application to emphasize it, its directly connected applications, and all inbound/outbound dependencies while the rest of the graph dims; its complete name, ownership, description, and counts remain in the summary. Hover a dependency to emphasize that route, fade the others, and show its name, direction, protocol, description, and optional frequency.

Click an application or team node to pin the same neighborhood emphasis used by hover and animate the viewport around that node and its directly connected neighborhood. The emphasis remains after the pointer leaves. Repeated clicks on the same node alternate between fitting only that node and fitting its one-hop neighborhood. Clicking another node transfers pinned focus to that node and starts with its neighborhood; clicking empty canvas or another non-node area clears pinned focus so ordinary hover behavior resumes. This click focus is independent from the separate Find highlight.

- Drag empty canvas space or hold and drag the middle mouse button to pan.
- Scroll the mouse wheel to zoom at the pointer.
- Browser `Cmd/Ctrl +`, `Cmd/Ctrl -`, and `Cmd/Ctrl 0` shortcuts retain their normal Firefox page-zoom behavior.
- Use the overlay buttons for zoom and fit.
- The matching segmented controls switch graph arrangement and level. **AS-IS** is current; **TO-BE** is disabled until proposal exploration is delivered, and its adjacent `?` explains that status. **Applications / Teams** changes the visible level.
- The quiet **Hide controls** action at the panel's top-right hides the complete control panel; **Show controls** restores it.

Use **Find application** like the searchable Data selectors: type the beginning of a visible application name, use Arrow keys and Enter or choose an option with the pointer, and Conwaze highlights and centers it without hiding the surrounding graph. Its options open above the field to remain inside the graph controls. **Clear find** removes the highlight and fits the current subgraph again. The always-visible **Filters** section selects one or more teams and protocols. Team checkboxes also show the graph colors, replacing a separate legend. Team filtering hides applications owned by other teams and their incident dependencies. Protocol filtering shows only matching dependencies and their endpoint applications, removing disconnected applications. Team and protocol filters combine, and **Reset filters** restores the complete graph. These choices are temporary presentation state and never change exported landscape data.

Node positions are automatic and cannot be edited. Conwaze selects a deterministic layout based on graph density and fits the complete graph when the view opens.

## Explore the team graph

Use the **Applications / Teams** selector beside the **AS-IS** badge to change perspective. Imports with at least 200 dependency records start at Teams to provide a more legible organizational overview; smaller imports and manually modelled landscapes start at Applications. The team graph includes every team, including teams with no applications. Each circular node shows the team name and application count; its area grows in proportion to the number of applications while retaining a readable minimum size. Changing perspective calculates its deterministic layout and fits it automatically.

At 200% Firefox zoom, Conwaze reflows its supported desktop interface and keeps global actions, forms, and graph controls reachable. Wide Data tables scroll inside their table area rather than widening the complete page. Keyboard focus uses a consistent visible ring. Graph objects and hover summaries remain pointer-oriented; persistent details, keyboard graph traversal, and a synchronized nonvisual graph representation are planned accessibility work, not delivered in this increment.

Each directed edge aggregates all dependency records from applications owned by its source team to applications owned by its target team. Opposite directions remain separate, parallel dependencies count separately, and edge thickness grows with the number of records. Internal dependencies do not create self-loops. Hover a team to focus its inbound/outbound neighborhood and see its applications, cross-team inbound and outbound counts, and internal-dependency count. Hover an aggregated edge to see its dependency total and protocol breakdown. The reversed endpoint-color gradient has the same meaning as in the application graph.

The same filters remain active when switching perspective. Team filtering keeps only selected team nodes. Protocol filtering keeps only teams involved in matching dependencies and recalculates aggregated edges, counts, widths, and protocol summaries from those records. **Find team** centers an exact visible team name. The interface displays **REST (HTTP)**, **GraphQL (HTTP)**, and **SOAP (HTTP)** while exported JSON retains the documented stable values.

If teams exist before applications have been created, the application perspective explains that it is empty; switch to **Teams** to inspect those empty team nodes.

Stop with `docker compose down`.
