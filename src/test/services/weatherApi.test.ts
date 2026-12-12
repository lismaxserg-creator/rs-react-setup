import { geocodeCity } from '../../services/weatherApi';

afterEach(() => {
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
