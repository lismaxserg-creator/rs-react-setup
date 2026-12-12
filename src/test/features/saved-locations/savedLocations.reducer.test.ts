import type {
  AddLocationPayload,
  SavedLocation,
} from '../../../features/saved-locations/savedLocations.types';
import { savedLocationsReducer } from '../../../features/saved-locations/savedLocations.reducer';

function makeLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'location-1',
    name: 'Warsaw',
    latitude: 52.2297,
    longitude: 21.0122,
    units: 'metric',
    weather: {
      tempC: 20,
      code: 0,
      fetchedAt: 1234567890,
    },
    status: 'success',
    ...overrides,
  };
}

function makeAddLocationPayload(overrides: Partial<AddLocationPayload> = {}): AddLocationPayload {
  return {
    id: 'location-1',
    name: 'Warsaw',
    latitude: 52.2297,
    longitude: 21.0122,
    units: 'metric',
    weather: {
      tempC: 20,
      code: 0,
      fetchedAt: 1234567890,
    },
    ...overrides,
  };
}

describe('savedLocationsReducer', () => {
  it('adds a new location with status "success"', () => {
    const state: SavedLocation[] = [];
    const payload = makeAddLocationPayload();

    const result = savedLocationsReducer(state, {
      type: 'ADD_LOCATION',
      payload,
    });

    expect(result).toEqual([
      {
        ...payload,
        status: 'success',
      },
    ]);
  });

  it('appends to existing locations', () => {
    const existing = makeLocation();
    const state = [existing];

    const payload = makeAddLocationPayload({
      id: 'location-2',
      name: 'Krakow',
      latitude: 50.0614,
      longitude: 19.9372,
    });

    const result = savedLocationsReducer(state, {
      type: 'ADD_LOCATION',
      payload,
    });

    expect(result).toHaveLength(2);
    expect(result[0]).toBe(existing);
    expect(result[1]).toEqual({
      ...payload,
      status: 'success',
    });
  });

  it('does not add a location with the same coordinates', () => {
    const existing = makeLocation();
    const state = [existing];

    const payload = makeAddLocationPayload({
      id: 'location-duplicate',
      name: 'Duplicate Warsaw',
      latitude: existing.latitude,
      longitude: existing.longitude,
    });

    const result = savedLocationsReducer(state, {
      type: 'ADD_LOCATION',
      payload,
    });

    expect(result).toBe(state);
  });

  it('removes a location by id', () => {
    const a = makeLocation({ id: 'a' });
    const b = makeLocation({ id: 'b' });
    const c = makeLocation({ id: 'c' });
    const state = [a, b, c];

    const result = savedLocationsReducer(state, {
      type: 'REMOVE_LOCATION',
      payload: 'b',
    });

    expect(result).toEqual([a, c]);
    expect(result).not.toBe(state);
  });

  it('sets status to loading, clears error and preserves weather', () => {
    const location = makeLocation({
      status: 'error',
      error: 'boom',
    });
    const state = [location];

    const result = savedLocationsReducer(state, {
      type: 'FETCH_START',
      payload: location.id,
    });

    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBeUndefined();
    expect(result[0]).not.toHaveProperty('error');
    expect(result[0].weather).toEqual(location.weather);

    // The original state must remain unchanged.
    expect(state[0]).toEqual(location);
    expect(result).not.toBe(state);
  });

  it('updates weather, sets status to success and clears error', () => {
    const location = makeLocation({
      status: 'loading',
      error: 'old error',
    });
    const state = [location];

    const weather = {
      tempC: 25,
      code: 1,
      fetchedAt: 999,
    };

    const result = savedLocationsReducer(state, {
      type: 'FETCH_SUCCESS',
      payload: {
        id: location.id,
        weather,
      },
    });

    expect(result[0]).toMatchObject({
      weather,
      status: 'success',
    });

    expect(result[0]).not.toHaveProperty('error');

    // The original location must not be modified.
    expect(state[0]).toEqual(location);
    expect(result).not.toBe(state);
  });

  it('sets status to error, stores error message and preserves weather', () => {
    const location = makeLocation({
      status: 'loading',
    });
    const state = [location];

    const result = savedLocationsReducer(state, {
      type: 'FETCH_ERROR',
      payload: {
        id: location.id,
        error: 'network',
      },
    });

    expect(result[0].status).toBe('error');
    expect(result[0].error).toBe('network');
    expect(result[0].weather).toEqual(location.weather);

    // The original location must not be modified.
    expect(state[0]).toEqual(location);
    expect(result).not.toBe(state);
  });

  it('returns the same state reference if location id is not found', () => {
    const state = [makeLocation({ id: 'a' })];

    const result = savedLocationsReducer(state, {
      type: 'FETCH_SUCCESS',
      payload: {
        id: 'missing',
        weather: {
          tempC: 25,
          code: 1,
          fetchedAt: 999,
        },
      },
    });

    expect(result).toBe(state);
  });

  it('returns the same state when removing a location with a missing id', () => {
    const state = [makeLocation()];

    const result = savedLocationsReducer(state, {
      type: 'REMOVE_LOCATION',
      payload: 'missing-id',
    });

    expect(result).toBe(state);
  });
});
