import { SavedLocations } from '../features/saved-locations/SavedLocations';
import { useSavedLocations } from '../features/saved-locations/useSavedLocations';
import { WeatherSearch } from '../features/weather-search/WeatherSearch';

export function App() {
  const { locations, addLocation, removeLocation, refetchLocation, onFetchSuccess, onFetchError } =
    useSavedLocations();

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <div className="dashboard-layout">
        <WeatherSearch onAddLocation={addLocation} />
        <SavedLocations
          locations={locations}
          onRemoveLocation={removeLocation}
          onRefetchLocation={refetchLocation}
          onFetchSuccess={onFetchSuccess}
          onFetchError={onFetchError}
        />
      </div>
    </main>
  );
}
