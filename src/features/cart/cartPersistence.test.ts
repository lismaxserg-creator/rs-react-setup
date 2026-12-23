import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { setupStore } from '../../app/store';
import { addToCart, removeFromCart, updateQuantity } from './cartSlice';
import { CART_STORAGE_KEY } from './cartStorage';

const persistedItems = [
  { productId: 1, quantity: 2 },
  { productId: 2, quantity: 1 },
];

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('cart localStorage hydration', () => {
  it('restores cart items while creating the store', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(persistedItems));

    const store = setupStore(undefined, { persistCart: true });

    expect(store.getState().cart.items).toEqual(persistedItems);
  });

  it('uses an explicitly provided cart state instead of persisted data', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(persistedItems));

    const store = setupStore(
      { cart: { items: [{ productId: 3, quantity: 4 }] } },
      { persistCart: true },
    );

    expect(store.getState().cart.items).toEqual([{ productId: 3, quantity: 4 }]);
  });

  it('starts with an empty cart when the stored JSON is malformed', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{not valid JSON');

    const store = setupStore(undefined, { persistCart: true });

    expect(store.getState().cart.items).toEqual([]);
  });

  it('does not restore transient product loading state', () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        items: persistedItems,
        products: { status: 'loading', items: [], error: null },
      }),
    );

    const store = setupStore(undefined, { persistCart: true });

    expect(store.getState().cart.items).toEqual([]);
    expect(store.getState().products.status).toBe('idle');
  });

  it('keeps valid entries and merges duplicate products', () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: -5 },
        { productId: 3, quantity: 1.5 },
        { productId: '4', quantity: 1 },
        null,
        { productId: 1, quantity: 3 },
        { productId: 5, quantity: 2 },
      ]),
    );

    const store = setupStore(undefined, { persistCart: true });

    expect(store.getState().cart.items).toEqual([
      { productId: 1, quantity: 5 },
      { productId: 5, quantity: 2 },
    ]);
  });

  it('starts with an empty cart when localStorage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });

    const store = setupStore(undefined, { persistCart: true });

    expect(store.getState().cart.items).toEqual([]);
  });
});

describe('cart localStorage persistence', () => {
  it('persists cart changes without mounting a React component', () => {
    const store = setupStore(undefined, { persistCart: true });

    store.dispatch(addToCart(1));
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null')).toEqual([
      { productId: 1, quantity: 1 },
    ]);

    store.dispatch(updateQuantity({ productId: 1, quantity: 3 }));
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null')).toEqual([
      { productId: 1, quantity: 3 },
    ]);

    store.dispatch(addToCart(2));
    store.dispatch(removeFromCart(1));

    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null')).toEqual([
      { productId: 2, quantity: 1 },
    ]);
  });

  it('does not write to localStorage when cart items have not changed', () => {
    const store = setupStore(undefined, { persistCart: true });

    store.dispatch({ type: 'test/unrelatedAction' });

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });

  it('keeps the in-memory cart usable when localStorage writes fail', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });

    const store = setupStore(undefined, { persistCart: true });

    expect(() => store.dispatch(addToCart(1))).not.toThrow();
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('does not persist automatically when persistence is not enabled', () => {
    const store = setupStore();

    store.dispatch(addToCart(1));

    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });
});
