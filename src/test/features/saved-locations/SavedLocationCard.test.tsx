import { useCallback, useReducer } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { SavedLocations } from '../../../features/saved-locations/SavedLocations';
import { savedLocationsReducer } from '../../../features/saved-locations/savedLocations.reducer';
import type { SavedLocation } from '../../../features/saved-locations/savedLocations.types';
import type { Weather } from '../../../types/weather.types';

type FetchCallbacks = {
  onFetchSuccess: (id: string, weather: Weather) => void;
  onFetchError: (id: string, error: string) => void;
};

type SavedLocationsHarnessProps = {
  initialLocations: SavedLocation[];
  callbacks: FetchCallbacks;
};

function SavedLocationsHarness({ initialLocations, callbacks }: SavedLocationsHarnessProps) {
  const [locations, dispatch] = useReducer(savedLocationsReducer, initialLocations);

  const onRemoveLocation = useCallback((id: string): void => {
    dispatch({ type: 'REMOVE_LOCATION', payload: id });
  }, []);

  const onRefetchLocation = useCallback((id: string): void => {
    dispatch({ type: 'FETCH_START', payload: id });
  }, []);

  const onFetchSuccess = useCallback(
    (id: string, weather: Weather): void => {
      callbacks.onFetchSuccess(id, weather);
      dispatch({ type: 'FETCH_SUCCESS', payload: { id, weather } });
    },
    [callbacks],
  );

  const onFetchError = useCallback(
    (id: string, error: string): void => {
      callbacks.onFetchError(id, error);
      dispatch({ type: 'FETCH_ERROR', payload: { id, error } });
    },
    [callbacks],
  );

  return (
    <SavedLocations
      locations={locations}
      onRemoveLocation={onRemoveLocation}
      onRefetchLocation={onRefetchLocation}
      onFetchSuccess={onFetchSuccess}
      onFetchError={onFetchError}
    />
  );
}

function makeLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'warsaw-id',
    name: 'Warsaw',
    latitude: 52.2297,
    longitude: 21.0122,
    units: 'metric',
    weather: {
      tempC: 18.5,
      code: 3,
      fetchedAt: 1797100000000,
    },
    status: 'success',
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

function makeCallbacks(): FetchCallbacks {
  return {
    onFetchSuccess: vi.fn(),
    onFetchError: vi.fn(),
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('SavedLocationCard', () => {
  it('renders the saved locations as a semantic list with a stable refresh button name', () => {
    const callbacks = makeCallbacks();

    render(<SavedLocationsHarness initialLocations={[makeLocation()]} callbacks={callbacks} />);

    expect(screen.getByRole('list', { name: /saved locations/iu })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Refresh Warsaw weather' })).toBeInTheDocument();
  });

  it('fetches and displays updated weather after Refresh is clicked', async () => {
    const callbacks = makeCallbacks();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        current: { temperature_2m: 21.3, weather_code: 1 },
      }),
    );

    render(<SavedLocationsHarness initialLocations={[makeLocation()]} callbacks={callbacks} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Warsaw weather' }));

    expect(await screen.findByText('21.3 °C')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(callbacks.onFetchSuccess).toHaveBeenCalledWith(
      'warsaw-id',
      expect.objectContaining({ tempC: 21.3, code: 1 }),
    );
    expect(screen.getByRole('button', { name: 'Refresh Warsaw weather' })).toBeEnabled();
  });

  it('keeps the previous temperature visible and displays an error when refresh fails', async () => {
    const callbacks = makeCallbacks();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({}, 503));

    render(<SavedLocationsHarness initialLocations={[makeLocation()]} callbacks={callbacks} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Warsaw weather' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't load the weather/iu);
    expect(screen.getByText('18.5 °C')).toBeInTheDocument();
    expect(callbacks.onFetchError).toHaveBeenCalledWith(
      'warsaw-id',
      "Couldn't load the weather. Please try again.",
    );
  });

  it('removes the selected location from the list', () => {
    const callbacks = makeCallbacks();

    render(<SavedLocationsHarness initialLocations={[makeLocation()]} callbacks={callbacks} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Warsaw' }));

    expect(screen.queryByRole('heading', { name: 'Warsaw' })).not.toBeInTheDocument();
    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });

  it('aborts an in-flight request when its location is removed', async () => {
    const callbacks = makeCallbacks();
    let requestSignal: AbortSignal | undefined;

    vi.spyOn(globalThis, 'fetch').mockImplementation((_input, init) => {
      requestSignal = init?.signal ?? undefined;

      return new Promise<Response>((_resolve, reject) => {
        requestSignal?.addEventListener('abort', () => {
          reject(new DOMException('The request was aborted', 'AbortError'));
        });
      });
    });

    render(<SavedLocationsHarness initialLocations={[makeLocation()]} callbacks={callbacks} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh Warsaw weather' }));

    await waitFor(() => {
      expect(requestSignal).toBeDefined();
      expect(requestSignal?.aborted).toBe(false);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Remove Warsaw' }));

    await waitFor(() => {
      expect(requestSignal?.aborted).toBe(true);
      expect(screen.queryByRole('heading', { name: 'Warsaw' })).not.toBeInTheDocument();
    });

    expect(callbacks.onFetchSuccess).not.toHaveBeenCalled();
    expect(callbacks.onFetchError).not.toHaveBeenCalled();
  });
});
