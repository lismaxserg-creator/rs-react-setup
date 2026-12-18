import { Link, Outlet, useLocation, useLoaderData } from 'react-router';

import type { charactersLoader } from '../router/charactersLoader';

import './CharactersLayout.css';

export function CharactersLayout() {
  const result = useLoaderData<typeof charactersLoader>();
  const location = useLocation();

  const firstPageParams = new URLSearchParams(location.search);
  firstPageParams.set('page', '1');

  const firstPageSearch = `?${firstPageParams.toString()}`;

  return (
    <section className="characters-layout">
      <h1 className="characters-layout__title">Characters</h1>

      {result.kind === 'success' ? (
        <ul className="characters-layout__list">
          {result.data.results.map((character) => (
            <li key={character.id}>
              <Link
                to={{
                  pathname: `/characters/${character.id}`,
                  search: location.search,
                }}
                className="characters-layout__link"
              >
                {character.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : result.reason === 'no-results' ? (
        <p className="characters-layout__empty-state">No characters found</p>
      ) : (
        <div className="characters-layout__empty-state">
          <p>Page not found</p>
          <Link
            to={{
              pathname: '/characters',
              search: firstPageSearch,
            }}
            className="characters-layout__link"
          >
            Go to first page
          </Link>
        </div>
      )}

      <Outlet />
    </section>
  );
}
