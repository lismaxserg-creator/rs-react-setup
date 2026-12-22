import { describe, expect, it } from 'vitest';
import { setupStore } from '../../app/store';
import {
  selectCartQuantityByProductId,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from './cartSelectors';
import type { Product } from '../products/products.types';

const products: Product[] = [
  {
    id: 1,
    title: 'Product A',
    price: 10,
    image: 'https://example.com/product-a.png',
  },
  {
    id: 2,
    title: 'Product B',
    price: 25,
    image: 'https://example.com/product-b.png',
  },
  {
    id: 3,
    title: 'Product C',
    price: 15,
    image: 'https://example.com/product-c.png',
  },
];

function createTestStore(cartItems: { productId: number; quantity: number }[] = []) {
  return setupStore({
    cart: {
      items: cartItems,
    },
    products: {
      items: products,
      status: 'succeeded',
      error: null,
    },
  });
}

describe('selectCartQuantityByProductId', () => {
  it('returns the quantity of a product in the cart', () => {
    const store = createTestStore([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
    ]);

    expect(selectCartQuantityByProductId(store.getState(), 1)).toBe(2);
  });

  it('returns zero when the product is not in the cart', () => {
    const store = createTestStore([{ productId: 1, quantity: 2 }]);

    expect(selectCartQuantityByProductId(store.getState(), 3)).toBe(0);
  });
});

describe('selectCartTotalQuantity', () => {
  it('returns the total quantity of all cart items', () => {
    const store = createTestStore([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
      { productId: 3, quantity: 1 },
    ]);

    expect(selectCartTotalQuantity(store.getState())).toBe(6);
  });

  it('returns zero for an empty cart', () => {
    const store = createTestStore();

    expect(selectCartTotalQuantity(store.getState())).toBe(0);
  });
});

describe('selectCartTotalPrice', () => {
  it('calculates the total price of all cart items', () => {
    const store = createTestStore([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
      { productId: 3, quantity: 1 },
    ]);

    // 10 * 2 + 25 * 3 + 15 * 1 = 110
    expect(selectCartTotalPrice(store.getState())).toBe(110);
  });

  it('returns zero for an empty cart', () => {
    const store = createTestStore();

    expect(selectCartTotalPrice(store.getState())).toBe(0);
  });

  it('returns null when a cart item is missing from the catalogue', () => {
    const store = setupStore({
      cart: {
        items: [{ productId: 999, quantity: 3 }],
      },
      products: {
        items: products,
        status: 'succeeded',
        error: null,
      },
    });

    expect(selectCartTotalPrice(store.getState())).toBeNull();
  });
});
