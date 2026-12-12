import { useCallback, useState, type FormEvent } from 'react';
import type { AddLocationInput } from '../saved-locations/savedLocations.types';
import type { Units } from '../../types/weather.types';
import { SearchResult } from './SearchResult';
import { UnitsSelector } from './UnitsSelector';
import { useWeatherSearch } from './useWeatherSearch';

type WeatherSearchProps = {
  onAddLocation: (location: AddLocationInput) => boolean;
};

function useAddLocationFeedback(onAddLocation: WeatherSearchProps['onAddLocation']) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAddLocation = useCallback(
    (location: AddLocationInput): void => {
      const wasAdded = onAddLocation(location);

      setFeedback(
        wasAdded
          ? `${location.name} was added to saved locations.`
          : `${location.name} is already in your saved locations.`,
      );
    },
    [onAddLocation],
  );

  const clearFeedback = useCallback((): void => {
    setFeedback(null);
  }, []);

  return { feedback, handleAddLocation, clearFeedback };
}

export function WeatherSearch({ onAddLocation }: WeatherSearchProps) {
  const [searchText, setSearchText] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const searchState = useWeatherSearch();
  const { search } = searchState;
  const { feedback, handleAddLocation, clearFeedback } = useAddLocationFeedback(onAddLocation);

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    clearFeedback();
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

      <SearchResult state={searchState} onAddLocation={handleAddLocation} addFeedback={feedback} />
    </>
  );
}
