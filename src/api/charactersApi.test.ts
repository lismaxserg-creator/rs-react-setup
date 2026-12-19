import { CharactersApiError, getCharacters, getCharacter } from './charactersApi';

import type {
  CharactersResponse,
  GetCharactersParams,
  Character,
  GetCharacterParams,
} from './types';

const fetchMock = vi.fn<typeof fetch>();

const mockCharacter: Character = {
  id: 5,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
};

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

function createCharacterParams(overrides: Partial<GetCharacterParams> = {}): GetCharacterParams {
  return {
    id: 5,
    signal: new AbortController().signal,
    ...overrides,
  };
}

function createResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body) ?? null, {
    status,
    statusText: status === 500 ? 'Internal Server Error' : status === 404 ? 'Not Found' : 'OK',
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

function createParams(overrides: Partial<GetCharactersParams> = {}): GetCharactersParams {
  return {
    page: 1,
    signal: new AbortController().signal,
    ...overrides,
  };
}

function getRequest(index = 0) {
  const [input, options] = fetchMock.mock.calls[index]!;

  return {
    url: new URL(String(input)),
    options,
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

    const { url, options } = getRequest();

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

    const { url } = getRequest();

    expect(url.searchParams.get('page')).toBe('1');
    expect(url.searchParams.has('name')).toBe(false);
  });

  it('correctly encodes special characters in search', async () => {
    fetchMock.mockResolvedValue(createResponse(mockCharactersResponse));

    await getCharacters(
      createParams({
        search: 'rick & morty',
      }),
    );

    const { url } = getRequest();

    expect(url.searchParams.get('name')).toBe('rick & morty');
    expect(url.search).toContain('name=rick+%26+morty');
  });

  it('returns no-results when the first page responds with 404', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'There is nothing here' }, 404));

    const result = await getCharacters(createParams());

    expect(result).toEqual({
      kind: 'not-found',
      reason: 'no-results',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns page-out-of-range when the requested page does not exist', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse({ error: 'There is nothing here' }, 404))
      .mockResolvedValueOnce(createResponse(mockCharactersResponse));

    const signal = new AbortController().signal;

    const result = await getCharacters(
      createParams({
        page: 999,
        signal,
      }),
    );

    expect(result).toEqual({
      kind: 'not-found',
      reason: 'page-out-of-range',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const firstRequest = getRequest(0);
    const secondRequest = getRequest(1);

    expect(firstRequest.url.searchParams.get('page')).toBe('999');
    expect(secondRequest.url.searchParams.get('page')).toBe('1');

    expect(firstRequest.options?.signal).toBe(signal);
    expect(secondRequest.options?.signal).toBe(signal);
  });

  it('returns no-results when the search has no matches on the first page', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse({ error: 'There is nothing here' }, 404))
      .mockResolvedValueOnce(createResponse({ error: 'There is nothing here' }, 404));

    const result = await getCharacters(
      createParams({
        page: 2,
        search: 'unknown character',
      }),
    );

    expect(result).toEqual({
      kind: 'not-found',
      reason: 'no-results',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const firstRequest = getRequest(0);
    const secondRequest = getRequest(1);

    expect(firstRequest.url.searchParams.get('page')).toBe('2');
    expect(secondRequest.url.searchParams.get('page')).toBe('1');

    expect(firstRequest.url.searchParams.get('name')).toBe('unknown character');

    expect(secondRequest.url.searchParams.get('name')).toBe('unknown character');
  });

  it('throws CharactersApiError when API responds with 500', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Internal Server Error' }, 500));

    const error = await getCharacters(createParams()).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(CharactersApiError);
    expect(error).toMatchObject({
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

    const controller = new AbortController();
    const signal = controller.signal;

    await expect(getCharacters(createParams({ signal }))).rejects.toBe(abortError);

    const { options } = getRequest();

    expect(options?.signal).toBe(signal);
  });

  it('throws CharactersApiError when the fallback request responds with 500', async () => {
    fetchMock
      .mockResolvedValueOnce(createResponse({ error: 'There is nothing here' }, 404))
      .mockResolvedValueOnce(createResponse({ error: 'Internal Server Error' }, 500));

    await expect(
      getCharacters(
        createParams({
          page: 999,
          search: 'Rick',
        }),
      ),
    ).rejects.toMatchObject({
      name: 'CharactersApiError',
      status: 500,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);

    const { url } = getRequest(1);

    expect(url.searchParams.get('page')).toBe('1');
    expect(url.searchParams.get('name')).toBe('Rick');
  });
});

describe('getCharacter', () => {
  it('returns character details on success', async () => {
    fetchMock.mockResolvedValue(createResponse(mockCharacter));

    const signal = new AbortController().signal;

    const result = await getCharacter(createCharacterParams({ signal }));

    expect(result).toEqual(mockCharacter);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [input, options] = fetchMock.mock.calls[0]!;
    const url = new URL(String(input));

    expect(url.origin).toBe('https://rickandmortyapi.com');
    expect(url.pathname).toBe('/api/character/5');
    expect(options?.signal).toBe(signal);
  });

  it('throws CharactersApiError when character does not exist', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Character not found' }, 404));

    await expect(getCharacter(createCharacterParams())).rejects.toMatchObject({
      name: 'CharactersApiError',
      status: 404,
    });
  });

  it('throws CharactersApiError when API responds with 500', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Internal Server Error' }, 500));

    await expect(getCharacter(createCharacterParams())).rejects.toMatchObject({
      name: 'CharactersApiError',
      status: 500,
    });
  });

  it('propagates network errors', async () => {
    const networkError = new Error('Network error');

    fetchMock.mockRejectedValue(networkError);

    await expect(getCharacter(createCharacterParams())).rejects.toBe(networkError);
  });

  it('propagates AbortError when request is cancelled', async () => {
    const abortError = Object.assign(new Error('Request was aborted'), { name: 'AbortError' });

    fetchMock.mockRejectedValue(abortError);

    const signal = new AbortController().signal;

    await expect(getCharacter(createCharacterParams({ signal }))).rejects.toBe(abortError);

    const [, options] = fetchMock.mock.calls[0]!;

    expect(options?.signal).toBe(signal);
  });

  it('throws when API returns an invalid character response', async () => {
    fetchMock.mockResolvedValue(
      createResponse({
        id: 5,
        name: 'Rick Sanchez',
        status: 'Alive',
        species: 'Human',
        // image is missing
      }),
    );

    await expect(getCharacter(createCharacterParams())).rejects.toThrow(
      'Invalid character response from API',
    );
  });
});
