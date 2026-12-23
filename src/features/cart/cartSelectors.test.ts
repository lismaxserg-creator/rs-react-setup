import { describe, expect, it } from 'vitest';
import { setupStore } from '../../app/store';
import type { Product } from '../products/products.types';
import { addToCart, updateQuantity } from './cartSlice';
import {
  selectCartProductIds,
  selectCartQuantityByProductId,
  selectCartTotalPrice,
  selectCartTotalQuantity,
} from './cartSelectors';
import { TEST_IMAGE_SRC } from '../../test/testImage';

const products: Product[] = [
  {
    id: 1,
    title: 'First product',
    price: 19.99,
    image: TEST_IMAGE_SRC,
  },
  {
    id: 2,
    title: 'Second product',
    price: 10,
    image: TEST_IMAGE_SRC,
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

describe('selectCartProductIds', () => {
  it('returns the IDs of products in the cart', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartProductIds(store.getState())).toEqual([1, 2]);
  });

  it('returns an empty array when the cart is empty', () => {
    const store = createStore();

    expect(selectCartProductIds(store.getState())).toEqual([]);
  });
});

describe('selectCartQuantityByProductId', () => {
  it('returns the quantity of a product in the cart', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));

    expect(selectCartQuantityByProductId(store.getState(), 1)).toBe(2);
  });

  it('returns zero when the product is not in the cart', () => {
    const store = createStore();

    expect(selectCartQuantityByProductId(store.getState(), 1)).toBe(0);
  });
});

describe('selectCartTotalQuantity', () => {
  it('returns the total quantity of all cart items', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartTotalQuantity(store.getState())).toBe(3);
  });

  it('returns zero for an empty cart', () => {
    const store = createStore();

    expect(selectCartTotalQuantity(store.getState())).toBe(0);
  });
});

describe('selectCartTotalPrice', () => {
  it('calculates the total price from products and quantities', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    expect(selectCartTotalPrice(store.getState())).toBeCloseTo(49.98);
  });

  it('returns zero for an empty cart', () => {
    const store = createStore();

    expect(selectCartTotalPrice(store.getState())).toBe(0);
  });

  it('returns null when a cart item is missing from the catalogue', () => {
    const store = createStore();
    store.dispatch(addToCart(999));
    store.dispatch(addToCart(999));
    store.dispatch(addToCart(999));

    expect(selectCartTotalPrice(store.getState())).toBeNull();
  });
});

describe('selector reference behavior', () => {
  it('keeps the product ID list values when only a quantity changes', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    const previousIds = selectCartProductIds(store.getState());

    store.dispatch(updateQuantity({ productId: 1, quantity: 3 }));
    const nextIds = selectCartProductIds(store.getState());

    expect(nextIds).toEqual(previousIds);
    expect(nextIds).not.toBe(previousIds);
  });

  it('returns the new quantity for the updated product only', () => {
    const store = createStore();
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));

    const unchangedQuantity = selectCartQuantityByProductId(store.getState(), 2);

    store.dispatch(updateQuantity({ productId: 1, quantity: 4 }));

    expect(selectCartQuantityByProductId(store.getState(), 2)).toBe(unchangedQuantity);
    expect(selectCartQuantityByProductId(store.getState(), 1)).toBe(4);
  });
});
