import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import { setupStore } from './app/store';

afterEach(cleanup);

function renderApp(initialPath = '/products') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Provider store={setupStore()}>
        <App />
      </Provider>
    </MemoryRouter>,
  );
}

describe('app navigation', () => {
  it('navigates from Products to Cart', () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'Products' })).toBeTruthy();

    fireEvent.click(screen.getByRole('link', { name: 'Cart' }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeTruthy();
  });

  it('keeps the layout and shows a not-found page for an unknown route', () => {
    renderApp('/nonsense');

    expect(screen.getByRole('link', { name: 'Mini-shop home' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
  });
});
