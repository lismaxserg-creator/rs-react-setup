import { getCharacters } from './charactersApi';

import type { CharactersResponse, GetCharactersParams } from './types';

const fetchMock = vi.fn<typeof fetch>();

const mockCharactersResponse: CharactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    },
  ],
};

function createResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 500 ? 'Internal Server Error' : '',
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

function createParams(overrides: Partial<GetCharactersParams> = {}): GetCharactersParams {
  return {
    page: 1,
    signal: new AbortController().signal,
    ...overrides,
  };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getCharacters', () => {
  it('returns characters and pagination information on success', async () => {
    fetchMock.mockResolvedValue(createResponse(mockCharactersResponse));

    const signal = new AbortController().signal;

    const result = await getCharacters(
      createParams({
        page: 2,
        search: 'Rick Sanchez',
        signal,
      }),
    );

    expect(result).toEqual({
      kind: 'success',
      data: mockCharactersResponse,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [input, options] = fetchMock.mock.calls[0]!;
    const url = new URL(String(input));

    expect(url.origin).toBe('https://rickandmortyapi.com');
    expect(url.pathname).toBe('/api/character');
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('name')).toBe('Rick Sanchez');

    expect(options?.signal).toBe(signal);
  });

  it('does not add the name parameter when search is empty', async () => {
    fetchMock.mockResolvedValue(createResponse(mockCharactersResponse));

    await getCharacters(
      createParams({
        search: '   ',
      }),
    );

    const [input] = fetchMock.mock.calls[0]!;
    const url = new URL(String(input));

    expect(url.searchParams.get('page')).toBe('1');
    expect(url.searchParams.has('name')).toBe(false);
  });

  it('returns not-found result when API responds with 404', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'There is nothing here' }, 404));

    const result = await getCharacters(createParams());

    expect(result).toEqual({
      kind: 'not-found',
    });
  });

  it('throws CharactersApiError when API responds with 500', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Internal Server Error' }, 500));

    await expect(getCharacters(createParams())).rejects.toMatchObject({
      name: 'CharactersApiError',
      status: 500,
    });
  });

  it('propagates network errors', async () => {
    const networkError = new Error('Network error');

    fetchMock.mockRejectedValue(networkError);

    await expect(getCharacters(createParams())).rejects.toBe(networkError);
  });

  it('propagates AbortError when request is cancelled', async () => {
    const abortError = Object.assign(new Error('Request was aborted'), { name: 'AbortError' });

    fetchMock.mockRejectedValue(abortError);

    const signal = new AbortController().signal;

    await expect(getCharacters(createParams({ signal }))).rejects.toBe(abortError);

    const [, options] = fetchMock.mock.calls[0]!;

    expect(options?.signal).toBe(signal);
  });
});
