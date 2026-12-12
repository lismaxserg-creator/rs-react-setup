import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import {
  fetchCurrentWeather,
  geocodeCity,
  WeatherApiError,
  type GeocodedCity,
} from '../../services/weatherApi';
import type { Units, Weather } from '../../types/weather.types';

export type WeatherSearchResult = GeocodedCity & {
  units: Units;
  weather: Weather;
};

type SearchRequest = {
  city: string;
  units: Units;
};

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: WeatherSearchResult }
  | { status: 'error'; error: string };

const initialState: SearchState = {
  status: 'idle',
};

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof WeatherApiError) {
    switch (error.code) {
      case 'CITY_NOT_FOUND':
        return "We couldn't find that city. Check the spelling and try again.";

      case 'HTTP_ERROR':
        return "Couldn't load the weather. Please try again.";

      case 'INVALID_RESPONSE':
        return 'The weather service returned unexpected data.';
    }
  }

  return 'Something went wrong. Please try again.';
}

async function loadSearchResult(
  request: SearchRequest,
  signal: AbortSignal,
): Promise<WeatherSearchResult> {
  const city = await geocodeCity(request.city, signal);

  const weather = await fetchCurrentWeather(city.latitude, city.longitude, request.units, signal);

  return {
    ...city,
    units: request.units,
    weather,
  };
}

type SearchStateSetter = Dispatch<SetStateAction<SearchState>>;
type SearchRequestSetter = Dispatch<SetStateAction<SearchRequest | null>>;

function startSearch(
  city: string,
  units: Units,
  setSearchRequest: SearchRequestSetter,
  setState: SearchStateSetter,
): void {
  const normalizedCity = city.trim();

  if (!normalizedCity) {
    setSearchRequest(null);
    setState({
      status: 'error',
      error: 'Please enter a city name.',
    });
    return;
  }

  setState({ status: 'loading' });

  setSearchRequest({
    city: normalizedCity,
    units,
  });
}

async function executeSearch(
  request: SearchRequest,
  signal: AbortSignal,
  setState: SearchStateSetter,
): Promise<void> {
  try {
    const result = await loadSearchResult(request, signal);

    if (signal.aborted) {
      return;
    }

    setState({
      status: 'success',
      result,
    });
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) {
      return;
    }

    setState({
      status: 'error',
      error: getErrorMessage(error),
    });
  }
}

export function useWeatherSearch() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);

  const [state, setState] = useState<SearchState>(initialState);

  const search = (city: string, units: Units): void => {
    startSearch(city, units, setSearchRequest, setState);
  };

  useEffect(() => {
    if (!searchRequest) {
      return;
    }

    const controller = new AbortController();

    void executeSearch(searchRequest, controller.signal, setState);

    return () => controller.abort();
  }, [searchRequest]);

  return {
    ...state,
    search,
  };
}
