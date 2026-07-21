import { expect, test } from "@playwright/test";

test.use({ trace: "off" });

test("opens and explores the realistic benchmark deterministically within two seconds", async ({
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

  await page.addInitScript(() => {
    const originalJson = Response.prototype.json;
    Response.prototype.json = async function () {
      const result = await originalJson.call(this);
      if (this.url.includes("/api/v1/landscapes/validate")) {
        (
          window as Window & { __conwazeValidationParsedAt?: number }
        ).__conwazeValidationParsedAt = performance.now();
      }
      return result;
    };
  });
  await page.goto("/");
  await page.locator('input[type="file"]').setInputFiles(file);
  const teamGraph = page.getByLabel("AS-IS team graph");
  await page.waitForFunction(
    () => {
      const status = document
        .querySelector('[aria-label="AS-IS team graph"]')
        ?.getAttribute("data-layout-status");
      return status === "ready" || status === "error";
    },
    undefined,
    { timeout: 15_000 },
  );
  if ((await teamGraph.getAttribute("data-layout-status")) === "error") {
    throw new Error(await page.getByRole("alert").innerText());
  }
  const elapsed = await page.evaluate(() => {
    const started = (
      window as Window & { __conwazeValidationParsedAt?: number }
    ).__conwazeValidationParsedAt;
    if (started === undefined)
      throw new Error("Validation timing was not recorded.");
    return performance.now() - started;
  });
  const firstTeamFingerprint = await teamGraph.getAttribute(
    "data-layout-fingerprint",
  );
  expect(firstTeamFingerprint).toBeTruthy();
  expect(elapsed).toBeLessThanOrEqual(2_000);

  await page
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  const applicationGraph = page.getByLabel("AS-IS application graph");
  await expect(applicationGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 15_000,
  });
  const firstApplicationFingerprint = await applicationGraph.getAttribute(
    "data-layout-fingerprint",
  );
  expect(firstApplicationFingerprint).toBeTruthy();

  await page.locator('input[type="file"]').setInputFiles(file);
  await expect(teamGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 15_000,
  });
  await expect(teamGraph).toHaveAttribute(
    "data-layout-fingerprint",
    firstTeamFingerprint!,
  );
  await page
    .getByRole("button", { name: "Applications", exact: true })
    .click();
  await expect(applicationGraph).toHaveAttribute("data-layout-status", "ready", {
    timeout: 15_000,
  });
  await expect(applicationGraph).toHaveAttribute(
    "data-layout-fingerprint",
    firstApplicationFingerprint!,
  );
});
