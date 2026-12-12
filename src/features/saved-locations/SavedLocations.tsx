import type { Weather } from '../../types/weather.types';

import { SavedLocationCard } from './SavedLocationCard';
import type { SavedLocation } from './savedLocations.types';

type SavedLocationsProps = {
  locations: SavedLocation[];
  onRemoveLocation: (id: string) => void;
  onRefetchLocation: (id: string) => void;
  onFetchSuccess: (id: string, weather: Weather) => void;
  onFetchError: (id: string, error: string) => void;
};

export function SavedLocations({
  locations,
  onRemoveLocation,
  onRefetchLocation,
  onFetchSuccess,
  onFetchError,
}: SavedLocationsProps) {
  return (
    <section className="saved-locations" aria-labelledby="saved-locations-title">
      <h2 id="saved-locations-title">Saved locations</h2>

      {locations.length === 0 ? (
        <p>No saved locations yet. Search for a city and add it here.</p>
      ) : (
        <ul className="saved-locations-list" aria-labelledby="saved-locations-title">
          {locations.map((location) => (
            <li key={location.id}>
              <SavedLocationCard
                location={location}
                onRemove={onRemoveLocation}
                onRefetch={onRefetchLocation}
                onFetchSuccess={onFetchSuccess}
                onFetchError={onFetchError}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
