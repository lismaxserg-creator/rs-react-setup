import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { setupStore } from '../app/store';
import type { CartItem } from '../features/cart/cartSlice';
import type { Product, ProductsState } from '../features/products/products.types';
import { CartPage } from './CartPage';
import { TEST_IMAGE_SRC } from '../test/testImage';

const productA: Product = {
  id: 1,
  title: 'Product A',
  price: 10,
  image: TEST_IMAGE_SRC,
};

const productB: Product = {
  id: 2,
  title: 'Product B',
  price: 25,
  image: TEST_IMAGE_SRC,
};

const loadedProducts: ProductsState = {
  status: 'succeeded',
  items: [productA, productB],
  error: null,
};

function renderCartPage(cartItems: CartItem[], productsState: ProductsState = loadedProducts) {
  const store = setupStore({
    cart: { items: cartItems },
    products: productsState,
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    </Provider>,
  );

  return store;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CartPage empty state', () => {
  it('shows an empty-cart message and a link to continue shopping', () => {
    renderCartPage([]);

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeVisible();
    expect(screen.getByText('Your cart is empty.')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Continue shopping' })).toHaveAttribute(
      'href',
      '/products',
    );
  });
});

describe('CartPage quantity controls', () => {
  it('shows products, quantities and calculated totals', () => {
    renderCartPage([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);

    expect(screen.getByRole('heading', { name: 'Product A' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Product B' })).toBeVisible();
    expect(screen.getByLabelText('Quantity for Product A')).toHaveTextContent('2');
    expect(screen.getByLabelText('Quantity for Product B')).toHaveTextContent('1');
    expect(screen.getByText('$45.00')).toBeVisible();
  });

  it('changes quantity with plus and minus buttons', () => {
    renderCartPage([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Increase quantity of Product A',
      }),
    );
    expect(screen.getByLabelText('Quantity for Product A')).toHaveTextContent('3');
    expect(screen.getByLabelText('Quantity for Product B')).toHaveTextContent('1');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Decrease quantity of Product A',
      }),
    );
    expect(screen.getByLabelText('Quantity for Product A')).toHaveTextContent('2');
  });

  it('disables decrease when quantity is one', () => {
    renderCartPage([{ productId: 1, quantity: 1 }]);

    expect(
      screen.getByRole('button', {
        name: 'Decrease quantity of Product A',
      }),
    ).toBeDisabled();
  });
});

describe('CartPage when catalogue data is unavailable', () => {
  it('allows removing an item when the catalogue request has failed', () => {
    const failedProducts: ProductsState = {
      status: 'failed',
      items: [],
      error: 'Service unavailable',
    };
    const store = renderCartPage([{ productId: 1, quantity: 2 }], failedProducts);

    expect(screen.getByRole('alert')).toHaveTextContent('Service unavailable');
    expect(screen.getByText('Product details are currently unavailable.')).toBeVisible();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Product #1 from cart',
      }),
    );

    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByText('Your cart is empty.')).toBeVisible();
  });

  it('shows an unavailable product and allows removing it', () => {
    const store = renderCartPage([{ productId: 999, quantity: 3 }], loadedProducts);

    expect(screen.getByText('This product is no longer available.')).toBeVisible();
    expect(screen.getByText('Unavailable')).toBeVisible();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Product #999 from cart',
      }),
    );

    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByText('Your cart is empty.')).toBeVisible();
  });
});

describe('CartPage catalogue loading', () => {
  it('shows a loading message and keeps cart items visible while product details load', () => {
    const loadingProducts: ProductsState = {
      status: 'loading',
      items: [],
      error: null,
    };

    renderCartPage([{ productId: 1, quantity: 2 }], loadingProducts);

    expect(screen.getByText('Loading product details...')).toBeVisible();
    expect(screen.getByText('Product details are currently unavailable.')).toBeVisible();
    expect(screen.getByLabelText('Quantity for Product #1')).toHaveTextContent('2');
    expect(screen.getByText('Unavailable')).toBeVisible();
    expect(
      screen.getByText('The total will be available after product details finish loading.'),
    ).toBeVisible();
  });
});

describe('CartPage retry', () => {
  it('retries catalogue loading after an error', async () => {
    const failedProducts: ProductsState = {
      status: 'failed',
      items: [],
      error: 'Service unavailable',
    };
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify([productA]), { status: 200 }));
    const store = renderCartPage([{ productId: 1, quantity: 2 }], failedProducts);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Retry loading products',
      }),
    );

    expect(await screen.findByRole('heading', { name: 'Product A' })).toBeVisible();
    await waitFor(() => {
      expect(store.getState().products.status).toBe('succeeded');
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText('$20.00')).toBeVisible();
  });
});
