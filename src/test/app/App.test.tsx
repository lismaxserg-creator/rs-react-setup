import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { isSavedLocations } from '../../features/saved-locations/savedLocations.guard';
import type { SavedLocation } from '../../features/saved-locations/savedLocations.types';
import { useWeatherSearch } from '../../features/weather-search/useWeatherSearch';
import { App } from '../../app/App';

vi.mock('../../features/weather-search/useWeatherSearch', () => ({
  useWeatherSearch: vi.fn(),
}));

const mockedUseWeatherSearch = vi.mocked(useWeatherSearch);
const searchMock = vi.fn();

const searchResult = {
  name: 'Warsaw',
  latitude: 52.2297,
  longitude: 21.0122,
  units: 'metric' as const,
  weather: {
    tempC: 18.5,
    code: 3,
    fetchedAt: 1797100000000,
  },
};

function readSavedLocations(): SavedLocation[] {
  const storedValue = window.localStorage.getItem('saved-locations');

  if (storedValue === null) {
    return [];
  }

  const parsedValue: unknown = JSON.parse(storedValue);

  if (!isSavedLocations(parsedValue)) {
    throw new Error('Stored locations have an invalid shape');
  }

  return parsedValue;
}

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();

  mockedUseWeatherSearch.mockReturnValue({
    status: 'success',
    result: searchResult,
    search: searchMock,
  });
});

describe('App saved-location integration', () => {
  it('renders the dashboard heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('adds the current search result to local storage', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add to saved locations/iu }));

    await waitFor(() => {
      expect(readSavedLocations()).toHaveLength(1);
    });

    const [savedLocation] = readSavedLocations();

    expect(savedLocation).toMatchObject({
      name: searchResult.name,
      latitude: searchResult.latitude,
      longitude: searchResult.longitude,
      units: searchResult.units,
      weather: searchResult.weather,
      status: 'success',
    });
    expect(savedLocation?.id).toBeTruthy();
    expect(screen.getByRole('status')).toHaveTextContent(/was added to saved locations/iu);
  });

  it('shows feedback and does not add a duplicate location', () => {
    const existingLocation = {
      id: 'existing-location',
      ...searchResult,
      status: 'success',
    };

    window.localStorage.setItem('saved-locations', JSON.stringify([existingLocation]));

    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add to saved locations/iu }));

    expect(screen.getByRole('status')).toHaveTextContent(/already in your saved locations/iu);
    expect(readSavedLocations()).toHaveLength(1);
    expect(readSavedLocations()[0]?.id).toBe(existingLocation.id);
  });

  it('clears add feedback when a new search is submitted', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add to saved locations/iu }));
    expect(screen.getByRole('status')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: /city name/iu }), {
      target: { value: 'Berlin' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^search$/iu }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(searchMock).toHaveBeenCalledWith('Berlin', 'metric');
  });
});
