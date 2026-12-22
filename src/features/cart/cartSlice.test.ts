import { describe, expect, it } from 'vitest';
import { setupStore } from '../../app/store';
import { addToCart, removeFromCart, updateQuantity } from './cartSlice';

describe('addToCart', () => {
  it('adds a new product with quantity one', () => {
    const store = setupStore();

    store.dispatch(addToCart(1));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('increments quantity when the product is already in the cart', () => {
    const store = setupStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);
  });
});

describe('removeFromCart', () => {
  it('removes the selected product', () => {
    const store = setupStore();

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    store.dispatch(removeFromCart(1));

    expect(store.getState().cart.items).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it('does nothing when the product is not in the cart', () => {
    const store = setupStore();

    store.dispatch(addToCart(1));
    const previousItems = store.getState().cart.items;

    store.dispatch(removeFromCart(99));

    expect(store.getState().cart.items).toBe(previousItems);
  });
});

describe('updateQuantity', () => {
  it('sets a valid positive integer quantity', () => {
    const store = setupStore();
    store.dispatch(addToCart(1));

    store.dispatch(updateQuantity({ productId: 1, quantity: 3 }));

    expect(store.getState().cart.items[0]?.quantity).toBe(3);
  });

  it.each([0, -1, 1.5])('ignores invalid quantity %s', (quantity) => {
    const store = setupStore();
    store.dispatch(addToCart(1));

    store.dispatch(updateQuantity({ productId: 1, quantity }));

    expect(store.getState().cart.items[0]?.quantity).toBe(1);
  });

  it('does not change the cart when the product is unknown', () => {
    const store = setupStore();
    store.dispatch(addToCart(1));
    const previousItems = store.getState().cart.items;

    store.dispatch(updateQuantity({ productId: 99, quantity: 2 }));

    expect(store.getState().cart.items).toBe(previousItems);
  });
});
