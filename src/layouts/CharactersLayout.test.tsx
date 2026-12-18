import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { CharactersLayout } from './CharactersLayout';

import type { CharactersApiResult } from '../api/types';

function renderCharactersLayout(result: CharactersApiResult, initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/characters',
        loader: () => result,
        element: <CharactersLayout />,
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

describe('CharactersLayout', () => {
  it('displays a message when no characters are found', async () => {
    renderCharactersLayout(
      {
        kind: 'not-found',
        reason: 'no-results',
      },
      '/characters?page=1&search=unknown',
    );

    expect(await screen.findByText('No characters found')).toBeInTheDocument();

    expect(
      screen.queryByRole('link', {
        name: 'Go to first page',
      }),
    ).not.toBeInTheDocument();
  });

  it('displays a message and a link when page is out of range', async () => {
    renderCharactersLayout(
      {
        kind: 'not-found',
        reason: 'page-out-of-range',
      },
      '/characters?page=999&search=rick',
    );

    expect(await screen.findByText('Page not found')).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: 'Go to first page',
      }),
    ).toBeInTheDocument();
  });

  it('navigates to the first page and preserves other query parameters', async () => {
    const router = renderCharactersLayout(
      {
        kind: 'not-found',
        reason: 'page-out-of-range',
      },
      '/characters?page=999&search=rick&sort=name',
    );

    fireEvent.click(
      await screen.findByRole('link', {
        name: 'Go to first page',
      }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
    });

    const searchParams = new URLSearchParams(router.state.location.search);

    expect(searchParams.get('page')).toBe('1');
    expect(searchParams.get('search')).toBe('rick');
    expect(searchParams.get('sort')).toBe('name');
  });
});
