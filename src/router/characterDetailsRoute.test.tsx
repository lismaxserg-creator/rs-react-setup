import { act } from 'react';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { CharacterDetails } from '../components/CharacterDetails';
import { CharacterDetailsError } from '../components/CharacterDetailsError';
import { CharactersLayout } from '../layouts/CharactersLayout';

import { characterDetailsLoader } from './characterDetailsLoader';

import { routes } from './router';

import type { RouteObject } from 'react-router';
import type { Character, CharactersApiResult, CharactersResponse } from '../api/types';

const fetchMock = vi.fn<typeof fetch>();

const mockCharacter: Character = {
  id: 5,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
};

const mockCharactersResult: CharactersApiResult = {
  kind: 'success',
  data: {
    info: {
      count: 1,
      pages: 1,
      next: null,
      prev: null,
    },
    results: [mockCharacter],
  },
};

const mockCharactersResponse: CharactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [mockCharacter],
};

function createResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

function TestHydrateFallback() {
  return <output>Loading test route...</output>;
}

const testRoutes: RouteObject[] = [
  {
    path: '/characters',
    loader: () => mockCharactersResult,
    HydrateFallback: TestHydrateFallback,
    element: <CharactersLayout />,
    children: [
      {
        path: ':id',
        loader: characterDetailsLoader,
        HydrateFallback: TestHydrateFallback,
        element: <CharacterDetails />,
        errorElement: <CharacterDetailsError />,
      },
    ],
  },
];

function renderCharacterRoute(initialEntry: string) {
  const router = createMemoryRouter(testRoutes, {
    initialEntries: [initialEntry],
  });

  render(<RouterProvider router={router} />);

  return router;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Character details route', () => {
  it('shows character not found when API responds with 404', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Character not found' }, 404));

    renderCharacterRoute('/characters/999999?page=1');

    expect(
      await screen.findByRole('heading', {
        name: 'Character not found',
      }),
    ).toBeInTheDocument();

    // The parent list remains visible.
    expect(
      screen.getByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: 'Close',
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: 'Retry',
      }),
    ).not.toBeInTheDocument();
  });

  it('allows retry after a server error', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse({ error: 'Internal Server Error' }, 500))
      .mockResolvedValueOnce(createResponse(mockCharacter));

    renderCharacterRoute('/characters/5?page=1');

    expect(
      await screen.findByRole('heading', {
        name: 'Unable to load character',
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Retry',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('renders character data returned by the loader', async () => {
    fetchMock.mockResolvedValue(createResponse(mockCharacter));

    renderCharacterRoute('/characters/5?page=1');

    expect(
      await screen.findByRole('heading', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    const image = document.querySelector('.character-details__image');

    expect(image).toHaveAttribute('src', mockCharacter.image);
    expect(image).toHaveAttribute('alt', '');

    expect(screen.getByText('Alive')).toBeInTheDocument();
    expect(screen.getByText('Human')).toBeInTheDocument();
  });

  it('shows loading placeholder while character loader is pending', async () => {
    const pendingResponse = createDeferred<Response>();

    fetchMock.mockReturnValue(pendingResponse.promise);

    renderCharacterRoute('/characters?page=1');

    fireEvent.click(
      await screen.findByRole('link', {
        name: 'Rick Sanchez',
      }),
    );

    expect(await screen.findByText('Loading character...')).toBeInTheDocument();

    // The original list remains visible.
    expect(
      screen.getByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    await act(async () => {
      pendingResponse.resolve(createResponse(mockCharacter));
      await pendingResponse.promise;
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    expect(screen.queryByText('Loading character...')).not.toBeInTheDocument();
  });

  it('does not reload characters list when retrying character details', async () => {
    let detailsRequestCount = 0;

    fetchMock.mockImplementation((input) => {
      const pathname = new URL(String(input)).pathname;

      if (pathname === '/api/character/5') {
        detailsRequestCount += 1;

        return Promise.resolve(
          detailsRequestCount === 1
            ? createResponse({ error: 'Internal Server Error' }, 500)
            : createResponse(mockCharacter),
        );
      }

      return Promise.resolve(createResponse(mockCharactersResponse));
    });

    const router = createMemoryRouter(routes, {
      initialEntries: ['/characters/5?page=1'],
    });

    render(<RouterProvider router={router} />);

    // First request fails and displays the error boundary.
    expect(
      await screen.findByRole('heading', {
        name: 'Unable to load character',
      }),
    ).toBeInTheDocument();

    // Parent list is still available.
    expect(
      screen.getByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Retry',
      }),
    );

    // Retry successfully loads character details.
    expect(
      await screen.findByRole('heading', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    const requestedPaths = fetchMock.mock.calls.map(([input]) => new URL(String(input)).pathname);

    const listRequests = requestedPaths.filter((path) => path === '/api/character');

    const detailsRequests = requestedPaths.filter((path) => path === '/api/character/5');

    expect(listRequests).toHaveLength(1);
    expect(detailsRequests).toHaveLength(2);

    // The parent list is still visible after Retry.
    expect(
      screen.getByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();
  });
});
