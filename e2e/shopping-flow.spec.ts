import { expect, test } from '@playwright/test';
import { mockProducts } from './helpers/mockProducts';

// Keep theme tests deterministic regardless of the machine's OS preference.
test.use({ colorScheme: 'light' });

test.beforeEach(async ({ page }) => {
  await mockProducts(page);
});

test('adds products to the cart and updates the header summary', async ({ page }) => {
  await page.goto('/#/products');

  await page.getByRole('button', { name: 'Add Test product to cart' }).click();
  await page.getByRole('button', { name: 'Add Another test product to cart' }).click();

  await expect(page.getByRole('link', { name: 'Cart: 2 items; total $29.99' })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Test product', exact: true })).toContainText(
    'In cart: 1',
  );
  await expect(
    page.getByRole('article', { name: 'Another test product', exact: true }),
  ).toContainText('In cart: 1');
});

test('changes a product quantity and recalculates the total', async ({ page }) => {
  await page.goto('/#/products');
  await page.getByRole('button', { name: 'Add Test product to cart' }).click();
  await page.getByRole('link', { name: 'Cart: 1 item; total $19.99' }).click();

  const quantity = page.getByRole('status', { name: 'Quantity for Test product' });
  await expect(quantity).toHaveText('1');

  await page.getByRole('button', { name: 'Increase quantity of Test product' }).click();

  await expect(quantity).toHaveText('2');
  await expect(page.getByRole('link', { name: 'Cart: 2 items; total $39.98' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Cart totals' })).toContainText('$39.98');
});

test('keeps cart contents while navigating between Products and Cart', async ({ page }) => {
  await page.goto('/#/products');

  await page.getByRole('button', { name: 'Add Test product to cart' }).click();
  await page.getByRole('button', { name: 'Add Another test product to cart' }).click();
  await page.getByRole('button', { name: 'Add Another test product to cart' }).click();

  const cartSummary = page.getByRole('link', { name: 'Cart: 3 items; total $39.99' });
  await expect(cartSummary).toBeVisible();
  await cartSummary.click();

  await expect(page.getByRole('heading', { name: 'Test product', exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Another test product', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('status', { name: 'Quantity for Another test product' })).toHaveText(
    '2',
  );

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await navigation.getByRole('link', { name: 'Products' }).click();
  await expect(page.getByRole('heading', { name: 'Test product', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart: 3 items; total $39.99' })).toBeVisible();
});

test('restores cart contents after a page reload', async ({ page }) => {
  await page.goto('/#/products');

  await page.getByRole('button', { name: 'Add Test product to cart' }).click();
  await page.getByRole('button', { name: 'Add Another test product to cart' }).click();
  await page.getByRole('button', { name: 'Add Another test product to cart' }).click();
  await page.getByRole('link', { name: 'Cart: 3 items; total $39.99' }).click();

  await page.reload();

  await expect(page.getByRole('link', { name: 'Cart: 3 items; total $39.99' })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Quantity for Test product' })).toHaveText('1');
  await expect(page.getByRole('status', { name: 'Quantity for Another test product' })).toHaveText(
    '2',
  );
  await expect(page.getByRole('region', { name: 'Cart totals' })).toContainText('$39.99');
});

test('removes products and shows the empty-cart state after the last removal', async ({ page }) => {
  await page.goto('/#/products');

  await page.getByRole('button', { name: 'Add Test product to cart' }).click();
  await page.getByRole('button', { name: 'Add Another test product to cart' }).click();
  await page.getByRole('link', { name: 'Cart: 2 items; total $29.99' }).click();

  await page.getByRole('button', { name: 'Remove Test product from cart' }).click();

  await expect(page.getByRole('heading', { name: 'Test product', exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Another test product', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart: 1 item; total $10.00' })).toBeVisible();

  await page.getByRole('button', { name: 'Remove Another test product from cart' }).click();

  await expect(page.getByText('Your cart is empty.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Continue shopping' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cart: 0 items; total $0.00' })).toBeVisible();
});

test('toggles the theme and updates the available action', async ({ page }) => {
  await page.goto('/#/products');

  const darkThemeButton = page.getByRole('button', { name: 'Dark theme' });

  await expect(darkThemeButton).toBeVisible();

  await darkThemeButton.click();

  const lightThemeButton = page.getByRole('button', { name: 'Light theme' });

  await expect(lightThemeButton).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await lightThemeButton.click();

  await expect(page.getByRole('button', { name: 'Dark theme' })).toBeVisible();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
