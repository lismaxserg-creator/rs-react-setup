import { useEffect } from 'react';

import { fetchCurrentWeather } from '../../services/weatherApi';
import type { Weather } from '../../types/weather.types';
import { isAbortError } from '../../utils/isAbortError';
import { formatTemperature } from '../../utils/temperature';
import { getWeatherErrorMessage } from '../../utils/weatherError';

import type { SavedLocation } from './savedLocations.types';

type SavedLocationCardProps = {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onFetchSuccess: (id: string, weather: Weather) => void;
  onFetchError: (id: string, error: string) => void;
};

async function refreshLocation(
  location: Pick<SavedLocation, 'id' | 'latitude' | 'longitude' | 'units'>,
  signal: AbortSignal,
  onFetchSuccess: SavedLocationCardProps['onFetchSuccess'],
  onFetchError: SavedLocationCardProps['onFetchError'],
): Promise<void> {
  try {
    const weather = await fetchCurrentWeather(
      location.latitude,
      location.longitude,
      location.units,
      signal,
    );

    if (!signal.aborted) {
      onFetchSuccess(location.id, weather);
    }
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) {
      return;
    }

    onFetchError(location.id, getWeatherErrorMessage(error));
  }
}

function useSavedLocationRefresh(
  location: SavedLocation,
  onFetchSuccess: SavedLocationCardProps['onFetchSuccess'],
  onFetchError: SavedLocationCardProps['onFetchError'],
): void {
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    const controller = new AbortController();
    void refreshLocation(
      { id, latitude, longitude, units },
      controller.signal,
      onFetchSuccess,
      onFetchError,
    );

    return () => controller.abort();
  }, [id, latitude, longitude, units, status, onFetchSuccess, onFetchError]);
}

export function SavedLocationCard({
  location,
  onRemove,
  onRefetch,
  onFetchSuccess,
  onFetchError,
}: SavedLocationCardProps) {
  useSavedLocationRefresh(location, onFetchSuccess, onFetchError);

  const isLoading = location.status === 'loading';

  const headingId = `saved-location-${location.id}`;

  return (
    <article className="saved-location-card" aria-labelledby={headingId} aria-busy={isLoading}>
      <h3 id={headingId}>{location.name}</h3>

      {location.weather ? (
        <p>{formatTemperature(location.weather.tempC, location.units)}</p>
      ) : (
        <p>Weather data is unavailable.</p>
      )}

      {isLoading && <output>Refreshing {location.name} weather...</output>}
      {location.status === 'error' && location.error && <p role="alert">{location.error}</p>}

      <div className="saved-location-actions">
        <button type="button" onClick={() => onRefetch(location.id)} disabled={isLoading}>
          Refresh {location.name} weather
        </button>
        <button type="button" onClick={() => onRemove(location.id)}>
          Remove {location.name}
        </button>
      </div>
    </article>
  );
}
