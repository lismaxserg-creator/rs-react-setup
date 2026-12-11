import { WeatherSearch } from '../features/weather-search/WeatherSearch';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  return (
    <main>
      <h1>Weather Dashboard</h1>
      <div className="dashboard-layout">
        <WeatherSearch />

        <section className="results-area" aria-labelledby="results-title">
          <h2 id="results-title">Weather results</h2>
          <p>Search for a city to see its current weather.</p>
        </section>
      </div>
    </main>
  );
}
