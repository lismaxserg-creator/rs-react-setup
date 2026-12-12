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

export type AddLocationPayload = Omit<SavedLocation, 'weather' | 'status' | 'error'> & {
  weather: Weather;
  status: 'success';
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
