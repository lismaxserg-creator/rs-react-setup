import { fetchCurrentWeather, geocodeCity } from '../../services/weatherApi';

const FIXED_TIMESTAMP = new Date('2026-12-12T12:00:00.000Z');

const createJsonResponse = (body: unknown): Response =>
  ({
    ok: true,
    status: 200,
    json: vi.fn().mockResolvedValue(body),
  }) as unknown as Response;

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('weather API network errors', () => {
  it('throws NETWORK_ERROR when fetch rejects', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const controller = new AbortController();

    await expect(geocodeCity('Warsaw', controller.signal)).rejects.toMatchObject({
      name: 'WeatherApiError',
      code: 'NETWORK_ERROR',
    });
  });

  it('preserves an abort error when the request signal is aborted', async () => {
    const abortError = new DOMException('The operation was aborted', 'AbortError');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);
    const controller = new AbortController();
    controller.abort();

    await expect(geocodeCity('Warsaw', controller.signal)).rejects.toBe(abortError);
  });

  it('preserves an AbortError even if the signal is not marked as aborted', async () => {
    const abortError = new DOMException('The operation was aborted', 'AbortError');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);
    const controller = new AbortController();

    await expect(geocodeCity('Warsaw', controller.signal)).rejects.toBe(abortError);
  });
});

describe('geocodeCity', () => {
  it('returns the first matching city', async () => {
    const city = {
      name: 'Warsaw',
      latitude: 52.2297,
      longitude: 21.0122,
    };
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(createJsonResponse({ results: [city] }));
    const controller = new AbortController();

    await expect(geocodeCity('Warsaw', controller.signal)).resolves.toEqual(city);

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('name=Warsaw'),
      expect.objectContaining({ signal: controller.signal }),
    );
  });

  it.each([
    { scenario: 'the results field is missing', body: {} },
    { scenario: 'the results array is empty', body: { results: [] } },
  ])('throws CITY_NOT_FOUND when $scenario', async ({ body }) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(createJsonResponse(body));
    const controller = new AbortController();

    await expect(geocodeCity('Unknown city', controller.signal)).rejects.toMatchObject({
      name: 'WeatherApiError',
      code: 'CITY_NOT_FOUND',
    });
  });

  it('throws HTTP_ERROR when the response is not ok', async () => {
    const response = {
      ok: false,
      status: 503,
    } as Response;
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
    const controller = new AbortController();

    await expect(geocodeCity('Warsaw', controller.signal)).rejects.toMatchObject({
      name: 'WeatherApiError',
      code: 'HTTP_ERROR',
      status: 503,
    });
  });

  it('throws INVALID_RESPONSE when the geocoding response has an invalid shape', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({ results: 'not-an-array' }),
    );
    const controller = new AbortController();

    await expect(geocodeCity('Warsaw', controller.signal)).rejects.toMatchObject({
      name: 'WeatherApiError',
      code: 'INVALID_RESPONSE',
    });
  });

  it('throws INVALID_RESPONSE when a city has invalid fields', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({
        results: [{ name: 'Warsaw', latitude: '52.2297', longitude: 21.0122 }],
      }),
    );
    const controller = new AbortController();

    await expect(geocodeCity('Warsaw', controller.signal)).rejects.toMatchObject({
      name: 'WeatherApiError',
      code: 'INVALID_RESPONSE',
    });
  });
});

describe('fetchCurrentWeather', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FIXED_TIMESTAMP);
  });

  it('returns metric weather without converting the temperature', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({
        current: {
          temperature_2m: 18.7,
          weather_code: 3,
        },
      }),
    );
    const controller = new AbortController();

    await expect(
      fetchCurrentWeather(52.2297, 21.0122, 'metric', controller.signal),
    ).resolves.toEqual({
      tempC: 18.7,
      code: 3,
      fetchedAt: FIXED_TIMESTAMP.getTime(),
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=celsius'),
      expect.objectContaining({ signal: controller.signal }),
    );
  });

  it('converts imperial temperature back to Celsius without rounding', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({
        current: {
          temperature_2m: 68.3,
          weather_code: 2,
        },
      }),
    );
    const controller = new AbortController();

    const result = await fetchCurrentWeather(52.2297, 21.0122, 'imperial', controller.signal);

    expect(result.tempC).toBeCloseTo(20.1666666667, 8);
    expect(result.code).toBe(2);
    expect(result.fetchedAt).toBe(FIXED_TIMESTAMP.getTime());
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=fahrenheit'),
      expect.objectContaining({ signal: controller.signal }),
    );
  });

  it('throws INVALID_RESPONSE when the forecast response has an invalid shape', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      createJsonResponse({ current: { temperature_2m: 'warm', weather_code: 2 } }),
    );
    const controller = new AbortController();

    await expect(
      fetchCurrentWeather(52.2297, 21.0122, 'metric', controller.signal),
    ).rejects.toMatchObject({
      name: 'WeatherApiError',
      code: 'INVALID_RESPONSE',
    });
  });
});
