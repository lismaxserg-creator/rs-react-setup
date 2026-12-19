import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { CharactersSearch } from './CharactersSearch';

function renderSearch(initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/characters',
        element: <CharactersSearch />,
      },
    ],
    {
      initialEntries: [initialEntry],
    },
  );

  render(<RouterProvider router={router} />);

  return router;
}

afterEach(() => {
  cleanup();
});

describe('CharactersSearch', () => {
  it('submits a search, resets page and preserves other parameters', async () => {
    const router = renderSearch('/characters?page=3&search=rick&sort=name');

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    fireEvent.change(input, {
      target: { value: 'morty' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');

      expect(router.state.location.search).toBe('?page=1&sort=name&search=morty');
    });
  });

  it('omits search parameter when the input is empty', async () => {
    const router = renderSearch('/characters?page=3&search=rick&sort=name');

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    fireEvent.change(input, {
      target: { value: '' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(router.state.location.search).toBe('?page=1&sort=name');
    });

    const searchParams = new URLSearchParams(router.state.location.search);

    expect(searchParams.has('search')).toBe(false);
  });

  it('restores previous search value when navigating back', async () => {
    const router = renderSearch('/characters?page=2&search=rick&sort=name');

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    expect(input).toHaveValue('rick');

    fireEvent.change(input, {
      target: { value: 'morty' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(router.state.location.search).toBe('?page=1&sort=name&search=morty');
    });

    await router.navigate(-1);

    await waitFor(() => {
      expect(router.state.location.search).toBe('?page=2&search=rick&sort=name');
    });

    expect(
      screen.getByRole('searchbox', {
        name: 'Search characters',
      }),
    ).toHaveValue('rick');
  });

  it('trims whitespace around search before submitting', async () => {
    const router = renderSearch('/characters?page=2');

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    fireEvent.change(input, {
      target: { value: '  morty  ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(router.state.location.search).toBe('?page=1&search=morty');
    });
  });
});
