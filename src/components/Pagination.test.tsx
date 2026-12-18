import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { Pagination } from './Pagination';

import type { CharactersPageInfo } from '../api/types';

function createPageInfo(overrides: Partial<CharactersPageInfo> = {}): CharactersPageInfo {
  return {
    count: 826,
    pages: 42,
    next: 'https://rickandmortyapi.com/api/character?page=3',
    prev: 'https://rickandmortyapi.com/api/character?page=1',
    ...overrides,
  };
}

function renderPagination(initialEntry: string, info: CharactersPageInfo = createPageInfo()) {
  const router = createMemoryRouter(
    [
      {
        path: '/characters',
        element: <Pagination info={info} />,
      },
      {
        path: '/characters/:id',
        element: <Pagination info={info} />,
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

describe('Pagination', () => {
  it('disables previous navigation on the first page', async () => {
    renderPagination(
      '/characters?page=1&search=rick',
      createPageInfo({
        prev: null,
      }),
    );

    expect(await screen.findByText('Page 1 of 42')).toBeInTheDocument();

    expect(screen.getByText('Previous')).toHaveAttribute('aria-disabled', 'true');

    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('renders both navigation links on a middle page', async () => {
    renderPagination('/characters?page=2&search=rick');

    expect(await screen.findByText('Page 2 of 42')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Previous' })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('disables next navigation on the last page', async () => {
    renderPagination(
      '/characters?page=42&search=rick',
      createPageInfo({
        next: null,
      }),
    );

    expect(await screen.findByText('Page 42 of 42')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Previous' })).toBeInTheDocument();

    expect(screen.getByText('Next')).toHaveAttribute('aria-disabled', 'true');

    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('navigates to the next page and preserves search parameters', async () => {
    const router = renderPagination('/characters?page=2&search=rick&sort=name');

    fireEvent.click(
      await screen.findByRole('link', {
        name: 'Next',
      }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');

      expect(router.state.location.search).toBe('?page=3&search=rick&sort=name');
    });
  });

  it('closes character details when changing pages', async () => {
    const router = renderPagination('/characters/5?page=1&search=rick');

    fireEvent.click(
      await screen.findByRole('link', {
        name: 'Next',
      }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');

      expect(router.state.location.search).toBe('?page=2&search=rick');
    });
  });
});
