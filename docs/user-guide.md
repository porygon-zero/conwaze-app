# Conwaze user guide — Increment 3

## Start

```shell
docker compose up --build
```

Open `http://127.0.0.1:8080` in the latest desktop Firefox.

Conwaze opens on **Home** for a new empty session. Home explains the product and offers equally prominent **Create a landscape** and **Import JSON** actions. It remains available in the primary navigation. A successful import opens Graph automatically.

Conwaze is stateless: the canonical landscape is held in browser memory and is not persisted. Imported JSON is sent to the Conwaze backend running locally in Docker for validation; in the supplied local setup it does not leave the computer. Export JSON if you want to revisit the landscape later. The application confirms that a download started but does not track export state or claim that the browser saved the file.

## Model a landscape

The **Data** view guides manual creation through three freely accessible steps. Each step retains its complete table and Edit/Delete actions:

1. **Teams:** create the teams that own applications.
2. **Applications:** add applications and choose exactly one owning team for each.
3. **Dependencies:** record directed communication. The source knows about or depends on the target.

Use **Continue** or the step tabs to move between steps. Counts in the tabs and page summary describe the complete landscape. The `?` controls explain ownership, direction, protocol, and optional frequency on pointer hover or keyboard focus. During editing, the editor identifies the selected item and provides Save and Cancel actions.

Deleting an application asks for confirmation and removes all its dependency records. A team cannot be deleted while it owns applications.

## Import and export

- **Import JSON** validates the complete file before replacing the current landscape and opens the Graph view after success. Its success notification disappears after five seconds.
- **Export JSON** starts a download of the complete unfiltered landscape in a human-readable format. Its notification disappears after five seconds and does not claim that the browser completed the save.
- Import errors and other error messages remain until dismissed or corrected.
- Use `examples/fictional-microservices.json` for a compact demonstration. Use `examples/complex-enterprise-landscape.json` to explore 10 uneven teams, 50 applications, 300 dependencies, prominent hubs, lightly connected applications, and an isolated experiment.

## Explore the application graph

Use the top navigation to switch between **Home**, **Data**, and **Graph**. Graph remains available when empty and points back to Data for modelling. Every application is an equal-size circle colored by its AS-IS owning team; long names are ellipsized on the node and complete in the hover summary. The overlay legend identifies team colors.

When Graph is empty, it explains the required teams, applications, and directed dependencies. The equally prominent **Create a landscape** and **Import JSON** actions match Home; creation opens Data at Teams and import opens the file chooser directly.

An arrow follows the recorded dependency direction from source to target. Its gradient is deliberately reversed: the target team's color appears near the source, while the source team's color appears at the target arrowhead. Routes automatically avoid unrelated application nodes whenever possible. Hover an application to emphasize it, its directly connected applications, and all inbound/outbound dependencies while the rest of the graph dims; its complete name, ownership, description, and counts remain in the summary. Hover a dependency to emphasize that route, fade the others, and show its name, direction, protocol, description, and optional frequency.

- Drag empty canvas space to pan.
- Scroll the mouse wheel to pan.
- Pinch or hold `Cmd/Ctrl` while scrolling to zoom.
- Use `Cmd/Ctrl +`, `Cmd/Ctrl -`, and `Cmd/Ctrl 0` to zoom in, zoom out, and fit the graph.
- Use the overlay buttons for zoom and fit.
- **Hide controls** hides the controls and team legend; **Show controls** restores them.

Node positions are automatic and cannot be edited. Conwaze selects a deterministic layout based on graph density and fits the complete graph when the view opens.

## Explore the team graph

Use the **Applications / Teams** selector beside the **AS-IS** badge to change perspective. The team graph includes every team, including teams with no applications. Each circular node shows the team name and application count; its area grows in proportion to the number of applications while retaining a readable minimum size. Changing perspective calculates its deterministic layout and fits it automatically.

Each directed edge aggregates all dependency records from applications owned by its source team to applications owned by its target team. Opposite directions remain separate, parallel dependencies count separately, and edge thickness grows with the number of records. Internal dependencies do not create self-loops. Hover a team to focus its inbound/outbound neighborhood and see its applications, cross-team inbound and outbound counts, and internal-dependency count. Hover an aggregated edge to see its dependency total and protocol breakdown. The reversed endpoint-color gradient has the same meaning as in the application graph.

If teams exist before applications have been created, the application perspective explains that it is empty; switch to **Teams** to inspect those empty team nodes.

Stop with `docker compose down`.
