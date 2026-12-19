import { expect, test } from '@playwright/test';

import { mockRickAndMortyApi } from './helpers/mockRickAndMortyApi';

test('navigates to the next page and updates the URL', async ({ page }) => {
  await mockRickAndMortyApi(page);

  await page.goto('/characters?page=1');

  // Page 1
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();

  await expect(page.getByRole('link', { name: 'Morty Smith' })).toBeVisible();

  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);

  // Navigate to page 2
  await page.getByRole('link', { name: 'Next' }).click();

  // Page 2
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();

  await expect(page.getByRole('link', { name: 'Beth Smith' })).toBeVisible();

  await expect(page.getByText('Page 2 of 3')).toBeVisible();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);

  // Characters from page 1 are no longer displayed
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toHaveCount(0);
});
