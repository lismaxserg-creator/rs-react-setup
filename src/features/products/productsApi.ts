import type { Product } from './products.types';

export const PRODUCTS_URL = 'https://fakestoreapi.com/products';

function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    typeof candidate.price === 'number' &&
    typeof candidate.image === 'string'
  );
}

/** Validates the API payload and keeps only the fields used by the app. */
export function parseProducts(data: unknown): Product[] {
  if (!Array.isArray(data)) {
    throw new TypeError('Invalid products response: expected an array.');
  }

  const products: Product[] = [];

  for (const candidate of data) {
    if (!isProduct(candidate)) {
      throw new Error('Invalid products response: product has an invalid shape.');
    }

    products.push({
      id: candidate.id,
      title: candidate.title,
      price: candidate.price,
      image: candidate.image,
    });
  }

  return products;
}

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, { signal });

  if (!response.ok) {
    throw new Error(`Failed to load products: HTTP ${response.status}`);
  }

  const data: unknown = await response.json();
  return parseProducts(data);
}
