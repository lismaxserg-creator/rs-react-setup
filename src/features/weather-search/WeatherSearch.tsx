import { useState, type FormEvent } from 'react';
import type { Units } from '../../types/weather.types';
import { SearchResult } from './SearchResult';
import { UnitsSelector } from './UnitsSelector';
import { useWeatherSearch } from './useWeatherSearch';

export function WeatherSearch() {
  const [searchText, setSearchText] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const searchState = useWeatherSearch();
  const { search } = searchState;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    search(searchText, units);
  };

  return (
    <>
      <section className="search-area">
        <h2>Search weather</h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="city-search">City name</label>

          <input
            id="city-search"
            name="city"
            type="text"
            placeholder="Enter a city..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            required
          />

          <UnitsSelector units={units} onUnitsChange={setUnits} />

          <button type="submit">Search</button>
        </form>
      </section>

      <SearchResult state={searchState} />
    </>
  );
}
