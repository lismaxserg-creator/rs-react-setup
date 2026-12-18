import {
  Link,
  Outlet,
  useLocation,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';

import type { charactersLoader } from '../router/charactersLoader';

import { Pagination } from '../components/Pagination';
import { createCharactersPageDestination } from '../utils/charactersPageUrl';

import './CharactersLayout.css';

function LoadingCharacters() {
  return (
    <output className="characters-layout__loading" aria-live="polite">
      Loading characters...
    </output>
  );
}

export function CharactersLayout() {
  const result = useLoaderData<typeof charactersLoader>();
  const location = useLocation();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const isLoadingCharacters =
    navigation.state === 'loading' && navigation.location?.pathname === '/characters';

  return (
    <section className="characters-layout" aria-busy={isLoadingCharacters}>
      <h1 className="characters-layout__title">Characters</h1>
      {isLoadingCharacters && <LoadingCharacters />}
      {result.kind === 'success' ? (
        <>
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
          <Pagination info={result.data.info} />
        </>
      ) : result.reason === 'no-results' ? (
        <p className="characters-layout__empty-state">No characters found</p>
      ) : (
        <div className="characters-layout__empty-state">
          <p>Page not found</p>
          <Link
            to={createCharactersPageDestination(searchParams, 1)}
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
