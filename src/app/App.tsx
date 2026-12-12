import { useSavedLocations } from '../features/saved-locations/useSavedLocations';
import { WeatherSearch } from '../features/weather-search/WeatherSearch';

export function App() {
  const { addLocation } = useSavedLocations();

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <div className="dashboard-layout">
        <WeatherSearch onAddLocation={addLocation} />
      </div>
    </main>
  );
}
