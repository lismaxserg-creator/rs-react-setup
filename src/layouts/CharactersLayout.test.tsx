import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { CharactersLayout } from './CharactersLayout';

import { act } from 'react';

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

function createDeferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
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

  it('shows loading indicator while the next page is loading', async () => {
    const firstPageResult: CharactersApiResult = {
      kind: 'success',
      data: {
        info: {
          count: 40,
          pages: 2,
          next: 'https://rickandmortyapi.com/api/character?page=2',
          prev: null,
        },
        results: [
          {
            id: 1,
            name: 'Rick Sanchez',
            status: 'Alive',
            species: 'Human',
            image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
          },
        ],
      },
    };

    const secondPageResult: CharactersApiResult = {
      kind: 'success',
      data: {
        info: {
          count: 40,
          pages: 2,
          next: null,
          prev: 'https://rickandmortyapi.com/api/character?page=1',
        },
        results: [
          {
            id: 2,
            name: 'Morty Smith',
            status: 'Alive',
            species: 'Human',
            image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
          },
        ],
      },
    };

    const pendingPage = createDeferred<CharactersApiResult>();

    const router = createMemoryRouter(
      [
        {
          path: '/characters',
          loader: ({ request }) => {
            const url = new URL(request.url);

            return url.searchParams.get('page') === '2' ? pendingPage.promise : firstPageResult;
          },
          element: <CharactersLayout />,
        },
      ],
      {
        initialEntries: ['/characters?page=1'],
      },
    );

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('link', {
        name: 'Next',
      }),
    );

    expect(await screen.findByText('Loading characters...')).toBeInTheDocument();

    // The previous page remains visible while the next one loads.
    expect(
      screen.getByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    await act(async () => {
      pendingPage.resolve(secondPageResult);
      await pendingPage.promise;
    });

    expect(
      await screen.findByRole('link', {
        name: 'Morty Smith',
      }),
    ).toBeInTheDocument();

    expect(screen.queryByText('Loading characters...')).not.toBeInTheDocument();

    expect(
      screen.queryByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).not.toBeInTheDocument();
  });
});
