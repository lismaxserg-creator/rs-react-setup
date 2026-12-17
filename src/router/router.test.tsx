import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { routes } from './router';

const fetchMock = vi.fn<typeof fetch>();

const mockCharactersResponse = {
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

function createResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

beforeEach(() => {
  fetchMock.mockReset();

  fetchMock.mockImplementation(() => Promise.resolve(createResponse(mockCharactersResponse)));

  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Application routes', () => {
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
        name: 'Character 1',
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
});
