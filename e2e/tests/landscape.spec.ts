import { expect, test } from '@playwright/test';

test('models teams, applications, and a directed dependency', async ({ page }) => {
  await page.goto('/');

  const teamName = page.getByLabel('Team name');
  await teamName.fill('Payments');
  await page.getByRole('button', { name: 'Add team' }).click();
  await teamName.fill('Experience');
  await page.getByRole('button', { name: 'Add team' }).click();

  await page.getByLabel('Application name').fill('Checkout');
  await page.getByLabel('Owning team').selectOption('Experience');
  await page.getByLabel('Description (optional)').fill('Customer checkout');
  await page.getByRole('button', { name: 'Add application' }).click();

  await page.getByLabel('Application name').fill('Ledger');
  await page.getByLabel('Owning team').selectOption('Payments');
  await page.getByRole('button', { name: 'Add application' }).click();

  await page.getByLabel('Dependency name').fill('Submit payment');
  await page.getByLabel('Source').selectOption('Checkout');
  await page.getByLabel('Target').selectOption('Ledger');
  await page.getByLabel('Protocol').selectOption('HTTP/REST');
  await page.getByLabel('Frequency (optional)').fill('25');
  await page
    .locator('.dependency-form label')
    .filter({ hasText: 'Per' })
    .locator('select')
    .selectOption('minute');
  await page.getByRole('button', { name: 'Add dependency' }).click();

  await expect(page.getByLabel('Landscape summary')).toContainText('2teams');
  await expect(page.getByLabel('Landscape summary')).toContainText('2applications');
  await expect(page.getByLabel('Landscape summary')).toContainText('1dependencies');
  await expect(page.getByText('Checkout → Ledger')).toBeVisible();
  await expect(page.getByText('25 / minute')).toBeVisible();
  await expect(page.getByLabel('Document is unsaved')).toBeVisible();
});

test('imports a valid landscape and rejects an invalid one atomically', async ({ page }) => {
  await page.goto('/');
  const chooser = page.locator('input[type="file"]');

  await chooser.setInputFiles('/work/examples/fictional-microservices.json');
  await expect(page.getByRole('status')).toContainText(
    'Imported fictional-microservices.json.',
  );
  const summary = page.getByLabel('Landscape summary');
  const before = await summary.innerText();
  await expect(summary).not.toContainText('0teams');

  await chooser.setInputFiles('/work/examples/invalid-landscape.json');
  await expect(page.getByRole('alert')).toContainText('Import was rejected');
  await expect(page.getByRole('alert')).toContainText(
    'Your current landscape was not changed.',
  );
  expect(await summary.innerText()).toBe(before);
});

test('exports an importable JSON round trip', async ({ page }) => {
  await page.goto('/');
  await page
    .locator('input[type="file"]')
    .setInputFiles('/work/examples/fictional-microservices.json');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  const download = await downloadPromise;
  const path = await download.path();
  expect(path).not.toBeNull();
  await expect(page.getByLabel('Document is clean')).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('input[type="file"]').setInputFiles(path!);
  await expect(page.getByRole('status')).toContainText('Imported');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('blocks occupied-team deletion and cascades application dependencies', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .locator('input[type="file"]')
    .setInputFiles('/work/examples/fictional-microservices.json');

  const commerceRow = page.getByRole('row', { name: /Commerce 3/ });
  await commerceRow.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('status')).toContainText(
    "Team 'Commerce' still owns applications. Reassign them before deleting it.",
  );

  page.once('dialog', (dialog) => dialog.accept());
  const webStoreRow = page
    .locator('section[aria-labelledby="applications-heading"]')
    .getByRole('row', { name: /Web Store/ });
  await webStoreRow.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByLabel('Landscape summary')).toContainText(
    '11applications',
  );
  await expect(page.getByLabel('Landscape summary')).toContainText(
    '14dependencies',
  );
});

test('asks before a dirty landscape is replaced', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Team name').fill('Temporary team');
  await page.getByRole('button', { name: 'Add team' }).click();

  page.once('dialog', (dialog) => dialog.accept());
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Import JSON' }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles('/work/examples/fictional-microservices.json');
  await expect(page.getByRole('status')).toContainText(
    'Imported fictional-microservices.json.',
  );
  await expect(page.getByText('Temporary team')).toHaveCount(0);
});
