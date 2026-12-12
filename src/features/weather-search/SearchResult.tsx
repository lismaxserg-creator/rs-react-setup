import { celsiusToFahrenheit } from '../../utils/temperature';
import type { SearchState } from './useWeatherSearch';

type SearchResultProps = {
  state: SearchState;
};

export function SearchResult({ state }: SearchResultProps) {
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

          <p>
            {(state.result.units === 'imperial'
              ? celsiusToFahrenheit(state.result.weather.tempC)
              : state.result.weather.tempC
            ).toFixed(1)}{' '}
            {state.result.units === 'imperial' ? '°F' : '°C'}
          </p>

          <p>Weather code: {state.result.weather.code}</p>
        </article>
      )}
    </section>
  );
}
