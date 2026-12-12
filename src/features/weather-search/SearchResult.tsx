import type { AddLocationInput } from '../saved-locations/savedLocations.types';
import { formatTemperature } from '../../utils/temperature';
import type { SearchState } from './useWeatherSearch';

type SearchResultProps = {
  state: SearchState;
  onAddLocation: (location: AddLocationInput) => void;
  addFeedback: string | null;
};

export function SearchResult({ state, onAddLocation, addFeedback }: SearchResultProps) {
  return (
    <section
      className="results-area"
      aria-labelledby="results-title"
      aria-busy={state.status === 'loading'}
    >
      <h2 id="results-title">Weather results</h2>

      {state.status === 'idle' && <p>Search for a city to see its current weather.</p>}

      {state.status === 'loading' && <output>Loading weather...</output>}

      {state.status === 'error' && <p role="alert">{state.error}</p>}

      {state.status === 'success' && (
        <article>
          <h3>{state.result.name}</h3>

          <p>{formatTemperature(state.result.weather.tempC, state.result.units)}</p>

          <p>Weather code: {state.result.weather.code}</p>

          <button
            type="button"
            onClick={() =>
              onAddLocation({
                name: state.result.name,
                latitude: state.result.latitude,
                longitude: state.result.longitude,
                units: state.result.units,
                weather: state.result.weather,
              })
            }
          >
            Add to saved locations
          </button>

          {addFeedback && <output>{addFeedback}</output>}
        </article>
      )}
    </section>
  );
}
