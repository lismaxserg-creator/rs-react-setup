import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { LoaderFunctionArgs } from 'react-router';

import { CharactersApiError } from '../api/charactersApi';
import type { Character } from '../api/types';

import { characterDetailsLoader } from './characterDetailsLoader';

const fetchMock = vi.fn<typeof fetch>();

const mockCharacter: Character = {
  id: 5,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
};

type CharacterDetailsLoaderArgs = Pick<LoaderFunctionArgs, 'params' | 'request'>;

function createResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    statusText: status === 404 ? 'Not Found' : status === 500 ? 'Internal Server Error' : 'OK',
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

function createLoaderArgs(
  id: string | undefined,
  signal?: AbortSignal,
): CharacterDetailsLoaderArgs {
  const request = new Request(
    `http://localhost/characters/${id ?? ''}`,
    signal ? { signal } : undefined,
  );

  return {
    params: { id },
    request,
  };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('characterDetailsLoader', () => {
  it('returns character details when ID is valid', async () => {
    fetchMock.mockResolvedValue(createResponse(mockCharacter));

    const args = createLoaderArgs('5');

    const result = await characterDetailsLoader(args);

    expect(result).toEqual(mockCharacter);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [input, options] = fetchMock.mock.calls[0]!;
    const url = new URL(String(input));

    expect(url.pathname).toBe('/api/character/5');
    expect(options?.signal).toBe(args.request.signal);
  });

  it.each(['abc', '0', '1.5', '01'])('throws 404 when ID is invalid: %s', async (id) => {
    const result = characterDetailsLoader(createLoaderArgs(id));

    await expect(result).rejects.toMatchObject({
      type: 'DataWithResponseInit',
      data: 'Character not found',
      init: {
        status: 404,
      },
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws 404 when character does not exist in API', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Character not found' }, 404));

    await expect(characterDetailsLoader(createLoaderArgs('999999'))).rejects.toMatchObject({
      type: 'DataWithResponseInit',
      data: 'Character not found',
      init: {
        status: 404,
      },
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('propagates CharactersApiError when API responds with 500', async () => {
    fetchMock.mockResolvedValue(createResponse({ error: 'Internal Server Error' }, 500));

    const result = characterDetailsLoader(createLoaderArgs('5'));

    await expect(result).rejects.toBeInstanceOf(CharactersApiError);

    await expect(result).rejects.toMatchObject({
      status: 500,
    });
  });
});
