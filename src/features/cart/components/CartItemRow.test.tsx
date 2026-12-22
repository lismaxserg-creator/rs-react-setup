import { Profiler, act, type ComponentProps } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import { useAppSelector } from '../../../app/hooks';
import { setupStore } from '../../../app/store';
import type { Product } from '../../products/products.types';
import { selectCartProductIds } from '../cartSelectors';
import { updateQuantity } from '../cartSlice';
import { CartItemRow } from './CartItemRow';

const products: Product[] = [
  {
    id: 1,
    title: 'Product A',
    price: 10,
    image: 'https://example.com/product-a.png',
  },
  {
    id: 2,
    title: 'Product B',
    price: 20,
    image: 'https://example.com/product-b.png',
  },
];

type ProfilerCallback = NonNullable<ComponentProps<typeof Profiler>['onRender']>;

interface CartListProps {
  onProductARender: ProfilerCallback;
  onProductBRender: ProfilerCallback;
}

function CartList({ onProductARender, onProductBRender }: CartListProps) {
  const productIds = useAppSelector(selectCartProductIds);

  return (
    <ul aria-label="Items in cart">
      {productIds.map((productId) => (
        <li key={productId}>
          <CartItemRow
            productId={productId}
            onRender={productId === 1 ? onProductARender : onProductBRender}
          />
        </li>
      ))}
    </ul>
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
      <Profiler id="cart-list" onRender={callbacks.onCartListRender}>
        <CartList
          onProductARender={callbacks.onProductARender}
          onProductBRender={callbacks.onProductBRender}
        />
      </Profiler>
    </Provider>,
  );
}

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
