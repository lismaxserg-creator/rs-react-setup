import type { Page } from '@playwright/test';

const testImage = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';

export const mockProductsData = [
  {
    id: 1,
    title: 'Test product',
    price: 19.99,
    image: testImage,
  },
  {
    id: 2,
    title: 'Another test product',
    price: 10,
    image: testImage,
  },
];

export async function mockProducts(page: Page): Promise<void> {
  await page.route('https://fakestoreapi.com/products', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockProductsData),
    }),
  );
}
