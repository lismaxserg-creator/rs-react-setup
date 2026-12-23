import { afterEach, describe, expect, it, vi } from 'vitest';
import { getProducts, parseProducts, PRODUCTS_URL } from './productsApi';
import type { Product } from './products.types';
import { TEST_IMAGE_SRC } from '../../test/testImage';

const products: Product[] = [
  {
    id: 1,
    title: 'Test product',
    price: 19.99,
    image: TEST_IMAGE_SRC,
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('productsApi', () => {
  it('fetches and parses products', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify(products), { status: 200 }));

    await expect(getProducts()).resolves.toEqual(products);
    expect(fetchMock).toHaveBeenCalledWith(PRODUCTS_URL, { signal: undefined });
  });

  it('throws an error for a non-success HTTP response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Service unavailable', { status: 503 }),
    );

    await expect(getProducts()).rejects.toThrow('Failed to load products: HTTP 503');
  });

  it('rejects a response with an invalid product shape', () => {
    expect(() => parseProducts([{ id: 'not-a-number' }])).toThrow(
      'Invalid products response: product has an invalid shape.',
    );
  });
});
