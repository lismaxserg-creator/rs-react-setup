import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { setupStore } from '../app/store';
import type { Product } from '../features/products/products.types';
import { CartSummary } from './CartSummary';
import { TEST_IMAGE_SRC } from '../test/testImage';

const product: Product = {
  id: 1,
  title: 'Product A',
  price: 12.5,
  image: TEST_IMAGE_SRC,
};

function renderCartSummary(
  cartItems: { productId: number; quantity: number }[],
  products: Product[],
) {
  const store = setupStore({
    cart: { items: cartItems },
    products: { status: 'succeeded', items: products, error: null },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <CartSummary />
      </MemoryRouter>
    </Provider>,
  );
}

describe('CartSummary', () => {
  it('shows the item count and total price', () => {
    renderCartSummary([{ productId: 1, quantity: 1 }], [product]);

    expect(
      screen.getByRole('link', {
        name: 'Cart: 1 item; total $12.50',
      }),
    ).toBeVisible();
  });

  it('shows an unavailable total when a cart product is missing', () => {
    renderCartSummary([{ productId: 999, quantity: 2 }], [product]);

    expect(
      screen.getByRole('link', {
        name: 'Cart: 2 items; total unavailable',
      }),
    ).toBeVisible();
    expect(screen.getByText('Total unavailable')).toBeVisible();
  });
});
