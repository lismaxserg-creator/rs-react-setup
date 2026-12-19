import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { routes } from './router';

import type { CharactersResponse } from '../api/types';

const fetchMock = vi.fn<typeof fetch>();

const mockCharacterResponse = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
};

const mockCharactersResponse: CharactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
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
};

function createResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    statusText: status === 500 ? 'Internal Server Error' : status === 404 ? 'Not Found' : 'OK',
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

beforeEach(() => {
  fetchMock.mockReset();

  fetchMock.mockImplementation((input) => {
    const pathname = new URL(String(input)).pathname;

    const body = /\/api\/character\/\d+$/u.test(pathname)
      ? mockCharacterResponse
      : mockCharactersResponse;

    return Promise.resolve(createResponse(body));
  });

  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Application routes', () => {
  it('redirects the GitHub Pages root without duplicating the basename', async () => {
    const basename = '/rs-react-setup/routing/';

    vi.stubEnv('BASE_URL', basename);

    const router = createMemoryRouter(routes, {
      basename,
      initialEntries: [basename],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {
        name: 'Characters',
      }),
    ).toBeVisible();

    expect(
      await screen.findByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeVisible();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('redirects the root route to the characters page', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/'],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {
        name: 'Characters',
      }),
    ).toBeVisible();

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
      expect(router.state.location.search).toBe('?page=1');
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('preserves query parameters when opening and closing character details', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/characters?page=2&search=rick'],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole('heading', {
        name: 'Characters',
      }),
    ).toBeVisible();

    fireEvent.click(
      screen.getByRole('link', {
        name: 'Rick Sanchez',
      }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters/1');
    });

    expect(router.state.location.search).toBe('?page=2&search=rick');

    fireEvent.click(
      screen.getByRole('link', {
        name: /close/iu,
      }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
    });

    expect(router.state.location.search).toBe('?page=2&search=rick');
  });

  it('retries the characters loader after a server error', async () => {
    fetchMock.mockReset();

    fetchMock
      .mockResolvedValueOnce(createResponse({ error: 'Internal Server Error' }, 500))
      .mockResolvedValueOnce(createResponse(mockCharactersResponse));

    const router = createMemoryRouter(routes, {
      initialEntries: ['/characters?page=1'],
    });

    render(<RouterProvider router={router} />);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(router.state.errors).not.toBeNull();
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Unable to load characters',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('The request failed with status 500. Please try again.'),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Retry',
      }),
    );

    expect(
      await screen.findByRole('link', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows a network error message when the request fails', async () => {
    fetchMock.mockReset();
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const router = createMemoryRouter(routes, {
      initialEntries: ['/characters?page=1'],
    });

    render(<RouterProvider router={router} />);

    expect(
      await screen.findByText('Check your internet connection and try again.'),
    ).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
