import { createBrowserRouter, Navigate } from 'react-router';

import { AppLayout } from '../layouts/AppLayout';
import { CharactersLayout } from '../layouts/CharactersLayout';
import { CharacterDetails } from '../components/CharacterDetails';
import { AboutPage } from '../pages/AboutPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { charactersLoader } from './charactersLoader';

function CharactersHydrateFallback() {
  return <output>Loading characters...</output>;
}

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/characters?page=1" replace />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: 'characters',
        loader: charactersLoader,
        HydrateFallback: CharactersHydrateFallback,
        element: <CharactersLayout />,
        children: [
          {
            path: ':id',
            element: <CharacterDetails />,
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

export const createAppRouter = () => createBrowserRouter(routes);
