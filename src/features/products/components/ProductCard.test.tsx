import { Profiler } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import { setupStore } from '../../../app/store';
import type { Product } from '../products.types';
import { ProductCard } from './ProductCard';
import { TEST_IMAGE_SRC } from '../../../test/testImage';

const productA: Product = {
  id: 1,
  title: 'Test product A',
  price: 19.99,
  image: TEST_IMAGE_SRC,
};

const productB: Product = {
  id: 2,
  title: 'Test product B',
  price: 29.99,
  image: TEST_IMAGE_SRC,
};

// Test 1: ProductCard interaction
describe('ProductCard interaction', () => {
  it('adds a product to the cart when clicking Add to cart', () => {
    const store = setupStore();

    render(
      <Provider store={store}>
        <ProductCard product={productA} />
      </Provider>,
    );

    expect(screen.getByText('In cart: 0')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add Test product A to cart',
      }),
    );

    expect(screen.getByText('In cart: 1')).toBeInTheDocument();

    expect(store.getState().cart.items).toEqual([
      {
        productId: 1,
        quantity: 1,
      },
    ]);
  });
});

// Test 2: ProductCard render isolation
describe('ProductCard rendering', () => {
  it('does not re-render unrelated cards when another product is added', () => {
    const store = setupStore();

    const productARender = vi.fn();
    const productBRender = vi.fn();

    render(
      <Provider store={store}>
        <>
          <Profiler id="product-a" onRender={productARender}>
            <ProductCard product={productA} />
          </Profiler>

          <Profiler id="product-b" onRender={productBRender}>
            <ProductCard product={productB} />
          </Profiler>
        </>
      </Provider>,
    );

    const initialProductARenders = productARender.mock.calls.length;
    const initialProductBRenders = productBRender.mock.calls.length;

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Add Test product A to cart',
      }),
    );

    expect(productARender.mock.calls.length).toBeGreaterThan(initialProductARenders);

    expect(productBRender).toHaveBeenCalledTimes(initialProductBRenders);

    expect(screen.getByText('In cart: 1')).toBeInTheDocument();
    expect(screen.getByText('In cart: 0')).toBeInTheDocument();
  });
});
