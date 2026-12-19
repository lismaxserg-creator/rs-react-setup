import { expect, test } from '@playwright/test';

import { mockRickAndMortyApi } from './helpers/mockRickAndMortyApi';

test.beforeEach(async ({ page }) => {
  await mockRickAndMortyApi(page);
});

test('searches characters and resets the page to 1', async ({ page }) => {
  await page.goto('/characters?page=2');

  await page.getByRole('searchbox').fill('Summer');

  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=Summer$/u);

  const results = page.getByRole('region', {
    name: 'Character search and results',
  });

  await expect(results.getByRole('link', { name: 'Summer Smith' })).toBeVisible();

  await expect(results.getByRole('link', { name: 'Rick Sanchez' })).toHaveCount(0);

  await expect(page.getByText('Page 1 of 1')).toBeVisible();
});

test('shows an empty state when no characters match the search', async ({ page }) => {
  await page.goto('/characters?page=1');

  await page.getByRole('searchbox').fill('NoSuchCharacter');

  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=NoSuchCharacter$/u);

  await expect(page.getByText(/no characters found/iu)).toBeVisible();
});

test('restores the previous search after browser Back', async ({ page }) => {
  await page.goto('/characters?page=2&search=Smith');

  const searchbox = page.getByRole('searchbox');

  await expect(searchbox).toHaveValue('Smith');

  await searchbox.fill('Rick');

  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=Rick$/u);

  const results = page.getByRole('region', {
    name: 'Character search and results',
  });

  await expect(results.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();

  await page.goBack();

  await expect(page).toHaveURL(/\/characters\?page=2&search=Smith$/u);

  await expect(searchbox).toHaveValue('Smith');

  await expect(results.getByRole('link', { name: 'Jerry Smith' })).toBeVisible();
});
