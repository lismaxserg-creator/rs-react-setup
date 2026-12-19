import { cleanup, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter, Outlet, useLocation, type RouteObject } from 'react-router';

import { RouterProvider } from 'react-router/dom';

import { charactersLoader } from './charactersLoader';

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
      id: 5,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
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

function LocationProbe() {
  const location = useLocation();

  return <output>{`${location.pathname}${location.search}`}</output>;
}

const testRoutes: RouteObject[] = [
  {
    path: '/characters',
    loader: charactersLoader,
    element: <Outlet />,
    children: [
      {
        path: ':id',
        element: <p>Character details</p>,
      },
    ],
  },
];

async function renderAt(initialEntry: string) {
  const router = createMemoryRouter(testRoutes, {
    initialEntries: [initialEntry],
  });

  render(<RouterProvider router={router} />);

  await waitFor(() => {
    expect(router.state.initialized).toBe(true);
    expect(router.state.navigation.state).toBe('idle');
  });

  return router;
}

function getRequestedUrl(): URL {
  const [input] = fetchMock.mock.calls[0]!;

  return new URL(String(input));
}

beforeEach(() => {
  fetchMock.mockReset();

  fetchMock.mockImplementation(() => Promise.resolve(createResponse(mockCharactersResponse)));

  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('charactersLoader', () => {
  it('redirects to page=1 without duplicating the basename', async () => {
    const basename = '/rs-react-setup/routing/';

    vi.stubEnv('BASE_URL', basename);

    const router = createMemoryRouter(
      [
        {
          path: '/characters',
          loader: charactersLoader,
          element: <LocationProbe />,
        },
      ],
      {
        basename,
        initialEntries: [`${basename}characters`],
      },
    );

    render(<RouterProvider router={router} />);

    expect(await screen.findByText('/characters?page=1')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('redirects to page=1 when page parameter is missing', async () => {
    const router = await renderAt('/characters');

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const url = getRequestedUrl();

    expect(url.searchParams.get('page')).toBe('1');
  });

  it('redirects to page=1 when page parameter is invalid', async () => {
    const router = await renderAt('/characters?page=abc&search=rick');

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1&search=rick');

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const url = getRequestedUrl();

    expect(url.searchParams.get('page')).toBe('1');
    expect(url.searchParams.get('name')).toBe('rick');
  });

  it('preserves nested pathname and search when page parameter is missing', async () => {
    const router = await renderAt('/characters/5?search=rick');

    expect(router.state.location.pathname).toBe('/characters/5');

    const finalUrl = new URL(
      router.state.location.pathname + router.state.location.search,
      'http://localhost',
    );

    expect(finalUrl.searchParams.get('page')).toBe('1');
    expect(finalUrl.searchParams.get('search')).toBe('rick');

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const requestedUrl = getRequestedUrl();

    expect(requestedUrl.searchParams.get('page')).toBe('1');
    expect(requestedUrl.searchParams.get('name')).toBe('rick');
  });

  it('does not redirect when page parameter is valid', async () => {
    const router = await renderAt('/characters?page=2&search=rick');

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=2&search=rick');

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const url = getRequestedUrl();

    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('name')).toBe('rick');
  });
});
