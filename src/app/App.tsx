import { useState } from 'react';

import { ErrorBoundary } from '../components/ErrorBoundary';
import { ErrorBoundaryTest } from '../features/error-boundary/ErrorBoundaryTest';
import { SavedLocations } from '../features/saved-locations/SavedLocations';
import { useSavedLocations } from '../features/saved-locations/useSavedLocations';
import { WeatherSearch } from '../features/weather-search/WeatherSearch';

export function App() {
  const [shouldThrowError, setShouldThrowError] = useState(false);
  const { locations, addLocation, removeLocation, refetchLocation, onFetchSuccess, onFetchError } =
    useSavedLocations();

  const handleErrorReset = (): void => setShouldThrowError(false);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <button type="button" onClick={() => setShouldThrowError(true)}>
        Trigger test error
      </button>

      <ErrorBoundary onReset={handleErrorReset}>
        <ErrorBoundaryTest shouldThrowError={shouldThrowError} />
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
      </ErrorBoundary>
    </main>
  );
}
