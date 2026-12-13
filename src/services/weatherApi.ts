import type { Units, Weather } from '../types/weather.types';
import { fahrenheitToCelsius } from '../utils/temperature';
import { isAbortError } from '../utils/isAbortError';

export type GeocodedCity = {
  name: string;
  latitude: number;
  longitude: number;
};

type GeocodingResponse = {
  results?: unknown[];
};

type ForecastResponse = {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
};

export type WeatherApiErrorCode =
  | 'HTTP_ERROR'
  | 'INVALID_RESPONSE'
  | 'CITY_NOT_FOUND'
  | 'NETWORK_ERROR';

export class WeatherApiError extends Error {
  public readonly code: WeatherApiErrorCode;
  public readonly status?: number;

  constructor(code: WeatherApiErrorCode, message: string, status?: number) {
    super(message);

    this.name = 'WeatherApiError';
    this.code = code;
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGeocodingResponse(value: unknown): value is GeocodingResponse {
  return isRecord(value) && (value.results === undefined || Array.isArray(value.results));
}

function isGeocodedCity(value: unknown): value is GeocodedCity {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number'
  );
}

function isForecastResponse(value: unknown): value is ForecastResponse {
  if (!isRecord(value) || !isRecord(value.current)) {
    return false;
  }

  return (
    typeof value.current.temperature_2m === 'number' &&
    typeof value.current.weather_code === 'number'
  );
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (error: unknown) {
    if (signal.aborted || isAbortError(error)) {
      throw error;
    }

    throw new WeatherApiError('NETWORK_ERROR', 'The weather request failed');
  }

  if (!response.ok) {
    throw new WeatherApiError('HTTP_ERROR', `HTTP error: ${response.status}`, response.status);
  }

  const data: unknown = await response.json();

  return data;
}

export async function geocodeCity(name: string, signal: AbortSignal): Promise<GeocodedCity> {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');

  url.searchParams.set('name', name.trim());
  url.searchParams.set('count', '1');

  const data = await fetchJson(url.toString(), signal);

  if (!isGeocodingResponse(data)) {
    throw new WeatherApiError('INVALID_RESPONSE', 'Invalid geocoding response');
  }

  const city = data.results?.[0];

  if (city === undefined) {
    throw new WeatherApiError('CITY_NOT_FOUND', 'No matching city found');
  }

  if (!isGeocodedCity(city)) {
    throw new WeatherApiError('INVALID_RESPONSE', 'Invalid city data');
  }

  return city;
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<Weather> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');

  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
    timezone: 'auto',
  }).toString();

  const data = await fetchJson(url.toString(), signal);

  if (!isForecastResponse(data)) {
    throw new WeatherApiError('INVALID_RESPONSE', 'Invalid forecast response');
  }

  const temperature = data.current.temperature_2m;

  const tempC = units === 'imperial' ? fahrenheitToCelsius(temperature) : temperature;

  return {
    tempC,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
