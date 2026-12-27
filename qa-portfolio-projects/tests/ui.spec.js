import { test, expect } from '@playwright/test';
test('board filters and creates a release', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Release board' })).toBeVisible();
  await page.locator('#filter').selectOption('Ready');
  await expect(page.getByRole('cell', { name: 'Billing reconciliation' })).toBeVisible();
  await page.getByRole('button', { name: 'New item' }).click();
  await page.getByLabel('Item title').fill('UI verification sample');
  await page.getByRole('button', { name: 'Save item' }).click();
  await expect(page.getByRole('cell', { name: 'UI verification sample' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Release item created.');
});
test('stage update persists through a reload', async ({ page }) => {
  await page.goto('/');
  const stage = page.getByLabel('Stage for Account settings');
  await stage.selectOption('Ready');
  await expect(page.getByRole('status')).toHaveText('Stage updated.');
  await page.reload();
  await expect(page.getByLabel('Stage for Account settings')).toHaveValue('Ready');
});
test('webhook lab shows retry attempts', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Webhook lab' }).click();
  await page.getByLabel('Event name').fill('order.created');
  await page.getByLabel('Initial failures').selectOption('2');
  await page.getByRole('button', { name: 'Run simulation' }).click();
  await expect(page.getByText('#3 · HTTP 200 · 2000ms')).toBeVisible();
});
