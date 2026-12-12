import type { Units, Weather } from '../../types/weather.types';

export type SavedLocationStatus = 'idle' | 'loading' | 'success' | 'error';

export type SavedLocation = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: SavedLocationStatus;
  error?: string;
};

export type AddLocationInput = Omit<SavedLocation, 'id' | 'status' | 'error' | 'weather'> & {
  weather: NonNullable<SavedLocation['weather']>;
};

export type AddLocationPayload = AddLocationInput & {
  id: string;
};

export type SavedLocationsAction =
  | {
      type: 'ADD_LOCATION';
      payload: AddLocationPayload;
    }
  | {
      type: 'REMOVE_LOCATION';
      payload: string;
    }
  | {
      type: 'FETCH_START';
      payload: string;
    }
  | {
      type: 'FETCH_SUCCESS';
      payload: {
        id: string;
        weather: Weather;
      };
    }
  | {
      type: 'FETCH_ERROR';
      payload: {
        id: string;
        error: string;
      };
    };
