import { StrictMode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { setupStore } from './app/store';
import type { Product } from './features/products/products.types';
import { ThemeProvider } from './context/ThemeContext';
import { TEST_IMAGE_SRC } from './test/testImage';

const products: Product[] = [
  {
    id: 1,
    title: 'Test product',
    price: 19.99,
    image: TEST_IMAGE_SRC,
  },
];

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockSuccessfulProductsRequest() {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(products));
}

function renderApp(initialPath = '/products') {
  return render(
    <StrictMode>
      <Provider store={setupStore()}>
        <ThemeProvider>
          <MemoryRouter initialEntries={[initialPath]}>
            <App />
          </MemoryRouter>
        </ThemeProvider>
      </Provider>
    </StrictMode>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('app navigation', () => {
  it('navigates from Products to Cart', async () => {
    mockSuccessfulProductsRequest();
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Products' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: /^Cart:/u }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeTruthy();
  });

  it('keeps the layout and shows a not-found page for an unknown route', () => {
    mockSuccessfulProductsRequest();
    renderApp('/nonsense');

    expect(screen.getByRole('link', { name: 'Mini-shop home' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
  });
});

describe('Products page', () => {
  it('shows the product list after a successful request', async () => {
    const fetchMock = mockSuccessfulProductsRequest();
    renderApp();

    expect(await screen.findByRole('heading', { name: 'Test product' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Test product' })).toBeTruthy();
    expect(screen.getByText('$19.99')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shows an error when the server request fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ message: 'Unavailable' }, 503));
    renderApp();

    const alert = await screen.findByRole('alert');

    expect(alert.textContent).toContain('Failed to load products: HTTP 503');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });

  it('retries the request after an error', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse({ message: 'Unavailable' }, 503))
      .mockResolvedValueOnce(jsonResponse(products));
    renderApp();

    expect(await screen.findByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('heading', { name: 'Test product' })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
