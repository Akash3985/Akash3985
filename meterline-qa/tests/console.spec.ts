import { test, expect } from '@playwright/test';
test('overview filters accounts and opens charge breakdown', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {name: 'Revenue overview'})).toBeVisible();
  await page.getByPlaceholder('Search accounts').fill('Northstar');
  await expect(page.getByRole('row')).toHaveCount(2);
  await page.getByRole('button', {name: 'View Northstar Labs'}).click();
  const dialog = page.getByRole('dialog', {name: 'Account details'});
  await expect(dialog.getByRole('heading', {name: 'Charge breakdown'})).toBeVisible();
  await expect(dialog.getByText('Usage overage')).toBeVisible();
  await dialog.getByRole('button', {name: 'Close details'}).click();
  await page.getByPlaceholder('Search accounts').fill('no match');
  await expect(page.getByText('No matching accounts.')).toBeVisible();
});
test('records usage and creates a draft through the console', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', {name: 'View Meridian Systems'}).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', {name: 'Record usage'}).click();
  await dialog.getByLabel('Additional units').fill('250');
  await dialog.getByRole('button', {name: 'Record usage'}).click();
  await expect(dialog.getByText('Usage recorded')).toBeVisible();
  await dialog.getByRole('button', {name: 'Create draft invoice'}).click();
  await expect(dialog.getByRole('button', {name: 'Draft exists'})).toBeDisabled();
  await dialog.getByRole('button', {name: 'Close details'}).click();
  await page.getByRole('button', {name: 'Invoices', exact: true}).click();
  await expect(page.getByText('Meridian Systems')).toBeVisible();
  await page.getByRole('button', {name: 'Activity', exact: true}).click();
  await expect(page.getByText('Usage recorded', {exact:true}).first()).toBeVisible();
});
test('switches periods and navigates accounts', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Billing period').selectOption('2026-11');
  await page.getByRole('button', {name: 'Accounts', exact:true}).click();
  await page.getByRole('button', {name: 'View Orbit Analytics'}).click();
  await expect(page.getByRole('dialog').getByText('Growth plan · November 2026')).toBeVisible();
});
test('mobile viewport keeps account actions usable', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/');
  await page.getByRole('button', {name: 'Accounts', exact:true}).click();
  await page.getByRole('button', {name: 'View Vertex Studio'}).click();
  await expect(page.getByRole('dialog').getByRole('heading', {name: 'Vertex Studio'})).toBeVisible();
});
