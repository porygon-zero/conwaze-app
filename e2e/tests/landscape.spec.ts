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
  await expect(page.getByRole("status")).toContainText(
    "Imported fictional-microservices.json.",
  );
  await expect(page.getByLabel("AS-IS application graph")).toBeVisible();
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

test("imports the complex example with uneven ownership and coupling", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/complex-enterprise-landscape.json");

  const applicationGraph = page.getByLabel("AS-IS application graph");
  await expect(applicationGraph).toHaveAttribute(
    "data-layout-status",
    "ready",
    {
      timeout: 10_000,
    },
  );
  await expect(applicationGraph).toHaveAttribute("data-node-count", "50");
  await expect(applicationGraph).toHaveAttribute("data-edge-count", "300");
  await expect(page.locator(".topbar")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );

  await page.getByRole("button", { name: "Teams", exact: true }).click();
  const teamGraph = page.getByLabel("AS-IS team graph");
  await expect(teamGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 10_000,
  });
  await expect(teamGraph).toHaveAttribute("data-node-count", "10");
  await expect(teamGraph).toHaveAttribute("data-edge-count", "58");

  await page.getByRole("button", { name: "Data" }).click();
  const teamRows = page.locator('section[aria-labelledby="teams-heading"] tbody tr');
  const teamNames = await teamRows.locator("td:first-child").allTextContents();
  expect(teamNames).toEqual([...teamNames].sort((left, right) => left.localeCompare(right)));
  await page.getByLabel("Filter teams by name").fill("plat");
  await expect(teamRows).toHaveCount(1);
  await expect(teamRows.first()).toContainText("Platform");
  await expect(page.getByRole("tab", { name: "Teams" })).toBeVisible();
});

test("exports an importable JSON round trip", async ({ page }) => {
  await page.goto("/");
  await page
    .locator('input[type="file"]')
    .setInputFiles("/work/examples/fictional-microservices.json");
  await page.getByRole("button", { name: "Data" }).click();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).not.toBeNull();
  await expect(page.getByRole("status")).toContainText("Download started");

  await page.locator('input[type="file"]').setInputFiles(path!);
  await expect(page.getByRole("status")).toContainText("Imported");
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
  await page.locator(".header-actions").getByRole("button", { name: "Import JSON" }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles("/work/examples/fictional-microservices.json");
  await expect(page.getByRole("status")).toContainText(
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
  await page
    .getByRole("button", { name: "Unload current landscape" })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "See how your software landscape communicates",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Unload current landscape" }),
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
    page.getByText(/Imports are sent to the local Docker backend/),
  ).toBeVisible();
  await expect(page.getByText(/they do not leave this computer/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Create a landscape" }),
  ).toBeVisible();
  await expect(
    page.locator(".header-actions").getByRole("button", { name: "Import JSON" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Export JSON" })).toBeVisible();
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
  await expect(page.getByText("v0.3.0")).toBeVisible();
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
  await expect(page.getByLabel("AS-IS team colors")).toContainText("Commerce");
  const applicationsButton = page.getByRole("button", {
    name: "Applications",
    exact: true,
  });
  const teamsButton = page.getByRole("button", { name: "Teams", exact: true });
  await expect(applicationsButton).toHaveAttribute("aria-pressed", "true");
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
  await expect(page.getByLabel("AS-IS application graph")).toHaveAttribute(
    "data-layout-status",
    "ready",
    { timeout: 10_000 },
  );
  await teamsButton.click();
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
  await expect(page.getByLabel("Graph controls")).toHaveCount(0);
  await page.getByRole("button", { name: "Show controls" }).click();
  await expect(page.getByLabel("Graph controls")).toBeVisible();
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

test("lays out the realistic benchmark deterministically within two seconds", async ({
  page,
}) => {
  const teams = Array.from({ length: 20 }, (_, index) => ({
    name: `Team ${String(index + 1).padStart(2, "0")}`,
  }));
  const applications = Array.from({ length: 200 }, (_, index) => ({
    name: `Application ${String(index + 1).padStart(3, "0")}`,
  }));
  const dependencies = applications.flatMap((application, sourceIndex) =>
    Array.from({ length: 10 }, (_, offset) => ({
      id: `dependency-${String(sourceIndex * 10 + offset).padStart(4, "0")}`,
      name: `Call ${offset + 1}`,
      source: application.name,
      target:
        applications[(sourceIndex + offset + 1) % applications.length].name,
      protocol: "HTTP/REST",
    })),
  );
  const document = {
    schemaVersion: 1,
    landscape: { teams, applications, dependencies },
    asIs: {
      assignments: applications.map((application, index) => ({
        application: application.name,
        team: teams[index % teams.length].name,
      })),
    },
    toBe: null,
    optimization: null,
  };
  const file = {
    name: "realistic-benchmark.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(document)),
  };

  await page.goto("/");
  const started = Date.now();
  await page.locator('input[type="file"]').setInputFiles(file);
  const graph = page.getByLabel("AS-IS application graph");
  await page.waitForFunction(
    () => {
      const status = document
        .querySelector('[aria-label="AS-IS application graph"]')
        ?.getAttribute("data-layout-status");
      return status === "ready" || status === "error";
    },
    undefined,
    { timeout: 15_000 },
  );
  if ((await graph.getAttribute("data-layout-status")) === "error") {
    throw new Error(await page.getByRole("alert").innerText());
  }
  await expect(graph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 15_000,
  });
  const elapsed = Date.now() - started;
  const firstFingerprint = await graph.getAttribute("data-layout-fingerprint");
  expect(firstFingerprint).toBeTruthy();
  expect(elapsed).toBeLessThanOrEqual(2_000);

  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(graph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 15_000,
  });
  await expect(graph).toHaveAttribute(
    "data-layout-fingerprint",
    firstFingerprint!,
  );
});
