import { describe, expect, it } from 'vitest';
import { setupStore } from '../../app/store';
import type { Product } from '../products/products.types';
import { addToCart, updateQuantity } from './cartSlice';
import {
  makeSelectCartItemByProductId,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from './cartSelectors';

const products: Product[] = [
  {
    id: 1,
    title: 'First product',
    price: 19.99,
    image: 'https://example.com/first.png',
  },
  {
    id: 2,
    title: 'Second product',
    price: 10,
    image: 'https://example.com/second.png',
  },
];

function createStore() {
  return setupStore({
    products: {
      status: 'succeeded',
      items: products,
      error: null,
    },
  });
}

describe('makeSelectCartItemByProductId', () => {
  it('returns undefined when the product is not in the cart', () => {
    const store = createStore();
    const selectCartItem = makeSelectCartItemByProductId(1);

    expect(selectCartItem(store.getState())).toBeUndefined();
  });

  it('returns the matching cart item', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    const selectCartItem = makeSelectCartItemByProductId(1);

    expect(selectCartItem(store.getState())).toEqual({
      productId: 1,
      quantity: 1,
    });
  });

  it('keeps the selected reference when another product changes', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    const selectCartItem = makeSelectCartItemByProductId(1);
    const previousSelectedItem = selectCartItem(store.getState());

    store.dispatch(addToCart(2));
    const nextSelectedItem = selectCartItem(store.getState());

    expect(nextSelectedItem).toBe(previousSelectedItem);
  });

  it('returns a new selected item when its quantity changes', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    const selectCartItem = makeSelectCartItemByProductId(1);
    const previousSelectedItem = selectCartItem(store.getState());

    store.dispatch(updateQuantity({ productId: 1, quantity: 2 }));
    const nextSelectedItem = selectCartItem(store.getState());

    expect(nextSelectedItem).not.toBe(previousSelectedItem);
    expect(nextSelectedItem?.quantity).toBe(2);
  });
});

describe('cart summary selectors', () => {
  it('calculates the total quantity of individual units', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartTotalQuantity(store.getState())).toBe(3);
  });

  it('calculates the total price from products and quantities', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartTotalPrice(store.getState())).toBeCloseTo(49.98);
  });
});
