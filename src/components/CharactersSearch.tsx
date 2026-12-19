import { useState } from 'react';
import { Form, useLocation, useSearchParams } from 'react-router';

import './CharactersSearch.css';

function CharactersSearchForm() {
  const [searchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') ?? '';

  const [search, setSearch] = useState(initialSearch);

  const preservedParams = Array.from(searchParams.entries()).filter(
    ([name]) => name !== 'page' && name !== 'search',
  );

  return (
    <search aria-label="Character search">
      <Form method="get" action="/characters" className="characters-search">
        <input type="hidden" name="page" value="1" />

        {preservedParams.map(([name, value], index) => (
          <input key={`${name}-${index}`} type="hidden" name={name} value={value} />
        ))}

        <label htmlFor="characters-search-input" className="characters-search__label">
          Search characters
        </label>

        <input
          id="characters-search-input"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          placeholder="Enter character name..."
          className="characters-search__input"
        />

        {search.trim() && <input type="hidden" name="search" value={search.trim()} />}

        <button type="submit" className="characters-search__button">
          Search
        </button>
      </Form>
    </search>
  );
}

export function CharactersSearch() {
  const location = useLocation();

  return <CharactersSearchForm key={location.search} />;
}
