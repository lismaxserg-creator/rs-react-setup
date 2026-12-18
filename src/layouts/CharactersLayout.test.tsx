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
        children: [
          {
            path: ':id',
            element: <p>Character details</p>,
          },
        ],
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
      screen.queryByRole('navigation', {
        name: 'Character pagination',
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

    expect(
      screen.queryByRole('navigation', {
        name: 'Character pagination',
      }),
    ).not.toBeInTheDocument();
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

      expect(router.state.location.search).toBe('?page=1&search=rick&sort=name');
    });
  });
});
