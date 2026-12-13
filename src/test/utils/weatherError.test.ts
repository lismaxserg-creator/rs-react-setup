import { WeatherApiError } from '../../services/weatherApi';
import { getWeatherErrorMessage } from '../../utils/weatherError';

describe('getWeatherErrorMessage', () => {
  it.each([
    ['CITY_NOT_FOUND', "We couldn't find that city. Check the spelling and try again."],
    ['HTTP_ERROR', "Couldn't load the weather. Please try again."],
    ['INVALID_RESPONSE', 'The weather service returned unexpected data.'],
    [
      'NETWORK_ERROR',
      "Couldn't connect to the weather service. Check your connection and try again.",
    ],
  ] as const)('maps %s to a user-facing message', (code, message) => {
    expect(getWeatherErrorMessage(new WeatherApiError(code, 'technical details'))).toBe(message);
  });

  it('returns a generic message for unexpected errors', () => {
    expect(getWeatherErrorMessage(new Error('Unexpected error'))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
