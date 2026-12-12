import { WeatherApiError } from '../services/weatherApi';

export function getWeatherErrorMessage(error: unknown): string {
  if (error instanceof WeatherApiError) {
    switch (error.code) {
      case 'CITY_NOT_FOUND':
        return "We couldn't find that city. Check the spelling and try again.";

      case 'HTTP_ERROR':
        return "Couldn't load the weather. Please try again.";

      case 'INVALID_RESPONSE':
        return 'The weather service returned unexpected data.';

      case 'NETWORK_ERROR':
        return "Couldn't connect to the weather service. Check your connection and try again.";
    }
  }

  return 'Something went wrong. Please try again.';
}
