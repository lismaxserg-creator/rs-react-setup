import type {
  AddLocationPayload,
  SavedLocation,
  SavedLocationsAction,
} from './savedLocations.types';

function addLocation(state: SavedLocation[], payload: AddLocationPayload): SavedLocation[] {
  const location: SavedLocation = {
    ...payload,
    status: 'success',
  };

  const alreadyExists = state.some(
    (item) => item.latitude === location.latitude && item.longitude === location.longitude,
  );

  return alreadyExists ? state : [...state, location];
}

function removeLocation(state: SavedLocation[], id: string): SavedLocation[] {
  if (!state.some((location) => location.id === id)) {
    return state;
  }

  return state.filter((location) => location.id !== id);
}

function updateLocation(
  state: SavedLocation[],
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): SavedLocation[] {
  if (!state.some((location) => location.id === id)) {
    return state;
  }

  return state.map((location) => (location.id === id ? update(location) : location));
}

function clearError(location: SavedLocation): SavedLocation {
  const updatedLocation = { ...location };
  delete updatedLocation.error;

  return updatedLocation;
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION':
      return addLocation(state, action.payload);

    case 'REMOVE_LOCATION':
      return removeLocation(state, action.payload);

    case 'FETCH_START':
      return updateLocation(state, action.payload, (location) => ({
        ...clearError(location),
        status: 'loading',
      }));

    case 'FETCH_SUCCESS':
      return updateLocation(state, action.payload.id, (location) => ({
        ...clearError(location),
        weather: action.payload.weather,
        status: 'success',
      }));

    case 'FETCH_ERROR':
      return updateLocation(state, action.payload.id, (location) => ({
        ...location,
        status: 'error',
        error: action.payload.error,
      }));
  }
}
