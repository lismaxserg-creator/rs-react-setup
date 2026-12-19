import { expect, test } from '@playwright/test';

import { mockRickAndMortyApi } from './helpers/mockRickAndMortyApi';

test('redirects the root URL to the characters page', async ({ page }) => {
  await mockRickAndMortyApi(page);

  await page.goto('/');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);

  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});

test('shows the not-found page and allows returning to characters', async ({ page }) => {
  await mockRickAndMortyApi(page);

  await page.goto('/nonsense');

  await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();

  const returnLink = page.getByRole('link', {
    name: 'Go to Characters',
    exact: true,
  });

  await expect(returnLink).toBeVisible();

  await returnLink.click();

  await expect(page).toHaveURL(/\/characters\?page=1$/u);

  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});
