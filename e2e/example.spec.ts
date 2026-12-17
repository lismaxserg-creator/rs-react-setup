import { test, expect } from '@playwright/test';

test('redirects root to the characters page', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);

  await expect(page.getByRole('heading', { name: 'Characters' })).toBeVisible();
});
