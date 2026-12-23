import { afterEach, describe, expect, it, vi } from 'vitest';
import { setupStore } from '../../app/store';
import { fetchProducts } from './productsSlice';
import type { Product } from './products.types';
import { TEST_IMAGE_SRC } from '../../test/testImage';

const products: Product[] = [
  {
    id: 1,
    title: 'Test product',
    price: 19.99,
    image: TEST_IMAGE_SRC,
  },
];

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status });
}

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;

  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('productsSlice async flow', () => {
  describe('successful requests', () => {
    it('stores products after a successful request', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(products));

      const store = setupStore();

      await store.dispatch(fetchProducts());

      expect(store.getState().products).toEqual({
        items: products,
        status: 'succeeded',
        error: null,
      });
    });

    it('does not fetch the catalogue again after it has loaded', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(products));

      const store = setupStore();

      await store.dispatch(fetchProducts());
      await store.dispatch(fetchProducts());

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(store.getState().products.status).toBe('succeeded');
    });
  });

  describe('failed requests', () => {
    it('stores the error after a server failure', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        jsonResponse({ message: 'Unavailable' }, 500),
      );

      const store = setupStore();

      await store.dispatch(fetchProducts());

      expect(store.getState().products.status).toBe('failed');
      expect(store.getState().products.error).toBe('Failed to load products: HTTP 500');
    });

    it('allows Retry after a failed request', async () => {
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(jsonResponse({ message: 'Unavailable' }, 500))
        .mockResolvedValueOnce(jsonResponse(products));

      const store = setupStore();

      await store.dispatch(fetchProducts());

      expect(store.getState().products.status).toBe('failed');

      await store.dispatch(fetchProducts());

      expect(fetchMock).toHaveBeenCalledTimes(2);

      expect(store.getState().products).toEqual({
        items: products,
        status: 'succeeded',
        error: null,
      });
    });
  });

  describe('concurrent requests', () => {
    it('skips a second request while the first one is pending', async () => {
      const deferred = createDeferred<Response>();

      const fetchMock = vi.spyOn(globalThis, 'fetch').mockReturnValueOnce(deferred.promise);

      const store = setupStore();

      const firstRequest = store.dispatch(fetchProducts());

      expect(store.getState().products.status).toBe('loading');

      const duplicateRequest = await store.dispatch(fetchProducts());

      if (duplicateRequest.meta.requestStatus === 'rejected') {
        expect(duplicateRequest.meta.condition).toBe(true);
      } else {
        throw new Error('Expected duplicate request to be rejected');
      }

      expect(fetchMock).toHaveBeenCalledTimes(1);

      deferred.resolve(jsonResponse(products));

      await firstRequest;

      expect(store.getState().products.status).toBe('succeeded');
    });
  });
});
