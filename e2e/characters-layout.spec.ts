import { test, expect } from '@playwright/test';

const charactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    },
  ],
};

const characterResponse = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
};

test('renders character details beside the characters list', async ({ page }) => {
  await page.setViewportSize({
    width: 1280,
    height: 800,
  });

  await page.route('**/api/character**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;

    const body = /\/api\/character\/\d+$/u.test(pathname) ? characterResponse : charactersResponse;

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });

  await page.goto('/characters/1?page=1');

  const main = page.getByRole('region', {
    name: 'Character search and results',
  });
  const details = page.getByRole('complementary', {
    name: 'Character details',
  });

  await expect(main).toBeVisible();
  await expect(details).toBeVisible();

  const mainBox = await main.boundingBox();
  const detailsBox = await details.boundingBox();

  expect(mainBox).not.toBeNull();
  expect(detailsBox).not.toBeNull();

  if (!mainBox || !detailsBox) {
    throw new Error('Could not measure characters layout elements');
  }

  // Details must be to the right of the main content.
  expect(detailsBox.x).toBeGreaterThan(mainBox.x + mainBox.width);

  // Both elements must start at approximately the same vertical position.
  expect(Math.abs(detailsBox.y - mainBox.y)).toBeLessThanOrEqual(2);
});
