import { act, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as appHooks from '../../../app/hooks';
import { setupStore } from '../../../app/store';
import { TEST_IMAGE_SRC } from '../../../test/testImage';

import type { Product } from '../../products/products.types';
import { selectCartProductIds } from '../cartSelectors';
import { addToCart } from '../cartSlice';
import { CartItemRow } from './CartItemRow';

const products: Product[] = [
  {
    id: 1,
    title: 'Product A',
    price: 10,
    image: TEST_IMAGE_SRC,
  },
  {
    id: 2,
    title: 'Product B',
    price: 20,
    image: TEST_IMAGE_SRC,
  },
  {
    id: 3,
    title: 'Product C',
    price: 30,
    image: TEST_IMAGE_SRC,
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

function CartList() {
  const productIds = appHooks.useAppSelector(selectCartProductIds);

  return (
    <ul aria-label="Items in cart">
      {productIds.map((productId) => (
        <li key={productId}>
          <CartItemRow productId={productId} />
        </li>
      ))}
    </ul>
  );
}

describe('CartItemRow', () => {
  it('renders the product image from the local test fixture', () => {
    const store = setupStore({
      cart: { items: [{ productId: 1, quantity: 1 }] },
      products: { status: 'succeeded', items: products, error: null },
    });

    render(
      <Provider store={store}>
        <CartItemRow productId={1} />
      </Provider>,
    );

    expect(screen.getByRole('img', { name: 'Product A' })).toHaveAttribute('src', TEST_IMAGE_SRC);
  });

  it('does not re-render existing rows when a new product is added', () => {
    const store = setupStore({
      cart: {
        items: [
          { productId: 1, quantity: 1 },
          { productId: 2, quantity: 1 },
        ],
      },
      products: {
        status: 'succeeded',
        items: products,
        error: null,
      },
    });

    const dispatchHookSpy = vi.spyOn(appHooks, 'useAppDispatch');

    render(
      <Provider store={store}>
        <CartList />
      </Provider>,
    );

    // Two initial rows, each calls useAppDispatch once.
    expect(dispatchHookSpy).toHaveBeenCalledTimes(2);

    // Ignore initial renders and count only renders after the update.
    dispatchHookSpy.mockClear();

    act(() => {
      store.dispatch(addToCart(3));
    });

    // The new row is mounted, so exactly one new call is expected.
    expect(dispatchHookSpy).toHaveBeenCalledTimes(1);

    // All three products remain visible with the expected quantities.
    expect(screen.getByRole('status', { name: 'Quantity for Product A' })).toHaveTextContent('1');
    expect(screen.getByRole('status', { name: 'Quantity for Product B' })).toHaveTextContent('1');
    expect(screen.getByRole('status', { name: 'Quantity for Product C' })).toHaveTextContent('1');
  });
});
