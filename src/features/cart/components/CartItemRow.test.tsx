import { Profiler, act, memo, type ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../../app/hooks';
import { setupStore } from '../../../app/store';
import { TEST_IMAGE_SRC } from '../../../test/testImage';

import type { Product } from '../../products/products.types';
import { selectCartProductIds } from '../cartSelectors';
import { updateQuantity } from '../cartSlice';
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
];

type ProfilerCallback = NonNullable<ComponentProps<typeof Profiler>['onRender']>;

interface ProfiledCartItemRowProps {
  productId: number;
  onRender: ProfilerCallback;
}

/** Test-only wrapper keeps each Profiler stable when the cart list re-renders. */
const ProfiledCartItemRow = memo(function ProfiledCartItemRow({
  productId,
  onRender,
}: ProfiledCartItemRowProps) {
  return (
    <Profiler id={`cart-row-${productId}`} onRender={onRender}>
      <CartItemRow productId={productId} />
    </Profiler>
  );
});

interface CartListProps {
  onCartListRender: ProfilerCallback;
  onProductARender: ProfilerCallback;
  onProductBRender: ProfilerCallback;
}

function CartList({ onCartListRender, onProductARender, onProductBRender }: CartListProps) {
  const productIds = useAppSelector(selectCartProductIds);

  return (
    <Profiler id="cart-list" onRender={onCartListRender}>
      <ul aria-label="Items in cart">
        {productIds.map((productId) => (
          <li key={productId}>
            <ProfiledCartItemRow
              productId={productId}
              onRender={productId === 1 ? onProductARender : onProductBRender}
            />
          </li>
        ))}
      </ul>
    </Profiler>
  );
}

function renderCartList(
  store: ReturnType<typeof setupStore>,
  callbacks: {
    onCartListRender: ProfilerCallback;
    onProductARender: ProfilerCallback;
    onProductBRender: ProfilerCallback;
  },
) {
  return render(
    <Provider store={store}>
      <CartList
        onCartListRender={callbacks.onCartListRender}
        onProductARender={callbacks.onProductARender}
        onProductBRender={callbacks.onProductBRender}
      />
    </Provider>,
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
});

describe('CartItemRow render isolation', () => {
  it('prevents unchanged rows from re-rendering when the parent list updates', () => {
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

    const callbacks = {
      onCartListRender: vi.fn(),
      onProductARender: vi.fn(),
      onProductBRender: vi.fn(),
    };

    renderCartList(store, callbacks);

    const initialCartListRenders = callbacks.onCartListRender.mock.calls.length;
    const initialProductARenders = callbacks.onProductARender.mock.calls.length;
    const initialProductBRenders = callbacks.onProductBRender.mock.calls.length;

    act(() => {
      store.dispatch(
        updateQuantity({
          productId: 1,
          quantity: 2,
        }),
      );
    });

    // The parent list re-renders because its selected ID array changes.
    expect(callbacks.onCartListRender.mock.calls.length).toBeGreaterThan(initialCartListRenders);

    // Product A re-renders because its selected quantity changes.
    expect(callbacks.onProductARender.mock.calls.length).toBeGreaterThan(initialProductARenders);

    // Product B keeps the same props and selected values.
    // React.memo prevents its unnecessary re-render.
    expect(callbacks.onProductBRender).toHaveBeenCalledTimes(initialProductBRenders);
  });
});
