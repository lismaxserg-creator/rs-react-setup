import {
  Link,
  Outlet,
  useLoaderData,
  useLocation,
  useNavigation,
  useSearchParams,
} from 'react-router';

import type { charactersLoader } from '../router/charactersLoader';

import { CharactersSearch } from '../components/CharactersSearch';
import { Pagination } from '../components/Pagination';
import { createCharactersPageDestination } from '../utils/charactersPageUrl';
import { stripBasePath } from '../utils/stripBasePath';

import './CharactersLayout.css';

function CharacterDetailsFallback() {
  return (
    <aside className="character-details" aria-label="Character details" aria-busy="true">
      <output className="character-details__loading" aria-live="polite">
        Loading character...
      </output>
    </aside>
  );
}

function CharactersHeader({ isLoading }: { isLoading: boolean }) {
  return (
    <header className="characters-layout__header">
      <h1 className="characters-layout__title">Characters</h1>

      <output className="characters-layout__loading" aria-live="polite">
        {isLoading ? 'Loading characters...' : ''}
      </output>
    </header>
  );
}

function CharactersContent() {
  const result = useLoaderData<typeof charactersLoader>();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  if (result.kind === 'success') {
    return (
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
    );
  }

  if (result.reason === 'no-results') {
    return <p className="characters-layout__empty-state">No characters found</p>;
  }

  return (
    <div className="characters-layout__empty-state">
      <p>Page not found</p>

      <Link
        to={createCharactersPageDestination(searchParams, 1)}
        className="characters-layout__link"
      >
        Go to first page
      </Link>
    </div>
  );
}

export function CharactersLayout() {
  const navigation = useNavigation();
  const location = useLocation();

  const navigationPathname = navigation.location
    ? stripBasePath(navigation.location.pathname)
    : undefined;

  const isLoadingCharacters =
    navigation.state === 'loading' && navigationPathname === '/characters';

  const isLoadingCharacter =
    navigation.state === 'loading' &&
    navigationPathname !== undefined &&
    /^\/characters\/[^/]+$/u.test(navigationPathname) &&
    navigationPathname !== location.pathname;

  return (
    <section className="characters-layout" aria-busy={isLoadingCharacters}>
      <CharactersHeader isLoading={isLoadingCharacters} />

      <section className="characters-layout__main" aria-label="Character search and results">
        <CharactersSearch />
        <CharactersContent />
      </section>

      {isLoadingCharacter ? <CharacterDetailsFallback /> : <Outlet />}
    </section>
  );
}
