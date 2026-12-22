import { expect, test, type Page } from '@playwright/test';

const products = [
  {
    id: 1,
    title: 'Test product',
    price: 19.99,
    image: 'https://example.com/product.png',
  },
];

async function mockProducts(page: Page) {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(products),
    }),
  );
}

test('root redirects to Products and the user can navigate to Cart', async ({ page }) => {
  await mockProducts(page);
  await page.goto('/');

  await expect(page.getByRole('link', { name: 'Mini-shop home' })).toBeVisible();
  await expect(page).toHaveURL(/\/products\/?$/u);
  await expect(page.getByRole('heading', { name: 'Test product' })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await navigation.getByRole('link', { name: 'Cart' }).click();

  await expect(page).toHaveURL(/\/cart\/?$/u);
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();
});

test('an unknown URL shows the not-found page inside the shared layout', async ({ page }) => {
  await mockProducts(page);
  await page.goto('/nonsense');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
});

test('shows an error and retries the products request', async ({ page }) => {
  let requestCount = 0;

  await page.route('https://fakestoreapi.com/products', async (route) => {
    requestCount += 1;
    const isFirstRequest = requestCount === 1;

    await route.fulfill({
      status: isFirstRequest ? 503 : 200,
      contentType: 'application/json',
      body: JSON.stringify(isFirstRequest ? { message: 'Unavailable' } : products),
    });
  });

  await page.goto('/products');
  await expect(page.getByRole('alert')).toContainText('HTTP 503');

  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('heading', { name: 'Test product' })).toBeVisible();
  expect(requestCount).toBe(2);
});
