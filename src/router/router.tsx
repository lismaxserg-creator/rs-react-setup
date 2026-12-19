import { createBrowserRouter, Navigate, type ShouldRevalidateFunctionArgs } from 'react-router';

import { AppLayout } from '../layouts/AppLayout';
import { CharactersLayout } from '../layouts/CharactersLayout';
import { CharacterDetails } from '../components/CharacterDetails';
import { AboutPage } from '../pages/AboutPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { charactersLoader } from './charactersLoader';
import { characterDetailsLoader } from './characterDetailsLoader';
import { CharacterDetailsError } from '../components/CharacterDetailsError';
import { CharactersError } from '../components/CharactersError';

function CharactersHydrateFallback() {
  return <output>Loading characters...</output>;
}

function shouldRevalidateCharacters({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs): boolean {
  const currentPage = currentUrl.searchParams.get('page');
  const nextPage = nextUrl.searchParams.get('page');

  const currentSearch = currentUrl.searchParams.get('search') ?? '';
  const nextSearch = nextUrl.searchParams.get('search') ?? '';

  const listParamsChanged = currentPage !== nextPage || currentSearch !== nextSearch;

  if (!listParamsChanged) {
    return false;
  }

  return defaultShouldRevalidate;
}

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/characters" replace />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'characters',
        loader: charactersLoader,
        HydrateFallback: CharactersHydrateFallback,
        shouldRevalidate: shouldRevalidateCharacters,
        element: <CharactersLayout />,
        errorElement: <CharactersError />,
        children: [
          {
            path: ':id',
            loader: characterDetailsLoader,
            element: <CharacterDetails />,
            errorElement: <CharacterDetailsError />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];

export const createAppRouter = () =>
  createBrowserRouter(routes, {
    basename: import.meta.env.BASE_URL,
  });
