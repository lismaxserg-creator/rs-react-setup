import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { fetchCurrentWeather, geocodeCity, type GeocodedCity } from '../../services/weatherApi';
import type { Units, Weather } from '../../types/weather.types';
import { getWeatherErrorMessage } from '../../utils/weatherError';
import { isAbortError } from '../../utils/isAbortError';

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
      error: getWeatherErrorMessage(error),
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
