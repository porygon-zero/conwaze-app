import { expect, test, type Page } from "@playwright/test";

async function chooseOption(page: Page, label: string, value: string) {
  const chooser = page.getByRole("combobox", { name: label });
  await chooser.fill(value);
  await page.getByRole("option", { name: value, exact: true }).click();
}

test("models teams, applications, and a directed dependency", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a landscape" }).click();

  const teamName = page.getByLabel("Team name");
  await teamName.fill("Payments");
  await page.getByRole("button", { name: "Add team" }).click();

  await teamName.fill("Experience");
  await page.getByRole("button", { name: "Add team" }).click();

  await page.getByRole("tab", { name: /Applications/ }).click();
  const applicationFieldTops = await Promise.all(
    ["Application name", "Owning team", "Description (optional)"].map(
      async (label) => (await page.getByLabel(label).boundingBox())?.y,
    ),
  );
  expect(Math.max(...(applicationFieldTops as number[]))).toBeLessThanOrEqual(
    Math.min(...(applicationFieldTops as number[])) + 2,
  );
  await page.getByLabel("Application name").fill("Checkout");
  await chooseOption(page, "Owning team", "Experience");
  await page.getByLabel("Description (optional)").fill("Customer checkout");
  await page.getByRole("button", { name: "Add application" }).click();

  await page.getByLabel("Application name").fill("Ledger");
  await chooseOption(page, "Owning team", "Payments");
  await page.getByRole("button", { name: "Add application" }).click();

  await page.getByRole("tab", { name: /Dependencies/ }).click();
  await expect(
    page.getByRole("group", { name: /Frequency.*optional/ }),
  ).toBeVisible();

  await page.getByLabel("Dependency name").fill("Submit payment");
  await chooseOption(page, "Source", "Checkout");
  await chooseOption(page, "Target", "Ledger");
  await page.getByLabel("Protocol", { exact: true }).selectOption("HTTP/REST");
  const frequencyGroup = page.getByRole("group", {
    name: /Frequency.*optional/,
  });
  await frequencyGroup.getByLabel("Value").fill("25");
  await frequencyGroup.getByLabel("Per time unit").selectOption("minute");
  await page.getByRole("button", { name: "Add dependency" }).click();

  await expect(page.getByLabel("Landscape summary")).toContainText("2teams");
  await expect(page.getByLabel("Landscape summary")).toContainText(
    "2applications",
  );
  await expect(page.getByLabel("Landscape summary")).toContainText(
    "1dependencies",
  );
  await expect(page.getByText("Checkout → Ledger")).toBeVisible();
  await expect(page.getByText("25 / minute")).toBeVisible();
  await expect(page.getByText(/Safe to close|Not exported/)).toHaveCount(0);
});

test("imports a valid landscape and rejects an invalid one atomically", async ({
  page,
}) => {
  await page.goto("/");
  const chooser = page.locator('input[type="file"]');

  await chooser.setInputFiles("/work/examples/fictional-microservices.json");
  await expect(page.locator('.notice[role="status"]')).toContainText(
    "Imported fictional-microservices.json.",
  );
  await expect(page.getByLabel("AS-IS application graph")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Applications", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Data" }).click();
  const summary = page.getByLabel("Landscape summary");
  const before = await summary.innerText();
  await expect(summary).not.toContainText("0teams");

  await chooser.setInputFiles("/work/examples/invalid-landscape.json");
  await expect(page.getByRole("alert")).toContainText("Import was rejected");
  await expect(page.getByRole("alert")).toContainText(
    "Your current landscape was not changed.",
  );
  expect(await summary.innerText()).toBe(before);
});

test("generates and opens a verified preliminary TO-BE proposal", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/preliminary-hand-checkable.json");
  await expect(page.getByLabel("TO-BE proposal")).toBeVisible();
  const proposedTeams = page.getByLabel("Proposed teams");
  await expect(proposedTeams).toHaveValue("2");
  await expect(page.getByLabel("Minimum applications per team")).toHaveValue(
    "2",
  );
  await expect(page.getByLabel("Maximum applications per team")).toHaveValue(
    "2",
  );
  await proposedTeams.clear();
  await expect(proposedTeams).toHaveValue("");
  await proposedTeams.fill("2");
  await page.getByLabel("Minimum applications per team").fill("2");
  await page.getByLabel("Maximum applications per team").fill("2");
  await page.getByLabel("REST (HTTP)").check();
  const asIsGraph = page.getByLabel("AS-IS application graph");
  await expect(asIsGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  const asIsCanvas = page.getByTestId("graph-canvas");
  const [firstNode] = JSON.parse(
    (await asIsGraph.getAttribute("data-layout-fingerprint"))!,
  ) as [string, { x: number; y: number }][];
  const asIsBox = await asIsCanvas.boundingBox();
  expect(asIsBox).not.toBeNull();
  await page.mouse.click(
    asIsBox!.x +
      firstNode[1].x * Number(await asIsCanvas.getAttribute("data-zoom")) +
      Number(await asIsCanvas.getAttribute("data-pan-x")),
    asIsBox!.y +
      firstNode[1].y * Number(await asIsCanvas.getAttribute("data-zoom")) +
      Number(await asIsCanvas.getAttribute("data-pan-y")),
  );
  await expect(asIsCanvas).toHaveAttribute("data-pinned-node", firstNode[0]);
  await page.waitForTimeout(500);
  const zoomBeforeProposal = await asIsCanvas.getAttribute("data-zoom");
  const panXBeforeProposal = await asIsCanvas.getAttribute("data-pan-x");
  const panYBeforeProposal = await asIsCanvas.getAttribute("data-pan-y");
  const jobResponsePromise = page.waitForResponse(async (response) => {
    if (
      response.request().method() !== "GET" ||
      !/\/api\/v1\/optimization-jobs\/[^/]+$/.test(response.url())
    )
      return false;
    return (
      ((await response.json()) as { state?: string }).state === "preliminary"
    );
  });
  await page.getByRole("button", { name: "Generate proposal" }).click();
  const job = await (await jobResponsePromise).json();

  await expect(
    page.getByText("Preliminary — not proven optimal"),
  ).toBeVisible();
  const comparison = page.getByLabel("Proposal comparison");
  await expect(comparison.locator("dd").nth(0)).toHaveText("2");
  await expect(comparison.locator("dd").nth(1)).toHaveText("0");
  await expect(comparison.locator("dd").nth(2)).toHaveText(
    "−2 2 fewer cross-team dependencies (100% reduction)",
  );
  const memberships = page.getByRole("region", {
    name: "Proposed-team memberships",
  });
  const membershipRows = memberships.getByRole("group");
  await expect(membershipRows).toHaveCount(2);
  await expect(membershipRows.nth(0)).not.toHaveAttribute("open", "");
  await expect(membershipRows.nth(1)).not.toHaveAttribute("open", "");
  await expect(memberships).toContainText("Proposed Team 1 · 2 applications");
  await expect(memberships).toContainText("Proposed Team 2 · 2 applications");
  await page.getByRole("button", { name: "Expand all" }).click();
  await expect(memberships).toContainText("Catalog API, Shipping API");
  await expect(memberships).toContainText("Order API, Payment API");
  await expect(
    page.getByRole("button", { name: "TO-BE", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const graph = page.getByLabel("TO-BE application graph");
  await expect(graph).toBeVisible();
  await expect(graph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  await expect(graph).toHaveAttribute("data-node-count", "4");
  await expect(graph).toHaveAttribute(
    "data-proposal-revision",
    job.proposal.proposalRevision,
  );
  await expect(graph).toHaveAttribute(
    "data-team-memberships",
    JSON.stringify(
      [...job.proposal.assignments].sort((left, right) =>
        left.application.localeCompare(right.application),
      ),
    ),
  );
  await expect(page.getByLabel("REST (HTTP)")).toBeChecked();
  const toBeCanvas = page.getByTestId("graph-canvas");
  await expect(toBeCanvas).toHaveAttribute("data-pinned-node", firstNode[0]);
  await expect(toBeCanvas).toHaveAttribute("data-zoom", zoomBeforeProposal!);
  await expect(toBeCanvas).toHaveAttribute("data-pan-x", panXBeforeProposal!);
  await expect(toBeCanvas).toHaveAttribute("data-pan-y", panYBeforeProposal!);

  const toBeBox = await toBeCanvas.boundingBox();
  expect(toBeBox).not.toBeNull();
  await page.mouse.click(toBeBox!.x + 5, toBeBox!.y + 5);
  await expect(toBeCanvas).not.toHaveAttribute("data-pinned-node", /.+/);
  await page.getByRole("button", { name: "Zoom out" }).click();
  const exploredZoom = await toBeCanvas.getAttribute("data-zoom");
  await page.getByRole("button", { name: "AS-IS", exact: true }).click();
  await expect(page.getByTestId("graph-canvas")).toHaveAttribute(
    "data-zoom",
    exploredZoom!,
  );
  await expect(page.getByTestId("graph-canvas")).not.toHaveAttribute(
    "data-pinned-node",
    /.+/,
  );
  await page.getByRole("button", { name: "TO-BE", exact: true }).click();
  await expect(page.getByTestId("graph-canvas")).toHaveAttribute(
    "data-zoom",
    exploredZoom!,
  );
  await page.getByRole("button", { name: "AS-IS", exact: true }).click();
  await expect(page.getByTestId("graph-canvas")).toHaveAttribute(
    "data-zoom",
    exploredZoom!,
  );
  await page.getByRole("button", { name: "TO-BE", exact: true }).click();

  await page.getByLabel("Proposed Team 1").check();
  await page.getByRole("button", { name: "AS-IS", exact: true }).click();
  await expect(page.getByLabel("AS-IS application graph")).toBeVisible();
  await expect(page.getByLabel("REST (HTTP)")).toBeChecked();
  await page
    .getByRole("combobox", { name: "Find application" })
    .fill("Catalog API");
  await page.getByRole("option", { name: "Catalog API" }).click();
  await page.getByRole("button", { name: "TO-BE", exact: true }).click();
  await expect(
    page.getByRole("combobox", { name: "Find application" }),
  ).toHaveValue("");
  await expect(page.getByLabel("Proposed Team 1")).toBeChecked();
  await page
    .getByRole("button", { name: "Teams", exact: true })
    .first()
    .click();
  await expect(page.getByLabel("TO-BE team graph")).toBeVisible();
  await page.getByRole("button", { name: "AS-IS", exact: true }).click();
  await expect(page.getByLabel("AS-IS team graph")).toBeVisible();
});

test("imports the complex example with uneven ownership and coupling", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/complex-enterprise-landscape.json");

  const teamGraph = page.getByLabel("AS-IS team graph");
  await expect(teamGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  await expect(teamGraph).toHaveAttribute("data-node-count", "10");
  await expect(teamGraph).toHaveAttribute("data-edge-count", "58");
  await expect(
    page.getByRole("button", { name: "Teams", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".topbar")).toHaveCSS("isolation", "isolate");
  const navigationBox = await page
    .getByRole("navigation", { name: "Primary navigation" })
    .boundingBox();
  const actionsBox = await page.locator(".header-actions").boundingBox();
  expect(navigationBox).not.toBeNull();
  expect(actionsBox).not.toBeNull();
  expect(navigationBox!.x + navigationBox!.width).toBeLessThanOrEqual(
    actionsBox!.x,
  );

  await page.getByRole("button", { name: "Data" }).click();
  const teamRows = page.locator(
    'section[aria-labelledby="teams-heading"] tbody tr',
  );
  const teamNames = await teamRows.locator("td:first-child").allTextContents();
  expect(teamNames).toEqual(
    [...teamNames].sort((left, right) => left.localeCompare(right)),
  );
  await page.getByLabel("Filter teams by name").fill("plat");
  await expect(teamRows).toHaveCount(1);
  await expect(teamRows.first()).toContainText("Platform");
  await expect(page.getByRole("tab", { name: "Teams" })).toBeVisible();
});

test("reports percentage change as Not applicable from a zero AS-IS baseline", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/preliminary-zero-as-is.json");
  await page.getByRole("button", { name: "Generate proposal" }).click();

  const comparison = page.getByLabel("Proposal comparison");
  await expect(comparison).toContainText("AS-IS cross-team dependencies0");
  await expect(comparison).toContainText("percentage change: Not applicable");
});

test("exports an importable JSON round trip", async ({ page }) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/fictional-microservices.json");
  await page.getByRole("button", { name: "Data" }).click();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export landscape" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).not.toBeNull();
  await expect(page.locator('.notice[role="status"]')).toContainText(
    "Download started",
  );

  await page.locator('input[type="file"]').setInputFiles(path!);
  await expect(page.locator(".notice")).toContainText("Imported");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("blocks occupied-team deletion and cascades application dependencies", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/fictional-microservices.json");
  await page.getByRole("button", { name: "Data" }).click();

  await page.getByRole("tab", { name: /Teams/ }).click();

  const commerceRow = page.getByRole("row", { name: /Commerce 3/ });
  await commerceRow.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Team 'Commerce' still owns applications. Reassign them before deleting it.",
  );

  await page.getByRole("tab", { name: /Applications/ }).click();
  page.once("dialog", (dialog) => dialog.accept());
  const webStoreRow = page
    .locator('section[aria-labelledby="applications-heading"]')
    .getByRole("row", { name: /Web Store/ });
  await webStoreRow.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByLabel("Landscape summary")).toContainText(
    "11applications",
  );
  await expect(page.getByLabel("Landscape summary")).toContainText(
    "14dependencies",
  );
});

test("replaces the in-memory landscape without tracking export status", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a landscape" }).click();
  await page.getByLabel("Team name").fill("Temporary team");
  await page.getByRole("button", { name: "Add team" }).click();

  const chooserPromise = page.waitForEvent("filechooser");
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .locator(".header-actions")
    .getByRole("button", { name: "Import landscape" })
    .click();
  const chooser = await chooserPromise;
  await chooser.setFiles("/work/examples/fictional-microservices.json");
  await expect(page.locator('.notice[role="status"]')).toContainText(
    "Imported fictional-microservices.json.",
  );
  await page.getByRole("button", { name: "Data" }).click();
  await expect(page.getByText("Temporary team")).toHaveCount(0);
});

test("unloads the current landscape after confirmation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a landscape" }).click();
  await page.getByLabel("Team name").fill("Temporary team");
  await page.getByRole("button", { name: "Add team" }).click();

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Unload landscape" }).click();
  await expect(
    page.getByRole("heading", {
      name: "See how your software landscape communicates",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Unload landscape" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Data" }).click();
  await expect(page.getByLabel("Landscape summary")).toContainText("0teams");
});

test("introduces Conwaze on a permanent Home view", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "See how your software landscape communicates",
    }),
  ).toBeVisible();
  await expect(page.getByText(/does not persist your landscape/)).toBeVisible();
  await expect(
    page.getByText(
      /Complete import files are sent to the local Docker backend/,
    ),
  ).toBeVisible();
  await expect(page.getByText(/they do not leave your computer/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Create a landscape" }),
  ).toBeVisible();
  await expect(
    page
      .locator(".header-actions")
      .getByRole("button", { name: "Import landscape" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Export landscape" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Data" }).click();
  await page.getByRole("button", { name: "Home" }).click();
  await expect(
    page.getByRole("heading", { name: /software landscape communicates/i }),
  ).toBeVisible();
});

test("guides an empty graph back into landscape creation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Graph" }).click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= window.innerHeight,
    ),
  ).toBe(true);
  await expect(page.getByText("v0.5.0")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Created by porygon-zero" }),
  ).toBeVisible();
  await expect(page.getByText("Teams that own applications")).toBeVisible();
  await expect(
    page.getByText("Applications assigned to those teams"),
  ).toBeVisible();
  await expect(
    page.getByText("Directed dependencies between applications"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Create a landscape" }).click();
  await expect(
    page.getByRole("heading", { name: "Build your landscape" }),
  ).toBeVisible();
  await expect(page.getByRole("tab", { name: /Teams/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("explores the AS-IS application graph and hides its overlays", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/fictional-microservices.json");

  await expect(page.getByLabel("AS-IS application graph")).toBeVisible();
  await expect(page.getByLabel("AS-IS application graph")).toHaveAttribute(
    "data-layout-status",
    "ready",
    {
      timeout: 10_000,
    },
  );
  await expect(page.getByLabel("Graph controls")).toBeVisible();
  const arrangement = page.getByLabel("Graph arrangement");
  await expect(
    arrangement.getByRole("button", { name: "AS-IS" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    arrangement.getByRole("button", { name: "TO-BE" }),
  ).toBeDisabled();
  const arrangementHelp = page.getByRole("button", {
    name: "About TO-BE arrangement",
  });
  await arrangementHelp.focus();
  await expect(
    page.getByRole("tooltip", {
      name: "Generate a preliminary proposal from the proposal panel.",
    }),
  ).toBeVisible();
  await expect(page.getByLabel("Graph filters")).toContainText("Commerce");
  await expect(
    page.getByLabel("Commerce").locator("..").locator(".team-color"),
  ).toBeVisible();
  const applicationsButton = page.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  const teamsButton = page.getByRole("button", { name: "Teams", exact: true });
  await expect(applicationsButton).toHaveAttribute("aria-pressed", "true");
  const applicationCanvas = page.getByTestId("graph-canvas");
  await expect(applicationCanvas).toHaveAttribute(
    "data-layout-source",
    "calculated",
  );
  await teamsButton.click();
  const teamGraph = page.getByLabel("AS-IS team graph");
  await expect(teamGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  await expect(teamGraph).toHaveAttribute("data-node-count", "4");
  await expect(teamGraph).toHaveAttribute("data-edge-count", "7");
  await expect(teamsButton).toHaveAttribute("aria-pressed", "true");
  const teamFingerprint = await teamGraph.getAttribute(
    "data-layout-fingerprint",
  );
  expect(teamFingerprint).toBeTruthy();
  await applicationsButton.click();
  await expect(applicationCanvas).toHaveAttribute(
    "data-layout-source",
    "cache",
  );
  await expect(page.getByLabel("Graph layout progress")).toHaveCount(0);
  await teamsButton.click();
  await expect(page.getByTestId("graph-canvas")).toHaveAttribute(
    "data-layout-source",
    "cache",
  );
  await expect(teamGraph).toHaveAttribute(
    "data-layout-fingerprint",
    teamFingerprint!,
  );
  const canvas = page.getByTestId("graph-canvas");
  const [firstNode] = JSON.parse(teamFingerprint!) as [
    string,
    { x: number; y: number },
  ][];
  const nodeZoom = Number(await canvas.getAttribute("data-zoom"));
  const nodePanX = Number(await canvas.getAttribute("data-pan-x"));
  const nodePanY = Number(await canvas.getAttribute("data-pan-y"));
  const nodeBox = await canvas.boundingBox();
  expect(nodeBox).not.toBeNull();
  await page.mouse.click(
    nodeBox!.x + firstNode[1].x * nodeZoom + nodePanX,
    nodeBox!.y + firstNode[1].y * nodeZoom + nodePanY,
  );
  await expect(canvas).toHaveAttribute("data-viewport-focus", firstNode[0]);
  await expect(canvas).toHaveAttribute("data-pinned-node", firstNode[0]);
  await expect(canvas).toHaveAttribute("data-pinned-zoom-mode", "neighborhood");
  await page.mouse.move(nodeBox!.x + nodeBox!.width - 20, nodeBox!.y + 20);
  await expect(canvas).toHaveAttribute("data-focused-node", firstNode[0]);

  const focusedZoom = Number(await canvas.getAttribute("data-zoom"));
  const focusedPanX = Number(await canvas.getAttribute("data-pan-x"));
  const focusedPanY = Number(await canvas.getAttribute("data-pan-y"));
  await page.mouse.click(
    nodeBox!.x + firstNode[1].x * focusedZoom + focusedPanX,
    nodeBox!.y + firstNode[1].y * focusedZoom + focusedPanY,
  );
  await expect(canvas).toHaveAttribute("data-pinned-zoom-mode", "node");

  await page.mouse.click(nodeBox!.x + nodeBox!.width - 20, nodeBox!.y + 20);
  await expect(canvas).not.toHaveAttribute("data-pinned-node");
  await expect(canvas).not.toHaveAttribute("data-focused-node");
  const initialZoom = await canvas.getAttribute("data-zoom");
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + 30, box!.y + 160);
  await page.mouse.wheel(0, -90);
  await expect(canvas).not.toHaveAttribute("data-zoom", initialZoom!);
  const panBeforeDrag = await canvas.getAttribute("data-pan-x");
  await page.mouse.move(box!.x + 25, box!.y + 170);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(box!.x + 85, box!.y + 170, { steps: 4 });
  await page.mouse.up({ button: "middle" });
  await expect(canvas).not.toHaveAttribute("data-pan-x", panBeforeDrag!);
  await page.getByRole("button", { name: "Hide controls" }).click();
  await expect(page.getByLabel("Graph controls")).toBeVisible();
  await expect(page.getByLabel("Graph arrangement")).toBeVisible();
  await expect(page.getByLabel("Graph level")).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Find application" }),
  ).toHaveCount(0);
  await expect(page.getByLabel("Graph filters")).toHaveCount(0);
  await page.getByRole("button", { name: "Show controls" }).click();
  await expect(page.getByLabel("Graph controls")).toBeVisible();
});

test("searches and filters both graph perspectives", async ({ page }) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/fictional-microservices.json");

  const graph = page.getByLabel("AS-IS application graph");
  await expect(graph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  const search = page.getByRole("combobox", { name: "Find application" });
  await search.fill("Ord");
  const searchOptions = page.getByRole("listbox");
  await expect(searchOptions).toBeVisible();
  expect(
    await searchOptions.evaluate(
      (list, input) =>
        list.getBoundingClientRect().bottom <=
        (input as HTMLElement).getBoundingClientRect().top,
      await search.elementHandle(),
    ),
  ).toBe(true);
  await expect(page.getByRole("option", { name: "Order API" })).toHaveCSS(
    "border-top-width",
    "0px",
  );
  await page.getByRole("option", { name: "Order API" }).click();
  await expect(page.getByText("Focused Order API.")).toBeVisible();
  await expect(page.getByTestId("graph-canvas")).toHaveAttribute(
    "data-search-match",
    "Order API",
  );
  await page.getByRole("button", { name: "Clear find" }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByTestId("graph-canvas")).not.toHaveAttribute(
    "data-search-match",
  );

  await expect(page.getByLabel("Graph filters")).toContainText(
    "Selections combine to create a smaller subgraph.",
  );
  await page.getByLabel("Commerce").check();
  await expect(page.getByLabel("Commerce").locator("..")).toHaveCSS(
    "display",
    "flex",
  );
  await expect(graph).toHaveAttribute("data-node-count", "3");
  await expect(graph).toHaveAttribute("data-edge-count", "1");

  await page.getByLabel("REST (HTTP)").check();
  await page
    .getByRole("button", { name: "Teams", exact: true })
    .first()
    .click();
  const teamGraph = page.getByLabel("AS-IS team graph");
  await expect(teamGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  await expect(teamGraph).toHaveAttribute("data-node-count", "0");
  await expect(teamGraph).toHaveAttribute("data-edge-count", "0");

  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(teamGraph).toHaveAttribute("data-node-count", "4");
  await expect(teamGraph).toHaveAttribute("data-edge-count", "7");
});

test("keeps empty teams visible in the team perspective", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Create a landscape" }).click();
  await page.getByLabel("Team name").fill("Exploration");
  await page.getByRole("button", { name: "Add team" }).click();
  await page.getByRole("button", { name: "Graph" }).click();

  await expect(page.getByText(/No applications yet/)).toBeVisible();
  await page.getByRole("button", { name: "Teams", exact: true }).click();
  const graph = page.getByLabel("AS-IS team graph");
  await expect(graph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  await expect(graph).toHaveAttribute("data-node-count", "1");
  await expect(graph).toHaveAttribute("data-edge-count", "0");
});

test("reflows the supported desktop experience at effective 200 percent zoom", async ({
  page,
}) => {
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto("/");

  const expectNoPageOverflow = async () => {
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  };
  await expectNoPageOverflow();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Home" })).toBeFocused();
  expect(
    await page.getByRole("button", { name: "Home" }).evaluate((element) => {
      const style = getComputedStyle(element);
      return parseFloat(style.outlineWidth) >= 3;
    }),
  ).toBe(true);

  await page.getByRole("button", { name: "Create a landscape" }).click();
  await expectNoPageOverflow();
  await page.getByRole("tab", { name: "Applications" }).click();
  await expect(
    page.getByText("Create a team before adding applications."),
  ).toBeVisible();
  await expectNoPageOverflow();

  await page.getByRole("button", { name: "Graph" }).click();
  await expect(
    page.getByRole("button", { name: "Import landscape" }).first(),
  ).toBeVisible();
  await expectNoPageOverflow();

  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/preliminary-hand-checkable.json");
  await page.getByRole("button", { name: "Generate proposal" }).click();
  const proposalPanel = page.getByLabel("TO-BE proposal");
  await expect(proposalPanel).toContainText("Preliminary — not proven optimal");
  const proposalBox = await proposalPanel.boundingBox();
  expect(proposalBox).not.toBeNull();
  expect(proposalBox!.x).toBeLessThanOrEqual(12);
  expect(proposalBox!.width).toBeGreaterThanOrEqual(616);
  await expectNoPageOverflow();
});
