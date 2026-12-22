import { expect, test } from '@playwright/test';

test('root redirects to Products and the user can navigate to Cart', async ({ page }) => {
  await page.goto('/');

  // Mini-shop is a brand link, not a page heading.
  await expect(page.getByRole('link', { name: 'Mini-shop home' })).toBeVisible();
  await expect(page).toHaveURL(/\/products\/?$/u);
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await navigation.getByRole('link', { name: 'Cart' }).click();

  await expect(page).toHaveURL(/\/cart\/?$/u);
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();
});

test('an unknown URL shows the not-found page inside the shared layout', async ({ page }) => {
  await page.goto('/nonsense');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
});
