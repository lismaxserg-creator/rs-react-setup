import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './router';

describe('Application routes', () => {
  it('redirects the root route to the characters page', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/'],
    });

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('heading', { name: 'Characters' })).toBeInTheDocument();

    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');
  });

  it('preserves query parameters when opening and closing character details', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/characters?page=2&search=rick'],
    });

    render(<RouterProvider router={router} />);

    fireEvent.click(screen.getByRole('link', { name: 'Character 1' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters/1');
    });

    expect(router.state.location.search).toBe('?page=2&search=rick');

    fireEvent.click(screen.getByRole('link', { name: /close/iu }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters');
    });

    expect(router.state.location.search).toBe('?page=2&search=rick');
  });
});
