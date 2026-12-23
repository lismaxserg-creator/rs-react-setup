import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { setupStore } from '../app/store';
import type { Product } from '../features/products/products.types';
import { ThemeProvider } from '../context/ThemeContext';
import { AppLayout } from './AppLayout';
import { TEST_IMAGE_SRC } from '../test/testImage';

const product: Product = {
  id: 1,
  title: 'Product A',
  price: 12.5,
  image: TEST_IMAGE_SRC,
};

describe('AppLayout', () => {
  it('uses the cart summary as the single cart navigation link', () => {
    const store = setupStore({
      cart: {
        items: [{ productId: 1, quantity: 2 }],
      },
      products: {
        status: 'succeeded',
        items: [product],
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <ThemeProvider>
          <MemoryRouter initialEntries={['/products']}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/products" element={<h1>Products page</h1>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ThemeProvider>
      </Provider>,
    );

    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('href', '/products');

    expect(
      screen.getByRole('link', {
        name: 'Cart: 2 items; total $25.00',
      }),
    ).toHaveAttribute('href', '/cart');

    expect(screen.getAllByRole('link', { name: /cart:/iu })).toHaveLength(1);
  });
});
