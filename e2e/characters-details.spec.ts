import { expect, test } from '@playwright/test';

import { mockRickAndMortyApi } from './helpers/mockRickAndMortyApi';

test.beforeEach(async ({ page }) => {
  await mockRickAndMortyApi(page);
});

test('opens and closes character details while preserving the page', async ({ page }) => {
  await page.goto('/characters?page=2');

  const results = page.getByRole('region', {
    name: 'Character search and results',
  });

  await results.getByRole('link', { name: 'Summer Smith' }).click();

  // URL includes the character ID and preserves the current page.
  await expect(page).toHaveURL(/\/characters\/3\?page=2$/u);

  const details = page.getByRole('complementary');

  await expect(details.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

  // Close the details panel.
  const closeLink = details.getByRole('link');

  await expect(closeLink).toHaveAttribute('href', '/characters?page=2');

  await closeLink.click();

  await expect(page).toHaveURL(/\/characters\?page=2$/u);

  await expect(results.getByRole('link', { name: 'Summer Smith' })).toBeVisible();

  await expect(page.getByRole('complementary')).toHaveCount(0);
});

test('loads the characters list and details on direct navigation', async ({ page }) => {
  await page.goto('/characters/3?page=2');

  await expect(page).toHaveURL(/\/characters\/3\?page=2$/u);

  const results = page.getByRole('region', {
    name: 'Character search and results',
  });

  // The parent route loader loads page 2.
  await expect(results.getByRole('link', { name: 'Summer Smith' })).toBeVisible();

  await expect(results.getByRole('link', { name: 'Beth Smith' })).toBeVisible();

  // The child route loader loads character 3.
  const details = page.getByRole('complementary');

  await expect(details.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();
});
