import { useCallback, useEffect, useReducer, type Dispatch } from 'react';

import { useLocalStorage } from '../../hooks/useLocalStorage';
import type { Weather } from '../../types/weather.types';

import { isSavedLocations } from './savedLocations.guard';
import { savedLocationsReducer } from './savedLocations.reducer';
import type { AddLocationInput, SavedLocation, SavedLocationsAction } from './savedLocations.types';

const STORAGE_KEY = 'saved-locations';

const EMPTY_LOCATIONS: SavedLocation[] = [];

const normalizeSavedLocations = (locations: SavedLocation[]): SavedLocation[] =>
  locations.map((location) =>
    location.status === 'loading' ? { ...location, status: 'idle' } : location,
  );

export interface UseSavedLocationsReturn {
  locations: SavedLocation[];
  addLocation: (location: AddLocationInput) => boolean;
  removeLocation: (id: string) => void;
  refetchLocation: (id: string) => void;
  onFetchSuccess: (id: string, weather: Weather) => void;
  onFetchError: (id: string, error: string) => void;
}

const useCollectionActions = (
  locations: SavedLocation[],
  dispatch: Dispatch<SavedLocationsAction>,
) => {
  const addLocation = useCallback(
    (location: AddLocationInput): boolean => {
      const alreadyExists = locations.some(
        (savedLocation) =>
          savedLocation.latitude === location.latitude &&
          savedLocation.longitude === location.longitude,
      );

      if (alreadyExists) {
        return false;
      }

      dispatch({
        type: 'ADD_LOCATION',
        payload: {
          ...location,
          id: crypto.randomUUID(),
        },
      });

      return true;
    },
    [dispatch, locations],
  );

  const removeLocation = useCallback(
    (id: string): void => {
      dispatch({
        type: 'REMOVE_LOCATION',
        payload: id,
      });
    },
    [dispatch],
  );

  return { addLocation, removeLocation };
};

const useFetchActions = (dispatch: Dispatch<SavedLocationsAction>) => {
  const refetchLocation = useCallback(
    (id: string): void => {
      dispatch({
        type: 'FETCH_START',
        payload: id,
      });
    },
    [dispatch],
  );

  const onFetchSuccess = useCallback(
    (id: string, weather: Weather): void => {
      dispatch({
        type: 'FETCH_SUCCESS',
        payload: { id, weather },
      });
    },
    [dispatch],
  );

  const onFetchError = useCallback(
    (id: string, error: string): void => {
      dispatch({
        type: 'FETCH_ERROR',
        payload: { id, error },
      });
    },
    [dispatch],
  );

  return { refetchLocation, onFetchSuccess, onFetchError };
};

export const useSavedLocations = (): UseSavedLocationsReturn => {
  const { initialValue, save } = useLocalStorage(STORAGE_KEY, EMPTY_LOCATIONS, isSavedLocations);

  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    initialValue,
    normalizeSavedLocations,
  );

  useEffect(() => {
    save(locations);
  }, [locations, save]);

  const collectionActions = useCollectionActions(locations, dispatch);
  const fetchActions = useFetchActions(dispatch);

  return {
    locations,
    ...collectionActions,
    ...fetchActions,
  };
};
