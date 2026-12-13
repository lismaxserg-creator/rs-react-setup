import { fireEvent, render, screen, within } from '@testing-library/react';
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

  it('adds the current search result and displays it in the saved locations list', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add to saved locations/iu }));

    expect(screen.getByRole('status')).toHaveTextContent(/was added to saved locations/iu);
    const savedLocationsList = screen.getByRole('list', { name: /saved locations/iu });

    expect(savedLocationsList).toBeInTheDocument();

    expect(within(savedLocationsList).getByRole('heading', { name: 'Warsaw' })).toBeInTheDocument();
    expect(within(savedLocationsList).getByRole('listitem')).toBeInTheDocument();
    expect(within(savedLocationsList).getByText('18.5 °C')).toBeInTheDocument();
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
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    const savedLocationsList = screen.getByRole('list', { name: /saved locations/iu });

    expect(within(savedLocationsList).getByRole('heading', { name: 'Warsaw' })).toBeInTheDocument();
  });

  it('restores a saved location after the app is mounted again', () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /add to saved locations/iu }));
    expect(
      within(screen.getByRole('list', { name: /saved locations/iu })).getByRole('heading', {
        name: 'Warsaw',
      }),
    ).toBeInTheDocument();

    unmount();
    render(<App />);

    expect(
      within(screen.getByRole('list', { name: /saved locations/iu })).getByRole('heading', {
        name: 'Warsaw',
      }),
    ).toBeInTheDocument();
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

  it('recovers from a test render error without losing saved locations', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<App />);

      fireEvent.click(screen.getByRole('button', { name: /add to saved locations/iu }));
      const savedLocationsList = screen.getByRole('list', { name: /saved locations/iu });
      expect(
        within(savedLocationsList).getByRole('heading', { name: 'Warsaw' }),
      ).toBeInTheDocument();
      fireEvent.change(screen.getByRole('textbox', { name: /city name/iu }), {
        target: { value: 'Berlin' },
      });

      fireEvent.click(screen.getByRole('button', { name: /trigger test error/iu }));

      expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /trigger test error/iu })).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(/dashboard couldn't be displayed/iu);
      expect(screen.queryByRole('list', { name: /saved locations/iu })).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /try again/iu }));

      expect(screen.getByRole('textbox', { name: /city name/iu })).toHaveValue('');
      const restoredList = screen.getByRole('list', { name: /saved locations/iu });
      expect(within(restoredList).getByRole('heading', { name: 'Warsaw' })).toBeInTheDocument();
    } finally {
      consoleErrorSpy.mockRestore();
    }
  });
});
