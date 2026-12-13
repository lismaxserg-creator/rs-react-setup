import type { SavedLocation } from './savedLocations.types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isWeather = (value: unknown): value is NonNullable<SavedLocation['weather']> => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.tempC === 'number' &&
    Number.isFinite(value.tempC) &&
    typeof value.code === 'number' &&
    Number.isFinite(value.code) &&
    typeof value.fetchedAt === 'number' &&
    Number.isFinite(value.fetchedAt)
  );
};

const isSavedLocation = (value: unknown): value is SavedLocation => {
  if (!isRecord(value)) {
    return false;
  }

  const isValidUnits = value.units === 'metric' || value.units === 'imperial';

  const isValidStatus =
    value.status === 'idle' ||
    value.status === 'loading' ||
    value.status === 'success' ||
    value.status === 'error';

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === 'number' &&
    Number.isFinite(value.longitude) &&
    isValidUnits &&
    isValidStatus &&
    (value.weather === undefined || isWeather(value.weather)) &&
    (value.error === undefined || typeof value.error === 'string')
  );
};

export const isSavedLocations = (value: unknown): value is SavedLocation[] =>
  Array.isArray(value) && value.every((item) => isSavedLocation(item));
